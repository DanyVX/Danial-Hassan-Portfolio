"""Exercise Chromium visual-viewport magnification and desktop zoom reflow.

A native pinch changes the visual viewport. The second check supplies the
CSS pixel dimensions and pixel ratios of a 1366 x 768 tab at desktop zoom
levels. It does not interact with the user's browser settings.
"""
import os,shutil
from playwright.sync_api import sync_playwright,expect
from responsive import checks

stacked_checks="""async () => {
  const errors=[]
  const settle=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
  await settle()
  if (document.documentElement.scrollWidth>innerWidth+1)
    errors.push('horizontal scroll by '+(document.documentElement.scrollWidth-innerWidth)+'px')
  const selectors=['.identity','.top-cv','.role','.title','.sculpture-target','.intro-description',
    '.intro-actions a','.socials a','.modes button','.map-top h2','.map-top .outline',
    '.map-label','.map-buttons button','.mail-out','.copy-mail','.foot-links a','.return']
  for (const selector of selectors){
    const nodes=Array.from(document.querySelectorAll(selector))
    if (!nodes.length) errors.push('missing '+selector)
    for(const el of nodes){
      if(!el.closest('.header')){
        const b=el.getBoundingClientRect()
        scrollTo(0,scrollY+b.top+b.height*.5-(innerHeight+58)*.5)
        await settle()
      }
      const r=el.getBoundingClientRect()
      if (r.x< -1||r.right>innerWidth+1||!r.width||!r.height||r.y>innerHeight||r.bottom<0)
        errors.push('out of bounds '+selector)
      const hit=document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5)
      const button=el.closest('button,a')
      if(button&&!button.contains(hit)) errors.push('obstructed '+selector+' by '+hit?.className)
    }
  }
  scrollTo(0,0)
  await settle()
  return errors
}"""

url=os.environ.get('TEST_URL','http://127.0.0.1:3000/')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,
                          device_scale_factor=2,reduced_motion='reduce')
    cd=page.context.new_cdp_session(page)
    page.goto(url+'#map')
    page.wait_for_selector('.map-label')
    for factor in [1,1.5,2,3,1]:
        cd.send('Emulation.setPageScaleFactor',{'pageScaleFactor':factor})
        page.wait_for_function('k=>Math.abs(visualViewport.scale-k)<.02',arg=factor)
        assert page.evaluate('innerWidth')==390
    page.locator('.map-label').first.tap()
    expect(page.locator('#case-title')).to_have_text('ListJet.')
    page.close()
    print('Visual viewport at 1x, 1.5x, 2x, 3x and back. Map tap passed.')
    page=browser.new_page(viewport={'width':1366,'height':768},reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url)
    page.wait_for_selector('.world.gl')
    page.evaluate("document.fonts.ready")
    cd=page.context.new_cdp_session(page)
    for percentage in (80,100,125,150,175,200,250,300,400,100):
        factor=percentage/100
        cd.send('Emulation.setDeviceMetricsOverride',{'width':round(1366/factor),
            'height':round(768/factor),'deviceScaleFactor':factor,'mobile':False})
        page.wait_for_function('factor=>Math.abs(devicePixelRatio-factor)<.02',arg=factor)
        page.wait_for_timeout(230)
        size=page.evaluate('[innerWidth,innerHeight,devicePixelRatio]')
        if size[1]<308:
            errors.extend((percentage,issue) for issue in page.evaluate(stacked_checks))
            print(percentage,size,len(errors),'issues so far, vertical reflow')
            continue
        for at_map in [False,True]:
            page.evaluate('map=>scrollTo(0,map?document.querySelector("#map").offsetTop:0)',at_map)
            page.wait_for_function('map=>map===!document.querySelector(".map-view").inert',arg=at_map)
            page.wait_for_timeout(200)
            problems=page.evaluate(checks,at_map)
            for issue in problems:
                errors.append((percentage,at_map,issue))
        print(percentage,size,len(errors),'issues so far',flush=True)
    browser.close()
    assert not errors,errors
