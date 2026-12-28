import plates from './plates.json' with { type: 'json' }
import {projection,view,switchGeometry} from './key-shape.mjs'
import {clamp,smooth} from './math.js'

// Travel measured on the same axis as the modeled switch. A floating origin
// keeps the assembly centered as the parts move inward.
const travel=[13.35,13.35,1.1,-6.4,-14.4]
const axisX=Math.sin(view.roll), axisY=-Math.cos(view.roll)
const pitch=Math.cos(view.elevation), mm=1/view.span
const stroke=[axisX*pitch*mm,axisY*pitch*mm,Math.sin(view.elevation)*mm]
export async function loadPlates(onLoad=()=>{}){
  return Promise.all(plates.map(async p=>{
    const image=new Image()
    image.src='./media/'+p.file+'.webp'
    await image.decode()
    onLoad()
    return {...p,image}
  }))
}
export function vertices(images){
  // The three components of position are the orthographic projection and its
  // true camera depth. The fourth is the vertex's individual Z travel.
  const models=switchGeometry()
  const columns=Math.max(...images.map(p=>p.image.width))+4
  const rows=images.reduce((n,p)=>n+p.image.height+4,0)
  const atlas=document.createElement('canvas')
  atlas.width=columns;atlas.height=rows
  const g=atlas.getContext('2d')
  const data=new Float32Array(models.reduce((n,m)=>n+m.length*24,0))
  let k=0,py=0
  for(const [j,mesh] of models.entries()){
    const p=images[j]
    g.drawImage(p.image,2,py+2)
    for(const [a,b,c,material] of mesh)for(const position of [a,b,c]){
      const [x,y,z]=projection(...position)
      const shift=j===1?travel[1]-(position[2]-1.2)*.68:travel[j]
      data[k++]=x;data[k++]=y;data[k++]=z;data[k++]=shift
      data[k++]=((x-p.x)*p.image.width/p.w+2)/columns
      data[k++]=((y-p.y)*p.image.height/p.h+py+2)/rows
      data[k++]=material;data[k++]=j
    }
    py+=p.image.height+4
  }
  return {data,atlas,stroke}
}
function screen(s,z,lift,d){
  const {face,rx,ry,entry,kick,dragX,dragY,p}=s
  const dx=-rx*z*.26+dragX*.11+lift*stroke[0]
  const dy=-ry*z*.3+dragY*.1+lift*stroke[1]
  return [face.x+d*dx+(s.w*.5-face.x)*smooth(0,.54,p),
    face.y+d*(dy-entry*.016-kick*.012)]
}
// Fallback for machines without accelerated WebGL. Use independent projected
// plates, with the same travel and a freshly projected helix under load.
export function drawKey(c,s,images,img){
  const {face,entry,wire,code,breakup,p,time,press,aim}=s
  const move=smooth(.01,.41,p)
  const d=face.d*(1+move*.28+s.kick*.044)
  const alpha=clamp(1-.96*entry)*(1-smooth(.04,.31,p))*(1-breakup)*clamp(1-.8*wire-.94*code)
  if(alpha<.008)return
  const angle=-.27*move+s.dragX*.34+s.rx*.11
  c.save()
  c.globalAlpha=alpha
  if(!images.length){
    c.drawImage(img,face.x-d*.5,face.y-d*.5,d,d)
    c.restore()
    return
  }
  for(const [i,r] of images.entries()){
    const lift=press*travel[i]
    const z=[-.23,-.14,-.042,.049,.235][i]
    const [x,y]=screen(s,z,lift,d)
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    if(i===1&&Math.abs(press)>.035){
      drawSpring(c,d,press)
    }else{
      // Local parallax is strongest on the floating cap.
      const k=1+z*(s.rx*.44+s.ry*.3)
      c.transform(k,-s.ry*.029,s.rx*.04,k,0,0)
      c.drawImage(r.image,(r.x-.5)*d,(r.y-.5)*d,r.w*d,r.h*d)
    }
    c.restore()
  }
  // The registration mark flares only when a pointer crosses the key.
  const focus=aim.z*Math.exp(-((aim.x-face.x)**2+(aim.y-face.y)**2)/(d*d*.131))
  if(focus>.12&&s.energy<.15){
    const x=aim.x,y=aim.y,l=6+focus*7
    c.globalAlpha=focus*alpha*.5
    c.strokeStyle='#1228c3';c.lineWidth=.9
    c.beginPath();c.moveTo(x-l,y);c.lineTo(x+l,y);c.moveTo(x,y-l);c.lineTo(x,y+l);c.stroke()
  }
  c.restore()
}
const helix=Array.from({length:291},(_,i)=>{
  const f=i/290,t=f*Math.PI*14.5+.72
  const h=f<.1?f*.43:f>.9?1-(1-f)*.43:.043+(f-.1)*1.1425
  const [x,y]=projection(2.54*Math.cos(t),2.54*Math.sin(t),1.2+h*11.74)
  return [x-.5,y-.5,h*11.74]
})
function drawSpring(c,d,press){
  c.lineJoin='round';c.lineCap='round'
  // Back turns are painted first. Splitting by winding preserves the overlaps.
  for(let j=0;j<helix.length-1;j+=40){
    c.beginPath()
    for(let i=j;i<=j+40&&i<helix.length;i++){
      const [x,y,h]=helix[i]
      const lift=-press*.68*h
      c.lineTo((x+lift*stroke[0])*d,(y+lift*stroke[1])*d)
    }
    c.strokeStyle='#15171b';c.lineWidth=d*.0102;c.stroke()
    c.strokeStyle='#fafaf7';c.lineWidth=d*.0041;c.stroke()
  }
}
export function guideLines(c,s){
  const {face,press,p,entry,wire,breakup,code}=s
  const alpha=(1-smooth(.0,.16,p))*(1-breakup)*(1-code)*(1-entry)*(1-smooth(.06,.8,press))
  if(alpha<.012)return
  c.save()
  c.translate(face.x,face.y)
  c.rotate(s.rx*.11+s.dragX*.34)
  c.globalAlpha=alpha*.5
  c.strokeStyle='#1a2335'
  c.lineWidth=.82
  c.setLineDash([4,4])
  const d=face.d
  for(const side of [-1,1]){
    const u=side*7.44
    const [x,y]=projection(u,side*5.75,0)
    c.beginPath()
    for(const z of [-.8,37.6])c.lineTo((x-.5+z*stroke[0])*d,(y-.5+z*stroke[1])*d)
    c.stroke()
  }
  c.restore()
}
