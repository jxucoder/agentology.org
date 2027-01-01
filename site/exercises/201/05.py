"""Agentology 201, exercise 5. Failure handling idempotency and circuit breakers.

Offline reference solution with fictional data. Run with Python 3.11+.
Read run_tests first. Predict the outcomes, then add a failing case of your own.
"""

from typing import Any, Callable


class CircuitBreaker:
    def __init__(self, failure_threshold: int = 3, cooldown_s: float = 90.0, half_open_max_probes: int = 1):
        self.failure_threshold = failure_threshold
        self.cooldown_s = cooldown_s
        self.half_open_max_probes = half_open_max_probes
        self.state = "CLOSED"
        self.failures = 0
        self.opened_at = 0.0
        self.probes_in_flight = 0

    def allow_request(self, now_s: float) -> tuple[bool, str]:
        if self.state == "CLOSED":
            return True, "closed"
        if self.state == "OPEN":
            if now_s < self.opened_at + self.cooldown_s:
                return False, "circuit_open"
            self.state = "HALF_OPEN"
            self.probes_in_flight = 1
            return True, "half_open_probe"
        # HALF_OPEN
        if self.probes_in_flight < self.half_open_max_probes:
            self.probes_in_flight += 1
            return True, "half_open_probe"
        return False, "half_open_busy"

    def record_outcome(self, now_s: float, status_code: int) -> None:
        is_caller_4xx = 400 <= status_code < 500 and status_code != 429
        if is_caller_4xx:
            if self.state == "HALF_OPEN" and self.probes_in_flight > 0:
                self.probes_in_flight -= 1
            return
        if 200 <= status_code < 300:
            self.state = "CLOSED"
            self.failures = 0
            self.probes_in_flight = 0
            return
        # Transient fault: 0 (timeout), 429, or 5xx
        if self.state == "HALF_OPEN":
            self.state = "OPEN"
            self.opened_at = now_s
            self.probes_in_flight = 0
            return
        self.failures += 1
        if self.failures >= self.failure_threshold:
            self.state = "OPEN"
            self.opened_at = now_s
            self.probes_in_flight = 0


def call_with_policy(
    breaker: CircuitBreaker,
    operation_kind: str,
    idempotency_key: str,
    call_fn: Callable[[], int],
    lookup_existing_fn: Callable[[str], bool | None],
    now_s: float,
    max_attempts: int = 2,
) -> dict[str, Any]:
    attempts = 0
    while attempts < max_attempts:
        allowed, reason = breaker.allow_request(now_s)
        if not allowed:
            return {"status": "fallback", "reason": reason, "attempts": attempts}
        attempts += 1
        code = call_fn()
        breaker.record_outcome(now_s, code)
        if 200 <= code < 300:
            return {"status": "ok", "code": code, "attempts": attempts}
        if 400 <= code < 500 and code != 429:
            return {"status": "invalid_request", "code": code, "attempts": attempts}
        if operation_kind == "write" and code == 0:
            exists = lookup_existing_fn(idempotency_key)
            if exists is True:
                return {"status": "reconciled", "key": idempotency_key, "attempts": attempts}
            if exists is None:
                return {"status": "unknown_write", "key": idempotency_key, "attempts": attempts}
            # exists is False: confirmed absent; may retry if budget and breaker allow
    return {"status": "failed_exhausted", "attempts": attempts}


def run_tests() -> None:
    # 1. Caller 400 does NOT trip breaker
    cb = CircuitBreaker(failure_threshold=3, cooldown_s=90.0, half_open_max_probes=1)
    for _ in range(5):
        cb.record_outcome(1.0, 400)
    assert cb.state == "CLOSED" and cb.failures == 0

    # 2. Three 503s trip to OPEN; immediate calls fail fast
    for t in (10.0, 11.0, 12.0):
        cb.record_outcome(t, 503)
    assert cb.state == "OPEN"
    assert cb.allow_request(50.0) == (False, "circuit_open")

    # 3. After cooldown, 10 concurrent arrivals admit EXACTLY ONE Half-Open probe
    results = [cb.allow_request(102.0) for _ in range(10)]
    admitted = [r for r in results if r[0]]
    assert cb.state == "HALF_OPEN" and len(admitted) == 1
    assert sum(1 for ok, why in results if not ok and why == "half_open_busy") == 9

    # 4. Failed probe re-opens and restarts cooldown
    cb.record_outcome(103.0, 503)
    assert cb.state == "OPEN" and cb.allow_request(150.0) == (False, "circuit_open")

    # 5. Successful probe closes breaker
    assert cb.allow_request(193.0) == (True, "half_open_probe")
    cb.record_outcome(194.0, 200)
    assert cb.state == "CLOSED" and cb.failures == 0

    # 6. Retry aborts immediately on open circuit
    open_cb = CircuitBreaker(failure_threshold=1, cooldown_s=90.0)
    open_cb.record_outcome(0.0, 503)
    calls = 0
    def boom():
        nonlocal calls
        calls += 1
        return 503
    res_open = call_with_policy(open_cb, "read", "k1", boom, lambda k: False, now_s=5.0, max_attempts=3)
    assert res_open["status"] == "fallback" and calls == 0

    # 7. Non-idempotent write timeout reconciles without duplicate POST
    write_cb = CircuitBreaker(failure_threshold=3, cooldown_s=90.0)
    post_calls = 0
    def timeout_once():
        nonlocal post_calls
        post_calls += 1
        return 0
    res_write = call_with_policy(write_cb, "write", "SHIP-7720", timeout_once, lambda k: True, now_s=1.0, max_attempts=2)
    assert res_write["status"] == "reconciled" and post_calls == 1

    # 8. Unknown lookup halts safely without retrying write
    post_calls2 = 0
    def timeout_again():
        nonlocal post_calls2
        post_calls2 += 1
        return 0
    res_unk = call_with_policy(write_cb, "write", "SHIP-7721", timeout_again, lambda k: None, now_s=2.0, max_attempts=2)
    assert res_unk["status"] == "unknown_write" and post_calls2 == 1

    print("PASS: Module 05 assertions (11/11)")


if __name__ == "__main__":
    run_tests()
