"""Check timeline decisions and the announcements for deliberate changes."""
import os
import shutil
from playwright.sync_api import sync_playwright, expect

URL = os.environ.get('TEST_URL', 'http://127.0.0.1:3000/')


def verify(browser, width, height):
    page = browser.new_page(viewport={'width': width, 'height': height}, reduced_motion='reduce')
    q = page.locator
    page.goto(URL + '#lab')
    page.wait_for_selector('html.is-ready')
    timeline = q('#simulation-progress')
    status = q('#lab > .change-note')
    expect(status).to_be_empty()
    expect(status).to_have_attribute('role', 'status')
    assert q('.annotation').get_attribute('aria-live') is None
    assert q('.annotation').get_attribute('role') is None
    expect(q('.experiment-panel .change-note')).to_be_empty()

    timeline.focus()
    timeline.press('ArrowRight')
    expect(status).to_contain_text('Stage 1 of 5. Pin the plan')
    timeline.fill('4')
    expect(q('.lab-counter')).to_have_text('04 / 05')
    q('.previous-step').click()
    expect(q('.lab-counter')).to_have_text('03 / 05')
    timeline.fill('5')
    expect(q('.annotation h4')).to_have_text('Check failed')
    expect(status).to_contain_text('Check failed')
    q('[data-scenario=compatible]').click()
    expect(q('.run')).to_contain_text('Approve')
    q('.run').click()
    expect(q('.annotation h4')).to_have_text('Review branch created')
    expect(status).to_contain_text('Review branch created')
    q('.previous-step').click()
    expect(q('.run')).to_contain_text('Approve')

    # Opening and closing the CV should not surface a stale Lab result.
    q('.cv-preview').focus()
    q('.cv-preview').press('Enter')
    expect(q('.cv-close')).to_be_focused()
    page.keyboard.press('Escape')
    expect(q('.cv-preview')).to_be_focused()
    expect(status).to_be_empty()
    expect(q('.experiment-panel .change-note')).to_be_empty()
    print(width, 'PASS step, scrub, approval, action feedback and quiet CV return')
    page.close()


with sync_playwright() as pw:
    chromium = pw.chromium.launch(executable_path=shutil.which('chromium'))
    for size in [(390, 844), (1280, 720)]:
        verify(chromium, *size)
    chromium.close()
