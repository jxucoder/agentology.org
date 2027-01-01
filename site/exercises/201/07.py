"""Agentology 201, exercise 7. Observability traces and cost attribution.

Offline reference solution with fictional data. Run with Python 3.11+.
Read run_tests first. Predict the outcomes, then add a failing case of your own.
"""

from typing import Any

# Illustrative fictional pricing (NOT live provider prices)
FICTIONAL_PRICES = {
    "input_per_1k": 0.003,
    "cache_read_per_1k": 0.0003,
    "output_per_1k": 0.015,
}

SLOW_TRACE_SPANS: list[dict[str, Any]] = [
    {"span_id": "s0", "parent_id": None, "name": "gen_ai.invoke_agent", "duration_ms": 14800, "status": "ok", "attributes": {}},
    {"span_id": "s1", "parent_id": "s0", "name": "gen_ai.client.inference", "duration_ms": 1100, "status": "ok",
     "attributes": {"input_tokens": 1000, "cache_read_tokens": 2000, "output_tokens": 120}},
    {"span_id": "s2", "parent_id": "s0", "name": "gen_ai.execute_tool", "duration_ms": 6000, "status": "error",
     "attributes": {"tool": "get_invoice", "attempt": 1, "error.type": "timeout"}},
    {"span_id": "s3", "parent_id": "s0", "name": "gen_ai.execute_tool", "duration_ms": 6000, "status": "error",
     "attributes": {"tool": "get_invoice", "attempt": 2, "error.type": "timeout"}},
    {"span_id": "s4", "parent_id": "s0", "name": "gen_ai.execute_tool", "duration_ms": 500, "status": "ok",
     "attributes": {"tool": "get_invoice", "attempt": 3}},
    {"span_id": "s5", "parent_id": "s0", "name": "gen_ai.client.inference", "duration_ms": 1200, "status": "ok",
     "attributes": {"input_tokens": 1200, "cache_read_tokens": 2000, "output_tokens": 180}},
]


FORBIDDEN_CONTENT_KEYS = {"gen_ai.input.messages", "gen_ai.output.messages", "raw_invoice_text"}


def analyze_trace(spans: list[dict[str, Any]], unit_prices: dict[str, float]) -> dict[str, Any]:
    roots = [s for s in spans if s["parent_id"] is None]
    root_ms = sum(s["duration_ms"] for s in roots)
    tool_ms = sum(s["duration_ms"] for s in spans if s["name"] == "gen_ai.execute_tool")
    inference_ms = sum(s["duration_ms"] for s in spans if s["name"] == "gen_ai.client.inference")
    failed_tool_spans = [
        s["span_id"] for s in spans if s["name"] == "gen_ai.execute_tool" and s["status"] == "error"
    ]
    pii_leak_spans = [
        s["span_id"] for s in spans if any(k in s.get("attributes", {}) for k in FORBIDDEN_CONTENT_KEYS)
    ]

    total_uncached_in = 0
    total_cache_read = 0
    total_out = 0
    for s in spans:
        if s["name"] == "gen_ai.client.inference":
            a = s.get("attributes", {})
            total_uncached_in += int(a.get("input_tokens", 0))
            total_cache_read += int(a.get("cache_read_tokens", 0))
            total_out += int(a.get("output_tokens", 0))

    cost_usd = (
        (total_uncached_in / 1000.0) * unit_prices["input_per_1k"]
        + (total_cache_read / 1000.0) * unit_prices["cache_read_per_1k"]
        + (total_out / 1000.0) * unit_prices["output_per_1k"]
    )
    bottleneck = "tool" if tool_ms >= inference_ms else "inference"
    return {
        "root_ms": root_ms,
        "tool_ms": tool_ms,
        "inference_ms": inference_ms,
        "orchestration_ms": max(0, root_ms - tool_ms - inference_ms),
        "failed_tool_spans": failed_tool_spans,
        "total_uncached_in": total_uncached_in,
        "total_cache_read": total_cache_read,
        "total_out": total_out,
        "cost_usd": round(cost_usd, 6),
        "bottleneck": bottleneck,
        "pii_leak_spans": pii_leak_spans,
    }


def can_afford_next_call(
    budget_usd: float,
    spent_usd: float,
    est_next_call_usd: float,
    final_answer_reserve_usd: float,
) -> dict[str, Any]:
    remaining_after = round(budget_usd - spent_usd - est_next_call_usd, 6)
    if remaining_after < final_answer_reserve_usd:
        return {
            "allow": False,
            "remaining_after_call": remaining_after,
            "reason": "would_exhaust_final_answer_reserve",
        }
    return {
        "allow": True,
        "remaining_after_call": remaining_after,
        "reason": "within_budget_with_reserve",
    }


def run_tests() -> None:
    res = analyze_trace(SLOW_TRACE_SPANS, FICTIONAL_PRICES)
    assert res["root_ms"] == 14800
    assert res["tool_ms"] == 12500
    assert res["inference_ms"] == 2300
    assert res["orchestration_ms"] == 0
    assert res["failed_tool_spans"] == ["s2", "s3"]
    assert res["bottleneck"] == "tool"
    assert res["pii_leak_spans"] == []
    # Expected fictional cost: (2200/1000)*0.003 + (4000/1000)*0.0003 + (300/1000)*0.015 = 0.0066 + 0.0012 + 0.0045 = 0.0123
    assert res["cost_usd"] == 0.0123

    # PII detection catches accidental raw payload capture
    leaky = SLOW_TRACE_SPANS + [{"span_id": "s9", "parent_id": "s0", "name": "gen_ai.client.inference",
                                  "duration_ms": 100, "status": "ok", "attributes": {"gen_ai.input.messages": "SSN..."}}]
    assert analyze_trace(leaky, FICTIONAL_PRICES)["pii_leak_spans"] == ["s9"]

    # Budget reserve gate blocks extra call that would starve final answer
    assert can_afford_next_call(0.10, 0.08, 0.01, 0.015)["allow"] is False
    assert can_afford_next_call(0.10, 0.06, 0.01, 0.015)["allow"] is True

    print("PASS: Module 07 assertions (11/11)")


if __name__ == "__main__":
    run_tests()
