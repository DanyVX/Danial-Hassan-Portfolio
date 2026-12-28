"""Delay the bundle to catch a first-load flash, then exercise every skip path."""
import os,shutil,sys
from playwright.sync_api import sync_playwright,expect
URL=os.getenv('TEST_URL','http://127.0.0.1:3000/')

def run(pw,engine):
    b=getattr(pw,engine).launch(**({'executable_path':shutil.which('chromium')} if engine=='chromium' else {}))
    for trigger in ['wait','input','reduce','normal']:
        page=b.new_page(viewport={'width':390,'height':844},
                        reduced_motion='reduce' if trigger=='reduce' else 'no-preference')
        page.set_default_timeout(12000)
        pending=[]
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.route('**/site.js',lambda r:pending.append(r))
        page.goto(URL, wait_until='commit')
        page.wait_for_selector('.intro .title')
        root=page.locator('html')
        glyph=page.locator('.first-glyph')
        def printed():
            expect(glyph).to_be_hidden()
            assert page.locator('.name-art').evaluate("el=>getComputedStyle(el).clipPath==='none'")
        if trigger=='reduce':
            printed()
        else:
            expect(glyph).to_be_visible(timeout=900)
            assert page.locator('.name-art').evaluate("el=>getComputedStyle(el).clipPath!=='none'")
            if trigger=='input':page.keyboard.press('Tab')
            if trigger!='normal':
                expect(glyph).to_be_hidden()
                printed()
        assert len(pending)==1,pending
        pending[0].continue_()
        page.wait_for_selector('html.is-ready',state='attached')
        if trigger!='normal':
            assert not page.locator('html.entering').count()
        else:
            page.wait_for_selector('html:not(.entering) .world.gl',state='attached')
        printed()
        page.unroute('**/site.js')
        page.reload()
        page.wait_for_selector('html.is-ready',state='attached')
        assert not page.locator('html.entering').count()
        printed()
        assert not errors,errors
        print(engine,trigger,'and repeat visit passed',flush=True)
        page.close()
    b.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        for name in sys.argv[1:] or ['chromium']:
            run(pw,name)
