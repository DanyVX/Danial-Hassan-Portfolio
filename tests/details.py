"""Exercise interactive scenes beyond the first visible state.

Run after npm run build and npm start. TEST_URL may point at a subfolder.
"""
import os
import re
import shutil
import sys
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

URL = os.getenv("TEST_URL", "http://127.0.0.1:3000/")
pinned = re.compile(r'^https://github\.com/DanyVX/[^/]+/blob/[0-9a-f]{40}/.+')


def visit(browser, w, h):
    phone = w < 600
    q = browser.new_page(viewport={'width': w, 'height': h}, has_touch=phone)
    q.set_default_timeout(7500)
    errors = []
    q.on('pageerror', lambda e: errors.append(str(e)))
    q.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    loc = q.locator
    def done(label):
        assert not errors, errors
        print(w, label, 'ok', flush=True)

    q.goto(URL + '#home')
    q.wait_for_selector('.world.gl')
    q.evaluate('document.fonts.ready')
    if not phone:
        q.keyboard.down('m')
        expect(loc('.technical')).to_be_visible()
        expect(loc('.technical')).to_contain_text('Key')
        expect(loc('.technical')).to_contain_text('ms/frame')
        q.keyboard.up('m')
        expect(loc('.technical')).to_be_hidden()
        loc('.sculpture-target').hover()
        expect(loc('.pointer')).to_contain_text('Press')
        q.keyboard.press('Tab')
        expect(loc('html.mouse-live')).to_have_count(0)
        loc('.identity').dblclick()
        expect(loc('.overprint')).to_be_attached()
        expect(loc('html.reality')).to_have_count(1)
        q.keyboard.press('Escape')
    else:
        loc('.reality-control').tap()
        expect(loc('.technical')).to_be_visible()
        loc('.reality-control').tap()
    expect(loc('.technical')).to_be_hidden()
    done('Inspection and input modes')
    q.emulate_media(reduced_motion='reduce')
    q.wait_for_selector('html.paused')
    loc('.direct-work').click()
    for i, name in enumerate(['listjet','video','transformer','paybridge']):
        loc('.project-row').nth(i).click()
        expect(loc('#case')).to_be_visible()
        assert q.url.endswith('#project/'+name)
        model = loc('#case .model')
        original = model.inner_html()
        loc('#case .azimuth').fill('157')
        loc('#case .explosion').fill('7')
        assert model.inner_html() != original
        loc('#case .model-reset').click()
        assert model.inner_html() == original
        lines = set()
        for step in range(3):
            loc('#case [data-flow]').nth(step).click()
            path = loc('#case .line-source').get_attribute('href')
            assert pinned.match(path) and '#L' in path, path
            lines.add(path)
        assert len(lines) == 3, lines
        expect(loc('#case .case-flow .change-note')).to_have_text(loc('#case .flow-description').text_content())
        if name == 'video':
            frames = loc('#case [data-time]')
            assert frames.count() == 3
            for frame in frames.all():
                frame.click()
                expect(frame).to_have_attribute('aria-pressed', 'true')
                assert loc('#case .film-detail').inner_text()
            expect(loc('#case .example .change-note')).to_have_text(loc('#case .film-detail').text_content())
        loc('.case-close').click()
        q.wait_for_selector('#case',state='hidden')
    done('4 illustrations, 12 line links, three frames, reset controls')
    loc('.archive').click()
    records = loc('#archive .record')
    assert records.count()==11
    groups = loc('#archive [data-group]')
    counts = []
    for button in groups.all()[1:]:
        button.click()
        counts.append(loc('#archive .record:not([hidden])').count())
    assert sum(counts)==11 and min(counts)>0, counts
    groups.first.click()
    names = set()
    for i in range(11):
        item = records.nth(i)
        item.click()
        panel = loc('#archive-preview')
        expect(panel).to_be_visible()
        names.add(loc('#record-name').inner_text())
        paths = panel.locator('a').evaluate_all('list=>list.map(a=>a.href)')
        assert any(pinned.match(path) for path in paths), paths
        picks = panel.locator('[data-pick]')
        outputs = set()
        if picks.count():
            for choice in picks.all():
                choice.click()
                outputs.add(panel.locator('.sample-result').inner_text())
        else:
            for price in ['11','24','38']:
                panel.locator('#offer').fill(price)
                outputs.add(panel.locator('.sample-result').inner_text())
        assert len(outputs)>1, (i,outputs)
        expect(loc('#archive > .change-note')).to_contain_text(panel.locator('.sample-result strong').text_content())
        panel.locator('.archive-proof summary').click()
        snippets=set()
        for step in panel.locator('[data-phase-index]').all():
            step.click()
            assert step.get_attribute('aria-pressed')=='true'
            line=panel.locator('.code-decision:visible a').get_attribute('href')
            assert pinned.match(line) and re.search(r'#L\d+-L\d+$',line)
            snippets.add(line)
        assert len(snippets)==3
    assert len(names)==11
    records.last.press('ArrowDown')
    expect(records.first).to_be_focused()
    done('11 archive records, grouped filters, inputs, source pins and keyboard wrap')
    loc('.inject').click()
    expect(loc('#lab')).to_have_attribute('data-stage','5',timeout=8000)
    expect(loc('#lab.rejected')).to_have_count(1)
    loc('.repair').click()
    expect(loc('#lab')).to_have_attribute('data-stage','5',timeout=8000)
    expect(loc('#lab.rejected')).to_have_count(0)
    expect(loc('.repair')).to_be_disabled()
    loc('.compare summary').click()
    for value in [31,55,69]:
        loc('.split-control').fill(str(value))
        assert loc('.split').evaluate("e=>e.style.getPropertyValue('--left-run')")==str(value)+'%'
    for n in range(6):
        loc('#both-stage').fill(str(n))
        expect(loc('.parallel-label output')).to_contain_text(str(n)+' / 5')
        if n<5:
            expect(loc('.parallel-run strong').first).to_have_text('Unchecked')
            expect(loc('.parallel-run strong').last).to_have_text('Unchecked')
    expect(loc('[data-trace=compatible] strong')).to_have_text('Awaiting approval')
    expect(loc('[data-trace=incompatible] strong')).to_have_text('Blocked')
    done('Inject fault, repair, compare all stages, resize runs')
    loc('.cv-preview').click()
    expect(loc('.cv-close')).to_be_focused()
    expect(loc('#cv-heading')).to_have_text('Danial Hassan')
    assert loc('.cv-sheet h4 a').count()==5
    assert loc('.reader').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    with q.expect_download() as info:
        loc('#cv-reader a[download]').click()
    assert info.value.suggested_filename=='Danial-Hassan-CV.pdf'
    assert info.value.path().read_bytes()==(Path(__file__).resolve().parents[1]/'public'/info.value.suggested_filename).read_bytes()
    q.keyboard.press('Escape')
    expect(loc('.cv-preview')).to_be_focused()
    done('CV reader, download bytes and focus')
    for i in [1,2,3,4,0]:
        row=loc('.revision-log details').nth(i)
        row.locator('summary').click()
        expect(row.locator('a')).to_be_visible()
        assert re.search(r'/commit/[a-f0-9]{40}$',row.locator('a').get_attribute('href'))
    seen = set()
    for name in ['all', 'software', 'ai']:
        loc('[data-discipline='+name+']').click()
        labels = loc('.satellite:not([hidden])')
        expect(labels).to_have_count(8)
        for label in labels.all():
            label.click()
            text = label.inner_text().strip()
            expect(loc('.skill-name')).to_have_text(text)
            seen.add(text)
            assert label.get_attribute('data-center') is not None
            url=loc('.skill-source').get_attribute('href')
            assert pinned.match(url) and '#L' in url, url
            assert loc('.skill-case').get_attribute('href').startswith(('#lab','#project/'))
    assert len(seen)==15, seen
    done('5 revision entries, 15 linked skills in three groups')
    q.evaluate("scrollTo(0,document.body.scrollHeight)")
    cap = loc('.lost-cap')
    cap.focus()
    q.keyboard.press('Enter')
    expect(cap).to_have_attribute('aria-pressed','true')
    expect(loc('#bot-reply')).to_have_text('You caught Esc!')
    q.keyboard.press('Space')
    expect(cap).to_have_attribute('aria-pressed','false')
    loc('.peek').click()
    expect(loc('.peek.hello')).to_be_visible()
    q.emulate_media(reduced_motion='no-preference')
    q.wait_for_selector('html:not(.paused)')
    q.evaluate("scrollTo(0,document.body.scrollHeight)")
    if not phone:
        for hop in ['1','2']:
            q.mouse.move(3,3)
            q.wait_for_timeout(650)
            rect=cap.bounding_box()
            q.mouse.move(rect['x']+rect['width']/2, rect['y']+rect['height']/2)
            expect(cap).to_have_attribute('data-hop',hop)
        cap.click()
    else:
        cap.tap()
    expect(cap).to_have_attribute('aria-pressed','true')
    loc('.return').click()
    q.wait_for_selector('.reprise',state='attached')
    q.wait_for_selector('.reprise',state='detached')
    assert q.evaluate('scrollY')<3
    done('Lost key, robot and return to DH')
    # The contact panel can be read before the final scroll position.
    # Its link must collect the letters even before the header switches.
    q.evaluate('scrollTo(0,document.body.scrollHeight-innerHeight-87)')
    q.wait_for_function("""()=>{
        const link=document.querySelector('.return').getBoundingClientRect()
        return link.top>0 && link.bottom<=innerHeight
    }""")
    assert q.evaluate('document.body.scrollHeight-innerHeight-scrollY')>40
    loc('.return').click()
    q.wait_for_selector('.reprise',state='attached')
    q.wait_for_selector('.reprise',state='detached')
    assert q.evaluate('scrollY')<3
    done('Visible footer 87px before the end, return animation and landing')
    q.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
        b=getattr(pw,engine).launch(**({'executable_path':shutil.which('chromium')} if engine=='chromium' else {}))
        if len(sys.argv)<3 or sys.argv[2]=='desktop':
            visit(b,1366,768)
        if len(sys.argv)<3 or sys.argv[2]=='mobile':
            visit(b,390,844)
        b.close()
