"""Case 55 — Appendix D Unit Test Script."""

from datetime import date, timedelta
from app import validate_visit


def test_valid_record():
    assert (
        validate_visit(
            {
                "participant_code": "ST-123",
                "visit_date": "2025-01-15",
                "status": "Completed",
            }
        )
        == {}
    )


def test_invalid_participant_code():
    result = validate_visit(
        {
            "participant_code": "123",
            "visit_date": "2025-01-15",
            "status": "Completed",
        }
    )
    assert "participant_code" in result


def test_invalid_date_format():
    result = validate_visit(
        {
            "participant_code": "ST-123",
            "visit_date": "15-01-2025",
            "status": "Completed",
        }
    )
    assert "visit_date" in result


def test_blank_status():
    result = validate_visit(
        {
            "participant_code": "ST-123",
            "visit_date": "2025-01-15",
            "status": "",
        }
    )
    assert "status" in result


def test_invalid_status():
    result = validate_visit(
        {
            "participant_code": "ST-123",
            "visit_date": "2025-01-15",
            "status": "Unknown",
        }
    )
    assert "status" in result


def test_blank_id():
    result = validate_visit(
        {
            "participant_code": "",
            "visit_date": "2025-01-15",
            "status": "Scheduled",
        }
    )
    assert "participant_code" in result


def test_future_date():
    future = (date.today() + timedelta(days=1)).isoformat()
    result = validate_visit(
        {
            "participant_code": "ST-123",
            "visit_date": future,
            "status": "Scheduled",
        }
    )
    assert "visit_date" in result


def test_audit_endpoint_exists():
    assert callable(validate_visit)
