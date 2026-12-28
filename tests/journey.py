"""Exercise the portfolio with real browser inputs, fragment navigation and deep links.

With npm start running, use python3 tests/journey.py chromium firefox webkit.
Pass fewer engine names to run only installed browsers.
"""
import os
import shutil
import sys
from playwright.sync_api import sync_playwright, expect

URL = os.environ.get('TEST_URL', 'http://127.0.0.1:3000/')
CASES = ('listjet', 'video', 'transformer', 'paybridge')


def visit(p, engine):
    opts = {'executable_path': shutil.which('chromium')} if engine == 'chromium' else {}
    browser = getattr(p, engine).launch(**opts)
    problems = []
    context = browser.new_context(viewport={'width': 1280, 'height': 800})
    page = context.new_page()
    page.set_default_timeout(9000)
    page.on('pageerror', lambda error: problems.append(str(error)))
    page.on('response', lambda r: problems.append(f'{r.status} {r.url}') if r.status >= 400 else None)
    q = page.locator
    key = page.keyboard
    page.goto(URL)
    page.wait_for_selector('html.is-ready')
    page.wait_for_selector('.world.gl')
    page.evaluate('document.fonts.ready')
    original = q('#letters path').first.get_attribute('d')
    box = q('.title').bounding_box()
    page.mouse.move(box['x'] + box['width']*.1, box['y'] + box['height']*.2)
    page.wait_for_function("d=>document.querySelector('#letters path').getAttribute('d')!==d", arg=original)
    page.mouse.move(7, 8)
    page.wait_for_function("d=>document.querySelector('#letters path').getAttribute('d')===d", arg=original)
    for k in ('d', 'h', 'Space'):
        if k == 'Space':
            q('.sculpture-target').focus()
        key.down(k)
        expect(q('.hold-copy')).to_have_text('Release')
        page.wait_for_function("parseFloat(document.querySelector('.sculpture-target').style.getPropertyValue('--gauge'))<93")
        key.up(k)
        expect(q('.hold-copy')).to_have_text('Press & hold')
    page.evaluate("scrollTo(0,document.getElementById('map').offsetTop*.5)")
    page.wait_for_function("getComputedStyle(document.querySelector('.fold-copy')).visibility==='visible' && [...document.querySelectorAll('#story-systems .set-word')].every(word=>Number(word.style.opacity)>.92)")
    page.evaluate('scrollTo(0,0)')
    page.wait_for_function("document.querySelector('.intro').style.opacity==='1'")
    q('.pause').click()
    q('.intro-actions .pill').click()
    expect(q('.map-view')).to_be_visible()
    first = q('.pin').first
    first.focus()
    before = first.bounding_box()['x']
    key.press('ArrowRight')
    page.wait_for_function("x=>Math.abs(document.querySelector('.pin').getBoundingClientRect().x-x)>1",arg=before)
    key.press('0')
    key.press('Enter')
    expect(q('#case-title')).to_have_text('ListJet.')
    q('.try-link').click()
    expect(q('#ex-cost')).to_be_focused()
    page.go_back()
    expect(q('#case')).to_be_hidden()
    expect(first).to_be_focused()
    page.go_forward()
    expect(q('#case-title')).to_have_text('ListJet.')
    page.reload()
    expect(q('#case-title')).to_have_text('ListJet.')
    key.press('Escape')
    expect(q('#case')).to_be_hidden()
    # After reloading a case the origin can differ between history engines.
    q('[data-route=work]').click()
    page.wait_for_function("Math.abs(document.getElementById('work').getBoundingClientRect().top)<4")
    q('.cover-hit').focus()
    key.press('ArrowRight')
    expect(q('.cover-hit')).to_have_attribute('data-case', 'video')
    key.press('ArrowLeft')
    expect(q('.cover-hit')).to_have_attribute('data-case', 'listjet')
    # Reuse the same tab across real navigations in both rendering paths.
    for render,slug in [(r,slug) for r in ('auto','canvas') for slug in CASES]:
        page.goto(URL + '?render=' + render + '&visit=' + slug + '#project/' + slug)
        page.wait_for_selector('#case[open]')
        expect(q('#case .example')).to_be_visible()
        q('#case .logic-toggle').click()
        expect(q('#logic-panel')).to_be_visible()
        expect(q('.evidence a')).to_have_attribute('target','_blank')
        key.press('Escape')
        expect(q('#case')).to_be_hidden()
        expect(q('.cover-hit')).to_have_attribute('data-case',slug)
    page.goto(URL + '?render=canvas#project/unknown')
    page.wait_for_function("location.hash==='#work'")
    expect(q('#case')).to_be_hidden()
    print('PASS',engine,'lettering, press, scroll reversal, pin navigation, history, four deep links in auto and forced Canvas')
    page.emulate_media(reduced_motion='reduce')
    page.wait_for_selector('html.paused')
    q('[data-route=lab]').click()
    q('#inspect-0').click()
    for i, label in enumerate(['Pinned base','backend/format.txt','frontend/format.txt','Integration candidate','contract.json','concord-review/demo']):
        if i:
            q('#inspect-'+str(i-1)).press('ArrowRight')
        expect(q('.trace-file')).to_have_text(label)
        expect(q('.lab-counter')).to_have_text('00 / 05')
    key.press('Escape')
    expect(q('.trace')).to_be_hidden()
    q('.run').click()
    q('#inspect-2').click()
    expect(q('.run span')).to_have_text('Resume')
    for i in range(4):
        q('.step').click()
    expect(q('.trace-value')).to_have_text('wrong')
    expect(q('.annotation h4')).to_have_text('Check failed')
    expect(q('.step')).to_be_disabled()
    q('[data-scenario=compatible]').click()
    # A comparison holds the replay at the same stage.
    expect(q('.trace-value')).to_have_text('v1')
    expect(q('.lab-counter')).to_have_text('05 / 06')
    expect(q('.run span')).to_have_text('Approve for review')
    expect(q('.step')).to_be_disabled()
    q('.run').click()
    expect(q('.annotation h4')).to_have_text('Review branch created')
    q('.reset').click()
    expect(q('.lab-counter')).to_have_text('00 / 06')
    q('.compare summary').click()
    expect(q('.truth table')).to_be_visible()
    q('.compare summary').click()
    print('PASS',engine,'six live inspectors, pause, failure, explicit local approval, reset and comparison')
    q('[data-route=about]').click()
    planet = q('.planet')
    planet.scroll_into_view_if_needed()
    planet.focus()
    page.wait_for_timeout(200)
    def fingerprint():
        return q('canvas.earth').evaluate("el=>el.toDataURL()")
    initial = fingerprint()
    key.press('ArrowLeft')
    page.wait_for_timeout(150)
    assert fingerprint() != initial
    box = planet.bounding_box()
    x,y = box['x']+box['width']*.5,box['y']+box['height']*.5
    prev = fingerprint()
    page.mouse.move(x,y)
    page.mouse.down()
    page.mouse.move(x-64,y+23,steps=6)
    page.mouse.up()
    page.wait_for_timeout(120)
    assert fingerprint() != prev
    for i, ref in enumerate(['listjet','transformer','listjet','paybridge','lab','video','listjet','listjet']):
        q('.satellite').nth(i).focus()
        expect(q('.skill-case')).to_have_attribute('href','#lab' if ref=='lab' else '#project/'+ref)
    q('[data-route=contact]').click()
    q('.peek').press('Enter')
    expect(q('#bot-reply')).to_have_text('Hi there!')
    q('.return').press('Enter')
    page.wait_for_function('scrollY<3')
    print('PASS',engine,'globe rotation, eight evidence links, footer and return')
    assert not problems, problems
    browser.close()


with sync_playwright() as playwright:
    for browser_name in sys.argv[1:] or ['chromium']:
        visit(playwright, browser_name)
