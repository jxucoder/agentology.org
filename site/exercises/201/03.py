"""Agentology 201, exercise 3. Control flow and routing tradeoffs.

Offline reference solution with fictional data. Run with Python 3.11+.
Read run_tests first. Predict the outcomes, then add a failing case of your own.
"""

from typing import Any, Callable


def dispatch_request(
    message: dict[str, Any],
    classify_fn: Callable[[dict[str, Any], set[str]], dict[str, Any]],
    handlers: dict[str, Callable[[dict[str, Any]], dict[str, Any]]],
    min_confidence: float = 0.70,
    max_reroutes: int = 1,
) -> dict[str, Any]:
    route_log: list[dict[str, Any]] = []
    visited: set[str] = set()

    decision = classify_fn(message, visited)
    intents = list(dict.fromkeys(decision.get("intents") or []))
    confidence = float(decision.get("confidence", 0.0))
    route_log.append({"event": "classify", "intents": intents, "confidence": confidence})

    if not intents or confidence < min_confidence:
        route_log.append({"event": "clarify", "reason": "low_confidence_or_empty"})
        return {"status": "clarify", "route_log": route_log, "responses": [], "reroutes": 0}

    if any(name not in handlers for name in intents):
        route_log.append({"event": "escalate", "reason": "unknown_intent"})
        return {"status": "escalate", "reason": "unknown_intent", "route_log": route_log, "responses": [], "reroutes": 0}

    if len(intents) > 1:
        responses = []
        for name in sorted(intents):
            route_log.append({"event": "split_dispatch", "route": name})
            res = handlers[name](message)
            responses.append({"route": name, "result": res})
        return {"status": "split", "route_log": route_log, "responses": responses, "reroutes": 0}

    current = intents[0]
    reroutes = 0
    while True:
        visited.add(current)
        route_log.append({"event": "dispatch", "route": current})
        res = handlers[current](message)
        if res.get("ok"):
            return {
                "status": "resolved",
                "final_route": current,
                "route_log": route_log,
                "responses": [{"route": current, "result": res}],
                "reroutes": reroutes,
            }

        target = res.get("bounce_to")
        route_log.append({"event": "bounce", "from": current, "to": target, "reason": res.get("reason")})
        if not target or target not in handlers or target in visited or reroutes >= max_reroutes:
            route_log.append({"event": "escalate", "reason": "reroute_limit_or_cycle"})
            return {
                "status": "escalate",
                "reason": "reroute_limit_or_cycle",
                "route_log": route_log,
                "responses": [],
                "reroutes": reroutes,
            }
        reroutes += 1
        current = target


def run_tests() -> None:
    def make_handlers():
        return {
            "delivery": lambda m: (
                {"ok": False, "bounce_to": "billing", "reason": "duplicate_charge"}
                if m.get("case") in {"bounce_once", "cycle"}
                else {"ok": True, "reply": "Split shipment confirmed."}
            ),
            "billing": lambda m: (
                {"ok": False, "bounce_to": "delivery", "reason": "two_parcels"}
                if m.get("case") == "cycle"
                else {"ok": True, "reply": "Checking charge ledger."}
            ),
            "account": lambda m: {"ok": True, "reply": "Account verified."},
        }

    handlers = make_handlers()

    # 1. Low confidence -> clarify (no dispatch)
    r_low = dispatch_request({"id": "1"}, lambda m, ex: {"intents": ["delivery"], "confidence": 0.42}, handlers)
    assert r_low["status"] == "clarify" and r_low["responses"] == []

    # 2. Dual-intent -> split (neither dropped)
    r_split = dispatch_request({"id": "2", "case": "dual"}, lambda m, ex: {"intents": ["delivery", "billing"], "confidence": 0.91}, handlers)
    assert r_split["status"] == "split" and {x["route"] for x in r_split["responses"]} == {"delivery", "billing"}

    # 3. Single bounce-back -> rerouted once and resolved
    r_bounce = dispatch_request({"id": "3", "case": "bounce_once"}, lambda m, ex: {"intents": ["delivery"], "confidence": 0.88}, handlers)
    assert r_bounce["status"] == "resolved" and r_bounce["final_route"] == "billing" and r_bounce["reroutes"] == 1

    # 4. Mutual cycle -> halted cleanly via visited set + escalate
    r_cycle = dispatch_request({"id": "4", "case": "cycle"}, lambda m, ex: {"intents": ["delivery"], "confidence": 0.85}, handlers, max_reroutes=5)
    assert r_cycle["status"] == "escalate" and r_cycle["reason"] == "reroute_limit_or_cycle"
    assert r_cycle["reroutes"] == 1  # Stops on cycle even when max_reroutes=5!

    # 5. Unknown intent -> escalate
    r_unk = dispatch_request({"id": "5"}, lambda m, ex: {"intents": ["legal"], "confidence": 0.95}, handlers)
    assert r_unk["status"] == "escalate" and r_unk["reason"] == "unknown_intent"

    print("PASS: Module 03 assertions (6/6)")


if __name__ == "__main__":
    run_tests()
