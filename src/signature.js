import {$,$$,fitCanvas,clamp,mix,random,smooth} from './math.js'

const stamp=(paths,w,h)=>{
  const tile=document.createElement('canvas')
  tile.width=w;tile.height=h
  const c=tile.getContext('2d',{willReadFrequently:true})
  c.scale(w/77,h/40)
  for(const path of paths)c.fill(path,'evenodd')
  const bits=c.getImageData(0,0,w,h).data,coords=[]
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(bits[(y*w+x)*4+3]>120)coords.push([(x+.5)/w,(y+.5)/h])
  }
  return coords
}

// Take ink samples of the actual contact letters, in their current spring
// positions. Only one small readback is needed per return journey.
function takeImprint(w,h){
  const tile=document.createElement('canvas')
  const scale=Math.min(1,525/w,555/h)
  tile.width=w*scale;tile.height=h*scale
  const g=tile.getContext('2d',{willReadFrequently:true})
  g.scale(scale,scale)
  g.textAlign='center';g.textBaseline='alphabetic'
  const css=getComputedStyle($('.invitation'))
  g.font=css.fontWeight+' '+css.fontSize+' '+css.fontFamily
  const m=g.measureText('H')
  for(const ch of $$('.elastic')){
    const r=ch.getBoundingClientRect()
    const text=ch.textContent
    const width=ch.offsetWidth
    g.save()
    g.translate(r.x+r.width*.5,r.y+r.height*.5)
    g.scale(r.width/width,r.height/ch.offsetHeight)
    g.fillText(text,0,m.actualBoundingBoxAscent/2)
    g.restore()
  }
  const ink=g.getImageData(0,0,tile.width,tile.height).data
  const samples=[]
  for(let y=0;y<tile.height;y++)for(let x=0;x<tile.width;x++)
    if(ink[4*(y*tile.width+x)+3]>125)samples.push([x/scale,y/scale])
  return samples
}

export function signature(app){
  const identity=$('.identity'),logo=$('.mark',identity)
  const paths=$$('path',logo).map(p=>new Path2D(p.getAttribute('d')))
  let canvas,ctx,w,h,fragments,cell,goal
  function stop(){
    if(!canvas)return
    canvas.remove()
    ctx=canvas=fragments=null
    document.documentElement.classList.remove('retracing')
  }
  function begin(){
    stop()
    w=innerWidth;h=innerHeight
    if(app.pause||app.menu||w<260||h<270||!$('.elastic').offsetWidth)return false
    // The footer moves into view before the header changes color. Its
    // return link already works at that point, including after a reflow.
    // Sample the visible letters even when the last few pixels remain.
    const clip=Math.max(0,$('.footer-wrap').getBoundingClientRect().top)
    if(clip>=h)return false
    const print=$('.invitation').getBoundingClientRect()
    if(print.top>=h||print.bottom<=clip)return false
    const seeds=takeImprint(w,h)
    if(seeds.length<60)return false
    const stencil=stamp(paths,w<540?72:117,w<540?38:61)
    const line=logo.getBoundingClientRect()
    const rand=random(329)
    const size=Math.min(w*.55,Math.max(w*.285,245),h*.65)
    const x=w*(w<700?.56:.65)-size*.5,y=h*(w<700?.32:.43)-size*.26
    fragments=[]
    const limit=Math.min(w<560?4400:8350,seeds.length)
    for(let i=0;i<limit;i++){
      const [u,v]=stencil[Math.floor(rand()*stencil.length)]
      const [sx,sy]=seeds[Math.floor(i/limit*seeds.length)]
      fragments.push([sx,sy,u*size+x,v*size*.52+y,line.x+line.width*u,line.y+line.height*v,rand(),rand()])
    }
    cell=Math.max(1.3,w/420,Math.sqrt(seeds.length/limit)*Math.max(w/525,h/555))
    goal=1.3*size/(w<540?72:117)
    canvas=document.createElement('canvas')
    canvas.className='reprise'
    canvas.setAttribute('aria-hidden','true')
    document.body.append(canvas)
    ctx=fitCanvas(canvas,w,h,Math.min(1.25,devicePixelRatio))
    document.documentElement.classList.add('retracing')
    draw(0)
    return true
  }
  function draw(t){
    if(!ctx||t>=1||app.pause||app.menu){stop();return}
    ctx.clearRect(0,0,w,h)
    const fade=smooth(.575,.88,t)
    ctx.fillStyle='#101113'
    ctx.globalAlpha=(1-fade)*smooth(0,.12,t)
    ctx.fillRect(0,0,w,h)
    const light=t>.695
    for(const [sx,sy,dx,dy,lx,ly,r,q] of fragments){
      const k=smooth(.02+sx/w*.17,.421+.15*r,t)
      const fly=smooth(.57+.12*r,.945+.05*q,t)
      const ease=Math.sin(Math.PI*k)
      const arc=Math.sin(Math.PI*fly)
      const x=mix(mix(sx,dx,k),lx,fly)+w*(ease*(q-.5)*.41+arc*(r-.43)*.21)
      const y=mix(mix(sy,dy,k),ly,fly)+h*(ease*(r-.61)*.48-arc*(.069+q*.095))
      const width=mix(mix(cell,goal,k),1.1,fly)
      ctx.globalAlpha=smooth(0,.16,t)*(1-smooth(.865,1,t))*(.97-.25*ease)
      ctx.fillStyle=q<.145?'#6985fc':light?'#131416':'#f7f7f4'
      ctx.fillRect(x,y,width+.21*ease*w*(.006+r*.022),width)
    }
  }

  // A second deliberate activation unfolds the header mark in place.
  let raf=0,tile,previous=-Infinity
  function hide(){
    cancelAnimationFrame(raf)
    tile?.remove();tile=null
    logo.style.removeProperty('opacity')
  }
  function reveal(){
    if(app.pause||!logo.clientWidth)return
    hide()
    const rw=logo.clientWidth,rh=logo.clientHeight
    const sw=Math.min(rw*2.5,innerWidth<480?100:225)
    const points=stamp(paths,46,24)
    tile=document.createElement('canvas')
    tile.className='overprint'
    tile.setAttribute('aria-hidden','true')
    identity.append(tile)
    const c=fitCanvas(tile,sw,Math.max(55,rh+18),Math.min(2,devicePixelRatio))
    const mid=Math.max(55,rh+18)*.5
    const start=performance.now(),rand=random(Math.floor(start))
    const chaos=points.map(()=>[rand(),rand(),rand()])
    function tick(now){
      if(now-start>1770||app.pause||document.hidden){hide();return}
      const t=clamp((now-start)/1750)
      const open=smooth(0,.145,t)*(1-smooth(.82,1,t))
      const scatter=smooth(.2,.45,t)*(1-smooth(.66,.93,t))
      const bits=smooth(.32,.44,t)*(1-smooth(.58,.72,t))
      const scale=rw/77
      const ink=getComputedStyle(logo).color
      logo.style.opacity=String(1-open)
      c.clearRect(0,0,sw,mid*2)
      c.save();c.translate(0,mid-rh/2);c.scale(scale,scale)
      c.strokeStyle=ink;c.lineWidth=1.3
      c.globalAlpha=open*(1-scatter)
      for(const path of paths)c.stroke(path)
      c.restore()
      c.font='500 7.5px Plex,monospace'
      c.textAlign='center';c.textBaseline='middle'
      for(let i=0;i<points.length;i++){
        const [x,y]=points[i],[u,v,z]=chaos[i]
        const a=x*6.28+t*8
        const nx=mix(rw*x,sw*(.06+.86*x)+Math.sin(a*2)*7,scatter)
        const ny=mid+mix((y-.5)*rh,Math.sin(a)*Math.sin(x*3.14)*(z>.5?-1:1)*mid*.75,scatter)+Math.sin(scatter*Math.PI)*(u-.5)*mid
        c.fillStyle=z>.63?'#5575fa':ink
        c.globalAlpha=open*(.38+.62*v)
        if(bits>.05&&i%10===0)c.fillText(v>.5?'1':'0',nx,ny)
        else if(bits<.9)c.fillRect(nx,ny,(1-bits)*1.3,1.3)
      }
      raf=requestAnimationFrame(tick)
    }
    raf=requestAnimationFrame(tick)
  }
  identity.addEventListener('click',e=>{
    const now=performance.now()
    if(now-previous<480){
      e.preventDefault()
      previous=-Infinity
      app.toggleInspection?.()
      reveal()
    }else previous=now
  })
  addEventListener('resize',()=>{hide();stop()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden){hide();stop()}})
  return {begin,draw,stop,hide}
}
