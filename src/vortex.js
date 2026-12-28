import {clamp,mix,random,smooth} from './math.js'
const tau=2*Math.PI
const rand=random(446)
const lanes=Array.from({length:104},()=>[rand(),rand(),rand(),rand()])

// Logarithmic streamlines provide an afterimage of the orbit as it pulls
// inward. The center follows the same drag displacement as the point field.
export function vortex(c,s){
  const a=smooth(.085,.92,s.breakup)*(1-smooth(.04,.3,s.p))
  if(a<=.001)return
  const {face,dragX,dragY,time:t,aim}=s
  const d=face.d
  const cx=face.x+.27*d*dragX,cy=face.y+.23*d*dragY
  const radius=d*(.36-.026*Math.sin(t*1.94))
  const base=-.39+.15*aim.ny+dragY*.47
  c.save()
  c.translate(cx,cy)
  c.rotate(base)
  c.scale(1,.64+.07*aim.ny)
  c.globalCompositeOperation='source-over'
  c.globalAlpha=a*.84
  const glow=c.createRadialGradient(0,0,0,0,0,radius*1.22)
  for(const [at,cl] of [[0,'#06081400'],[.105,'#0f4b7d0a'],[.13,'#133eecc0'],[.18,'#173af359'],[.36,'#097de02e'],[.64,'#1249a218'],[1,'#0b287700']])glow.addColorStop(at,cl)
  c.fillStyle=glow
  c.fillRect(-radius*1.3,-radius*1.3,radius*2.6,radius*2.6)
  c.lineCap='round'
  const strands=s.lite?64:lanes.length,steps=s.lite?30:48
  for(let i=0;i<strands;i++){
    const [u,v,w,b]=lanes[i]
    const phase=(i%4)*Math.PI/2+u*.84+.84*t+.59*Math.sin(b*12+t*.44)
    const start=(.104+v*.105)
    const endRad=(.51+.81*w)
    c.lineWidth=i%8===0?1.34:.71
    c.globalAlpha=a*(.055+.19*b)
    c.strokeStyle=i%8===0?'#121a5a':i%3===1?'#173ffe':'#1226a0'
    c.beginPath()
    const begin=(t*(.155+.218*b)+v)%1
    for(let j=0;j<=steps;j++){
      const q=(j/steps)*(.4+u*.42)+.12*v
      const theta=phase+4.42*(1-q)*(1-q)+(.5-b)*.25*Math.sin(11*q+t)
      const r=radius*mix(start,endRad,q*q)
      const x=r*Math.cos(theta),y=r*Math.sin(theta)
      if(j)c.lineTo(x,y)
      else c.moveTo(x,y)
    }
    c.stroke()
    const f=1-begin
    const theta=phase+4.42*(1-f)*(1-f)+(.5-b)*.25*Math.sin(11*f+t)
    const r=radius*mix(start,endRad,f*f)
    c.globalAlpha=a*clamp(1-f*f)*(.4+v*.6)
    c.fillStyle=i%4?'#1939d4':'#f4ffff'
    c.fillRect(Math.cos(theta)*r,Math.sin(theta)*r,.8+v*2,1.2+u*2)
  }
  // A dark aperture and a narrow plasma rim keep the vanishing point clear.
  c.globalCompositeOperation='source-over'
  c.globalAlpha=a*.92
  c.beginPath();c.arc(0,0,radius*.144,0,tau)
  c.fillStyle='#04090e';c.fill()
  c.lineWidth=1.4;c.strokeStyle='#2145ed';c.stroke()
  c.restore()
}

// Each row is a section of the same height field as the project pins.
// The key fans open in depth. The sections spread across the paper, then
// settle exactly onto the topography. This path is shared by both renderers.
export function unfold(s){
  const p=s.p,velocity=clamp(s.velocity||0,-3,3)
  const spread=smooth(.105,.54,p), rise=smooth(.38,.907,p)
  const peak=4*spread*(1-spread)
  return {spread,rise,peak,shear:velocity*peak*.037,lift:peak*(1+.016*Math.abs(velocity))}
}

// A single ink layer is shared by both renderers. Projecting near ridges
// first gives each pixel column a horizon. This avoids painting the entire
// page once for every contour, especially costly in software browsers.
let ink,horizon,pixels
export function passage(c,s){
  const {p,w,h,face,camera:cam,terrain,focus}=s
  if(p<.105)return
  const {spread,rise,peak,shear,lift}=unfold(s)
  const {points,cols,rows}=terrain
  const co=Math.cos(cam.yaw),si=Math.sin(cam.yaw)
  const pitch=cam.pitch,zoom=cam.zoom
  const height=s.tall?.63:.77
  // Restore full topographic detail at the map, even on a slow device.
  const tracing=s.lite&&p<.92
  const detail=tracing?(s.tall?58:89):s.tall?94:s.low?129:166
  const edge=Math.min(cols,tracing?110:245)
  const stages=1-smooth(.79,1,p)
  const mesh=!!s.inspect
  const width=c.canvas.width,high=c.canvas.height
  if(!width||!high)return
  if(!ink||ink.width!==width||ink.height!==high){
    ink=c.createImageData(width,high)
    pixels=new Uint32Array(ink.data.buffer)
    horizon=new Float32Array(width)
  }
  horizon.fill(high*3)
  pixels.fill(0)
  const scaleX=width/w,scaleY=high/h
  const nib=scaleX*Math.min(1.26,.85+w/3900)
  const occlusion=mesh?.36:.94*smooth(.04,.87,rise)
  const ax=face.x,ay=face.y,d=face.d
  const eased=smooth(.106,.292,p)
  const speed=clamp(s.velocity||0,-3,3)
  for(let j=detail-1;j>=0;j--){
    const t=j/(detail-1)
    const row=Math.round(t*(rows-1))*cols
    const delay=(t-.5)*.15
    const fan=smooth(.086+delay,.525+delay,p)
    const spring=peak*Math.sin(t*6.28+spread*4.34)
    const depth=smooth(-.017,.189,t)*(1-smooth(.765,1.03,t))
    if(!depth||!fan)continue
    const alpha=eased*depth*(mesh?.61:.69+.18*rise)
    const blue=mesh||j%14===5&&stages>.12
    const shade=Math.round(32+44*smooth(.49,1,t))
    const color=blue?0xc73f21:shade|((shade+5)<<8)|((shade+23)<<16)
    let x0=0,y0=0
    for(let i=0;i<edge;i++){
      const u=i/(edge-1)
      const k=(row+Math.round(u*(cols-1)))*4
      const x=points[k]-.5,z=points[k+1]-.65
      const dx=x*co+z*si*.52,dz=z*co-x*si*1.5
      const scale=1+.31*dz
      let elev=points[k+2]
      if(focus.a>.001){
        const a=x+.5-focus.x,b=z+.65-focus.y
        elev+=.025*Math.exp(-(a*a+b*b)*59)*focus.a
      }
      const sx=(.5+dx*scale*zoom)*w
      const sy=(.5+(dz*(s.tall?.43:.46)+.158+pitch*.067-elev*scale*height)*zoom)*h
      const flat=h*(.575+.322*t-.47*elev+.071*Math.sin(u*7.1+t*2.4+2*spread)+.024*spring)
      const originX=ax+d*((u-.5)*.26+.51*(.5-t))
      const originY=ay+d*((u-.5)*.092+.49*(t-.5))
      const xx=mix(originX,sx,fan)+d*shear*(t-.4)
      const yy=mix(originY,mix(flat,sy,rise),fan)-h*lift*(.107*Math.sin(4.8*u+1.5*t+2*spread)+.031*speed*(u-.5))
      // Cover the vertical projection of each line with a one-pixel
      // antialiasing fringe. Each column is touched at most once per ridge.
      const x1=xx*scaleX,y1=yy*scaleY
      if(i&&x1>0&&x0<width&&x1>x0){
        const slope=(y1-y0)/(x1-x0)
        const span=Math.min(8,nib*Math.sqrt(1+slope*slope))
        const r=.5*(span+1)
        const end=Math.min(width,Math.ceil(x1))
        for(let x=Math.max(0,Math.ceil(x0));x<end;x++){
          const y=y0+(x-x0)*slope
          const behind=y-horizon[x]
          const a=alpha*(1-occlusion*clamp(behind*.57+.18))
          if(behind<0)horizon[x]=y
          if(a<.02||y< -r||y>high+r)continue
          const stop=Math.min(high,Math.ceil(y+r))
          for(let py=Math.max(0,Math.ceil(y-r));py<stop;py++){
            const cover=Math.min(1,span,r-Math.abs(py-y))
            const addr=x+py*width,previous=pixels[addr]
            const old=previous>>>24
            const next=a*cover
            const opacity=Math.min(255,old+(255-old)*next)|0
            pixels[addr]=(opacity<<24)|(old>next*382?previous&0xffffff:color)
          }
        }
      }
      x0=x1;y0=y1
    }
  }
  c.putImageData(ink,0,0)
}
