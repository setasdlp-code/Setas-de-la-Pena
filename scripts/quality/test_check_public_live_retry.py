#!/usr/bin/env python3
"""Offline proof that check_public_live retries a transient 404/5xx or stale page and still fails on a persistent one."""
import importlib.util
import urllib.error
from pathlib import Path

spec = importlib.util.spec_from_file_location('live', Path(__file__).with_name('check_public_live.py'))
live = importlib.util.module_from_spec(spec)
spec.loader.exec_module(live)


def flaky(statuses):
    calls = []

    def fetch(path):
        calls.append(path)
        status = statuses[min(len(calls), len(statuses)) - 1]
        return status, {}, b'', path
    return fetch, calls


waits = []
sleep = waits.append

fetch, calls = flaky([404, 404, 503, 200])
assert live.fetch_with_retry(fetch, 'a', 5, 15, sleep)[0] == 200 and len(calls) == 4 and waits == [15, 15, 15], 'transient 404/5xx must recover'

waits.clear()
fetch, calls = flaky([404])
assert live.fetch_with_retry(fetch, 'a', 5, 15, sleep)[0] == 404 and len(calls) == 5 and sum(waits) == 60, 'persistent 404 must be returned after 5 tries (~60 s)'

fetch, calls = flaky([200])
assert live.fetch_with_retry(fetch, 'a', 5, 15, sleep)[0] == 200 and len(calls) == 1, 'a 200 does not retry'

n = []
def broken(path):
    n.append(1)
    raise urllib.error.URLError('down')
try:
    live.fetch_with_retry(broken, 'a', 3, 0, sleep)
    raise SystemExit('persistent network error must raise')
except urllib.error.URLError:
    assert len(n) == 3

# The persistent 404 is still returned to check_file, whose assert (status == 200) fails the run.
status = live.fetch_with_retry(flaky([404])[0], 'a', 2, 0, sleep)[0]
try:
    assert status == 200, ('a', status)
    raise SystemExit('persistent 404 must fail')
except AssertionError:
    pass
# A 200 that still serves the previous deploy is retried; one that never updates is returned as is.
def serving(bodies):
    calls = []

    def fetch(path):
        calls.append(path)
        return 200, {}, bodies[min(len(calls), len(bodies)) - 1], path
    return fetch, calls


is_new = lambda body: body == b'new'
waits.clear()
fetch, calls = serving([b'old', b'old', b'new'])
assert live.fetch_with_retry(fetch, 'a', 5, 15, sleep, is_new)[2] == b'new' and len(calls) == 3 and waits == [15, 15], 'stale content must recover'

fetch, calls = serving([b'old'])
assert live.fetch_with_retry(fetch, 'a', 5, 15, sleep, is_new)[2] == b'old' and len(calls) == 5, 'persistent stale content must reach the SHA assert'

print('ok: transient 404 and stale content recover, persistent ones fail')
