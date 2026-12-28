import {compose} from './compose.js'
import {impression} from './impression.js'
import {loadPlates} from './mechanism.js'
import {$,$$,clamp,smooth,approach} from './math.js'
import {GPU} from './webgl.js'
import {terrain} from './terrain.js'
import {overlays} from './overlay.js'
import {software} from './software.js'
import {lettering,titleFilm} from './lettering.js'
import {controls} from './map-controls.js'
import {pressure} from './pressure.js'

// A single scroll coordinate drives both the 3D and the CPU paths. Text and
// links remain native, with a non-animated route when motion is paused.
export function world(app){
  const section=$('#home'),stage=$('.theatre'),intro=$('.intro'),map=$('.map-view')
  const image=$('.sculpture'),scene=$('.world'),target=$('.sculpture-target')
  const copy=$('.intro-copy'),lower=$('.lower'),fold=impression($('.impression'),$('.fold-copy'))
  let canvas=$('.universe'),texture=image
  const pins=$$('.landmark'),atmos=overlays($('.atmosphere'),$('.links'),pins)
  const typesetter=compose($('.title'))
  const type=lettering(app,$('.title')),video=titleFilm($('.name-film'),app)
  const s={
    w:0,h:0,ratio:1,time:0,p:0,tall:false,rx:0,ry:0,tick:0,entry:1,
    press:0,energy:0,wire:0,code:0,breakup:0,dragX:0,dragY:0,kick:0,
    face:{x:0,y:0,d:0},aim:{x:0,y:0,z:0,nx:0,ny:0},wave:{x:0,y:0,t:2,a:0},
    camera:{yaw:0,pitch:0,zoom:1},focus:{x:.5,y:.5,a:0},active:-1,low:false
  }
  const camera=controls(app,s,map,pins),input=pressure(app,s,target)
  const media=matchMedia('(max-aspect-ratio:10/11),(max-width:650px) and (orientation:portrait)')
  // At high zoom a pinned viewport would clip the two rows of controls.
  // Let both panels flow vertically, sharing the drawing surface as they enter.
  const stacked=matchMedia('(max-height:307px)')
  const mode=new URL(location.href).searchParams.get('render')
  let renderer,layout='',tier=0,mapActive=false,plates=[]
  let travel=0,maxTravel=0,height=0,first=true,lastProgress=-1
  let onScreen=true,forced=true,since=performance.now(),stopped=false,seen=false
  let lastDraw=0,previousStep='',slowFrames=0,lag=0,fastFrames=0,environment='',lastScroll=scrollY
  function prepare(){
    const count=s.tall?[[218,266],[168,198],[120,178]]:[[391,226],[290,175],[204,134]]
    const [cols,rows]=count[tier]
    const key=cols+'/'+rows
    if(layout!==key){
      s.terrain=terrain(s.tall,cols,rows)
      layout=key
    }
    s.low=tier===2
    const pixels=[3050000,1730000,1260000][tier]
    s.ratio=Math.min(devicePixelRatio||1,[1.85,1.35,1.22][tier],Math.max(.83,Math.sqrt(pixels/(s.w*s.h))))
    renderer?.resize(s)
    atmos.resize(s)
    scene.dataset.quality=['high','balanced','light'][tier]
    forced=true
  }
  let foldReady=false,measured=''
  function measure(fontChange=false){
    const rect=image.getBoundingClientRect(),win=stage.getBoundingClientRect()
    s.w=win.width;s.h=win.height;s.tall=media.matches
    s.face={x:rect.x+rect.width/2-win.x,y:rect.y+rect.height/2-win.y,d:rect.width}
    if(!s.aim.x){s.aim.x=s.face.x;s.aim.y=s.face.y}
    height=section.offsetHeight
    maxTravel=Math.max(1,height-stage.offsetHeight)
    type.resize(stage)
    const size=[s.w,s.h,s.tall,devicePixelRatio].join('/')
    if(fontChange||size!==measured){
      foldReady=false
      camera.resize()
      if(renderer){
        if(size!==measured)prepare()
        else atmos.resize(s)
      }
      measured=size
    }
    forced=true
  }
  function activate(cpu=false){
    const soft=cpu||mode==='canvas'
    let context=null
    renderer=null
    try{
      if(!soft&&plates.length){
        const gl=context=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:true,powerPreference:'high-performance',failIfMajorPerformanceCaveat:mode!=='webgl'})
        if(gl){
          const info=gl.getExtension('WEBGL_debug_renderer_info')
          const emulated=!!(info&&/llvmpipe|swiftshader|software|softpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)))
          if(!emulated||mode==='webgl'){
            tier=emulated?2:(s.w<750?1:0)
            renderer=GPU(canvas,texture,plates)
          }
        }
      }
    }catch(err){console.warn('Switching to canvas',err.message)}
    if(!renderer){
      if(context&&!context.isContextLost())context.getExtension('WEBGL_lose_context')?.loseContext()
      const next=document.createElement('canvas')
      next.className='universe'
      canvas.replaceWith(next);canvas=next
      tier=2
      renderer=software(canvas,texture,plates)
      environment='canvas'
    }else environment='webgl'
    s.gpu=environment==='webgl'
    scene.dataset.renderer=environment
    prepare()
    if(!seen){lastDraw=0;seen=true}
    app.refresh()
  }
  function play(){
    video(!app.pause&&!app.modal&&!app.menu&&onScreen&&s.p<.38&&!document.hidden&&!navigator.connection?.saveData)
  }
  function finishEntry(){
    stopped=true;document.documentElement.classList.remove('entering')
  }
  if(!document.documentElement.classList.contains('entering')||app.pause||location.hash||scrollY>2)finishEntry()
  if(!location.hash)try{sessionStorage.setItem('dh-composed','1')}catch{}
  for(const name of ['pointerdown','touchstart','keydown','wheel','scroll']){
    addEventListener(name,finishEntry,{passive:true,once:true})
  }
  function ui(p,dt,age){
    if(p!==lastProgress||forced){
      const x=stacked.matches?0:smooth(0,.33,p),y=stacked.matches?1:smooth(.67,.92,p)
      const a=stacked.matches?1:1-smooth(.04,.225,p)
      stage.style.setProperty('--intro-alpha',a.toFixed(4))
      intro.style.opacity=a
      intro.style.visibility=a===0?'hidden':'visible'
      map.style.opacity=y
      map.style.visibility=y>0?'visible':'hidden'
      map.style.translate='0 '+((1-y)*20)+'px'
      if(!foldReady&&p>.04&&p<.82){fold.resize(s);foldReady=true}
      fold.draw(p)
      if(a>0){
        copy.style.transform=`perspective(970px) translate3d(${x*1.9}%,${-x*8}%,${x*118}px) rotateY(${x*13}deg)`
        lower.style.transform=stacked.matches?'none':`translateY(${p*155}px)`
      }
      if((p>.63)!==mapActive||first||forced){
        mapActive=p>.63
        stage.classList.toggle('land-ready',mapActive)
        intro.inert=mapActive&&!stacked.matches;map.inert=!mapActive&&!stacked.matches
      }
      lastProgress=p
    }
    typesetter.draw(s,stopped?2:age)
    if(p<.35)type.draw(dt,p,age)
  }
  function adapt(delta){
    if(!delta||app.pause||app.menu||app.modal||delta>600)return
    lag=lag*.89+delta*.11
    slowFrames=delta>48?slowFrames+1:Math.max(0,slowFrames-1)
    fastFrames=delta<21?fastFrames+1:0
    if(environment==='webgl'&&slowFrames>=8&&lag>57&&mode!=='webgl'){
      activate(true)
      slowFrames=0;lag=0
      return
    }
    if(lag>27&&tier<2&&app.now-since>1300){
      tier++;lag=0;prepare()
    }else if(fastFrames>320&&environment==='webgl'&&tier>0&&s.w>=750){
      fastFrames=0;tier--;prepare()
    }
  }
  function frame(dt,scroll){
    const visible=scroll<height&&scroll>=-s.h
    if(visible!==onScreen){onScreen=visible;play();lastDraw=0}
    if(!onScreen)return
    const reduce=s.reduced=app.pause
    const rate=clamp((scroll-lastScroll)/Math.max(dt,.001)/s.h,-3,3)
    lastScroll=scroll
    s.velocity=reduce?0:approach(s.velocity||0,rate,8,dt)
    let p=clamp(scroll/maxTravel)
    if(stacked.matches)p=scroll+innerHeight>=maxTravel?1:0
    else if(reduce)p=p<.5?0:1
    if(stacked.matches||reduce||app.snapping||first||Math.abs(p-travel)>.46)travel=p
    else travel=approach(travel,p,19,dt)
    if(Math.abs(p-travel)<.0007)travel=p
    s.p=travel
    s.inspect=document.documentElement.classList.contains('reality')
    if(reduce&&s.p===lastProgress&&!forced&&!first)return
    if(first&&!stopped)since=app.now
    const age=stopped?2:Math.max(0,(app.now-since)*.001)
    if(!stopped&&(age>=1.32||reduce||scroll>4))finishEntry()
    s.time=reduce?1.2:app.time
    s.entry=reduce||stopped?0:1-smooth(0,1.16,age)
    s.tick=reduce?0:s.entry*.4
    input.step(dt)
    if(s.p>.001&&s.terrain)camera.step(dt)
    ui(s.p,dt,age)
    play()
    if(renderer){
      // The idle key moves less than a pixel per frame. Only rasterize
      // it at half rate on the software path, keeping every input frame.
      const idle=!s.gpu&&!s.held&&!s.inspect&&s.p===0&&s.entry===0&&s.energy===0&&s.wave.a===0
        &&Math.abs(s.dragX)+Math.abs(s.dragY)<.0001&&Math.abs(s.kick)<.001
        &&(!app.mouse.visible?s.aim.z<.001:Math.abs(s.aim.x-app.mouse.x)+Math.abs(s.aim.y-app.mouse.y)<.05)
      if(!forced&&idle&&app.now-lastDraw<31)return
      if(s.gpu)adapt(lastDraw?app.now-lastDraw:0)
      lastDraw=app.now
      renderer.draw(s);atmos.draw(s)
      app.renderInfo={name:environment==='webgl'?'WebGL 2':'Canvas 2D',points:renderer.points,triangles:renderer.triangles,
        survey:s.terrain.cols*s.terrain.rows,phase:s.p,charge:s.energy,quality:scene.dataset.quality,
        camera:s.camera,active:s.active}
      const step=s.p.toFixed(3)
      if(step!==previousStep){scene.style.setProperty('--progress',step);previousStep=step}
      if(!scene.classList.contains('gl'))scene.classList.add('gl')
    }
    first=false;forced=false
  }
  function refresh(){forced=true;play()}
  measure()
  new ResizeObserver(()=>{measure();app.refresh()}).observe(stage)
  document.fonts.ready.then(()=>{measure(true);app.refresh()})
  document.addEventListener('visibilitychange',play)
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault()
    if(environment==='webgl')activate(true)
  },{once:true})
  // Report real decode progress without blocking navigation or interaction.
  let assetsReady=0
  const caption=target.querySelector('.hold-copy')
  function assetProgress(){
    assetsReady++
    if(!document.documentElement.classList.contains('warping'))
      caption.textContent=assetsReady<6?'Loading '+assetsReady+' / 6':'Press & hold'
  }
  if(!app.pause&&!image.complete)caption.textContent='Loading 0 / 6'
  // The map is still a navigation surface if every network image fails.
  // Rebuild the sample from the independent plates, or use the local mark.
  function alternateTexture(){
    const sheet=document.createElement('canvas')
    const d=sheet.width=sheet.height=768
    const g=sheet.getContext('2d')
    if(plates.length){
      for(const part of plates)g.drawImage(part.image,part.x*d,part.y*d,part.w*d,part.h*d)
    }else{
      g.translate(76,224);g.scale(8,8)
      for(const path of $$('.identity .mark path')){
        g.fillStyle=path.getAttribute('fill')||'#0c1019'
        g.fill(new Path2D(path.getAttribute('d')),'evenodd')
      }
    }
    return sheet
  }
  Promise.allSettled([image.decode().then(assetProgress),loadPlates(assetProgress)]).then(([,sheets])=>{
    if(sheets.status==='fulfilled')plates=sheets.value
    if(!image.naturalWidth)texture=alternateTexture()
    if(!document.documentElement.classList.contains('warping'))caption.textContent='Press & hold'
    activate(!plates.length||texture!==image)
  })
  return {frame,refresh,measure}
}
