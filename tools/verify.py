"""Run the portfolio browser checks against a separately started local build.

python3 tools/verify.py --list
python3 tools/verify.py --jobs 2
python3 tools/verify.py webkit-gallery chromium-entry a11y
"""
import argparse
import os
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ENGINES = ('webkit', 'chromium', 'firefox')
SHARED = ('journey', 'responsive', 'expanded', 'position', 'desk', 'details',
          'continuity', 'finder', 'runs', 'cards', 'covers', 'gallery', 'inspection')
CHROMIUM = ('browser', 'a11y', 'recovery', 'zoom', 'fallback', 'timeline')
SERIAL = ('entry', 'performance', 'travel', 'stress')


def checks():
    yield 'delivery', ['node', 'tests/delivery.mjs'], True
    for name in (*SHARED, *CHROMIUM, *SERIAL):
        shared = name in SHARED or name == 'entry'
        for browser in ENGINES if shared else (None,):
            command = [sys.executable, '-u', 'tests/'+name+'.py']
            if browser:
                command.append(browser)
            yield (browser+'-' if browser else '')+name, command, name in SERIAL


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('checks', nargs='*', help='Only run these checks')
    parser.add_argument('--list', action='store_true', help='List the available checks')
    parser.add_argument('--logs', type=Path, default=ROOT/'test-results')
    parser.add_argument('--jobs', type=int, choices=(1, 2), default=1,
                        help='Run up to two functional checks together. Timing checks always run alone.')
    args = parser.parse_args()
    known = {name for name, _, _ in checks()}
    if args.list:
        print(*sorted(known), sep='\n')
        return 0
    missing = set(args.checks) - known
    if missing:
        parser.error('Unknown checks: ' + ', '.join(sorted(missing)))
    wanted = set(args.checks) or known
    logs = args.logs.resolve()
    logs.mkdir(parents=True, exist_ok=True)
    summary = logs/'summary.log'
    summary.write_text('')
    failures = []

    def run(name, command):
        start = time.monotonic()
        with (logs/(name+'.log')).open('w') as out:
            code = subprocess.run(command, stdout=out, stderr=subprocess.STDOUT, cwd=ROOT).returncode
        return name, code, round(time.monotonic()-start)

    def record(result):
        name, code, seconds = result
        print('FAIL' if code else 'PASS', name, str(seconds)+'s', flush=True)
        with summary.open('a') as out:
            print(name, code, str(seconds)+'s', file=out)
        if code:
            failures.append(name)

    print('Testing', os.getenv('TEST_URL', 'http://127.0.0.1:3000/'), flush=True)
    pending = []
    with ThreadPoolExecutor(max_workers=args.jobs) as pool:
        for name, command, isolated in checks():
            if name not in wanted:
                continue
            if isolated:
                for job in as_completed(pending):
                    record(job.result())
                pending.clear()
                record(run(name, command))
            else:
                pending.append(pool.submit(run, name, command))
        for job in as_completed(pending):
            record(job.result())
    print('Passed', len(wanted)-len(failures), 'of', len(wanted))
    if failures:
        print('Failed checks:', *failures)
        print('See', logs)
    return int(bool(failures))


if __name__ == '__main__':
    sys.exit(main())
