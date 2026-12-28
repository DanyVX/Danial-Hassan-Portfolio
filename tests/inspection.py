"""Run against npm start; needs Python Playwright and Chromium."""
import os, shutil
from playwright.sync_api import sync_playwright, expect
URL=os.environ.get('TEST_URL','http://127.0.0.1:3000/')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('chromium'))
    for width,height in [(320,568),(390,844),(1280,720)]:
        page=browser.new_page(viewport={'width':width,'height':height}, reduced_motion='reduce')
        page.goto(URL);page.wait_for_selector('html.is-ready')
        toggle=page.locator('.reality-control')
        toggle.click();expect(toggle).to_have_attribute('aria-pressed','true');assert page.locator('html.reality').count()==1
        toggle.click();expect(toggle).to_have_attribute('aria-pressed','false');assert page.locator('html.reality').count()==0
        toggle.focus();page.keyboard.press('Enter');expect(toggle).to_have_attribute('aria-pressed','true')
        page.keyboard.press('Escape');expect(toggle).to_have_attribute('aria-pressed','false')
        print(width,'inspection toggle passed')
        page.close()
    browser.close()
