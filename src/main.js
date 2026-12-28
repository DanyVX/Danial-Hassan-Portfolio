import {printer} from './card.js'
import {finder} from './find.js'
import {desk} from './desk.js'
import {reader} from './cv.js'
import {diagnostics} from './diagnostics.js'
import {signature} from './signature.js'
import {prepareInspection} from './reality.js'
import {navigation} from './nav.js'
import {archive} from './library.js'
import {work} from './work.js'
import {laboratory} from './lab.js'
import {globe} from './globe.js'
import {finale} from './contact.js'
import {sounds} from './sound.js'
import {follower} from './pointer.js'
import {world} from './world.js'
import {storyBeats} from './story.js'
import {$$,clamp} from './math.js'

const html=document.documentElement
html.classList.replace('no-js','js')
const media=matchMedia('(prefers-reduced-motion: reduce)')
let requestId=0
let stamp=performance.now()
function request(){
  if(!requestId&&!document.hidden)requestId=requestAnimationFrame(frame)
}
const app={
  pause:media.matches,modal:false,menu:false,snapping:false,
  mouse:{x:innerWidth*.5,y:innerHeight*.5,visible:false},
  time:0,now:stamp,refresh:request,sfx:sounds()
}

html.classList.toggle('paused',app.pause)
const cursor=app.cursor=follower(app)
// Attach the below-the-fold components before the first measurement.
const index=work(app)
archive(app)
const lab=laboratory(app)
const earth=globe(app)
const contact=finale(app)
app.signature=signature(app)
reader(app)
desk(app)
const visual=world(app)
app.nav=navigation(app)
finder(app)
printer(app)
const narrative=storyBeats(app)
const technical=diagnostics(app)

// One owner for the animation clock. Physics uses a bounded time step, while
// gestures, entry and navigation use actual elapsed time even during slow draws.
function frame(ms){
  requestId=0
  if(document.hidden)return
  const elapsed=clamp((ms-stamp)/1000,.001,.25)
  stamp=app.now=ms
  const dt=Math.min(elapsed,.055)
  if(!app.pause&&!app.modal&&!app.menu)app.time+=elapsed
  if(!app.modal&&!app.menu){
    visual.frame(dt,scrollY)
    index.frame(dt)
    lab.frame(dt)
    narrative.frame(dt)
    earth.draw(dt)
    contact.draw(dt)
    technical.frame()
  }
  const busy=cursor.frame(dt)
  if(!app.pause&&((!app.modal&&!app.menu)||busy))request()
}

const refresh=()=>{visual.refresh();request()}
app.refresh=refresh
function track(e){
  if(e.isPrimary===false)return
  app.mouse.x=e.clientX;app.mouse.y=e.clientY
  app.mouse.visible=e.pointerType==='mouse'||e.pointerType==='pen'
  if(!app.pause)request()
}
addEventListener('pointermove',track,{passive:true})
addEventListener('pointerdown',track,{capture:true,passive:true})
function leave(){app.mouse.visible=false}
html.addEventListener('pointerleave',leave)
addEventListener('blur',leave)
addEventListener('scroll',request,{passive:true})
addEventListener('resize',refresh,{passive:true})
document.addEventListener('visibilitychange',()=>{
  stamp=performance.now()
  if(document.hidden){
    cancelAnimationFrame(requestId)
    requestId=0
    cursor.hide()
  }
  refresh()
})
const switches=$$('.pause,.motion-control')
function toggle(p){
  const position=p!==app.pause&&app.nav.remember()
  app.pause=p
  html.classList.toggle('paused',p)
  if(position){
    app.nav.stop()
    visual.measure()
    app.nav.restore(position)
    app.nav.measure()
  }
  for(const pause of switches)pause.setAttribute('aria-label',pause.title=p?'Play motion':'Pause motion')
  if(p){cursor.hide();app.signature.hide();app.nav.stop()}
  refresh()
}
for(const pause of switches)pause.addEventListener('click',()=>toggle(!app.pause))
media.addEventListener('change',()=>toggle(media.matches))
toggle(app.pause)
html.classList.add('is-ready')
let preparing=false
function ensurePrints(){
  if(preparing)return
  preparing=true
  prepareInspection().then(refresh)
}
const nearWork=new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting){nearWork.disconnect();ensurePrints()}
},{rootMargin:'35% 0px'})
nearWork.observe(document.getElementById('work'))

// M provides a momentary view. The button keeps the same inspection state
// available to touch and keyboard users without requiring a sustained hold.
let realityKey=false,realityPinned=false
const realityButton=document.querySelector('.reality-control')
function showReality(){
  app.inspect=realityKey||realityPinned
  html.classList.toggle('reality',app.inspect)
  if(realityKey||realityPinned)ensurePrints()
  technical.set(realityKey||realityPinned)
  realityButton.setAttribute('aria-pressed',String(realityPinned))
  app.refresh()
}
function toggleReality(){realityPinned=!realityPinned;showReality();app.sfx('pin')}
realityButton.addEventListener('click',toggleReality)
app.toggleInspection=toggleReality
addEventListener('keydown',e=>{
  if(e.key==='Escape'&&(realityKey||realityPinned)){realityPinned=false;realityKey=false;showReality();return}
  if(e.code!=='KeyM'||e.repeat||e.altKey||e.ctrlKey||e.metaKey||app.modal||app.menu)return
  if(e.target.closest?.('input,textarea,select,button,a,[contenteditable]'))return
  realityKey=true;showReality();app.sfx('pin')
})
function restoreReality(){if(realityKey){realityKey=false;showReality()}}
addEventListener('keyup',e=>{if(e.code==='KeyM')restoreReality()})
addEventListener('blur',restoreReality)
document.addEventListener('visibilitychange',()=>{if(document.hidden)restoreReality()})

// Short deterministic label reconstruction on deliberate navigation focus.
for(const label of document.querySelectorAll('[data-scramble]')){
  const original=label.textContent,link=label.closest('a')
  let frame=0
  function clear(){cancelAnimationFrame(frame);frame=0;label.textContent=original}
  function resolve(){
    if(app.pause||app.menu)return
    clear();const start=performance.now(),letters='DH01+/'
    function tick(now){
      const t=Math.min(1,(now-start)/300),n=Math.floor(t*original.length)
      label.textContent=[...original].map((c,i)=>i<n||c===' '?c:letters[(i+Math.floor((now-start)/48))%letters.length]).join('')
      if(t<1)frame=requestAnimationFrame(tick);else clear()
    }
    frame=requestAnimationFrame(tick)
  }
  link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')resolve()})
  link.addEventListener('focus',resolve)
  link.addEventListener('pointerleave',clear);link.addEventListener('blur',clear)
}
