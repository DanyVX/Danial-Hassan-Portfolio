"""End-to-end coverage for skills, experiments and project architecture."""
import os,shutil,sys
from playwright.sync_api import sync_playwright,expect
URL=os.getenv('TEST_URL','http://127.0.0.1:3000/')
with sync_playwright() as p:
 engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
 b=getattr(p,engine).launch(**({'executable_path':shutil.which('chromium')} if engine=='chromium' else {}))
 for w,h in [(320,568),(390,844),(1280,720)]:
  q=b.new_page(viewport={'width':w,'height':h},reduced_motion='reduce');errors=[]
  q.on('pageerror',lambda e:errors.append(str(e)))
  q.goto(URL+'#about');q.wait_for_selector('html.is-ready')
  stories=q.locator('[data-story-beat]');assert stories.count()==3
  assert 'I build systems.' in stories.first.text_content()
  assert 'A clean merge' in stories.nth(1).text_content()
  assert 'behind all these' in stories.nth(2).text_content()
  expect(q.locator('.fold-copy')).to_be_hidden()
  expect(q.locator('.transmission')).to_be_hidden()
  expect(q.locator('.portrait-take')).to_have_attribute('data-phase','portrait')
  assert not q.locator('html.scroll-reality').count()
  expect(q.locator('.bio')).to_be_visible()
  q.locator('.portrait').click()
  expect(q.locator('.portrait')).to_have_attribute('aria-pressed','true')
  q.locator('.portrait').click()
  q.locator('[data-discipline=ai]').click();expect(q.locator('[data-discipline=ai]')).to_have_attribute('aria-pressed','true');assert q.locator('.satellite.skill-dim').count()>0
  q.locator('[data-skill="0"]').click();assert q.locator('.skill-network line').count()>0
  q.locator('[data-discipline=all]').click();assert q.locator('.satellite.skill-dim').count()==0
  q.locator('[data-bio-skill="1"]').click();expect(q.locator('.skill-name')).to_have_text('PyTorch')
  q.goto(URL+'#lab');q.wait_for_selector('html.is-ready');q.locator('[data-experiment="2"]').click();expect(q.locator('.experiment-panel h3')).to_have_text('Which words can it see?');q.locator('.experiment-panel [data-index="3"]').click();expect(q.locator('.experiment-panel .demo-output')).to_contain_text('that')
  q.locator('[data-experiment="1"]').click();expect(q.locator('.experiment-panel h3')).to_have_text('Find the eruption');q.locator('.experiment-panel [data-field=silent]').check();q.locator('.experiment-panel [data-field=visual]').fill('0');expect(q.locator('.experiment-panel .demo-output')).to_contain_text('No active channel')
  for slug in ['listjet','video','transformer','paybridge']:
   q.goto(URL+'#project/'+slug);q.wait_for_selector('#case[open]');q.locator('[data-flow="2"]').click();expect(q.locator('[data-flow="2"]')).to_have_attribute('aria-pressed','true');assert q.locator('.flow-description').inner_text();q.locator('.flow-play').click();expect(q.locator('[data-flow="0"]')).to_have_attribute('aria-pressed','true');expect(q.locator('[data-flow="1"]')).to_have_attribute('aria-pressed','true',timeout=4000);q.locator('.flow-play').click();expect(q.locator('.flow-play')).to_have_attribute('aria-pressed','false');q.locator('#case .compare-example').click();assert q.locator('#case .example-compare strong').count()==2
   if slug=='listjet':q.locator('#ex-cost').fill('30')
   elif slug=='video':q.locator('#ex-visual').fill('0')
   elif slug=='transformer':q.locator('#case [data-index="4"]').click()
   else:q.locator('#case [data-index="2"]').click()
   assert q.locator('#case .example-compare strong').nth(0).inner_text()!=q.locator('#case .example-compare strong').nth(1).inner_text()
   ids=q.evaluate("() => [...document.querySelectorAll('[id]')].map(x=>x.id).filter((id,i,a)=>a.indexOf(id)!==i)")
   assert not ids,ids
  assert not errors,errors
  print(engine,w,'expanded interactions passed',flush=True)
  q.close()
 b.close()
