"""Case 55 — Clinical Trial Data Capture Flask Prototype (Synthetic Data Only)."""

from datetime import date, datetime, timezone
import re
from flask import Flask, jsonify, request

app = Flask(__name__)
records = {}
audit = []


def validate_visit(data):
    """Validate synthetic visit payload according to FR-01 through FR-06."""
    errors = {}
    pid = str(data.get("participant_code", "")).strip()
    vdate = str(data.get("visit_date", "")).strip()
    status = str(data.get("status", "")).strip()

    if not re.fullmatch(r"ST-[0-9]{3,6}", pid):
        errors["participant_code"] = "Use ST- followed by 3 to 6 digits."
    try:
        parsed = datetime.strptime(vdate, "%Y-%m-%d").date()
        if parsed > date.today():
            errors["visit_date"] = "Date cannot be in the future."
    except ValueError:
        errors["visit_date"] = "Use a valid YYYY-MM-DD date."
    if status not in {"Scheduled", "Completed", "Missed"}:
        errors["status"] = "Choose Scheduled, Completed or Missed."
    return errors


@app.post("/api/visit")
def create_visit():
    data = request.get_json(silent=True) or {}
    errors = validate_visit(data)
    if errors:
        return jsonify({"ok": False, "errors": errors}), 400
    key = str(data["participant_code"]).strip()
    records[key] = data.copy()
    audit.append(
        {
            "event": "CREATE",
            "record_id": key,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "fields": list(data.keys()),
        }
    )
    return jsonify({"ok": True, "record": records[key]}), 201


@app.put("/api/visit/<record_id>")
def update_visit(record_id):
    if record_id not in records:
        return jsonify({"ok": False, "error": "Record not found"}), 404
    data = request.get_json(silent=True) or {}
    merged = records[record_id].copy()
    merged.update(data)
    errors = validate_visit(merged)
    if errors:
        return jsonify({"ok": False, "errors": errors}), 400
    changes = []
    for field, new_value in data.items():
        old_value = records[record_id].get(field)
        if old_value != new_value:
            changes.append({"field": field, "old": old_value, "new": new_value})
    records[record_id] = merged
    audit.append(
        {
            "event": "UPDATE",
            "record_id": record_id,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "changes": changes,
        }
    )
    return jsonify({"ok": True, "record": merged}), 200


@app.get("/api/audit")
def view_audit():
    return jsonify(audit)


@app.get("/api/health")
def health():
    return jsonify({"status": "online"})


if __name__ == "__main__":
    app.run(debug=False, port=5000)
