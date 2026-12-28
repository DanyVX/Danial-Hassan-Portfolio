"""Layout checks with Python Playwright. Start a local server before this script.

python3 tests/responsive.py chromium firefox webkit
Set TEST_URL for a different port or SCREENSHOTS to save full-size captures.
"""
import os
import shutil
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

URL = os.environ.get('TEST_URL', 'http://127.0.0.1:3000/')
sizes = [(320, 568), (360, 640), (375, 667), (390, 844), (412, 915), (430, 932), (568, 320), (844, 390),
         (768, 1024), (815, 786), (820, 1180), (1024, 1366), (1024, 768), (1280, 720), (1366, 768),
         (1440, 900), (1536, 864), (1920, 1080), (2560, 1080)]

checks = """(atMap) => {
  const issues = []
  const q = selector => document.querySelector(selector)
  const box = el => el.getBoundingClientRect()
  const view = document.documentElement
  const inside = (selector, vertical=false) => {
    const nodes = document.querySelectorAll(selector)
    if (!nodes.length) issues.push(selector + ' missing')
    nodes.forEach(el => {
      const r = box(el)
      if (r.width < 1 || r.height < 1 || r.x < -1 || r.right > view.clientWidth + 1 ||
        vertical && (r.y < -1 || r.bottom > innerHeight + 1))
        issues.push(selector + ' out of bounds ' + [r.x, r.y, r.right, r.bottom].map(Math.round))
    })
  }
  function separate(selector) {
    const els = Array.from(document.querySelectorAll(selector))
    els.forEach((el, i) => {
      const a = box(el)
      for (const other of els.slice(i+1)) {
        const b = box(other)
        if (Math.min(a.right,b.right)-Math.max(a.x,b.x) > 1 &&
          Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y) > 1)
          issues.push(el.className+' overlaps '+other.className)
      }
    })
  }
  if (view.scrollWidth > view.clientWidth+1)
    issues.push('horizontal scroll by ' + (view.scrollWidth-view.clientWidth))
  if (atMap) {
    if (q('.map-view').inert) issues.push('inactive map')
    if (document.querySelectorAll('.map-label').length !== 4) issues.push('missing project')
    for (const s of ['.map-label','.map-top h2','.map-top .outline','.map-buttons']) inside(s,true)
    separate('.pin, .map-top h2, .map-top .outline, .map-buttons, .header')
    for (const pin of document.querySelectorAll('.pin')) {
      const r = box(pin)
      const hit = document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
      if (!pin.contains(hit)) issues.push('unreachable link ' + pin.textContent.trim())
    }
  } else {
    if (q('.intro').inert) issues.push('inactive home')
    for (const s of ['.identity','.top-cv','.title','.intro-actions a','.role','.socials','.modes'])
      inside(s,true)
    for (const s of ['.project-row','.row-copy','.headline','.satellite:not([hidden])','.mail-out','.copy-mail','.return','.foot-links','.fixtures','.run','.story-inner','.failure-copy .story-line','.revision-log','.portrait', '.skill-space'])
      inside(s)
    inside('.intro-description',true)
    separate('.intro-actions a, .title, .intro-description, .lower, .role, .header')
    separate('.satellite:not([hidden])')
    separate('.mail-out, .copy-mail, .return, .foot-links, .peek, .lost-cap')
    const filters=document.querySelectorAll('[data-discipline]')
    for (const f of [...filters,filters[0]]) {
      f.click()
      inside('.satellite:not([hidden])')
      separate('.satellite:not([hidden])')
      if(document.querySelectorAll('.satellite:not([hidden])').length!==8)issues.push('missing satellites')
    }
    separate('.role, .title')
    separate('.row-copy, .row-arrow')
    if (!q('video').paused) issues.push('title moving under reduced motion')
  }
  return issues
}"""

def test(p, name):
    opts = {'executable_path': shutil.which('chromium')} if name == 'chromium' else {}
    browser = getattr(p, name).launch(**opts)
    page = browser.new_page(reduced_motion='reduce')
    page.set_default_timeout(12000)
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('response', lambda res: errors.append(f'{res.status} {res.url}') if res.status >= 400 else None)
    print(name, browser.version, flush=True)
    page.goto(URL + '?render=canvas')
    page.wait_for_selector('.world.gl')
    page.evaluate('document.fonts.ready')
    for w, h in sizes:
        page.set_viewport_size({'width': w, 'height': h})
        for at_map in [False, True]:
            state = 'map' if at_map else 'home'
            page.evaluate('(map)=>scrollTo(0,map ? document.getElementById("map").offsetTop : 0)', at_map)
            page.wait_for_function('map => map === !document.querySelector(".map-view").inert', arg=at_map)
            page.evaluate("new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))))")
            failures = page.evaluate(checks, at_map)
            if os.environ.get('SCREENSHOTS'):
                dest = Path(os.environ['SCREENSHOTS'])
                dest.mkdir(parents=True, exist_ok=True)
                page.screenshot(path=dest / f'{name}-{w}-{state}.jpg', quality=92)
            if failures:
                errors.extend(f'{name} {w}×{h} {state} {e}' for e in failures)
                print(f'FAIL {w}×{h} {state}', failures, flush=True)
        print(f'Checked {w}×{h}', flush=True)
    browser.close()
    if not errors:
        print(f'PASS {name} layout checks at {len(sizes)} sizes', flush=True)
    return errors

if __name__ == '__main__':
    problems = []
    with sync_playwright() as playwright:
        for engine in sys.argv[1:] or ['chromium']:
            problems += test(playwright, engine)
    if problems:
        raise AssertionError('\n'.join(problems))
