"""Measure Canvas callbacks on the same throttled Chromium touch profile.

Run by itself against a production preview. This is a repeatable stress case,
not a model of a particular physical phone or the compositor's paint rate.
"""
import os,shutil
from playwright.sync_api import sync_playwright, expect
url=os.getenv('TEST_URL','http://127.0.0.1:3000/')
sweep="""([ms,motion])=>new Promise(resolve=>{
  const samples=[]
  const top=document.querySelector('#map').offsetTop
  const end=document.documentElement.scrollHeight-innerHeight
  let start,last
  function step(t){
    if(start===undefined)start=t
    if(last!==undefined)samples.push(t-last)
    const f=Math.min(1,(t-start)/ms)
    if(motion)scrollTo(0, f*(motion==='page'?end:top))
    last=t
    if(f<1)return requestAnimationFrame(step)
    samples.sort((a,b)=>a-b)
    resolve({Hz:+(1000*samples.length/(t-start)).toFixed(1),
       p95ms:+samples[Math.floor(.95*samples.length)].toFixed(1),frames:samples.length})
  }
  requestAnimationFrame(step)
})"""

def measure(engine):
    errors=[]
    page=engine.new_page(viewport={'width':412,'height':839},device_scale_factor=2,has_touch=True,is_mobile=True)
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.goto(url+'?render=canvas#home')
    page.wait_for_selector('.world.gl')
    page.evaluate('document.fonts.ready')
    page.wait_for_timeout(2100)
    session=page.context.new_cdp_session(page)
    rate=float(os.getenv('CPU_RATE','4'))
    session.send('Emulation.setCPUThrottlingRate',{'rate':rate})
    def log(label,ms,scene=''):
        result=page.evaluate(sweep,[ms,scene])
        assert result['frames']>0,result
        print(label,result,flush=True)
    print('Chromium',engine.version,'Canvas 412x839 @2x, CPU slowdown',rate,flush=True)
    key=page.locator('.sculpture-target')
    box=key.bounding_box()
    point={'x':box['x']+box['width']/2,'y':box['y']+box['height']/2}
    session.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[point]})
    log('Hold',3200)
    session.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    page.wait_for_timeout(1600)
    log('Type to terrain',4350,'map')
    page.wait_for_timeout(800)
    for pin in page.locator('.map-label').all():expect(pin).to_be_in_viewport()
    page.locator('.skill-space').evaluate("e=>e.scrollIntoView({block:'center'})")
    page.wait_for_timeout(1450)
    log('Globe',3200)
    page.evaluate('scrollTo(0,0)')
    page.wait_for_timeout(1100)
    log('Entire page',7900,'page')
    expect(page.locator('.return')).to_be_in_viewport()
    assert not errors,errors
    page.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-dev-shm-usage'])
        measure(b)
        b.close()
