"""Search, result routing and focus checks for a running portfolio."""
from playwright.sync_api import sync_playwright,expect
import os,sys,shutil
url=os.getenv('TEST_URL','http://127.0.0.1:3000/')

def run(b,w,h):
    phone=w<821
    q=b.new_page(viewport={'width':w,'height':h},has_touch=phone,reduced_motion='reduce')
    q.set_default_timeout(9000)
    errors=[]
    q.on('pageerror',lambda err:errors.append(str(err)))
    L=q.locator
    field=L('#find-input')
    rows=L('#find-options [role=option]')
    def click(s):
        x=L(s)
        if phone:x.tap()
        else:x.click()
    def show():
        if phone:click('.hamburger')
        click('.open-find')
        expect(field).to_be_focused()
        expect(rows).to_have_count(43)
        assert q.evaluate("document.querySelector('#finder').scrollWidth<=document.querySelector('#finder').clientWidth+1")
    def choose(key,query):
        show()
        field.fill(query)
        expect(rows.first).to_have_attribute('data-result',key)
        if phone:rows.first.tap()
        else:field.press('Enter')
        expect(L('#finder')).to_be_hidden()
    q.goto(url)
    q.wait_for_selector('html.is-ready')
    show()
    if phone:
        expect(L('.find-thumb')).to_have_count(43)
        q.wait_for_function("""()=>[...document.querySelectorAll('.find-thumb svg use')].every(e=>e.getBBox().width>0)
                    && [...document.querySelectorAll('.find-thumb img')].every(img=>img.naturalWidth>0)""")
        assert rows.evaluate_all("rows=>rows.every(row=>row.scrollWidth<=row.clientWidth+1)")
    else:
        for i in range(43):
            title=rows.nth(i).locator('strong').inner_text()
            expect(L('.find-feature')).to_have_accessible_name('Open '+title)
            q.wait_for_function("""()=>{const el=document.querySelector('.find-art img,.find-art use')
                return el?.naturalWidth>0 || (el?.getBBox && el.getBBox().width>0)}""")
            field.press('ArrowDown')
        expect(rows.first).to_have_attribute('aria-selected','true')
        field.fill('explore my desk')
        click('.find-feature')
        expect(L('#desk')).to_be_visible()
        click('.desk-close')
        show()
    for scope,n in [('Archive',11),('Tools',15),('Work',4),('Pages',13),('All',43)]:
        click('[data-scope='+scope+']')
        expect(rows).to_have_count(n)
    field.fill('<unknown-zzz>')
    expect(L('.no-matches')).to_be_visible()
    click('.reset-find')
    expect(rows).to_have_count(43)
    field.press('ArrowUp')
    expect(rows.last).to_have_attribute('aria-selected','true')
    field.press('ArrowDown')
    expect(rows.first).to_have_attribute('aria-selected','true')
    q.keyboard.press('Escape')
    expect(L('.hamburger' if phone else '.open-find')).to_be_focused()
    if not phone:
        for key in ['/','Control+k']:
            q.keyboard.press(key)
            expect(field).to_be_focused()
            q.keyboard.press('Escape')
    choose('project/paybridge','payments')
    expect(L('#case-title')).to_have_text('PayBridge.')
    click('.case-close')
    expect(L('#case')).to_be_hidden()
    for key,term,sel in [('archive/face','face','.record.selected'),('skill/whisper','whisper','.skill-name'),
                     ('retrieval','search experiment','[data-experiment="1"][aria-pressed=true]'),
                     ('attention','attention experiment','[data-experiment="2"][aria-pressed=true]')]:
        choose(key,term)
        expect(q).to_have_url(url+'#'+key)
        expect(L(sel)).to_be_in_viewport()
        if key=='skill/whisper':expect(L(sel)).to_have_text('Whisper')
        if key=='archive/face':expect(L('#record-name')).to_have_text('Face verification')
    choose('cv','résumé')
    expect(L('#cv-reader')).to_be_visible()
    click('.cv-close')
    choose('desk','explore my desk')
    expect(L('#desk')).to_be_visible()
    click('.desk-close')
    for route,selector,value in [('archive/portal','#record-name','Research opportunities'),('skill/room','.skill-name','Room')]:
        q.goto(url+'#'+route)
        q.reload()
        q.wait_for_selector('html.is-ready')
        expect(L(selector)).to_have_text(value)
        if phone and route.startswith('archive/'):
            # The mobile article uses its expanded row as its visible title.
            expect(L('.record.selected')).to_contain_text(value)
            expect(L('.record.selected')).to_be_in_viewport()
            expect(L('#archive-preview .record-body')).to_be_in_viewport()
        else:expect(L(selector)).to_be_in_viewport()
    assert not errors,errors
    print(w,'PASS 43 results, all filters, reset, keyboard, work, archive, skills, experiments, CV and desk',flush=True)
    q.close()

with sync_playwright() as pw:
    for name in sys.argv[1:] or ['chromium']:
        b=getattr(pw,name).launch(**({'executable_path':shutil.which('chromium')} if name=='chromium' else {}))
        print(name,b.version,flush=True)
        for w,h in [(1366,768),(390,844),(320,568)]:
            run(b,w,h)
        b.close()
