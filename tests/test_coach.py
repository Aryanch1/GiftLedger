"""GiftLedger Python backend tests. Run: python3 tests/test_coach.py

No third party dependencies. Covers deadline logic, normalization,
the demo coach fallback, and the endpoint response shape without a
GEMINI_API_KEY (demo source).
"""
import os
import sys
from datetime import date

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "api"))
os.environ.pop("GEMINI_API_KEY", None)

from _giftlogic import assess, demo_message, normalize, urgency_for, value_at_risk  # noqa: E402
import coach  # noqa: E402

count = 0


def eq(actual, expected, label=""):
    global count
    assert actual == expected, "%s: %r != %r" % (label, actual, expected)
    count += 1


def ok(value, label=""):
    global count
    assert value, label
    count += 1


TODAY = date(2026, 12, 24)
gift = {
    "item": "Knit sweater", "store": "Demo Store", "person": "Aunt Priya",
    "price": 68, "date": "2026-11-27", "windowDays": 30,
    "hasReceipt": True, "direction": "received", "decision": "exchange",
}
report = assess(gift, TODAY)
eq(report["deadline"], "2026-12-27", "deadline")
eq(report["daysLeft"], 3, "days left")
eq(report["urgency"], "urgent", "urgency")
eq(report["atRisk"], True, "at risk")

eq(urgency_for(-1), "expired")
eq(urgency_for(0), "urgent")
eq(urgency_for(7), "soon")
eq(urgency_for(8), "safe")

ledger = [
    gift,
    dict(gift, item="Earbuds", price=129, date="2026-11-30", decision="undecided"),
    dict(gift, item="Candles", price=32, date="2026-11-14", decision="return"),
    dict(gift, item="Cookbook", price=38, date="2026-12-19", windowDays=60, decision="keep"),
]
eq(value_at_risk(ledger, TODAY), 68 + 129, "value at risk excludes expired and kept")

# Normalization clamps untrusted input.
data = normalize({"kind": "bogus", "note": "x" * 900, "gift": dict(gift, decision="bogus", price=-5, windowDays=9999, date="nope")})
eq(data["kind"], "thankyou", "unknown kind falls back")
eq(len(data["note"]), 500, "note truncated")
eq(data["gift"]["decision"], "undecided", "unknown decision falls back")
eq(data["gift"]["price"], 0.0, "negative price clamped")
eq(data["gift"]["windowDays"], 730, "window capped")
ok(data["gift"]["date"], "bad date replaced")

# Demo drafts for every kind mention the right facts.
for kind, needle in [("thankyou", "Aunt Priya"), ("exchange", "Demo Store"), ("return", "$68")]:
    message = demo_message(normalize({"kind": kind, "gift": gift}), TODAY)
    ok(needle in message, kind + " draft mentions " + needle)
ok("2026-12-27" in demo_message(normalize({"kind": "exchange", "gift": gift}), TODAY), "exchange draft has deadline")

# Endpoint response without a key is the labelled demo fallback.
response = coach.coach_response({"kind": "thankyou", "gift": gift})
eq(response["source"], "demo", "no key means demo source")
ok(response["message"], "message present")
eq(len(response["tips"]), 3, "tips present")
ok(response["urgency"] in ("safe", "soon", "urgent", "expired"), "urgency present")

print("test_coach.py: %d assertions passed" % count)
