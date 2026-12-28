"""Recovery checks for unavailable rendering and interrupted media."""
import os,shutil
from playwright.sync_api import sync_playwright,expect
URL=os.getenv('TEST_URL','http://127.0.0.1:3000/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
 q=b.new_page(viewport={'width':1280,'height':720},reduced_motion='reduce')
 q.add_init_script("""(()=>{const old=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(name,...args){return /^webgl/.test(name)?null:old.call(this,name,...args)}})()""")
 q.route('**/media/key-shell.webp',lambda route:route.abort())
 q.route('**/media/liquid.*',lambda route:route.abort())
 q.goto(URL);q.wait_for_selector('.world.gl');expect(q.locator('.world')).to_have_attribute('data-renderer','canvas');expect(q.locator('h1')).to_have_text('Danial Hassan')
 q.locator('.intro-actions .pill').click();expect(q.locator('.map-view')).to_be_visible();q.locator('.map-top a').click();expect(q.locator('#work-heading')).to_be_visible()
 print('PASS Canvas fallback with one missing plate and blocked video')
 q.close()
 # A missing composite, and then a full media outage, must leave the
 # four independent project links alive and at reachable coordinates.
 for w,h in [(390,844),(1366,768)]:
  for mask in ['**/media/switch*.webp','**/media/**']:
   q=b.new_page(viewport={'width':w,'height':h},reduced_motion='reduce')
   problems=[]
   q.set_default_timeout(12000)
   q.on('pageerror',lambda err:problems.append(str(err)))
   q.route(mask,lambda route:route.abort())
   q.goto(URL)
   q.wait_for_selector('.world.gl')
   expect(q.locator('.world')).to_have_attribute('data-renderer','canvas')
   expect(q.locator('.hold-copy')).to_have_text('Press & hold')
   q.locator('.map-entry').click()
   q.wait_for_selector('.map-label')
   links=q.locator('.map-label')
   for i,slug in enumerate(('listjet','video','transformer','paybridge')):
    expect(links.nth(i)).to_be_in_viewport()
    links.nth(i).click()
    expect(q.locator('#case[open]')).to_have_count(1)
    assert q.url.endswith('#project/'+slug)
    q.keyboard.press('Escape')
    expect(q.locator('#case')).to_be_hidden()
   q.locator('.map-top a').click()
   expect(q.locator('#work-heading')).to_be_in_viewport()
   q.locator('.portrait').scroll_into_view_if_needed()
   if mask.endswith('/**'):
    expect(q.locator('.portrait.no-proof .mark')).to_be_visible()
   assert not problems,problems
   print(w,mask,'PASS key, four case links and profile fallback')
   q.close()
 q=b.new_page();response=q.goto(URL+'missing-example');assert response.status==404;expect(q.locator('h1')).to_have_text('Wrong turn.');q.locator('a').click();expect(q.locator('h1')).to_have_text('Danial Hassan');print('PASS missing-page recovery')
 q.close()
 for w,h in [(320,568),(1366,768)]:
  for scenario in ['disabled','blocked']:
   q=b.new_page(viewport={'width':w,'height':h},java_script_enabled=scenario!='disabled')
   if scenario=='blocked':q.route('**/site.js',lambda r:r.abort())
   q.goto(URL)
   expect(q.locator('.reading-view')).to_be_visible()
   expect(q.locator('.reading-view article')).to_have_count(16)
   expect(q.locator('.reading-view a[href$=".pdf"]')).to_be_visible()
   assert q.locator('.reading-view a[href*="github.com"]').count()==17
   assert q.evaluate("document.documentElement.scrollWidth <= innerWidth")
   assert q.locator('button:visible').count()==0
   print(w,scenario,'PASS readable archive, CV, sources and no dead controls')
   q.close()
 b.close()
