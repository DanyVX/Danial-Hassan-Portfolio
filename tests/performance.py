"""Sample requestAnimationFrame cadence on the running build with Chromium.

The results describe this browser and host, not GPU presentation rate or a
physical phone. Each active scene runs for a short repeatable interval.
"""
import os
import shutil
from playwright.sync_api import sync_playwright

URL = os.environ.get("TEST_URL", "http://127.0.0.1:3000/")
sample = """ms => new Promise(resolve => {
    const intervals = []
    let start = 0, previous = 0
    const tick = t => {
        if (!start) start = t
        if (previous) intervals.push(t-previous)
        previous = t
        if (t-start < ms) return requestAnimationFrame(tick)
        const sorted = intervals.sort((a,b)=>a-b)
        const p95 = sorted[Math.floor(sorted.length*.95)]
        resolve([Number((1000*sorted.length/(t-start)).toFixed(1)), Number(p95.toFixed(1)), sorted.filter(t=>t>34).length, sorted.length])
    }
    requestAnimationFrame(tick)
})"""

def profile(b, width, height, dpr):
    phone = width < 600
    page = b.new_page(viewport={'width': width, 'height': height},
                      has_touch=phone, is_mobile=phone, device_scale_factor=dpr)
    page.on("pageerror", lambda e: print("ERROR", e))
    page.add_init_script("""window.stats={cls:0,blocks:0,longest:0};
      new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)stats.cls+=e.value}).observe({type:'layout-shift',buffered:true});
      new PerformanceObserver(list=>{for(const e of list.getEntries()){stats.blocks++;stats.longest=Math.max(e.duration,stats.longest)}}).observe({type:'longtask',buffered:true})""")
    page.goto(URL)
    page.wait_for_selector('.world.gl')
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(1800)
    print(width, height, dpr, page.locator(".world").get_attribute("data-renderer"), flush=True)
    def measure(scene, duration=2200):
        hz, p95, slow, total = page.evaluate(sample, duration)
        print(f'{scene:13} {hz:>5} Hz   p95 {p95:>5} ms   >34ms {slow}/{total}', flush=True)
    measure('Idle')
    target = page.locator('.sculpture-target')
    box = target.bounding_box()
    page.mouse.move(box['x'] + .56*box['width'], box['y'] + .42*box['height'])
    measure('Hover')
    page.mouse.down()
    measure('Hold', 3100)
    page.mouse.up()
    measure('Restore', 1300)
    page.mouse.move(4, 10)
    for label, where in [('Fold', 'map'), ('Map', 'map'), ('Index','work'),
                         ('Lab','lab'), ('Globe','.skill-space'), ('Contact','contact-start')]:
        if label == 'Fold':
            page.evaluate("scrollTo(0,document.getElementById('map').offsetTop*.51)")
        elif where.startswith('.'):
            page.locator(where).evaluate("el=>el.scrollIntoView({block:'center'})")
        else:
            page.evaluate("id=>scrollBy(0,document.getElementById(id).getBoundingClientRect().top)",where)
        page.wait_for_timeout(700)
        measure(label)
    print('Trace', page.evaluate("""()=>({...stats,load:Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd),jsUsed:Math.round((performance.memory?.usedJSHeapSize||0)/1048576)})"""),flush=True)
    page.close()

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which('chromium'), args=['--disable-dev-shm-usage'])
    print("Chromium", browser.version)
    profile(browser, 1366, 768, 1)
    profile(browser, 390, 844, 2)
    browser.close()
