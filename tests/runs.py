"""Verify local snapshots on desktop, touch, reload and storage failure."""
import os,sys,shutil
from playwright.sync_api import sync_playwright,expect
url=os.getenv('TEST_URL','http://127.0.0.1:3000/')
projects=['listjet','video','transformer','paybridge']
def run(b,w,h):
    phone=w<=820
    q=b.new_page(viewport={'width':w,'height':h},has_touch=phone,reduced_motion='reduce')
    errors=[]
    q.on('pageerror',lambda err:errors.append(str(err)))
    q.set_default_timeout(8200)
    L=q.locator
    def hit(s):
        if phone:L(s).tap()
        else:L(s).click()
    C='#case '
    def buttons(i):return C+f'[data-index="{i}"]'
    def change(i):
        if i==0:
            L(C+'[data-field=cost]').fill('42')
            L(C+'[data-field=margin]').fill('22')
            L(C+'[data-field=ads]').fill('7')
        elif i==1:
            hit(buttons(2))
            L(C+'[data-field=visual]').fill('23')
            hit(C+'.switch')
        elif i==2:
            hit(buttons(0))
            hit(C+'.switch')
        else:hit(buttons(4))
    def assert_fit():
        assert L(C+'.run-tools').evaluate('e=>[e,...e.querySelectorAll("tr,th,td,button")].every(b=>b.clientWidth===0||b.scrollWidth<=b.clientWidth+1)'),L(C+'.run-tools').inner_text()
    q.goto(url+'#project/listjet')
    expect(L(C+'.save-run')).to_be_visible()
    assert not q.evaluate('Object.keys(localStorage).filter(k=>k.startsWith("dh.run."))')
    for i,name in enumerate(projects):
        if i:hit(C+'.next-case')
        expect(L(C+'.case-article')).to_have_attribute('data-project',name)
        expect(L(C+'.saved-run')).to_be_hidden()
        # Populated results must not be read as fresh updates on dialog return.
        note=L(C+'.example .change-note')
        expect(note).to_have_attribute('role','status')
        expect(note).to_be_empty()
        assert L(C+'.demo-output').get_attribute('aria-live') is None
        names = [['Supplier cost', 'Target margin', 'Promoted listing fee'], ['Visual weight'], [], []]
        sliders = L(C+'.example input[type=range]')
        expect(sliders).to_have_count(len(names[i]))
        for idx, label in enumerate(names[i]):
            expect(sliders.nth(idx)).to_have_accessible_name(label)
        start=L(C+'.demo-output').text_content()
        hit(C+'.save-run')
        expect(L(C+'.saved-run')).to_be_visible()
        expect(L(C+'.saved-note')).to_have_text('Saved on this device')
        expect(L(C+'.restore-run')).to_be_disabled()
        change(i)
        expect(note).to_contain_text(['Suggested price','First match','Strongest attention','Claim decision'][i])
        now=L(C+'.demo-output').text_content()
        assert now!=start
        assert L(C+'.saved-run .changed').count()>=2
        assert_fit()
        hit(C+'.restore-run')
        expect(L(C+'.demo-output')).to_have_text(start)
        assert L(C+'.saved-run .changed').count()==0
        change(i)
        hit(C+'.save-run')
        expect(L(C+'.restore-run')).to_be_disabled()
        assert L(C+'.saved-run .changed').count()==0
        q.reload()
        expect(L(C+'.saved-run')).to_be_visible()
        expect(L(C+'.demo-output')).to_have_text(start)
        hit(C+'.restore-run')
        expect(L(C+'.demo-output')).to_have_text(now)
        assert_fit()
    # Every case has its own slot. The Lab and Work examples see these same slots.
    assert len(q.evaluate('Object.keys(localStorage).filter(k=>k.startsWith("dh.run."))'))==4
    q.goto(url+'#retrieval')
    q.reload()
    lab='.experiment-panel '
    expect(L(lab+'.change-note')).to_be_empty()
    expect(L(lab+'.saved-run')).to_be_visible()
    hit(lab+'.restore-run')
    expect(L(lab+'[data-field=visual]')).to_have_value('23')
    expect(L(lab+'[data-field=silent]')).to_be_checked()
    hit(lab+'.clear-run')
    expect(L(lab+'.saved-run')).to_be_hidden()
    expect(L(lab+'.save-run')).to_be_focused()
    hit('.preview-demo summary')
    inline='.preview-demo '
    expect(L(inline+'.saved-run')).to_be_visible()
    hit(inline+'.restore-run')
    expect(L(inline+'[data-field=cost]')).to_have_value('42')
    hit('.project-row[data-case=listjet]')
    hit(C+'.clear-run')
    hit('.case-close')
    expect(L(inline+'.saved-run')).to_be_hidden()
    q.reload()
    assert sorted(q.evaluate('Object.keys(localStorage).filter(k=>k.startsWith("dh.run."))'))==['dh.run.v1.paybridge','dh.run.v1.transformer']
    assert not errors,errors
    print(w,'PASS all four runs, changes, restore, replace, reload, Lab, inline, clearing',flush=True)
    q.close()

def blocked(b):
    p=b.new_page(viewport={'width':375,'height':754},reduced_motion='reduce')
    p.set_default_timeout(7000)
    p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw new Error('Storage blocked')}})""")
    p.goto(url+'#project/listjet')
    p.locator('#case .save-run').click()
    expect(p.locator('#case .saved-note')).to_have_text('Saved in this tab')
    p.locator('#case [data-field=cost]').fill('66')
    p.locator('#case .restore-run').click()
    expect(p.locator('#case [data-field=cost]')).to_have_value('25')
    p.locator('#case .clear-run').click()
    expect(p.locator('#case .saved-run')).to_be_hidden()
    print('Blocked storage PASS')
    p.close()

with sync_playwright() as pw:
    for name in sys.argv[1:] or ['chromium']:
        b=getattr(pw,name).launch(**({'executable_path':shutil.which('chromium')} if name=='chromium' else {}))
        print(name,b.version,flush=True)
        for w,h in [(1366,768),(320,568)]:run(b,w,h)
        blocked(b)
        b.close()
