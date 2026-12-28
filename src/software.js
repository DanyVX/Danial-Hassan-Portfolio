import {drawKey,guideLines} from './mechanism.js'
import heights from './switch.mesh'
import {clamp,fitCanvas,mix,smooth,random} from './math.js'

const square=(n)=>{
  const c=document.createElement('canvas')
  c.width=c.height=n
  return c
}

// A separate renderer for machines without accelerated WebGL. The same relief,
// sampled source colours, project anchors and polar coordinates drive both.
export function software(canvas,img,plates){
  const n=256,rand=random(578)
  const sample=square(n).getContext('2d',{willReadFrequently:true})
  sample.drawImage(img,0,0,n,n)
  let pixels
  try{pixels=sample.getImageData(0,0,n,n).data}catch{pixels=null}
  const luma=new Uint8Array(n*n)
  for(let i=0;i<luma.length;i++)luma[i]=pixels?pixels[i*4+3]*(1-.72*pixels[i*4+1]/255):heights[i]
  const cloud=new Float32Array(n*n*7)
  let count=0
  for(let i=0;i<n*n;i++){
    const idx=Math.floor(rand()*n*n)
    const u=(idx%n+rand())/n,v=(Math.floor(idx/n)+rand())/n
    const lum=luma[idx]/255
    if(lum<.058&&rand()>.064)continue
    cloud[count++]=u-.5;cloud[count++]=v-.5
    cloud[count++]=(heights[idx]/255-.625)*.568
    cloud[count++]=lum
    cloud[count++]=rand()
    cloud[count++]=rand()
    cloud[count++]=rand()
  }
  const characters=[]
  function codeSheet(seed){
    const c=square(784),g=c.getContext('2d'),rng=random(seed+342)
    const alpha=' ·:+=13>0H#DM@'
    g.font='600 11px Plex, monospace'
    g.textBaseline='middle'
    for(let y=6;y<784;y+=11)for(let x=2;x<784;x+=8){
      const ix=clamp(Math.round(x*255/784),2,253),iy=clamp(Math.round(y*255/784),2,253)
      const r=iy*n+ix
      const b=(luma[r]+luma[r-1]+luma[r+1]+luma[r+n]+luma[r-n])*.2/255
      if(b<.06)continue
      g.globalAlpha=clamp((b*2.4+.07)*(.71+rng()*.49))
      g.fillStyle=b<.17?'#4865c7':b<.34?'#1e40f3':b<.56?'#141858':'#0c1023'
      const k=clamp(Math.floor(Math.sqrt(b)*14+(rng()-.54)*6),1,alpha.length-1)
      g.fillText(alpha[k],x,y)
    }
    return c
  }
  function warm(){
    characters.push(codeSheet(characters.length))
    if(characters.length<3)schedule(warm)
  }
  function schedule(fn){
    if(window.requestIdleCallback)requestIdleCallback(fn,{timeout:1350})
    else setTimeout(fn,160)
  }
  let started=false
  const field=square(1),ctx=field.getContext('2d')
  let c,particles,bytes,width,height,ratio
  function resize(s){
    empty=false
    c=fitCanvas(canvas,s.w,s.h,Math.min(s.ratio,1.4))
    ratio=Math.min(1.2,s.ratio,Math.sqrt(1480000/(s.w*s.h)))
    const w=Math.ceil(s.w*ratio),h=Math.ceil(s.h*ratio)
    if(w!==width||h!==height){
      width=w;height=h
      particles=bytes=null
    }
  }
  function skeleton(s){
    const {face,aim,wire:k,time:t,dragX,dragY}=s
    if(k<.01)return
    c.save()
    const d=face.d
    const N=s.lite?32:s.tall?42:57
    const coord=new Float32Array(N*N*3)
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const i=(y*N+x)*3
      const u=x/(N-1),v=y/(N-1)
      const idx=Math.round(v*255)*n+Math.round(u*255)
      const z=(heights[idx]/255-.625)*.568
      let a=u-.5-z*s.rx,b=v-.5-z*s.ry
      let dx=a+(face.x-aim.x)/d,dy=b+(face.y-aim.y)/d
      const force=Math.exp(-(dx*dx+dy*dy)*26)
      a+=force*(.11*dragX-.25*dx)
      b+=force*(.18*dragY-.25*dy)
      const w=z+.36+.05*Math.sin(t*4+v*22)
      const phase=(a+.4*b)*4+t*2
      coord[i]=face.x+(a+.019*Math.cos(phase)*w*k)*d
      coord[i+1]=face.y+(b+.006*Math.sin(phase)*w*k)*d
      coord[i+2]=luma[idx]>21||luma[idx+2]>30?w:0
    }
    c.globalAlpha=k*.78;c.strokeStyle='#2040f0';c.lineWidth=.74
    c.beginPath()
    for(let y=1;y<N;y++)for(let x=1;x<N;x++){
      const i=(y*N+x)*3
      if(!coord[i+2])continue
      const X=coord[i],Y=coord[i+1]
      const left=i-3,above=i-3*N
      if(coord[left+2]){c.moveTo(coord[left],coord[left+1]);c.lineTo(X,Y)}
      if(coord[above+2]){c.moveTo(X,Y);c.lineTo(coord[above],coord[above+1])}
      if(coord[above+2]&&coord[left+2]&&((x+y)%2||coord[i+2]>.44)){
        c.moveTo(coord[above],coord[above+1]);c.lineTo(coord[left],coord[left+1])
      }
    }
    c.stroke()
    c.fillStyle='#101010'
    for(let i=0;i<coord.length;i+=15){
      if(coord[i+2]>.16)c.fillRect(coord[i]-.8,coord[i+1]-.8,1.6,1.6)
    }
    c.restore()
  }
  function surface(s){
    const {face,aim,time:t,p,entry,wire,code,energy,breakup,dragX,dragY}=s
    const d=face.d
    const amount=1-smooth(.055,.34,p)
    if(amount<=.001||breakup>=.999)return
    const size=d*(1+.055*energy+smooth(0,.43,p)*.19+s.kick*.055)
    const x=face.x-size*(.5+s.rx*.104)+d*dragX*.125
    const y=face.y-size*(.5+s.ry*.109)+d*dragY*.125
    const a=amount*(1-.88*entry)*(1-breakup)
    guideLines(c,s)
    drawKey(c,s,plates,img)
    c.save()
    // Reveal a local code print on hover in the Canvas fallback as well.
    const proximity=Math.hypot(aim.x-face.x,aim.y-face.y)/d
    if(!started&&(s.held||code>.01||aim.z>.02&&proximity<.61)){
      started=true
      warm()
    }
    if(characters.length&&aim.z>.03&&proximity<.54&&!s.reduced&&p<.09){
      c.save();c.beginPath();c.arc(aim.x,aim.y,d*.115,0,Math.PI*2);c.clip()
      c.globalAlpha=aim.z*.82*a
      c.drawImage(characters[Math.floor(t*3)%characters.length],x,y,size,size)
      c.restore()
    }
    const rng=random(Math.floor(t*12))
    const cuts=entry*.27+wire*.53+code*.88+s.tick*.68
    c.globalAlpha=.5*cuts*a
    for(let i=0;i<Math.floor(14*cuts);i++){
      const v=rng()*.96,off=d*(rng()-.5)*.18
      const sy=img.naturalHeight||img.height,h=.003+.016*rng()
      c.drawImage(img,0,v*sy,sy,h*sy,x+off,y+v*size,size,size*h)
    }
    if(code>.003&&characters.length){
      const f=Math.floor(t*6)
      c.globalAlpha=a*code
      const sheet=characters[f%characters.length]
      for(let i=0;i<28;i++){
        const y0=i*28
        const offset=code*size*(.003*Math.sin(t*6.3+i*.52)+.12*dragX)
        c.drawImage(sheet,0,y0,784,28,x+offset,y+size*i/28,size,size/28+.16)
      }
    }
    c.restore()
    skeleton(s)
  }
  function motes(s){
    const {face,entry,p,aim,wave,wire,time:t,breakup:breaks}=s
    if(p>=.457)return
    const d=face.d
    const blend=smooth(.094,.63,p)
    const travel=smooth(.05,.51,p)
    const expand=smooth(.03,.24,p)
    const fx=face.x,fy=face.y
    const fx2=fx+s.dragX*d*.27,fy2=fy+s.dragY*d*.23
    const seamy=1-smooth(.22,.457,p)
    const energy=Math.max(energyLevel(s),expand,entry)
    const idle=energy<.015
    const dx1=(fx-aim.x)/d,dy1=(fy-aim.y)/d
    const active=aim.z>.004&&Math.abs(dx1)<.76&&Math.abs(dy1)<.76
    // Wait for the compressed key to open again. Early particles would
    // reproduce the resting pose on top of a fully depressed switch.
    if(idle&&!active||s.energy<.30&&p<.005&&entry<.003)return
    const show=Math.max(smooth(.3,.405,s.energy),smooth(0,.065,p),smooth(.003,.16,entry))
    const cw=Math.cos(s.camera.yaw),sw=Math.sin(s.camera.yaw)
    const cx=Math.cos(s.rx+travel*.94),sx=Math.sin(s.rx+travel*.94)
    const cy=Math.cos(s.ry-travel*.45),sy=Math.sin(s.ry-travel*.45)
    const n=s.terrain.points.length/4
    // The cloud is shuffled at construction. A prefix gives a fixed,
    // evenly distributed lower-density sample without reseeding the image.
    const num=s.lite||idle?Math.min(6800*7,count):entry>0&&p===0&&!s.held?Math.min(10800*7,count):count
    if(!particles){
      field.width=width;field.height=height
      particles=ctx.createImageData(width,height)
      bytes=new Uint32Array(particles.data.buffer)
    }else bytes.fill(0)
    for(let i=0;i<num;i+=7){
      const u=cloud[i],v=cloud[i+1],z=cloud[i+2],lum=cloud[i+3],r=cloud[i+4],q=cloud[i+5],b=cloud[i+6]
      let x=u*cx-z*sx,y=v*cy-z*sy
      const dx=x+dx1,dy=y+dy1
      const force=active?aim.z*Math.exp(-(dx*dx+dy*dy)*55):0
      if(idle&&force<.04)continue
      const kick=wave.a>.005?wave.a*Math.exp(-((Math.sqrt(dx*dx+dy*dy)-.94*wave.t)**2)*175):0
      x+=-dx*.27*force+dx*.24*kick
      y+=-dy*.27*force+dy*.24*kick
      let px=fx+d*(x+(q-.51)*entry*.79+(r-.5)*(.026*wire+.12*expand))
      let py=fy+d*(y+(b-.51)*entry*.74+(q-.5)*(.035*wire+.093*expand))
      let alpha=lum*((.28*wire+.7*s.code)+.62*entry+.23*force+.9*wire+expand*1.65+kick*1.35)
      let shine=(r>.95?1.2:.74)*lum
      if(breaks>.001){
        const fly=smooth(0,.79,breaks-(q-.5)*.43)
        const a=Math.atan2(y,x)
        let radius=Math.sqrt(x*x+y*y)
        const angle=a+fly*(3.52+4.62*(1-radius*1.71)+t*.86+q*.48)
        const orbit=(.068+.89*radius)*(.79+.26*q)+.03*fly*Math.sin(4*angle+9*radius-t*1.2)
        const ex=Math.cos(angle),ey=Math.sin(angle)
        px=mix(px,fx2+d*(ex*orbit+.08*ey*orbit),fly)
        py=mix(py,fy2+d*(ey*.845*orbit-.21*ex*orbit),fly)
        alpha+=breaks*(.054+2.25*lum)*(.61+q)
        shine=breaks*lum*1.42+.14*b
      }
      if(p>.11){
        const i1=Math.floor(q*n)*4,a=s.terrain.points[i1]-.5,z1=s.terrain.points[i1+1]-.65,e=s.terrain.points[i1+2]
        const zz=z1*cw-a*sw*1.5
        const persp=1+.31*zz
        const ex=((a*cw+z1*sw*.52)*persp*s.camera.zoom+.5)*s.w
        const ey=((zz*(s.tall?.43:.46)+.158+s.camera.pitch*.067-e*persp*(s.tall?.63:.77))*s.camera.zoom+.5)*s.h
        const wave=Math.sin(3.14159*blend)
        px=mix(px,ex,blend)+wave*s.w*.04*Math.sin(v*7+q*.22)
        py=mix(py,s.h*.56+ey*.31,blend)+wave*d*(.04*Math.sin(7*u+b*.92)+.06*v)
        alpha=(alpha+.12*blend)*seamy
      }
      alpha*=s.lite?show*1.15:show
      const xx=(px*ratio)|0,yy=(py*ratio)|0
      if(xx<1||yy<1||xx>=width-2||yy>=height-2||alpha<.045)continue
      const address=xx+yy*width
      const opacity=Math.min(255,alpha*255+(bytes[address]>>>24))|0
      const red=13+21*shine|0
      const green=25+38*shine|0
      const blue=58+151*shine|0
      const rgb=Math.min(255,red)|(Math.min(255,green)<<8)|(Math.min(255,blue)<<16)
      bytes[address]=rgb|(opacity<<24)
      if(b>.71&&alpha>.35){
        const neighbor=rgb|((opacity>>1)<<24)
        bytes[address+1]=neighbor
        if(b>.86)bytes[address+width]=neighbor
      }
    }
    ctx.putImageData(particles,0,0)
    c.drawImage(field,0,0,s.w,s.h)
  }
  function energyLevel(s){return s.energy+.8*s.wave.a}
  let empty=false
  return {resize,points:count/7,triangles:0,draw(s){
    if(s.p>=.457&&empty&&canvas.width)return
    empty=s.p>=.457
    c.globalCompositeOperation='source-over'
    c.fillStyle='#f7f7f4'
    c.fillRect(0,0,s.w,s.h)
    c.globalCompositeOperation='source-over'
    if(s.p<.34)surface(s)
    motes(s)
    c.globalCompositeOperation='source-over'
  }}
}
