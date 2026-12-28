from playwright.sync_api import sync_playwright,expect
import os, shutil
URL=os.environ.get('TEST_URL','http://127.0.0.1:3000/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'))
 for w,h in [(390,844),(1280,720)]:
  q=b.new_page(viewport={'width':w,'height':h},reduced_motion='reduce');q.goto(URL+'#lab');q.wait_for_selector('html.is-ready')
  t=q.locator('#simulation-progress');t.fill('4');expect(q.locator('.lab-counter')).to_have_text('04 / 05');q.locator('.previous-step').click();expect(q.locator('.lab-counter')).to_have_text('03 / 05');t.fill('5');expect(q.locator('.annotation h4')).to_have_text('Check failed');q.locator('[data-scenario=compatible]').click();expect(q.locator('.run')).to_contain_text('Approve');q.locator('.run').click();expect(q.locator('.annotation h4')).to_have_text('Review branch created');q.locator('.previous-step').click();expect(q.locator('.run')).to_contain_text('Approve');print(w,'PASS');q.close()
 b.close()
