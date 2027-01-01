"""Agentology 201, exercise 2. Context budgeting and prompt caching.

Offline reference solution with fictional data. Run with Python 3.11+.
Read run_tests first. Predict the outcomes, then add a failing case of your own.
"""

from typing import Any


def est_tokens(text: str) -> int:
    return max(1, len(text.split()))


def assemble_context(
    tools: str,
    system_static: str,
    policy_docs: str,
    history: list[dict[str, Any]],
    pinned_constraints: list[str],
    volatile_meta: str,
    token_budget: int,
    keep_last_obs: int = 1,
) -> dict[str, Any]:
    archive: dict[str, str] = {}
    tool_indices = [i for i, m in enumerate(history) if m["role"] == "tool"]
    keep_set = set(tool_indices[-keep_last_obs:]) if keep_last_obs > 0 else set()

    processed_history: list[dict[str, Any]] = []
    for i, msg in enumerate(history):
        if msg["role"] == "tool" and i not in keep_set:
            obs_id = msg["obs_id"]
            raw = msg["text"]
            archive[obs_id] = raw
            processed_history.append({
                "role": "tool",
                "obs_id": obs_id,
                "text": f"[MASKED obs_id={obs_id} chars={len(raw)}]",
            })
        else:
            processed_history.append(dict(msg))

    pinned_block = " | ".join(pinned_constraints)
    mandatory = [
        ("tools", tools),
        ("system_static", system_static),
        ("policy_docs", policy_docs),
        ("pinned_constraints", pinned_block),
        ("volatile_meta", volatile_meta),
    ]
    base_tokens = sum(est_tokens(txt) for _, txt in mandatory)
    if base_tokens > token_budget:
        raise ValueError("BUDGET_EXCEEDED_WITH_PINNED")

    remaining = token_budget - base_tokens
    kept_rev: list[dict[str, Any]] = []
    dropped_turns = 0
    for msg in reversed(processed_history):
        cost = est_tokens(msg["text"])
        if cost <= remaining:
            kept_rev.append(msg)
            remaining -= cost
        else:
            dropped_turns += 1
    kept_history = list(reversed(kept_rev))

    segments: list[tuple[str, str]] = [
        ("tools", tools),
        ("system_static", system_static),
        ("policy_docs", policy_docs),
        ("pinned_constraints", pinned_block),
    ]
    for msg in kept_history:
        key = f"hist:{msg.get('obs_id', msg['role'])}"
        segments.append((key, msg["text"]))
    segments.append(("volatile_meta", volatile_meta))

    return {
        "segments": segments,
        "archive": archive,
        "dropped_turns": dropped_turns,
        "total_tokens": sum(est_tokens(txt) for _, txt in segments),
        "pinned_preserved": all(c in pinned_block for c in pinned_constraints),
    }


def prefix_cache_tokens(
    prev_segments: list[tuple[str, str]],
    curr_segments: list[tuple[str, str]],
) -> dict[str, Any]:
    cached = 0
    first_diff = None
    for idx, (curr_k, curr_v) in enumerate(curr_segments):
        if idx < len(prev_segments) and prev_segments[idx] == (curr_k, curr_v):
            cached += est_tokens(curr_v)
        else:
            first_diff = curr_k
            break
    total = sum(est_tokens(v) for _, v in curr_segments)
    return {
        "cached_tokens": cached,
        "uncached_tokens": total - cached,
        "first_diff_key": first_diff,
    }


def run_tests() -> None:
    tools = "tool:get_order tool:check_hold"
    sys_static = "You advise support staff on returns. Do not issue refunds."
    policy = "Rule: Never refund an order that has an active chargeback hold."
    history = [
        {"role": "user", "text": "Can ORD-4102 be refunded?"},
        {"role": "tool", "obs_id": "obs-1", "text": "barcode " * 30 + "HOLD:chargeback"},
        {"role": "assistant", "text": "Checking latest carrier milestone."},
        {"role": "tool", "obs_id": "obs-2", "text": "milestone:delivered_2026-12-20"},
    ]
    pins = ["CONSTRAINT: ORD-4102 has HOLD:chargeback"]

    t1 = assemble_context(tools, sys_static, policy, history, pins, "ts=2026-12-29T10:00Z", token_budget=80, keep_last_obs=1)
    assert t1["pinned_preserved"] is True
    assert "obs-1" in t1["archive"] and "HOLD:chargeback" in t1["archive"]["obs-1"]
    assert all("barcode barcode barcode" not in txt for _, txt in t1["segments"])
    assert t1["segments"][-1][0] == "volatile_meta"

    # Turn 2 changes only volatile_meta (and keeps history prefix intact for this check)
    t2 = assemble_context(tools, sys_static, policy, history, pins, "ts=2026-12-29T10:01Z", token_budget=80, keep_last_obs=1)
    cache = prefix_cache_tokens(t1["segments"], t2["segments"])
    expected_prefix = sum(est_tokens(x) for x in (tools, sys_static, policy, " | ".join(pins)))
    assert cache["cached_tokens"] >= expected_prefix
    assert cache["first_diff_key"] == "volatile_meta"

    # Impossible budget raises instead of silently dropping pinned constraints
    try:
        assemble_context(tools, sys_static, policy, history, pins, "ts=now", token_budget=5)
        raise AssertionError("Expected ValueError for budget below pinned floor")
    except ValueError as exc:
        assert "BUDGET_EXCEEDED_WITH_PINNED" in str(exc)

    print("PASS: Module 02 assertions (7/7)")


if __name__ == "__main__":
    run_tests()
