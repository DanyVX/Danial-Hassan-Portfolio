"""Motion changes and history preserve reading position through sticky scenes."""
import os,shutil,sys
from playwright.sync_api import sync_playwright,expect
URL=os.getenv("TEST_URL","http://127.0.0.1:3000/")
with sync_playwright() as pw:
 engine=sys.argv[1] if len(sys.argv)>1 else "chromium"
 b=getattr(pw,engine).launch(**({'executable_path':shutil.which("chromium")} if engine=="chromium" else {}))
 for w,h in [(1366,768),(390,844)]:
  q=b.new_page(viewport={"width":w,"height":h})
  errors=[]
  q.on('pageerror',lambda e: errors.append(str(e)))
  q.goto(URL+'#map')
  q.evaluate("document.fonts.ready")
  q.wait_for_selector('.land-ready')
  control=q.locator('.motion-control')
  for target in ['#map','#work','#archive','#lab','.lab-experiments','#about','#skills','#contact-start']:
   element=q.locator(target)
   element.evaluate('el=>scrollBy(0,el.getBoundingClientRect().top+21)')
   q.wait_for_timeout(150)
   def top():return element.evaluate('el=>el.getBoundingClientRect().top')
   start=top()
   for label in ['Play motion','Pause motion']:
    control.click()
    expect(control).to_have_attribute('aria-label',label)
    q.wait_for_timeout(180)
    assert abs(start-top())<3,(target,label,start,top())
    if target=='#map':expect(q.locator('.map-view')).to_be_visible()
    if target=='#about':expect(q.locator('.portrait-take')).to_have_attribute('data-phase','portrait')
   print(engine,w,target,'ok',flush=True)
  q.emulate_media(reduced_motion="reduce")
  expect(control).to_have_attribute('aria-label','Play motion')
  q.locator('.identity').click()
  expect(q.locator('.intro')).to_be_visible()
  q.go_back()
  q.wait_for_timeout(250)
  assert abs(start-top())<3,(target,start,top())
  assert not errors,errors
  q.close()
 b.close()
