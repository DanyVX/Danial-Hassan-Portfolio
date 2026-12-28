import {$,clamp,approach} from './math.js'

// The core always lands exactly on the hit point. The ring is deliberately
// behind it. Only the label moves aside, leaving text and controls readable.
export function follower(app){
  const root=document.documentElement
  const cursor=$('.pointer'),disk=$('span',cursor),core=$('i',cursor),caption=$('em',cursor)
  const tail=Array.from({length:7},()=>{
    const el=document.createElement('b')
    cursor.append(el)
    return {el,x:0,y:0}
  })
  let tx=0,ty=0,fx=0,fy=0,link=null,magnet=null,show=false,label='',dirty=false
  let pulse=0,velocity=0,last=0,button=false
  const active=new Map()
  function inspect(obj){
    const clickable=obj?.closest('a,button,input,summary,[role="slider"]')
    const host=obj?.closest('[data-cursor]')
    const title=(!clickable||host===clickable||clickable.contains(host))?host?.dataset.cursor||'':''
    const mag=obj?.closest('[data-magnet]')
    if(link!==clickable){
      link=clickable
      cursor.classList.toggle('over',!!link)
    }
    if(label!==title){
      label=title
      caption.textContent=label
      cursor.classList.toggle('label',!!label)
    }
    if(magnet!==mag){
      const previous=active.get(magnet)
      if(previous)previous.tx=previous.ty=0
      magnet=mag
      if(mag&&!active.has(mag))active.set(mag,{x:0,y:0,tx:0,ty:0})
    }
    if(magnet){
      const r=magnet.getBoundingClientRect()
      const m=active.get(magnet)
      m.tx=clamp((tx-r.x-r.width*.5+m.x)*.145,-6,6)
      m.ty=clamp((ty-r.y-r.height*.5+m.y)*.18,-5,5)
    }
  }
  function move(e){
    if(e.pointerType!=='mouse'||app.pause||(root.classList.contains('desk-open')||root.classList.contains('finding'))||e.clientX>=root.clientWidth){hide();return}
    const {clientX:x,clientY:y}=e
    if(!show){
      for(const part of tail){part.x=x;part.y=y}
      show=true;fx=tx=x;fy=ty=y
      root.classList.add('mouse-live')
    }
    tx=x;ty=y;last=performance.now()
    inspect(e.target instanceof Element?e.target:null)
    dirty=false
  }
  function hide(){
    root.classList.remove('mouse-live');show=false
    cursor.classList.remove('held','label','over')
    caption.textContent=label=''
    link=null;button=false;pulse=velocity=0
    for(const [el] of active)el.style.removeProperty('translate')
    active.clear();magnet=null
  }
  function retarget(){
    if(!show)return
    dirty=true;last=performance.now();app.refresh()
  }
  function frame(dt){
    if(!show)return false
    if(app.pause){hide();return false}
    if(dirty){inspect(document.elementFromPoint(tx,ty));dirty=false}
    const age=app.now-last
    const rest=age>950&&!button&&Math.abs(tx-fx)+Math.abs(ty-fy)<.02
    if(rest&&!active.size)return false
    fx=approach(fx,tx,19,dt)
    fy=approach(fy,ty,19,dt)
    const dx=tx-fx,dy=ty-fy
    const angle=Math.atan2(dy,dx)
    const len=clamp(Math.hypot(dx,dy)/135)*.65
    for(let i=0;i<4;i++){
      velocity+=(-pulse*302-velocity*20)*dt*.25
      pulse+=velocity*dt*.25
    }
    core.style.transform=`translate3d(${tx}px,${ty}px,0) translate(-50%,-50%)`
    disk.style.transform=`translate3d(${fx}px,${fy}px,0) translate(-50%,-50%) rotate(${angle}rad) scale(${(1+len)*(1+pulse)},${(1-len*.44)*(1+pulse)})`
    if(label){
      const left=fx>innerWidth-95
      caption.style.transform=`translate3d(${fx+(left?-19:19)}px,${fy+(fy<47?21:-21)}px,0) translate(${left?'-100%':'0'}, -50%)`
    }
    let prevX=tx,prevY=ty
    for(let i=0;i<tail.length;i++){
      const part=tail[i]
      part.x=approach(part.x,prevX,43-i*1.4,dt)
      part.y=approach(part.y,prevY,43-i*1.4,dt)
      prevX=part.x;prevY=part.y
      part.el.style.transform=`translate3d(${prevX}px,${prevY}px,0)`
      part.el.style.opacity=(Math.min(.7,Math.hypot(tx-prevX,ty-prevY)/70)*(1-i*.105)).toFixed(2)
    }
    for(const [el,m] of active){
      m.x=approach(m.x,m.tx,19,dt)
      m.y=approach(m.y,m.ty,19,dt)
      if(el!==magnet&&Math.abs(m.x)+Math.abs(m.y)<.09){
        el.style.removeProperty('translate');active.delete(el)
      }else el.style.translate=`${m.x.toFixed(2)}px ${m.y.toFixed(2)}px`
    }
    return !rest
  }
  document.addEventListener('pointermove',move,{passive:true})
  document.addEventListener('pointerdown',e=>{
    move(e)
    if(!show)return
    button=true;cursor.classList.add('held')
    velocity=-4.3
  })
  function up(){
    if(!button)return
    button=false;cursor.classList.remove('held')
    velocity=5.8;retarget()
  }
  document.addEventListener('pointerup',up)
  document.addEventListener('pointercancel',up)
  root.addEventListener('pointerleave',hide)
  addEventListener('blur',hide)
  addEventListener('keydown',e=>{if(e.key==='Tab')hide()})
  document.addEventListener('scroll',retarget,{passive:true,capture:true})
  return {frame,hide,retarget}
}
