"""Check WCAG A/AA rules including 2.2. Run npm start first.

Requires Python Playwright and a local axe-core distribution (AXE_PATH).
An automated scan only covers a subset of accessibility requirements.
"""
import os, shutil, json
from pathlib import Path
from playwright.sync_api import sync_playwright

URL=os.getenv("TEST_URL","http://127.0.0.1:3000/")
AXE=Path(os.getenv('AXE_PATH','node_modules/axe-core/axe.min.js'))
assert AXE.is_file(), "Set AXE_PATH to the location of axe.min.js"
check="""async root => {
 const report=await axe.run(root?document.querySelector(root):document,
  {runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})
 return {passes:report.passes.length,items:report.violations.map(
  v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>[n.target.join(' '),n.failureSummary])}))}
}"""
findings=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'))
    for width,height in [(1366,768),(390,844),(320,568)]:
        p=b.new_page(viewport={'width':width,'height':height},reduced_motion="reduce")
        p.set_default_timeout(7500)
        p.goto(URL)
        p.wait_for_selector('.world.gl')
        p.add_script_tag(path=str(AXE))
        p.evaluate('document.fonts.ready')
        def scan(label,root=''):
            p.mouse.move(2,2)
            p.wait_for_timeout(170)
            data=p.evaluate(check,root)
            print(width,label,data['passes'],'applicable rules passed,',len(data['items']),'failing rules',flush=True)
            for v in data['items']:
                findings.append([width,label,v])
                print(v['id'],len(v['nodes']),json.dumps(v['nodes'][:4]),flush=True)
        # Re-exposing a populated live region after a modal closes can make
        # Orca speak an unrelated experiment. Keep static text out of those
        # regions. Ordinary results remain available in document order.
        prefilled=p.evaluate("""()=>[...document.querySelectorAll(
            '[aria-live=polite],[role=status],output'
        )].filter(el=>el.getAttribute('aria-live')!=='off' &&
            el.getClientRects().length && el.innerText.trim()
        ).map(el=>[el.className,el.innerText.slice(0,80)])""")
        assert not prefilled,prefilled
        print(width,'PASS no prefilled result announcements on entry',flush=True)
        scan('Main page')
        p.keyboard.press('/')
        p.wait_for_selector('#finder[open]')
        scan('Search','#finder')
        p.locator('#find-input').fill('no-match-for-this')
        p.wait_for_selector('.no-matches')
        scan('Empty search','#finder')
        p.keyboard.press('Escape')
        p.locator('.map-entry').click()
        scan('Map','.opening')
        p.locator('.map-top a').click()
        p.locator('.reality-control').click()
        p.wait_for_selector('.cover .ascii-plate', state='attached')
        scan('Inspector','.bar')
        p.locator('.reality-control').click()
        p.locator('.xray-toggle').click()
        scan('X-ray','#work')
        p.locator('.xray-toggle').click()
        p.locator('.preview-demo summary').click()
        scan('Work','#work')
        p.locator('#archive [data-record="rag"]').click()
        p.locator('.archive-proof summary').click()
        scan('Archive','#archive')
        for i in range(4):
            p.locator('.project-row').nth(i).click()
            p.locator('#case .compare-example').click()
            p.locator('#case .logic-toggle').click()
            p.locator('#case .save-run').click()
            p.locator('#case .button-group button').last.click()
            scan('Case '+str(i+1),'#case')
            if i==0:
                p.locator('#case .make-card').click()
                p.wait_for_selector('.save-png[href]')
                scan('Print','#print-preview')
                p.keyboard.press('Escape')
            p.locator('#case .clear-run').click()
            p.keyboard.press('Escape')
            p.wait_for_selector('#case',state='hidden')
        p.locator('.compare summary').click()
        p.locator('[data-experiment="2"]').click()
        p.locator('.experiment-panel .logic-toggle').click()
        scan('Lab','#lab')
        p.locator('.cv-preview').click()
        scan('CV','#cv-reader')
        p.keyboard.press('Escape')
        p.locator('.desk-entry').click()
        scan('Desk','#desk')
        p.locator('.desk-zoom').click()
        p.locator('.turn-next').click()
        scan('Desk close-up','#desk')
        p.locator('.desk-close').click()
        p.locator('[data-discipline=ai]').click()
        p.locator('[data-skill="1"]').click()
        scan('Skill selection','.skill-space')
        if width<820:
            p.locator('.hamburger').click()
            scan('Menu','.header')
            p.keyboard.press('Escape')
        p.evaluate('scrollTo(0,document.body.scrollHeight)')
        scan('Footer','#contact-start')
        p.close()
    b.close()
assert not findings, f"{len(findings)} rule failures across all views"
