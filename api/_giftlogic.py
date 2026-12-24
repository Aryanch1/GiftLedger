"""GiftLedger deadline logic, mirrored from lib/gifts.ts.

Pure functions with no third party dependencies, shared by the
serverless coach endpoint and the Python tests.
Rules: deadline = gift date + windowDays. Urgency: expired below 0
days left, urgent 0 to 3, soon 4 to 7, safe above 7. Value at risk
is undecided, return or exchange gifts whose window is still open.
"""
from datetime import date, timedelta

KINDS = ("thankyou", "exchange", "return")
DECISIONS = ("undecided", "keep", "return", "exchange")


def parse_iso(value):
    try:
        parts = str(value).strip().split("-")
        if len(parts) != 3:
            return None
        return date(int(parts[0]), int(parts[1]), int(parts[2]))
    except (ValueError, TypeError):
        return None


def deadline_iso(gift):
    start = parse_iso(gift.get("date", ""))
    if start is None:
        return str(gift.get("date", ""))
    window = max(0, int(gift.get("windowDays") or 0))
    return (start + timedelta(days=window)).isoformat()


def days_left(gift, today=None):
    dl = parse_iso(deadline_iso(gift))
    td = today or date.today()
    if dl is None:
        return 0
    return (dl - td).days


def urgency_for(days):
    if days < 0:
        return "expired"
    if days <= 3:
        return "urgent"
    if days <= 7:
        return "soon"
    return "safe"


def assess(gift, today=None):
    left = days_left(gift, today)
    return {
        "deadline": deadline_iso(gift),
        "daysLeft": left,
        "urgency": urgency_for(left),
        "atRisk": gift.get("decision") != "keep" and left >= 0,
    }


def value_at_risk(gifts, today=None):
    return sum(float(g.get("price") or 0) for g in gifts if assess(g, today)["atRisk"])


def normalize(payload):
    """Coerce an untrusted request body into a safe gift dict."""
    payload = payload if isinstance(payload, dict) else {}
    gift = payload.get("gift") if isinstance(payload.get("gift"), dict) else payload
    kind = payload.get("kind")
    if kind not in KINDS:
        kind = "thankyou"
    decision = gift.get("decision")
    if decision not in DECISIONS:
        decision = "undecided"
    try:
        price = max(0.0, min(1000000.0, float(gift.get("price") or 0)))
    except (TypeError, ValueError):
        price = 0.0
    try:
        window = max(0, min(730, int(gift.get("windowDays") or 0)))
    except (TypeError, ValueError):
        window = 0
    gift_date = gift.get("date") if parse_iso(gift.get("date", "")) else date.today().isoformat()
    return {
        "kind": kind,
        "note": str(payload.get("note") or "")[:500],
        "gift": {
            "item": str(gift.get("item") or "the gift")[:120],
            "store": str(gift.get("store") or "the store")[:120],
            "person": str(gift.get("person") or "there")[:80],
            "price": price,
            "date": gift_date,
            "windowDays": window,
            "hasReceipt": bool(gift.get("hasReceipt")),
            "direction": gift.get("direction") if gift.get("direction") in ("received", "given") else "received",
            "decision": decision,
        },
    }


def _days_label(days):
    if days < 0:
        return "%d days past" % abs(days)
    if days == 0:
        return "last day today"
    if days == 1:
        return "1 day left"
    return "%d days left" % days


def demo_message(data, today=None):
    gift = data["gift"]
    report = assess(gift, today)
    item, store, person = gift["item"], gift["store"], gift["person"]
    if data["kind"] == "thankyou":
        message = (
            "Dear %s, thank you so much for %s. It was such a thoughtful choice and it "
            "genuinely made my day. I really appreciate you thinking of me, and I hope we "
            "can catch up properly soon. With gratitude." % (person, item)
        )
    elif data["kind"] == "exchange":
        receipt = "I have the gift receipt. " if gift["hasReceipt"] else "I do not have the receipt, so please let me know what options I have. "
        message = (
            "Hello %s team, I received %s as a gift and I would love to exchange it for a "
            "different size or colour if possible. %sMy return window runs to %s (%s), so I "
            "wanted to ask in good time. Could you please confirm the exchange steps? Thank "
            "you very much." % (store, item, receipt, report["deadline"], _days_label(report["daysLeft"]))
        )
    else:
        receipt = "I have the receipt and the item is unused with tags on. " if gift["hasReceipt"] else "I do not have the receipt, so please tell me whether store credit is possible. "
        message = (
            "Hello %s team, I would like to return %s ($%s) and I am writing before my window "
            "closes on %s (%s). %sCould you please confirm where and how to complete the "
            "return? Thank you for your help."
            % (store, item, int(round(gift["price"])), report["deadline"], _days_label(report["daysLeft"]), receipt)
        )
    if data["note"].strip():
        message += " " + data["note"].strip()
    return message


TIPS = [
    "Send the thank you first, whatever you decide about keeping the gift.",
    "Keep tags on and packaging intact until the decision is final.",
    "Confirm the deadline and receipt rules with the store before you travel.",
]
