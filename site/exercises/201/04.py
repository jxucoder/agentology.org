"""Agentology 201, exercise 4. Multi agent coordination.

Offline reference solution with fictional data. Run with Python 3.11+.
Read run_tests first. Predict the outcomes, then add a failing case of your own.
"""

from typing import Any, Callable


ALLOWED_HANDOFF_KEYS = ("ticket_id", "summary", "verified_facts")


def integrate_worker_patches(
    assignments: dict[str, set[str]],
    worker_results: list[dict[str, Any]],
) -> dict[str, Any]:
    violations: list[dict[str, str]] = []
    owners: dict[str, str] = {}
    merged: dict[str, str] = {}
    retry_workers: list[str] = []

    for res in worker_results:
        worker = res["worker"]
        allowed = assignments.get(worker, set())
        touched = res.get("touched_files", {})
        for path, content in touched.items():
            if path not in allowed:
                violations.append({"worker": worker, "file": path, "kind": "out_of_scope"})
            elif path in owners and owners[path] != worker:
                violations.append({"worker": worker, "file": path, "kind": f"overlap_with:{owners[path]}"})
            else:
                owners[path] = worker
                merged[path] = content
        if not res.get("checks_ok", False):
            retry_workers.append(worker)

    if violations:
        return {"status": "conflict", "violations": violations, "retry_workers": [], "files": {}}
    if retry_workers:
        return {"status": "retry_subset", "violations": [], "retry_workers": sorted(retry_workers), "files": {}}
    return {"status": "integrated", "violations": [], "retry_workers": [], "files": merged}


def run_handoff_chain(
    start_agent: str,
    state: dict[str, Any],
    agents: dict[str, Callable[[dict[str, Any]], dict[str, Any]]],
    max_hops: int = 2,
) -> dict[str, Any]:
    shared = {k: state[k] for k in ALLOWED_HANDOFF_KEYS if k in state}
    shared["verified_facts"] = dict(shared.get("verified_facts", {}))
    trail: list[dict[str, Any]] = []
    visited: set[str] = set()
    current = start_agent
    hops = 0

    while True:
        if current not in agents:
            return {"status": "escalate", "reason": "unknown_agent", "hops": hops, "trail": trail}
        if current in visited:
            return {"status": "escalate", "reason": "handoff_cycle", "hops": hops, "trail": trail}
        visited.add(current)

        # Pass a defensive copy with only whitelisted keys
        payload = {"ticket_id": shared["ticket_id"], "summary": shared["summary"], "verified_facts": dict(shared["verified_facts"])}
        out = agents[current](payload)
        trail.append({"agent": current, "type": out["type"]})

        if out["type"] == "reply":
            return {"status": "resolved", "final_agent": current, "text": out["text"], "hops": hops, "trail": trail}
        if out["type"] != "handoff":
            return {"status": "escalate", "reason": "invalid_output", "hops": hops, "trail": trail}
        if hops >= max_hops:
            return {"status": "escalate", "reason": "max_hops_exceeded", "hops": hops, "trail": trail}

        shared["verified_facts"].update(out.get("facts_update", {}))
        hops += 1
        current = out["to"]


def run_tests() -> None:
    assignments = {"code": {"config.js"}, "tests": {"config.test.js"}, "docs": {"README.md"}}

    # 1. Clean integration
    ok = integrate_worker_patches(assignments, [
        {"worker": "code", "touched_files": {"config.js": "limit=20"}, "checks_ok": True},
        {"worker": "tests", "touched_files": {"config.test.js": "assert limit==20"}, "checks_ok": True},
        {"worker": "docs", "touched_files": {"README.md": "See limit"}, "checks_ok": True},
    ])
    assert ok["status"] == "integrated" and len(ok["files"]) == 3

    # 2. Only tests fail -> retry ONLY tests worker
    retry = integrate_worker_patches(assignments, [
        {"worker": "code", "touched_files": {"config.js": "limit=20"}, "checks_ok": True},
        {"worker": "tests", "touched_files": {"config.test.js": "assert max_len==20"}, "checks_ok": False},
    ])
    assert retry["status"] == "retry_subset" and retry["retry_workers"] == ["tests"]

    # 3. Docs worker edits config.js -> conflict halt
    conflict = integrate_worker_patches(assignments, [
        {"worker": "code", "touched_files": {"config.js": "limit=20"}, "checks_ok": True},
        {"worker": "docs", "touched_files": {"README.md": "ok", "config.js": "limit=10"}, "checks_ok": True},
    ])
    assert conflict["status"] == "conflict" and conflict["files"] == {}
    assert any(v["worker"] == "docs" and v["file"] == "config.js" for v in conflict["violations"])

    # 4. Handoff drops internal debug_scratch and enforces hop cap + cycle guard
    seen_keys = []
    agents = {
        "triage": lambda s: (seen_keys.append(set(s.keys())), {"type": "handoff", "to": "refund", "reason": "needs_credit", "facts_update": {"eligible": True}})[1],
        "refund": lambda s: {"type": "reply", "text": f"Eligible={s['verified_facts']['eligible']}"},
        "loop_a": lambda s: {"type": "handoff", "to": "loop_b", "reason": "unsure"},
        "loop_b": lambda s: {"type": "handoff", "to": "loop_a", "reason": "unsure"},
    }
    base_state = {"ticket_id": "TKT-90", "summary": "Damaged box", "verified_facts": {}, "debug_scratch": "INTERNAL_SECRET"}
    h_ok = run_handoff_chain("triage", base_state, agents, max_hops=2)
    assert h_ok["status"] == "resolved" and h_ok["hops"] == 1 and "debug_scratch" not in seen_keys[0]

    h_cycle = run_handoff_chain("loop_a", base_state, agents, max_hops=5)
    assert h_cycle["status"] == "escalate" and h_cycle["reason"] == "handoff_cycle"

    h_cap = run_handoff_chain("triage", base_state, agents, max_hops=0)
    assert h_cap["status"] == "escalate" and h_cap["reason"] == "max_hops_exceeded"

    print("PASS: Module 04 assertions (7/7)")


if __name__ == "__main__":
    run_tests()
