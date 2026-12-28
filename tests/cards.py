"""Exercise card generation, privacy, the nested dialog, and all four downloads.
Set CARD_DIR to keep the exported PNGs. They otherwise live only in a temporary directory.
"""
import os,sys,shutil,struct,tempfile
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect
URL=os.getenv('TEST_URL','http://127.0.0.1:3000/')
def visit(b,name,w,h,dest):
    touch=w<821
    p=b.new_page(viewport={'width':w,'height':h},has_touch=touch,reduced_motion='reduce' if touch else 'no-preference')
    p.set_default_timeout(12000)
    errors=[]
    remote=[]
    files=[]
    def request(req):
        parts=urlparse(req.url)
        if parts.netloc and parts.scheme.startswith('http') and parts.netloc!=urlparse(URL).netloc:remote.append(req.url)
        if parts.path.endswith('print-run.js'):files.append(req.url)
        if req.method not in ['GET','HEAD']:errors.append(req.method)
    p.on('request',request)
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    L=p.locator
    def hit(s):
        if touch:L(s).tap()
        else:L(s).click()
    P='#case '
    dlg=L('#print-preview')
    img=L('#print-preview img')
    p.goto(URL+'#project/listjet')
    p.wait_for_selector('#case[open]')
    p.evaluate('document.fonts.ready')
    assert not files
    for i,(title,expected) in enumerate([('ListJet','$65.69'),('Video Search','00:26'),('Transformer','that → code'),('PayBridge','Received · ambiguous')]):
        if i:hit(P+'.next-case')
        if i==0:
            L('#ex-cost').fill('42')
            L('#ex-margin').fill('22')
        if i==1:hit(P+'[data-index="1"]')
        if i==2:hit(P+'[data-index="3"]')
        if not touch:L(P+'.make-card').focus()
        if touch:hit(P+'.make-card')
        else:p.keyboard.press('Enter')
        expect(dlg).to_be_visible()
        expect(L('#print-title')).to_have_text(title+' run card')
        expect(L('.save-png')).to_be_in_viewport()
        assert img.evaluate('e=>e.naturalWidth===1200 && e.naturalHeight===1500')
        assert expected in img.get_attribute('alt')
        if touch:assert img.evaluate("e=>getComputedStyle(e).animationName==='none'")
        else:img.evaluate("e=>Promise.all(e.getAnimations().map(a=>a.finished))")
        assert dlg.evaluate('e=>e.scrollHeight<=e.clientHeight+2 && e.scrollWidth<=e.clientWidth+2')
        assert img.evaluate('e=>e.getBoundingClientRect().bottom<=innerHeight && e.getBoundingClientRect().top>=0')
        with p.expect_download() as dl:hit('.save-png')
        file=dl.value
        assert file.suggested_filename=='DH-'+title.replace(' ','-')+'.png'
        path=dest/file.suggested_filename
        file.save_as(path)
        raw=path.read_bytes()
        assert raw[:8]==bytes.fromhex('89504e470d0a1a0a') and struct.unpack('>II',raw[16:24])==(1200,1500)
        assert len(raw)>65000,len(raw)
        if touch:hit('.close-print')
        else:p.keyboard.press('Escape')
        expect(dlg).to_be_hidden()
        expect(L(P+'.make-card')).to_be_focused()
        expect(L('#case')).to_be_visible()
        if i==0:
            # A rejected input should generate another picture with the new result.
            hit(P+'[data-index="1"]')
            hit(P+'.make-card')
            expect(L('.save-png')).to_be_visible()
            assert 'Skipped' in img.get_attribute('alt')
            p.keyboard.press('Escape')
    assert len(files)==1,files
    assert not p.evaluate('Object.keys(localStorage).filter(k=>k.startsWith("dh.run."))')
    hit('.case-close')
    p.wait_for_selector('#case',state='hidden')
    hit('.preview-demo summary')
    hit('.preview-example .make-card')
    expect(L('.save-png')).to_be_visible()
    p.keyboard.press('Escape')
    expect(L('.preview-example .make-card')).to_be_focused()
    hit('[data-experiment="1"]')
    hit('.experiment-panel .make-card')
    expect(L('.save-png')).to_be_visible()
    p.keyboard.press('Escape')
    expect(L('.experiment-panel .make-card')).to_be_focused()
    assert not errors and not remote,(errors,remote)
    print(w,'PASS four PNGs, changed results, offline computation, keyboard/touch, focus, inline and Lab',flush=True)
    p.close()

with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
    for name in sys.argv[1:] or ['chromium']:
        b=getattr(pw,name).launch(**({'executable_path':shutil.which('chromium')} if name=='chromium' else {}))
        print(name,b.version,flush=True)
        for w,h in [(1366,768),(320,568)]:
            dest=Path(os.getenv('CARD_DIR',tmp))/name/str(w)
            dest.mkdir(parents=True,exist_ok=True)
            visit(b,name,w,h,dest)
        b.close()
