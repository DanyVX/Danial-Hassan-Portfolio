"""Measure actual moving and stationary scroll scenes. Use one browser at a time."""
import os,shutil
from playwright.sync_api import sync_playwright
URL=os.getenv('TEST_URL','http://127.0.0.1:3000/')
sweep="""([a,b,duration])=>new Promise(resolve=>{
  const readings=[]
  let started=0,prev=0
  const frame=t=>{
    if(!started)started=prev=t
    if(t!==prev)readings.push(t-prev)
    prev=t
    const v=Math.min((t-started)/duration,1)
    window.scrollTo(0,a*(1-v)+b*v)
    if(v<1)return requestAnimationFrame(frame)
    readings.sort((a,b)=>a-b)
    resolve([+(readings.length*1000/(t-started)).toFixed(1),+readings[Math.floor(.95*readings.length)].toFixed(1),readings.filter(t=>t>34).length,readings.length])
  }
  requestAnimationFrame(frame)
})"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-dev-shm-usage'])
 for w,h,dpr in [(1366,768,1),(390,844,2)]:
  p=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr,is_mobile=w<600,has_touch=w<600)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(URL);p.wait_for_selector('.world.gl')
  p.wait_for_timeout(1800)
  end=p.locator('#map').evaluate('e=>e.offsetTop')
  print(w,p.locator('.world').get_attribute('data-renderer'),flush=True)
  for label,f,t,ms in [('Full forward',0,1,3800),('Full reverse',1,0,3800),('Through fold',.26,.70,2600),('At fold',.51,.51,2200)]:
   p.evaluate('y=>scrollTo(0, y)',end*f)
   p.wait_for_timeout(710)
   hz,p95,slow,total=p.evaluate(sweep,[f*end,t*end,ms])
   print(f'{label:14} {hz:>5} Hz   p95 {p95:>5} ms   >34ms {slow}/{total}',flush=True)
  assert not errors,errors
  p.close()
 b.close()
