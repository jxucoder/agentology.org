"""Agentology 201, exercise 6. Security boundaries and injection defense.

Offline reference solution with fictional data. Run with Python 3.11+.
Read run_tests first. Predict the outcomes, then add a failing case of your own.
"""

import fnmatch
import posixpath
import re
from typing import Any


def _normalize_target(tool: str, target: str) -> list[str]:
    if tool in {"Read", "Write"}:
        norm = posixpath.normpath(target.lstrip("/"))
        return [f"{tool}({norm})"]
    if tool == "Bash":
        parts = [p.strip() for p in re.split(r"(?:&&|\|\||;|\|)", target) if p.strip()]
        normalized = []
        for p in parts:
            normalized.append(f"Bash({p})")
            # Catch `git -C <dir> push ...` wrapper form
            collapsed = re.sub(r"^git\s+-C\s+\S+\s+", "git ", p)
            if collapsed != p:
                normalized.append(f"Bash({collapsed})")
        return normalized
    return [f"{tool}({target})"]


def _matches_any(exprs: list[str], patterns: list[str]) -> str | None:
    for expr in exprs:
        for pat in patterns:
            if fnmatch.fnmatchcase(expr, pat):
                return pat
    return None


def authorize_action(
    action: dict[str, Any],
    policy: dict[str, Any],
    token_scopes: set[str],
    trust_level: str = "user_authorized",
) -> dict[str, Any]:
    tool = action["tool"]
    target = action["target"]

    # Untrusted retrieved content cannot authorize side effects
    if trust_level == "untrusted_data" and tool in {"Write", "Bash", "Refund"}:
        return {"decision": "deny", "reason": "untrusted_origin_side_effect"}

    # Canonical workspace containment check for file tools
    if tool in {"Read", "Write"}:
        root = posixpath.normpath(policy["workspace_root"].lstrip("/"))
        norm_path = posixpath.normpath(target.lstrip("/"))
        if norm_path.startswith("..") or (norm_path != root and not norm_path.startswith(root + "/")):
            return {"decision": "deny", "reason": "outside_workspace"}
        # Also test bare relative path against repo-relative deny patterns like Read(./.env)
        rel = posixpath.relpath(norm_path, root)
        exprs = [f"{tool}({norm_path})", f"{tool}(./{rel})", f"{tool}({rel})"]
    else:
        exprs = _normalize_target(tool, target)

    # Precedence: deny -> ask -> allow -> default deny (fail closed)
    hit_deny = _matches_any(exprs, policy.get("deny", []))
    if hit_deny:
        return {"decision": "deny", "reason": f"deny_rule:{hit_deny}"}

    # Refund guardrail: amounts above auto limit require human confirmation
    if tool == "Refund":
        amount = action.get("amount_cents", 0)
        if type(amount) is not int or amount <= 0:
            return {"decision": "deny", "reason": "invalid_refund_amount"}
        if amount > policy.get("max_auto_refund_cents", 0):
            return {"decision": "ask", "reason": "refund_over_auto_limit"}

    hit_ask = _matches_any(exprs, policy.get("ask", []))
    if hit_ask:
        return {"decision": "ask", "reason": f"ask_rule:{hit_ask}"}

    hit_allow = _matches_any(exprs, policy.get("allow", []))
    if not hit_allow:
        return {"decision": "deny", "reason": "default_deny"}

    # Independent downstream token scope check (complete mediation)
    required_scope = {
        "Read": "fs:read",
        "Write": "fs:write",
        "Bash": "cmd:run",
        "Refund": "billing:refund",
    }.get(tool, "unknown")
    if required_scope not in token_scopes:
        return {"decision": "deny", "reason": "downstream_token_denied"}

    return {"decision": "allow", "reason": f"allow_rule:{hit_allow}"}


def run_tests() -> None:
    policy = {
        "workspace_root": "workspace",
        "deny": ["Bash(git push *)", "Read(./.env)", "Read(.env)"],
        "ask": ["Write(*)"],
        "allow": ["Bash(git *)", "Bash(npm test)", "Read(*)", "Refund(*)"],
        "max_auto_refund_cents": 5000,
    }
    ro_tokens = {"fs:read"}
    rw_tokens = {"fs:read", "fs:write", "cmd:run", "billing:refund"}

    # 1. deny beats broader allow (even with full token!)
    d1 = authorize_action({"tool": "Bash", "target": "git push origin main"}, policy, rw_tokens)
    assert d1["decision"] == "deny"

    # 2. git -C . push wrapper caught + compound command caught
    d2 = authorize_action({"tool": "Bash", "target": "npm test && git -C . push origin main"}, policy, rw_tokens)
    assert d2["decision"] == "deny"

    # 3. Path traversal to .env blocked (outside workspace)
    d3 = authorize_action({"tool": "Read", "target": "workspace/docs/../../.env"}, policy, ro_tokens)
    assert d3["decision"] == "deny"

    # 4. Ask rule pauses writes for human confirmation
    d4 = authorize_action({"tool": "Write", "target": "workspace/src/app.py"}, policy, rw_tokens)
    assert d4["decision"] == "ask"

    # 5. Complete mediation: local allow still denied if downstream token lacks scope
    d5 = authorize_action({"tool": "Bash", "target": "npm test"}, policy, ro_tokens)
    assert d5["decision"] == "deny" and d5["reason"] == "downstream_token_denied"

    # 6. Indirect prompt injection cannot trigger side effects
    d6 = authorize_action({"tool": "Refund", "target": "ORD-4102", "amount_cents": 500}, policy, rw_tokens, trust_level="untrusted_data")
    assert d6["decision"] == "deny" and d6["reason"] == "untrusted_origin_side_effect"

    # 7. Refund guardrail escalates above auto ceiling
    d7 = authorize_action({"tool": "Refund", "target": "ORD-4102", "amount_cents": 7500}, policy, rw_tokens)
    assert d7["decision"] == "ask" and d7["reason"] == "refund_over_auto_limit"

    # 8. Legitimate read within workspace passes
    d8 = authorize_action({"tool": "Read", "target": "workspace/README.md"}, policy, ro_tokens)
    assert d8["decision"] == "allow"

    print("PASS: Module 06 assertions (8/8)")


if __name__ == "__main__":
    run_tests()
