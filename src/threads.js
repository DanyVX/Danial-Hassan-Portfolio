import {mix, fitCanvas, random} from './math.js'

// A ribbon of streamlines follows each edge of the Git history graph. The
// interior of the strand bends toward the pointer while endpoints stay fixed.
const edges=[[0,1,2],[0,2,2],[1,3,4],[2,3,4],[3,4,5],[4,5,6]]
const rand=random(1536)
const material=Array.from({length:42},()=>[rand(),rand(),rand(),rand()])
const tau=Math.PI*2
export function strands(canvas,diagram,knots,app){
  let ctx, w,h,points,vertical
  function resize(){
    w=diagram.clientWidth;h=diagram.clientHeight
    vertical=matchMedia('(max-width:690px)').matches
    ctx=fitCanvas(canvas,w,h,Math.min(devicePixelRatio,1.5))
    points=knots.map(k=>[k.offsetLeft,k.offsetTop])
  }
  new ResizeObserver(()=>{ctx=null;app.refresh()}).observe(diagram)
  function draw(state,t,selected=-1){
    if(!ctx)resize()
    const {stage,fail}=state
    ctx.clearRect(0,0,w,h)
    const r=diagram.getBoundingClientRect()
    const px=app.mouse.x-r.x,py=app.mouse.y-r.y
    const responsive=!app.pause&&app.mouse.visible&&px>0&&px<w&&py>0&&py<h
    ctx.fillStyle='#b4c5ff'
    ctx.globalAlpha=.24
    for(let j=0;j<h;j+=22)for(let i=0;i<w;i+=22)ctx.fillRect(i,j,1.3,1.3)
    ctx.globalCompositeOperation='lighter'
    for(let ii=0;ii<edges.length;ii++){
      const [a,b,arrival]=edges[ii]
      const live=stage>=arrival
      const halted=fail&&arrival>=5||stage>=2&&!state.passes&&(a===2||b===2)
      const warm=stage>=arrival-1&&!halted
      const [x,y]=points[a],[x2,y2]=points[b]
      const inspected=selected===a||selected===b
      const strand=(u,offset,phase,width)=>{
        const du=u*u*(3-2*u),spread=Math.sin(Math.PI*u)
        const estX=mix(x,x2,vertical?du:u),estY=mix(y,y2,vertical?u:du)
        const dx=px-estX,dy=py-estY
        let force=0
        if(responsive)force=Math.exp(-(dx*dx+dy*dy)/(2*80*80))*(vertical?dx:dy)*.65
        const amplitude=(vertical?16:25)*Math.sin(u*(vertical?3.5:6.2)+phase+.86*t+ii*.74)
        let delta=(offset+Math.cos(u*8.-t*.85+phase)*width+amplitude*width*.035+force)*spread
        return vertical ? [estX+delta,estY] : [estX,estY+delta]
      }
      ctx.strokeStyle=inspected?'#f6f7ff':halted?'#fc5d5b':live?'#6f97ff':'#749bff'
      ctx.fillStyle=inspected?'#f8faff':halted?'#ff8b87':live?'#dbe5ff':'#9eb9ff'
      const count=app.inspect?7:vertical?14:25
      for(let j=0;j<count;j++){
        const [u,q,seed,amp]=material[j]
        const offset=(u-.5)*(vertical?28:56)
        const alpha=inspected?.27:selected>=0?.09:halted?.25:live?.33:warm?.32:.24
        ctx.lineWidth=(j%8===0?1.3:.66)
        ctx.globalAlpha=alpha*(.51+.72*amp)
        ctx.beginPath()
        for(let i=0;i<=34;i++){
          const pos=strand(i/34,offset,q*5.7,amp*24)
          if(i===0)ctx.moveTo(...pos)
          else ctx.lineTo(...pos)
        }
        ctx.stroke()
        let point=(seed+t*(.083+.196*q))%1
        ctx.globalAlpha=(live?.94:warm?.65:.27)*Math.sin(point*Math.PI)
        const [a1,b1]=strand(point,offset,q*5.7,amp*24)
        const size=amp>.82?2.15:1.4
        ctx.fillRect(a1,b1,size,size)
      }
      if(app.inspect){
        // The two divergent branches carry their actual stage values.
        const token=state.values[b]
        ctx.textAlign='center';ctx.textBaseline='middle'
        ctx.font='500 12px Plex,monospace'
        for(let j=0;j<token.length;j++){
          const u=.39+.22*((j+.5)/token.length)
          const [sx,sy]=strand(u,0,0,4)
          ctx.globalAlpha=live||warm?.95:.62
          ctx.fillStyle=halted?'#ffac9d':'#d7e2ff'
          if(vertical)ctx.fillText(token[j],sx-21,sy+(j-(token.length-1)*.5)*10)
          else ctx.fillText(token[j],sx+(j-(token.length-1)*.5)*4,sy-14)
        }
      }else if(live||warm){
        const head=(t*.39+.06*ii)%1
        const [x,y]=strand(head,0,.7,8)
        const g=ctx.createRadialGradient(x,y,0,x,y,25)
        g.addColorStop(0,halted?'#fe757547':'#647fff80');g.addColorStop(1,'#5066ff00')
        ctx.globalAlpha=Math.sin(head*Math.PI)
        ctx.fillStyle=g;ctx.fillRect(x-26,y-26,52,52)
      }
    }
    ctx.globalCompositeOperation='source-over'
    ctx.globalAlpha=1
  }
  return {draw,resize}
}
