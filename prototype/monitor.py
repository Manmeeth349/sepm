"""Case 55 — Appendix H Health & Latency Monitoring Script (Non-Sensitive)."""

from datetime import datetime
import time
import urllib.error
import urllib.request

URL = "http://127.0.0.1:3000/api/health"
LIMIT_SECONDS = 2.0


def monitor_loop():
    while True:
        started = time.time()
        try:
            with urllib.request.urlopen(URL, timeout=5) as r:
                body = r.read().decode()
                elapsed = time.time() - started
                print(datetime.now().isoformat(), r.status, round(elapsed, 3), body)
                if elapsed > LIMIT_SECONDS:
                    print("ALERT: response exceeded threshold")
        except Exception as exc:
            print(datetime.now().isoformat(), "ALERT", str(exc))
        time.sleep(60)


if __name__ == "__main__":
    monitor_loop()
