"""Actual gallery pieces, one-shot motion, X-ray, keyboard and touch selection."""
from playwright.sync_api import sync_playwright,expect
import os,shutil,sys
url=os.getenv('TEST_URL','http://127.0.0.1:3000/')
animations=['issue-slip','film-advance','lift-mask','peel-voucher']
def run(b,w,h):
    mobile=w<821
    p=b.new_page(viewport={'width':w,'height':h},has_touch=mobile)
    p.set_default_timeout(12000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(url+'#work')
    L=p.locator
    p.wait_for_selector('html.is-ready .deck.in-view')
    p.evaluate('document.fonts.ready')
    p.wait_for_function('''[...document.querySelectorAll('.cover .piece')].every(e=>e.getBBox().width>70)''')
    assert L('.cover .piece').count()==13
    # Record each transition inside the actual svg. These events survive even
    # on slow software rendering where one frame can skip a complete animation.
    p.evaluate("""()=>{window.plays=[];document.addEventListener('animationstart',e=>{
      if(e.target.matches('.piece'))plays.push([e.target.closest('.mini-art')?'mini':'gallery',e.animationName])
    })}""")
    def started(surface,label):
        p.wait_for_function("([a,b])=>plays.some(([x,y])=>x===a&&y===b)",arg=[surface,label])
    if mobile:
        for i in [1,2,3,0]:
            L('.cycle .next').tap()
            started('gallery',animations[i])
            expect(L('.cover.front')).to_have_attribute('data-cover',str(i))
    else:
        L('.cover').first.hover()
        L('.cover').first.focus()
        for i in [1,2,3,0]:
            p.keyboard.press('ArrowRight')
            started('gallery',animations[i])
            expect(L('.cover.front')).to_be_focused()
    for i in range(4):
        if i==0:L('.cover.front').click()
        else:L('.next-case').click()
        started('mini',animations[i])
        assert L('.mini-art .piece').evaluate_all("pieces=>pieces.length>1&&pieces.every(e=>e.getBBox().width>70)")
    L('.case-close').click()
    p.wait_for_selector('#case',state='hidden')
    L('.xray-toggle').click()
    L('.cycle .next').click()
    assert L('.cover .piece').evaluate_all('els=>els.every(el=>el.getAnimations().length===0)')
    L('.xray-toggle').click()
    p.emulate_media(reduced_motion='reduce')
    p.wait_for_selector('html.paused')
    L('.cycle .next').click()
    L('.cover.front').click()
    expect(L('#case')).to_be_visible()
    assert L('.piece').evaluate_all('els=>els.every(el=>el.getAnimations().length===0)')
    assert not errors,errors
    print(w,'PASS 13 rendered pieces, 4 gallery and 4 case gestures, X-ray, reduced motion',flush=True)
    p.close()
with sync_playwright() as pw:
    for engine in sys.argv[1:] or ['chromium']:
        b=getattr(pw,engine).launch(**({'executable_path':shutil.which('chromium')} if engine=='chromium' else {}))
        print(engine,b.version,flush=True)
        for size in [(1366,768),(390,844)]:run(b,*size)
        b.close()
