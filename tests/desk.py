"""Inspect the projected desk with mouse, touch and keyboard in each engine."""
import os, shutil, sys
from playwright.sync_api import sync_playwright, expect

URL=os.getenv('TEST_URL','http://127.0.0.1:3000/')
def test(b,w,h,reduce):
    phone=w<600
    p=b.new_page(viewport={'width':w,'height':h},has_touch=phone,reduced_motion='reduce' if reduce else 'no-preference')
    errors=[]
    p.set_default_timeout(7400)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    loc=p.locator
    def click(selector):
        item=loc(selector)
        if phone:item.tap()
        else:item.click()
    def open_scene():
        click('.desk-entry')
        expect(loc('#desk')).to_be_visible()
        expect(loc('.desk-close')).to_be_focused()
        assert loc('.desk-dot').count()==6
    def go(i):
        click('.desk-dot[data-object="'+str(i)+'"]')
        expect(loc('.desk-dot').nth(i)).to_have_attribute('aria-pressed','true')
        click('.desk-follow')
        expect(loc('#desk')).to_be_hidden()

    p.goto(URL+'#about')
    p.wait_for_selector('.portrait-take[data-phase=portrait]')
    p.evaluate('document.fonts.ready')
    open_scene()
    svg=loc('.desk-table svg').first
    p.wait_for_timeout(580)
    assert p.evaluate("document.getElementById('desk').scrollWidth<=innerWidth+1")
    origin=svg.locator('[data-plane]').first.get_attribute('transform')
    p.keyboard.press('ArrowDown')
    p.wait_for_timeout(550)
    assert svg.locator('[data-plane]').first.get_attribute('transform')!=origin
    p.keyboard.press('ArrowLeft')
    expect(loc('.desk-caption h3')).to_have_text('Desk robot')
    if not phone:
        pos=svg.bounding_box()
        x,y=pos['x']+pos['width']*.2,pos['y']+pos['height']*.92
        p.mouse.move(x,y)
        p.mouse.down()
        p.mouse.move(x+180,y-71,steps=8)
        p.mouse.up()
        p.wait_for_timeout(340)
        assert svg.locator('[data-plane]').first.get_attribute('transform')!=origin
    click('.desk-zoom')
    p.wait_for_timeout(450)
    assert float(svg.get_attribute('viewBox').split()[2])<610
    click('.turn-next')
    expect(loc('.desk-caption h3')).to_have_text('Laptop')
    click('.desk-reset')
    expect(svg).to_have_attribute('viewBox','0 0 1080 690',timeout=3000)
    p.keyboard.press('Escape')
    expect(loc('.desk-entry')).to_be_focused()
    for i in [2,4,0,1,3,5]:
        open_scene()
        go(i)
        if i==2:
            expect(loc('.cv-close')).to_be_focused()
            click('.cv-close')
            expect(loc('.desk-entry')).to_be_focused()
        elif i==4:
            expect(loc('#case')).to_be_visible()
            expect(loc('#case-example')).to_be_in_viewport()
            click('.case-close')
            expect(loc('.desk-entry')).to_be_focused()
        else:
            selector={0:'#work-heading',1:'.revision-log h4',3:'.experiment-head h3',5:'.invitation'}[i]
            expect(loc(selector)).to_be_in_viewport(timeout=4000)
            if i==3:expect(loc('[data-experiment="2"]')).to_have_attribute('aria-pressed','true')
            if not reduce:p.wait_for_timeout(1500)
            p.go_back()
            expect(loc('.bio')).to_be_in_viewport()
        assert not errors,errors
    print(w,'desk rotation, zoom, six exits, Back and focus recovery passed',flush=True)
    p.close()

if __name__=='__main__':
 with sync_playwright() as pw:
    engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
    b=getattr(pw,engine).launch(**({'executable_path':shutil.which('chromium')} if engine=='chromium' else {}))
    for config in [(1366,768,False),(320,568,True),(390,844,True)]:test(b,*config)
    b.close()
