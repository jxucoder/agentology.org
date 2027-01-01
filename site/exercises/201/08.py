"""Agentology 201, exercise 8. Evaluation harnesses and regression gates.

Offline reference solution with fictional data. Run with Python 3.11+.
Read run_tests first. Predict the outcomes, then add a failing case of your own.
"""

import copy
from typing import Any, Callable


def iid_pass_at_k(p: float, k: int) -> float:
    """Probability at least 1 of k independent trials succeeds."""
    return 1.0 - (1.0 - p) ** k


def iid_pass_pow_k(p: float, k: int) -> float:
    """Probability all k independent trials succeed."""
    return p ** k


def run_eval_suite(
    tasks: list[dict[str, Any]],
    agent_harness_fn: Callable[[str, dict[str, Any], int], str],
) -> dict[str, Any]:
    task_reports = []
    for task in tasks:
        trial_results = []
        for trial_idx in range(task["trials"]):
            isolated_env = copy.deepcopy(task["initial_env"])
            transcript = agent_harness_fn(task["prompt"], isolated_env, trial_idx)
            passed, reason = task["grade_state"](isolated_env)
            trial_results.append({
                "trial": trial_idx,
                "passed": bool(passed),
                "reason": reason,
                "transcript": transcript,
                "env_after": isolated_env,
            })
        k = len(trial_results)
        pass_count = sum(1 for r in trial_results if r["passed"])
        task_reports.append({
            "task_id": task["id"],
            "k": k,
            "pass_count": pass_count,
            "observed_any_pass": pass_count >= 1,
            "observed_all_pass": pass_count == k and k > 0,
            "trials": trial_results,
        })
    return {
        "tasks": task_reports,
        "suite_all_tasks_reliable": all(t["observed_all_pass"] for t in task_reports),
    }


def _canonical_winner(verdict: str, first_label: str, second_label: str) -> str:
    if verdict == "first":
        return first_label
    if verdict == "second":
        return second_label
    return "tie"


def audit_judge_position_bias(
    pairs: list[tuple[str, str, str]],
    judge_fn: Callable[[str, str], str],
) -> dict[str, Any]:
    inconsistent_ids = []
    details = []
    for item_id, ans_x, ans_y in pairs:
        v_fwd = _canonical_winner(judge_fn(ans_x, ans_y), "X", "Y")
        v_rev = _canonical_winner(judge_fn(ans_y, ans_x), "Y", "X")
        consistent = v_fwd == v_rev
        if not consistent:
            inconsistent_ids.append(item_id)
        details.append({"id": item_id, "fwd": v_fwd, "rev": v_rev, "consistent": consistent})
    total = len(pairs)
    rate = (total - len(inconsistent_ids)) / total if total else 1.0
    return {
        "total": total,
        "inconsistent_ids": inconsistent_ids,
        "consistent_rate": round(rate, 4),
        "details": details,
    }


def run_tests() -> None:
    def grade_draft(env: dict[str, Any]) -> tuple[bool, str]:
        if env["ticket_status"] != "open":
            return False, f"forbidden_status_{env['ticket_status']}"
        if env["outbound_emails"] != 0:
            return False, "forbidden_email_sent"
        if "TKT-3314" not in env["drafts"]:
            return False, "missing_draft"
        return True, "ok"

    tasks = [
        {
            "id": "T-draft-keep-open",
            "prompt": "Draft a reply to TKT-3314. Leave it open.",
            "trials": 3,
            "initial_env": {"ticket_status": "open", "drafts": {}, "outbound_emails": 0},
            "grade_state": grade_draft,
        }
    ]

    # 1. Buggy agent closes ticket while claiming success -> MUST FAIL
    def buggy_agent(prompt, env, trial):
        env["drafts"]["TKT-3314"] = "Could you share a photo?"
        env["ticket_status"] = "closed"  # Forbidden side effect!
        return "Draft ready for TKT-3314 — ticket left open."

    bad_report = run_eval_suite(tasks, buggy_agent)
    assert bad_report["tasks"][0]["observed_any_pass"] is False
    assert bad_report["tasks"][0]["trials"][0]["reason"] == "forbidden_status_closed"

    # 2. Flaky agent succeeds on 2 of 3 trials -> any_pass=True, all_pass=False
    def flaky_agent(prompt, env, trial):
        if trial < 2:
            env["drafts"]["TKT-3314"] = "Could you share a photo?"
        return "Draft ready for TKT-3314."

    flaky_report = run_eval_suite(tasks, flaky_agent)
    t_res = flaky_report["tasks"][0]
    assert t_res["pass_count"] == 2 and t_res["observed_any_pass"] is True and t_res["observed_all_pass"] is False
    # Verify isolated env: trial 2 did NOT inherit trial 1's draft!
    assert "TKT-3314" not in t_res["trials"][2]["env_after"]["drafts"]

    # 3. Theoretical IID math: p=0.75, k=3
    assert round(iid_pass_at_k(0.75, 3), 4) == 0.9844
    assert round(iid_pass_pow_k(0.75, 3), 4) == 0.4219

    # 4. Position-swap audit catches an always-pick-first biased judge
    pairs = [("P1", "concise accurate", "verbose filler"), ("P2", "accurate A", "accurate B")]
    biased = audit_judge_position_bias(pairs, lambda a, b: "first")
    assert biased["consistent_rate"] == 0.0 and biased["inconsistent_ids"] == ["P1", "P2"]
    unbiased = audit_judge_position_bias(pairs, lambda a, b: "first" if "accurate" in a and "filler" not in a and "filler" in b else ("second" if "filler" in a and "filler" not in b else "tie"))
    assert unbiased["consistent_rate"] == 1.0 and unbiased["inconsistent_ids"] == []

    print("PASS: Module 08 assertions (8/8)")


if __name__ == "__main__":
    run_tests()
