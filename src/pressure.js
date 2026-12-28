import {$,clamp,approach,smooth} from './math.js'

// Resolve physical input into a continuous charge. The short impulse is
// independent of hold duration, so a tap still reveals the depth field.
export function pressure(app,s,target){
  const caption=$('.hold-copy',target),root=document.documentElement
  let displacement=0,velocity=0,key=null
  let held=false,fromX=0,fromY=0,tx=0,ty=0,pressAt=-1,releaseAt=-1,pulseAt=-1
  let pointer=null,pulse=false,startEnergy=0,releaseEnergy=0,lastGauge=-1
  function start(e){
    if(e.button>0||held||s.p>.35||e.isPrimary===false)return
    held=true;pressAt=performance.now();releaseAt=-1;startEnergy=s.energy
    pointer=e.pointerId??null
    fromX=e.clientX??s.face.x;fromY=e.clientY??s.face.y
    if(pointer!=null)target.setPointerCapture(pointer)
    const wave=s.wave
    wave.rebound=false;wave.level=1
    wave.x=fromX;wave.y=fromY;wave.t=0;wave.a=1
    Object.assign(s.aim,{x:fromX,y:fromY})
    pulseAt=pressAt;pulse=false;tx=ty=0
    root.classList.add('warping');caption.textContent='Release'
    app.sfx('warp');app.refresh()
  }
  function end(e){
    if(!held||(e.pointerId!=null&&e.pointerId!==pointer))return
    held=false;pointer=null;tx=ty=0
    releaseAt=performance.now();releaseEnergy=s.energy
    if(releaseEnergy>.39&&!app.pause&&['pointerup','keyup'].includes(e.type)){
      pulseAt=releaseAt
      Object.assign(s.wave,{x:s.face.x+s.dragX*s.face.d*.25,y:s.face.y+s.dragY*s.face.d*.25,rebound:true,level:releaseEnergy})
      app.sfx('swish')
    }
    pulse=releaseAt-pressAt<240&&['pointerup','keyup','click'].includes(e.type)
    root.classList.remove('warping');caption.textContent='Press & hold'
    app.refresh()
  }
  target.addEventListener('contextmenu',e=>e.preventDefault())
  target.addEventListener('pointerdown',start)
  target.addEventListener('lostpointercapture',end)
  target.addEventListener('pointermove',e=>{
    if(!held||e.pointerId!==pointer)return
    tx=clamp((e.clientX-fromX)/s.face.d,-.35,.35)
    ty=clamp((e.clientY-fromY)/s.face.d,-.35,.35)
  })
  target.addEventListener('keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)start(e)}
    if(e.key==='Escape')end(e)
  })
  target.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')end(e)})
  target.addEventListener('click',e=>{
    if(!e.detail&&!e.pointerType&&performance.now()-releaseAt>360){
      start({});end(e)
    }
  })
  target.addEventListener('blur',end)
  // D and H operate the switch from anywhere on the idle opening.
  addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.repeat||e.altKey||e.ctrlKey||e.metaKey||app.modal||app.menu||scrollY>5)return
    if(!['KeyD','KeyH'].includes(e.code)||e.target.closest?.('input,textarea,select,[contenteditable]'))return
    if(!held){key=e.code;start(e)}
  })
  addEventListener('keyup',e=>{if(e.code===key){key=null;end(e)}})
  for(const type of ['pointerup','pointercancel','blur'])addEventListener(type,end)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)end({type:'blur'})})
  function step(dt){
    if(s.p>.27&&held)end({type:'scroll'})
    const since=Math.max(0,app.now-pressAt)*.001
    const elapsed=Math.max(0,app.now-releaseAt)*.001
    const {wave,aim,face}=s,m=app.mouse
    if(held){
      const rise=1-Math.pow(1-clamp(since/2.36),1.37)
      s.energy=clamp(startEnergy+(1-startEnergy)*rise)
    }else if(releaseAt>=0){
      const tap=pulse?.38*smooth(0,.24,elapsed)*(1-smooth(.29,.76,elapsed)):0
      s.energy=Math.max(tap,releaseEnergy*(1-smooth(0,.69,elapsed)))
      if(elapsed>1.35)releaseAt=-1
    }else s.energy=0
    // A short rebound on release changes the projection and elastic orbit.
    s.kick=!held&&releaseAt>0&&!pulse?Math.sin(elapsed*15)*Math.exp(-elapsed*4.3)*releaseEnergy:0
    wave.t=pulseAt<0?2:Math.max(.001,(app.now-pulseAt)/1000)
    wave.a=(wave.level||1)*(1-smooth(.04,.92,wave.t))
    s.dragX=approach(s.dragX,tx,held?16:8,dt);s.dragY=approach(s.dragY,ty,held?16:8,dt)
    const usingKeys=held&&pointer===null
    const x=usingKeys?face.x:m.x,y=usingKeys?face.y:m.y
    const nx=clamp((x/s.w-.5)*2,-1,1),ny=clamp((y/s.h-.5)*2,-1,1)
    const interactive=(held||m.visible)&&!app.pause
    aim.nx=approach(aim.nx,interactive?nx:0,6.8,dt)
    aim.ny=approach(aim.ny,interactive?ny:0,6.8,dt)
    aim.x=approach(aim.x,interactive?x:face.x,18.5,dt)
    aim.y=approach(aim.y,interactive?y:face.y,18.5,dt)
    aim.z=approach(aim.z,interactive?1:0,14.8,dt)
    s.rx=-.088*aim.nx+Math.sin(s.time*.63)*.043+s.entry*.105-s.dragX*.65
    s.ry=-.063*aim.ny+Math.cos(s.time*.52)*.024-s.dragY*.57
    if(app.pause){
      s.rx=s.ry=s.dragX=s.dragY=s.kick=wave.a=aim.z=aim.nx=aim.ny=0
      s.energy=0
    }
    const value=Math.round(100-s.energy*100)
    if(value!==lastGauge){
      target.style.setProperty('--gauge',String(value))
      lastGauge=value
    }
    const targetPress=held ? 1-smooth(.24,.45,s.energy) : pulse?1-smooth(.16,.28,elapsed):0
    if(app.pause){displacement=Number(held);velocity=0}
    else for(let step=0;step<5;step++){
      const stepTime=dt*.2
      velocity+=((targetPress-displacement)*423-velocity*(targetPress>0?30:21))*stepTime
      displacement+=velocity*stepTime
    }
    s.press=displacement-.17*s.entry-.073*Math.sin(s.time*1.23)*(app.pause||held?0:1)
    if(root.classList.contains('reality')&&!held&&s.p<.1)s.energy=Math.max(s.energy,.58)
    s.wire=smooth(.22,.38,s.energy)*(1-smooth(.38,.57,s.energy))
    s.code=smooth(.39,.56,s.energy)*(1-smooth(.68,.90,s.energy))
    s.breakup=smooth(.61,.995,s.energy)
    s.held=held
  }
  return {step}
}
