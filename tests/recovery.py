"""Optional visual recovery check; requires Python Playwright and Pillow."""
from playwright.sync_api import sync_playwright
import os,shutil
URL=os.getenv("TEST_URL","http://127.0.0.1:3000/")
from PIL import Image, ImageChops, ImageStat
from io import BytesIO
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
 for mode in ['canvas','webgl']:
  q=b.new_page(viewport={'width':1280,'height':720})
  errors=[]
  q.on("pageerror",lambda e:errors.append(str(e)))
  q.goto(URL+'?render='+mode);q.wait_for_selector('.world.gl');q.wait_for_timeout(2200);q.mouse.move(10,10);q.wait_for_timeout(500)
  assert q.locator(".world").get_attribute("data-renderer")==mode
  def image():return Image.open(BytesIO(q.locator('.universe').screenshot())).convert('RGB')
  a=image();q.keyboard.down('d');q.wait_for_timeout(2600);during=image();q.keyboard.up('d');q.wait_for_timeout(2350);after=image()
  def diff(x,y):return sum(ImageStat.Stat(ImageChops.difference(x,y)).mean)/3
  peak=diff(a,during);rest=diff(a,after);print(mode,'peak',round(peak,2),'rest',round(rest,2),flush=True);assert peak>1 and rest<peak*.5
  if mode=='webgl':
   q.locator('.universe').evaluate("el=>el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()")
   q.wait_for_selector('.world[data-renderer=canvas]')
   q.locator('.map-entry').click()
   q.wait_for_selector('.land-ready .map-label')
   q.locator('.map-label').first.click()
   q.wait_for_selector('#case[open]')
   print('PASS Context loss → Canvas → project')
  assert not errors,errors
  q.close()
 b.close()
