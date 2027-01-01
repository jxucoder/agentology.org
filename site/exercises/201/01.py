"""Agentology 201, exercise 1. Tool contracts and structured outputs.

Offline reference solution with fictional data. Run with Python 3.11+.
Read run_tests first. Predict the outcomes, then add a failing case of your own.
"""

import json
from typing import Any

# Illustrative fictional Kestrel Parcel Ops catalog
ORDERS: list[dict[str, Any]] = [
    {"order_id": "ORD-4101", "customer_id": "CUST-7", "category": "jacket", "color": "blue",
     "item": "Harbor Shell Jacket", "delivery_date": "2026-12-30", "warehouse_bin": "B-14", "cost_cents": 4100},
    {"order_id": "ORD-4102", "customer_id": "CUST-7", "category": "jacket", "color": "blue",
     "item": "Ridge Rain Jacket", "delivery_date": "2027-01-03", "warehouse_bin": "A-02", "cost_cents": 5200},
    {"order_id": "ORD-4103", "customer_id": "CUST-7", "category": "jacket", "color": "green",
     "item": "Pine Field Jacket", "delivery_date": "2027-01-04", "warehouse_bin": "C-08", "cost_cents": 4800},
    {"order_id": "ORD-4104", "customer_id": "CUST-9", "category": "jacket", "color": "blue",
     "item": "Storm Parka", "delivery_date": "2027-01-02", "warehouse_bin": "D-11", "cost_cents": 7300},
    {"order_id": "ORD-4105", "customer_id": "CUST-7", "category": "jacket", "color": "blue",
     "item": "Cove Insulated Jacket", "delivery_date": "2027-01-06", "warehouse_bin": "B-03", "cost_cents": 6400},
]

INVOICE_REGISTER: dict[str, dict[str, Any]] = {
    "INV-9081": {"expected_cents": 12850, "already_routed": False},
    "INV-9082": {"expected_cents": 4900, "already_routed": True},
}

ALLOWED_FIELDS = ("order_id", "item", "color", "delivery_date")


def search_orders(
    customer_id: str,
    category: str | None = None,
    color: str | None = None,
    cursor: str | None = None,
    page_size: int = 2,
) -> dict[str, Any]:
    if not customer_id or page_size < 1 or page_size > 10:
        return {"status": "error", "error_code": "INVALID_ARGUMENT", "retryable": False, "items": []}
    offset = 0
    if cursor is not None:
        if not cursor.isdigit():
            return {"status": "error", "error_code": "INVALID_CURSOR", "retryable": False, "items": []}
        offset = int(cursor)

    matches = [
        {k: row[k] for k in ALLOWED_FIELDS}
        for row in ORDERS
        if row["customer_id"] == customer_id
        and (category is None or row["category"] == category)
        and (color is None or row["color"] == color)
    ]
    if offset > len(matches):
        return {"status": "error", "error_code": "CURSOR_OUT_OF_RANGE", "retryable": False, "items": []}

    page = matches[offset : offset + page_size]
    next_offset = offset + len(page)
    has_more = next_offset < len(matches)
    return {
        "status": "ok",
        "items": page,
        "total_matches": len(matches),
        "has_more": has_more,
        "next_cursor": str(next_offset) if has_more else None,
    }


def validate_invoice_route(
    api_response: dict[str, Any],
    invoice_register: dict[str, dict[str, Any]],
    caller_scopes: set[str],
) -> dict[str, Any]:
    choices = api_response.get("choices") or []
    if not choices:
        return {"action": "error", "reason": "missing_choices", "record": None}
    choice = choices[0]
    if choice.get("finish_reason") != "stop":
        return {"action": "review", "reason": f"incomplete:{choice.get('finish_reason')}", "record": None}
    message = choice.get("message") or {}
    if message.get("refusal"):
        return {"action": "review", "reason": "model_refusal", "record": None}
    raw_content = message.get("content")
    if not isinstance(raw_content, str):
        return {"action": "review", "reason": "missing_content", "record": None}
    try:
        record = json.loads(raw_content)
    except json.JSONDecodeError:
        return {"action": "review", "reason": "invalid_json", "record": None}

    expected_keys = {"invoice_id", "amount_cents", "route"}
    if not isinstance(record, dict) or set(record.keys()) != expected_keys:
        return {"action": "review", "reason": "schema_keys_mismatch", "record": None}
    if not isinstance(record["invoice_id"], str):
        return {"action": "review", "reason": "invalid_invoice_id", "record": None}
    amt = record["amount_cents"]
    if type(amt) is not int or amt <= 0:
        return {"action": "review", "reason": "invalid_amount_cents", "record": None}
    if record["route"] not in {"accounts", "review"}:
        return {"action": "review", "reason": "invalid_route", "record": None}

    entry = invoice_register.get(record["invoice_id"])
    if entry is None:
        return {"action": "review", "reason": "unknown_invoice", "record": None}
    if amt != entry["expected_cents"]:
        return {"action": "review", "reason": "amount_mismatch", "record": None}
    if record["route"] == "accounts":
        if "invoice:route" not in caller_scopes:
            return {"action": "review", "reason": "unauthorized_scope", "record": None}
        if entry["already_routed"]:
            return {"action": "review", "reason": "already_routed", "record": None}
        return {"action": "queue", "reason": "validated", "record": record}
    return {"action": "review", "reason": "model_flagged_review", "record": record}


def run_tests() -> None:
    # Tool design: scoping, redaction, pagination, invalid cursor
    p1 = search_orders("CUST-7", category="jacket", color="blue", page_size=2)
    assert p1["status"] == "ok" and p1["total_matches"] == 3 and p1["has_more"] is True
    assert len(p1["items"]) == 2 and p1["next_cursor"] == "2"
    assert all("warehouse_bin" not in item and "cost_cents" not in item for item in p1["items"])
    assert all(item["order_id"] != "ORD-4104" for item in p1["items"])  # CUST-9 never leaks

    p2 = search_orders("CUST-7", category="jacket", color="blue", cursor=p1["next_cursor"], page_size=2)
    assert p2["status"] == "ok" and p2["has_more"] is False and p2["next_cursor"] is None
    assert [i["order_id"] for i in p2["items"]] == ["ORD-4105"]

    bad_cursor = search_orders("CUST-7", cursor="abc")
    assert bad_cursor["status"] == "error" and bad_cursor["retryable"] is False

    # Structured outputs: all 5 gates
    def wrap(content, finish_reason="stop", refusal=None):
        return {"choices": [{"finish_reason": finish_reason, "message": {"content": content, "refusal": refusal}}]}

    valid = json.dumps({"invoice_id": "INV-9081", "amount_cents": 12850, "route": "accounts"})
    assert validate_invoice_route(wrap(valid), INVOICE_REGISTER, {"invoice:route"})["action"] == "queue"
    assert validate_invoice_route(wrap(valid, finish_reason="length"), INVOICE_REGISTER, {"invoice:route"})["action"] == "review"
    assert validate_invoice_route(wrap(None, refusal="Refused"), INVOICE_REGISTER, {"invoice:route"})["reason"] == "model_refusal"
    bool_amt = json.dumps({"invoice_id": "INV-9081", "amount_cents": True, "route": "accounts"})
    assert validate_invoice_route(wrap(bool_amt), INVOICE_REGISTER, {"invoice:route"})["reason"] == "invalid_amount_cents"
    wrong_amt = json.dumps({"invoice_id": "INV-9081", "amount_cents": 12800, "route": "accounts"})
    assert validate_invoice_route(wrap(wrong_amt), INVOICE_REGISTER, {"invoice:route"})["reason"] == "amount_mismatch"
    assert validate_invoice_route(wrap(valid), INVOICE_REGISTER, {"invoice:read"})["reason"] == "unauthorized_scope"
    dup = json.dumps({"invoice_id": "INV-9082", "amount_cents": 4900, "route": "accounts"})
    assert validate_invoice_route(wrap(dup), INVOICE_REGISTER, {"invoice:route"})["reason"] == "already_routed"
    print("PASS: Module 01 assertions (14/14)")


if __name__ == "__main__":
    run_tests()
