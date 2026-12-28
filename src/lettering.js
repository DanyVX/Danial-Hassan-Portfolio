import {$,$$,clamp,mix,smooth,approach} from './math.js'

// The lockup is drawn in the coordinate system of the twelve source outlines.
// While the pointer is nearby, bend the contours themselves. Resting letters
// always use the original, unflattened quadratic curves.
export function flatten(d){
  const commands=d.match(/[MLHVQZ]|-?(?:\d+\.?\d*|\.\d+)/g)
  let x=0,y=0,sx=0,sy=0,op,idx=0
  const paths=[]
  const read=()=>Number(commands[idx++])
  function segment(u,v,qx=(x+u)/2,qy=(y+v)/2){
    const count=Math.max(2,Math.ceil((Math.hypot(qx-x,qy-y)+Math.hypot(u-qx,v-qy))/26))
    const line=paths.at(-1)
    for(let i=1;i<=count;i++){
      const a=i/count,b=1-a
      line.push([x*b*b+2*a*b*qx+u*a*a,y*b*b+2*a*b*qy+v*a*a])
    }
    x=u;y=v
  }
  while(idx<commands.length){
    if(/^[A-Z]$/.test(commands[idx]))op=commands[idx++]
    switch(op){
      case 'M':sx=x=read();sy=y=read();paths.push([[x,y]]);op='L';break
      case 'L':segment(read(),read());break
      case 'H':segment(read(),y);break
      case 'V':segment(x,read());break
      case 'Q':{const qx=read(),qy=read();segment(read(),read(),qx,qy);break}
      case 'Z':segment(sx,sy);op=null;break
      default:throw new Error('Unsupported outline command')
    }
  }
  return paths
}

export function lettering(app,title){
  const glyphs=$$('[data-glyph]',title).map(el=>{
    const d=el.getAttribute('d')
    return {el,d,x:+el.dataset.x*3755,y:400+(+el.dataset.row)*839,paths:flatten(d),changed:false,prev:0}
  })
  let rx=0,ry=0,w=0,h=0,px=0,py=0,active=0,velocity=0,moving=false,pid,originX=0,originY=0
  let u=0,v=0,vx=0,vy=0,stretch=0,prevX=0,prevY=0,first=true
  function resize(stage){
    let x=0,y=0
    for(let node=title;node&&node!==stage;node=node.offsetParent){x+=node.offsetLeft;y+=node.offsetTop}
    rx=x;ry=y;w=title.offsetWidth;h=title.offsetHeight
  }
  title.addEventListener('pointerdown',e=>{
    if(e.button||app.pause||moving)return
    moving=true;pid=e.pointerId;originX=e.clientX;originY=e.clientY
    title.setPointerCapture(pid)
  })
  title.addEventListener('lostpointercapture',()=>{moving=false})
  addEventListener('blur',()=>{moving=false})
  function draw(dt,progress,entry){
    const m=app.mouse
    const x=(m.x-rx)/w*3755,y=(m.y-ry)/h*1642
    const hover=!app.pause&&progress<.11&&(moving||m.visible&&x>-240&&x<3960&&y>-225&&y<1845)
    if(first||active<.003){px=prevX=x;py=prevY=y;first=false}
    const tx=moving?clamp((m.x-originX)*3755/w,-290,290):0
    const ty=moving?clamp((m.y-originY)*1642/h,-245,245):0
    for(let i=0;i<4;i++){
      const step=dt*.25
      velocity+=((Number(hover)-active)*312-velocity*23)*step
      active+=velocity*step
      vx+=((tx-u)*247-vx*18)*step;u+=vx*step
      vy+=((ty-v)*247-vy*18)*step;v+=vy*step
    }
    if(app.pause)active=velocity=u=v=vx=vy=0
    px=approach(px,x,20,dt);py=approach(py,y,20,dt)
    stretch=approach(stretch,clamp(Math.hypot(px-prevX,py-prevY)/136),12,dt)
    prevX=px;prevY=py
    for(let i=0;i<glyphs.length;i++){
      const g=glyphs[i]
      const bend=active>.003&&Math.abs(g.x-px)<1510&&Math.abs(g.y-py)<1130
      if(bend){
        const amount=(.25+.17*stretch)*active
        let path=''
        for(const ring of g.paths){
          path+='M'
          for(const [a,b] of ring){
            const dx=a-px,dy=b-py
            const weight=Math.exp(-dx*dx/297000-dy*dy/161500)
            const ex=smooth(0,195,Math.min(a,3755-a)),ey=smooth(0,188,Math.min(b,1642-b))
            const ox=dx*amount*.67+u*.69
            const oy=dy*amount*1.52+v*.94
            path+=Math.round(a+ox*weight*ex)+' '+Math.round(b+oy*weight*ey)+' '
          }
          path+='Z'
        }
        g.el.setAttribute('d',path);g.changed=true
      }else if(g.changed){
        g.el.setAttribute('d',g.d);g.changed=false
      }
      const rise=app.pause?0:1-smooth(.012+i*.018,.56+i*.024,entry)
      const depth=app.pause?0:smooth(.01+.014*(i%6),.305,progress)
      const offset=Math.round(rise*132+depth*((i<6?-1:1)*(86+Math.cos(i*2.53)*72)))
      const k=1+depth*(.085+.13*Math.cos(i*1.65))
      const pose=depth?`translate(${(g.x-1877)*depth*.11} ${offset}) translate(${g.x} ${g.y}) scale(${k}) translate(${-g.x} ${-g.y})`:offset?`translate(0 ${offset})`:''
      if(pose!==g.prev){
        if(pose)g.el.setAttribute('transform',pose)
        else g.el.removeAttribute('transform')
        g.prev=pose
      }
    }
  }
  return {resize,draw}
}

// Wait until document load before attaching media. A failed autoplay attempt
// must never cause a per-frame play() retry or hold up the rest of the site.
export function titleFilm(el,app){
  const canWebM=el.canPlayType('video/webm; codecs="vp9"')
  const clips=canWebM?[el.dataset.webm,el.dataset.src]:[el.dataset.src]
  let allowed=document.readyState==='complete',want=false,current=0,timer=0,attempt=0,blocked=false
  el.muted=true
  function stop(){
    clearTimeout(timer);attempt++;el.pause()
  }
  function advance(){
    if(!want||!allowed||blocked||current>=clips.length)return
    stop();current++;start()
  }
  function start(){
    if(!want||!allowed||blocked||current>=clips.length)return
    const token=++attempt
    if(el.getAttribute('src')!==clips[current])el.src=clips[current]
    timer=setTimeout(()=>{
      if(token===attempt&&el.readyState<2)advance()
    },3000)
    el.play()?.catch(e=>{
      if(token!==attempt)return
      if(e.name==='NotAllowedError'){blocked=true;clearTimeout(timer)}
      else if(e.name!=='AbortError')advance()
    })
  }
  function update(value){
    if(want===value)return
    want=value
    if(want)start()
    else stop()
  }
  el.addEventListener('playing',()=>{
    clearTimeout(timer)
    el.classList.add('loaded')
    if(!want)stop()
  })
  addEventListener('load',()=>{allowed=true;start()},{once:true})
  addEventListener('pointerdown',()=>{
    if(blocked&&want&&!app.pause){blocked=false;start()}
  },{passive:true})
  return update
}
