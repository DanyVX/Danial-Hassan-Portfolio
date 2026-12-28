import {$,$$,approach,clamp} from './math.js'
import {objects} from './desk.mjs'
import {buildDesk} from './desk-model.js'

// The desk is a shortcut. Each exit reuses an existing destination and keeps
// the browser Back command anchored at the place where the desk was opened.
export function desk(app){
  const root=document.documentElement,origin=$('.desk-entry')
  const sheet=$('#desk'),table=$('.desk-table'),dots=$$('.desk-dot'),svg=$('svg',table)
  const follow=$('.desk-follow'),closeButton=$('.desk-close')
  const zoom=$('.desk-zoom')
  const home=-.19,up=.71
  let closeup=false,factor=1,lookX=540,lookY=345
  const lifts=objects.map(()=>0)
  let selected=-1,draw,request=0,stamp=0,drag=null
  let yaw=home,pitch=up,angle=home,tilt=up
  function render(ms){
    request=0
    if(!sheet.open)return
    const dt=clamp((ms-stamp)/1000,.001,.13)
    stamp=ms
    let moving=false
    function ease(a,b,speed){
      if(app.pause||Math.abs(a-b)<.001)return b
      moving=true
      return approach(a,b,speed,dt)
    }
    yaw=ease(yaw,angle,21)
    pitch=ease(pitch,tilt,21)
    for(let i=0;i<dots.length;i++)lifts[i]=ease(lifts[i],Number(i===selected),13)
    const target=draw(yaw,pitch,lifts)[selected]
    factor=ease(factor,closeup?(selected===0?1.72:2.62):1,14)
    lookX=ease(lookX,closeup?target[0]:540,16)
    lookY=ease(lookY,closeup?target[1]:345,16)
    const w=1080/factor,h=690/factor
    svg.setAttribute('viewBox',[lookX-w/2,lookY-h/2,w,h].join(' '))
    if(moving)update()
  }
  function update(){
    if(!request&&sheet.open)request=requestAnimationFrame(render)
  }
  function choose(i,sound=true){
    i=(i+dots.length)%dots.length
    if(i===selected)return
    selected=i
    dots.forEach((dot,j)=>dot.setAttribute('aria-pressed',String(j===i)))
    const [name,desc,action]=objects[i]
    $('.desk-caption h3').textContent=name
    $('.desk-caption p').textContent=desc
    $('span',follow).textContent=action
    if(sound)app.sfx('pin')
    update()
  }
  let previous=origin
  function open(from=origin){
    if(app.modal||app.menu||!sheet.showModal)return
    previous=from
    app.nav.stop()
    app.modal=true
    app.cursor.hide()
    root.classList.add('desk-open')
    sheet.showModal()
    if(!draw)draw=buildDesk(svg,dots)
    else if(closeup)magnify(false)
    stamp=performance.now()
    if(selected<0)choose(0,false)
    if(!app.pause){yaw=angle+.118;pitch=tilt-.11}
    render(stamp)
    closeButton.focus({preventScroll:true})
    app.sfx('swish')
    app.refresh()
  }
  function close(){
    if(!sheet.open)return
    cancelAnimationFrame(request)
    request=0;drag=null
    sheet.close()
    root.classList.remove('desk-open')
    app.modal=false
    app.cursor.hide()
    previous.focus({preventScroll:true})
    app.refresh()
  }
  function navigate(){
    const i=selected
    close()
    if(i===0)app.nav.go('work')
    if(i===1)app.nav.go('history')
    if(i===2)app.readCV?.(origin)
    if(i===3)app.nav.go('attention')
    if(i===4&&app.showCase?.('listjet',true,origin))$('#case .try-link').click()
    if(i===5)app.nav.go('contact')
  }
  app.openDesk=open
  origin.addEventListener('click',()=>open())
  follow.addEventListener('click',navigate)
  closeButton.addEventListener('click',close)
  sheet.addEventListener('cancel',event=>{event.preventDefault();close()})
  sheet.addEventListener('click',event=>{if(event.target===sheet)close()})
  addEventListener('popstate',close)
  dots.forEach((dot,i)=>{
    dot.addEventListener('click',()=>choose(i))
    dot.addEventListener('focus',()=>choose(i))
  })
  $('.turn-back').onclick=()=>choose(selected-1)
  $('.turn-next').onclick=()=>choose(selected+1)
  function magnify(value){
    closeup=value
    zoom.setAttribute('aria-pressed',String(value))
    table.classList.toggle('magnified',value)
    for(const dot of dots)dot.inert=value
    update()
  }
  zoom.onclick=()=>magnify(!closeup)
  $('.desk-reset').onclick=()=>{angle=home;tilt=up;magnify(false)}
  sheet.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault()
      choose(selected+(e.key==='ArrowLeft'?-1:1))
      if(!closeup)dots[selected].focus({preventScroll:true})
    }
    if(['ArrowDown','ArrowUp'].includes(e.key)){
      e.preventDefault()
      tilt=clamp(tilt+(e.key==='ArrowUp'?.065:-.065),.55,.89)
      update()
    }
  })
  const hit=e=>e.target.closest('[data-thing]')?.dataset.thing
  svg.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:angle,pitch:tilt,target:hit(e),moved:false}
    svg.setPointerCapture(e.pointerId)
  })
  svg.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(Math.hypot(dx,dy)<5&&!drag.moved)return
    drag.moved=true
    const factor=1/Math.max(280,table.clientWidth)
    angle=clamp(drag.yaw+1.38*dx*factor,-.47,.43)
    tilt=clamp(drag.pitch+dy*factor,.55,.89)
    update()
  })
  svg.addEventListener('pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    if(!drag.moved&&drag.target!=null)choose(Number(drag.target))
    drag=null
  })
  svg.addEventListener('lostpointercapture',()=>{drag=null})
}
