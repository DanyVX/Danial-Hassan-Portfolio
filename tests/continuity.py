"""Cold fragments, history restoration and repeated project visits.

In Chromium also check retained DOM and heap counts after garbage collection.
Use TEST_URL to check a fresh extraction as well as the development preview.
"""
import os
import shutil
import sys
from playwright.sync_api import sync_playwright, expect

URL=os.environ.get('TEST_URL','http://127.0.0.1:3000/')
targets={
    'archive':'#archive-title',
    'history':'#log-title',
    'attention':'.experiment-head h3',
    'contact':'.mail-out',
    'skills':'.skill-journal h3',
    'about':'.bio-intro',
    'lab':'#lab h2',
    'map':'.map-top h2',
    'work':'#work-heading'
}

def check(browser,engine,w,h):
    errors=[]
    page=browser.new_page(viewport={'width':w,'height':h},has_touch=w<600,reduced_motion='reduce')
    page.set_default_timeout(12000)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda response:errors.append(response.url) if response.status>=400 else None)
    q=page.locator
    for slug,target in targets.items():
        page.goto(URL+'?visit='+slug+'#'+slug)
        page.wait_for_selector('html.is-ready')
        page.evaluate('document.fonts.ready')
        expect(q(target).first).to_be_in_viewport()
        if slug=='attention':
            expect(q('[data-experiment="2"]')).to_have_attribute('aria-pressed','true')
        # A link to a different scene must return to this exact line on Back.
        page.wait_for_timeout(180)
        pos=q(target).first.bounding_box()['y']
        assert pos>-2,(slug,pos)
        q('.identity').click()
        expect(q('.intro')).to_be_in_viewport()
        page.go_back()
        expect(q(target).first).to_be_in_viewport()
        page.wait_for_timeout(130)
        y=q(target).first.bounding_box()['y']
        assert abs(y-pos)<4,(slug,pos,y)
        assert not errors,errors
    print(engine,w,len(targets),'cold fragments with Back restoration passed',flush=True)
    if engine=='chromium' and w>800:
        cdp=page.context.new_cdp_session(page)
        cdp.send('HeapProfiler.enable')
        measures=[]
        def snapshot():
            cdp.send('HeapProfiler.collectGarbage')
            state=cdp.send('Memory.getDOMCounters')
            state['heapMiB']=round(cdp.send('Runtime.getHeapUsage')['usedSize']/1048576,2)
            state['live']=page.evaluate('document.querySelectorAll("*").length')
            measures.append(state)
        for i in range(12):
            n=i%4
            row=q('.project-row').nth(n)
            row.click()
            expect(q('#case')).to_be_visible()
            q('#case [data-flow]').nth(1).click()
            q('#case .try-link').click()
            q('#case .logic-toggle').click()
            page.keyboard.press('Escape')
            expect(q('#case')).to_be_hidden()
            q('.record').nth(i%11).click()
            q('.archive-proof summary').click()
            q('[data-phase-index]').nth(2).click()
            q('[data-experiment]').nth(i%2).click()
            q('.cv-preview').click()
            expect(q('#cv-reader')).to_be_visible()
            q('.cv-close').click()
            q('.desk-entry').click()
            q('.desk-dot').nth(i%6).click()
            q('.desk-close').click()
            page.evaluate("scrollTo(0,document.body.scrollHeight)")
            q('.return').click()
            q('.direct-work').click()
            expect(q('#work-heading')).to_be_in_viewport()
            if i in (3,7,11):
                page.wait_for_timeout(450)
                snapshot()
        print(engine,w,'after 4, 8 and 12 passes',measures,flush=True)
        first,last=measures[0],measures[-1]
        assert last['live']-first['live']<100 and last['heapMiB']-first['heapMiB']<6,measures
        assert last['jsEventListeners']-first['jsEventListeners']<100,measures
        assert not errors,errors
    page.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        for name in sys.argv[1:] or ['chromium']:
            browser=getattr(pw,name).launch(**({'executable_path':shutil.which('chromium')} if name=='chromium' else {}))
            for size in [(1366,768),(390,844)]:
                check(browser,name,*size)
            browser.close()
