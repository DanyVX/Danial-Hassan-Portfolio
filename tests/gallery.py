"""Regression for rapid gallery changes with motion enabled and X-ray active."""
import os,shutil,sys
from playwright.sync_api import sync_playwright, expect
URL=os.environ.get('TEST_URL','http://127.0.0.1:3000/')

def run(browser,width,height):
    mobile=width<761
    page=browser.new_page(viewport={'width':width,'height':height},has_touch=mobile,reduced_motion='no-preference')
    page.set_default_timeout(15000)
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('crash',lambda p:errors.append('Page crashed'))
    page.goto(URL+'#work')
    page.wait_for_selector('.deck.in-view')
    page.evaluate('document.fonts.ready')
    L=page.locator
    active=L('.deck .cover.front')
    def check(i):
        expect(active).to_have_attribute('data-cover',str(i))
        expect(active).to_be_in_viewport()
    check(0)
    if mobile:
        for i in range(1,13):
            L('.cycle .next').tap()
            check(i%4)
        L('.xray-toggle').tap()
        for i in range(1,9):
            L('.cycle .prev').tap()
            check((-i)%4)
        L('.xray-toggle').tap()
    else:
        active.focus()
        for i in range(1,13):
            page.keyboard.press('ArrowRight')
            check(i%4)
            expect(active).to_be_focused()
    # Let transitions finish so that late style or compositor failures surface.
    page.wait_for_timeout(1100)
    if mobile:active.tap()
    else:page.keyboard.press('Enter')
    expect(L('#case-title')).to_have_text('ListJet.')
    page.keyboard.press('Escape')
    expect(L('#case')).to_be_hidden()
    check(0)
    assert not errors,errors
    print(width,'PASS consecutive selections, settled stack, case and return',flush=True)
    page.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        for engine in sys.argv[1:] or ['chromium']:
            browser=getattr(pw,engine).launch(**({'executable_path':shutil.which('chromium')} if engine=='chromium' else {}))
            print(engine,browser.version,flush=True)
            for size in [(390,844),(320,568),(1366,768)]:run(browser,*size)
            browser.close()
