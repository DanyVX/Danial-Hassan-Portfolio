import {guideLines} from './mechanism.js'
import {placeLabels} from './markers.js'
import {vortex,passage} from './vortex.js'
import {summit} from './summits.js'
import {clamp, mix, smooth,fitCanvas} from './math.js'
import {project} from './terrain.js'
const tau=Math.PI*2
export function overlays(dust,paths,pins){
  let ctx,dash,w,h,dims,view,pose,placed
  let pathVisible=false,landKey=null,blank=false
  function resize(s){
    w=s.w;h=s.h
    ctx?.clearRect(0,0,dust.width*2,dust.height*2)
    dash?.clearRect(0,0,paths.width*2,paths.height*2)
    ctx=dash=null
    pathVisible=false;pose='';landKey=null;blank=true
  }
  function measureMap(s){
    dash=fitCanvas(paths,w,h,Math.min(1.5,s.ratio))
    const bar=document.querySelector('.map-top')
    const top=bar.offsetTop+bar.offsetHeight+Math.min(18,h*.027)
    dims=pins.map(pin=>{
      const label=pin.querySelector('.map-label')
      return {w:label.offsetWidth,h:label.offsetHeight}
    })
    view={width:w,height:h,top,gap:h<525?18:clamp(h*(s.tall?.069:.088),34,104)}
  }
  function calibrate(s){
    const {face,aim,wave}=s
    const d=face.d,rad=d*.116
    if(wave.rebound&&wave.a>.01){
      const pulse=d*(.021+wave.t*.95)
      ctx.save()
      ctx.translate(wave.x,wave.y)
      ctx.lineWidth=1+wave.a
      ctx.strokeStyle='#2043dd'
      for(let i=0;i<55;i++){
        const a=i*.54+1.33
        const r=pulse*(.96+.21*Math.sin(i*357))
        const l=d*.044*wave.a*(1+Math.sin(i*13.6))
        ctx.globalAlpha=wave.a*(.54+.28*Math.sin(i*22.73))
        ctx.beginPath()
        ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r)
        ctx.lineTo(Math.cos(a)*(r+l),Math.sin(a)*(r+l));ctx.stroke()
      }
      ctx.restore()
    }
    if(!s.inspect&&(s.tall||s.held||aim.z<.14||s.energy>.06))return
    const u=(aim.x-face.x)/d,v=(aim.y-face.y)/d
    const near=aim.z*(1-smooth(.33,.47,Math.hypot(u,v)))
    if(near<.015)return
    const x=aim.x,y=aim.y
    ctx.save()
    ctx.globalAlpha=near*.87
    ctx.strokeStyle='#2542d4';ctx.lineWidth=.9
    const a=s.time*.42
    ctx.beginPath()
    for(let i=0;i<4;i++){
      const start=a+i*tau/4
      ctx.moveTo(x+Math.cos(start)*rad,y+Math.sin(start)*rad)
      ctx.arc(x,y,rad,start,start+.54)
    }
    ctx.stroke()
    const label=(u+.5).toFixed(2)+' / '+(v+.5).toFixed(2)
    ctx.font='500 11px Plex,monospace'
    const width=ctx.measureText(label).width+12
    const right=x+rad+width+24<s.w-14
    const side=right?1:-1
    const bx=x+side*(rad+14),by=y+rad*.44
    ctx.beginPath();ctx.moveTo(x+side*rad*.94,y+rad*.32)
    ctx.lineTo(bx,by);ctx.stroke()
    const left=right?bx:bx-width
    ctx.fillStyle='#f7f7f4';ctx.fillRect(left,by-10,width,20)
    ctx.fillStyle='#1938c9';ctx.textBaseline='middle';ctx.fillText(label,left+6,by+.5)
    ctx.restore()
  }
  function atmosphere(s){
    const {p,energy:k,camera,focus}=s
    const key=p>.30?[w,h,p,Math.round(s.velocity*70)*(p<.54),camera.yaw,camera.pitch,camera.zoom,focus.x,focus.y,focus.a,s.inspect,s.lite].join():null
    if(key&&key===landKey)return
    landKey=key
    const nothing=p===0&&!s.gpu&&k<.01&&s.aim.z<.01&&!(s.wave.rebound&&s.wave.a>.01)
    if(nothing&&blank)return
    if(!ctx)ctx=fitCanvas(dust,w,h,Math.min(1.25,s.ratio))
    if(p<.105)ctx.clearRect(0,0,w,h)
    blank=nothing
    if(nothing)return
    passage(ctx,s)
    if(p<.19&&s.gpu)guideLines(ctx,s)
    if(p<.3)vortex(ctx,s)
    if(p<.065&&!s.reduced)calibrate(s)
    ctx.globalAlpha=1
  }
  function pathsOnMap(s){
    const {p,camera:cam,time,terrain,active}=s
    const {anchors}=terrain
    if(p<.61){
      if(pathVisible){dash.clearRect(0,0,w,h);pathVisible=false}
      return
    }
    if(!dash)measureMap(s)
    pathVisible=true
    const centers=anchors.map(coords=>project(...coords,s,cam))
    const key=centers.flat().map(n=>n.toFixed(2)).join('/')
    if(key!==pose){
      placed=placeLabels(centers,dims,view)
      for(const [i,{x,y,cx,cy}] of placed.entries()){
        const pin=pins[i]
        pin.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`
        pin.style.setProperty('--mx',(cx-x).toFixed(2)+'px')
        pin.style.setProperty('--my',(cy-y).toFixed(2)+'px')
      }
      pose=key
    }
    dash.clearRect(0,0,w,h)
    const fade=smooth(.64,.91,p)
    dash.globalAlpha=fade
    if(s.active<0&&s.focus.a>.01){
      const [fx,fy]=project(s.focus.x,s.focus.y,s.terrain.altitude(s.focus.x,s.focus.y),s,cam)
      dash.strokeStyle='#1d39dfb5';dash.lineWidth=1
      for(let j=0;j<3;j++){
        const r=9+j*9;dash.globalAlpha=fade*s.focus.a*(.65-j*.16)
        dash.beginPath();dash.ellipse(fx,fy,r,r*.48,0,0,tau);dash.stroke()
      }
      dash.globalAlpha=fade
    }
    for(let i=0;i<centers.length;i++){
      const [x,y]=centers[i]
      const {cx,cy}=placed[i]
      const bright=active===i
      dash.globalAlpha=fade
      dash.lineWidth=bright?1.6:1
      dash.strokeStyle=bright?'#193ee5':'#1d2c56d0'
      dash.beginPath();dash.moveTo(x,y);dash.lineTo(x,y-9);if(h<504||y-cy-placed[i].h/2<24)dash.lineTo(cx,cy);dash.stroke()
      dash.strokeStyle=bright?'#193ee5':'#1438e8a0'
      for(let j=0;j<2;j++){
        const phase=(time*.31+j*.5)%1
        dash.globalAlpha=fade*(1-phase)*(bright?.94:.65)
        const radius=9+phase*(bright?58:26)
        dash.beginPath();dash.ellipse(x,y,radius,radius*.48,0,0,tau);dash.stroke()
      }
      dash.globalAlpha=fade
      if(i===centers.length-1)continue
      const [u,v]=centers[i+1]
      const intensity=active===i||active===i+1
      const bend=Math.min(h*.105,Math.abs(u-x)*.34)
      const mx=(x+u)/2,my=Math.min(y,v)-bend
      dash.beginPath();dash.moveTo(x,y)
      dash.quadraticCurveTo(mx,my,u,v)
      dash.setLineDash([5,4])
      dash.lineWidth=intensity?2.4:1.55
      dash.strokeStyle=intensity?'#193ee5':'#1738e7cd'
      dash.lineDashOffset=-time*9
      dash.stroke()
      dash.setLineDash([])
      for(let j=0;j<2;j++){
        const a=(time*.24+.13*i+.5*j)%1
        const cx=mix(mix(x,mx,a),mix(mx,u,a),a)
        const cy=mix(mix(y,my,a),mix(my,v,a),a)
        dash.fillStyle='#193ee5'
        dash.beginPath();dash.arc(cx,cy,1.95,0,tau);dash.fill()
      }
    }
    for(let i=0;i<centers.length;i++){
      const [x,y]=centers[i],{cy,h:labelHeight}=placed[i]
      const clearance=y-cy-labelHeight/2
      const size=Math.min(clamp(w*.061,38,83),clearance-9)
      const open=smooth(.72+.028*i,.91+.028*i,p)
      if(h>503&&size>14)summit(dash,i,x,y,size*(.4+open*.6)*(active===i?1:.84),open*(active===i?1:.94),s.reduced?0:time,cam)
    }
    dash.globalAlpha=1
  }
  return {resize, draw(s){atmosphere(s);pathsOnMap(s)}}
}
