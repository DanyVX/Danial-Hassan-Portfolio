"""Verify the inspector and deferred artwork in a running build."""
import os, shutil, sys
from playwright.sync_api import sync_playwright, expect

URL = os.environ.get('TEST_URL', 'http://127.0.0.1:3000/')


def check(browser, width, height):
    page = browser.new_page(viewport={'width':width,'height':height}, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda e:errors.append(str(e)))
    page.goto(URL+'#work')
    page.wait_for_selector('.deck.in-view')
    plates = page.locator('.cover .ascii-plate')
    toggle = page.locator('.reality-control')
    expect(plates).to_have_count(0)
    toggle.click()
    expect(toggle).to_have_attribute('aria-pressed','true')
    assert page.locator('html.reality').count() == 1
    expect(plates).to_have_count(4, timeout=12000)
    # A rendered image is required. Empty canvases or four copies of
    # one symbol could otherwise look like a successful lazy load.
    assert plates.evaluate_all("""nodes=>{
        const frames=nodes.map(node=>node.toDataURL())
        return new Set(frames).size===4 && frames.every(frame=>frame.length>8000)
    }""")
    toggle.click()
    expect(toggle).to_have_attribute('aria-pressed','false')
    assert page.locator('html.reality').count() == 0
    toggle.focus()
    page.keyboard.press('Enter')
    expect(toggle).to_have_attribute('aria-pressed','true')
    page.keyboard.press('Escape')
    expect(toggle).to_have_attribute('aria-pressed','false')
    expect(plates).to_have_count(4)
    assert not errors, errors
    print(width, 'PASS inspector, four unique character plates, keyboard and reuse', flush=True)
    page.close()


with sync_playwright() as pw:
    for engine in sys.argv[1:] or ['chromium']:
        opts = {'executable_path':shutil.which('chromium')} if engine=='chromium' else {}
        browser = getattr(pw,engine).launch(**opts)
        print(engine, browser.version, flush=True)
        for w,h in [(320,568),(390,844),(1280,720)]:
            check(browser,w,h)
        browser.close()
