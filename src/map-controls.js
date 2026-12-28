import {$,approach,clamp,smooth} from './math.js'
import {project} from './terrain.js'

// Preserve the chosen camera after the pointer lifts. Restrict the rotation
// so that the four HTML links never disappear behind the camera.
export function controls(app,s,map,pins){
  const plus=$('[data-zoom=in]'),minus=$('[data-zoom=out]')
  const max=()=>s.tall?1.08:1.14
  let moving=false,origin=0,vertical=0,zoom=1,yaw=0,pitch=0,live=1
  let pointer=-1,fromX=0,lastT=0,speed=0,pointerFocus=-1,keyFocus=-1,cursorTarget=null
  function changeFocus(){
    const i=pointerFocus===-1?keyFocus:pointerFocus
    if(s.active===i)return
    s.active=i
    if(i===-1)map.removeAttribute('data-focus')
    else map.dataset.focus=String(i)
    if(i!==-1)app.sfx('pin')
    app.refresh()
  }
  for(const [i,pin] of pins.entries()){
    pin.addEventListener('pointerenter',e=>{
      if(e.pointerType==='mouse'){pointerFocus=i;changeFocus()}
    })
    pin.addEventListener('pointerleave',()=>{pointerFocus=-1;changeFocus()})
    pin.addEventListener('focusin',()=>{keyFocus=i;changeFocus()})
    pin.addEventListener('focusout',()=>{keyFocus=-1;changeFocus()})
  }
  const bound=()=>s.tall?.155:.255
  function zoomTo(value){
    zoom=clamp(value,.85,max())
    plus.disabled=zoom>=max()-.001
    minus.disabled=zoom<=.851
    app.refresh()
  }
  function reset(){
    yaw=pitch=speed=0
    zoomTo(1)
  }
  plus.addEventListener('click',()=>zoomTo(zoom+.075))
  minus.addEventListener('click',()=>zoomTo(zoom-.075))
  $('[data-zoom=reset]').addEventListener('click',reset)
  map.addEventListener('pointerdown',e=>{
    if(e.target.closest('a,button')||e.button||moving)return
    moving=true;pointer=e.pointerId
    origin=e.clientX-yaw*s.w/.86;vertical=e.clientY-pitch*s.h/1.8
    fromX=e.clientX;lastT=e.timeStamp;speed=0
    map.setPointerCapture(e.pointerId)
    map.classList.add('held')
  })
  map.addEventListener('pointermove',e=>{
    if(!moving&&e.pointerType==='mouse'&&s.terrain&&!e.target.closest('a,button')){
      const r=map.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,points=s.terrain.points
      let best=Infinity,point=null
      for(let k=0;k<points.length;k+=96){
        const [px,py]=project(points[k],points[k+1],points[k+2],s,s.camera)
        const d=(px-x)**2+(py-y)**2
        if(d<best){best=d;point=[points[k],points[k+1]]}
      }
      cursorTarget=best<Math.pow(Math.min(s.w,s.h)*.18,2)?point:null
      app.refresh();return
    }
    if(!moving||pointer!==e.pointerId)return
    yaw=clamp(.86*(e.clientX-origin)/s.w,-bound(),bound())
    pitch=clamp(1.8*(e.clientY-vertical)/s.h,-.46,.46)
    speed=clamp(.7*speed+.3*(e.clientX-fromX)/s.w*1000/Math.max(8,e.timeStamp-lastT),-.42,.42)
    fromX=e.clientX;lastT=e.timeStamp
    app.refresh()
  })
  map.addEventListener('pointerleave',()=>{cursorTarget=null;app.refresh()})
  function release(e){
    if(e.timeStamp-lastT>85||app.pause)speed=0
    moving=false;pointer=-1;map.classList.remove('held')
  }
  map.addEventListener('lostpointercapture',release)
  addEventListener('blur',release)
  map.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return
    switch(e.key){
      case 'ArrowLeft':yaw=clamp(yaw-.075,-bound(),bound());break
      case 'ArrowRight':yaw=clamp(yaw+.075,-bound(),bound());break
      case 'ArrowUp':pitch=clamp(pitch-.17,-.46,.46);break
      case 'ArrowDown':pitch=clamp(pitch+.17,-.46,.46);break
      case '+':case '=':zoomTo(zoom+.075);break
      case '-':zoomTo(zoom-.075);break
      case '0':reset();break
      default:return
    }
    e.preventDefault()
    speed=0;app.refresh()
  })
  function step(dt){
    const {camera:cam,active,focus}=s
    if(active>=0)[focus.x,focus.y]=s.terrain.anchors[active]
    else if(cursorTarget)[focus.x,focus.y]=cursorTarget
    const eased=(value,dest,rate)=>{
      if(app.pause||Math.abs(value-dest)<.0003)return dest
      return approach(value,dest,rate,dt)
    }
    if(!moving&&speed){
      yaw=clamp(yaw+speed*dt,-bound(),bound())
      speed=eased(speed,0,15)
      if(Math.abs(speed)<.003)speed=0
    }
    cam.yaw=eased(cam.yaw,yaw,moving?19:13)
    cam.pitch=eased(cam.pitch,pitch,moving?19:13)
    live=eased(live,zoom,13)
    cam.zoom=live+.37*(1-smooth(.38,.907,s.p))
    focus.a=eased(focus.a,active!==-1 ? 1 : cursorTarget ? .55 : 0,9)
  }
  function resize(){
    yaw=clamp(yaw,-bound(),bound())
    zoomTo(zoom)
  }
  return {step,resize}
}
