import {$,$$,fitCanvas,clamp,mix,smooth} from './math.js'
import {darkroom} from './darkroom.js'

// No additional animation loop. Both scenes sample the shared page clock,
// even after an interrupted menu jump or a reverse scroll.
function failureSequence(app){
  const scene=$('.fault-line'),stage=$('.failure-stage'),field=$('.test-field')
  const cover=$$('.fault-print'),copy=$$('.failure-copy .story-line span')
  const wires=$('.test-wires')
  let w=0,h=0,ctx,dirty=true,start=0,span=0,stageHeight=0,prev=-1
  function resize(){
    w=field.clientWidth;h=field.clientHeight
    start=scene.getBoundingClientRect().top+scrollY
    stageHeight=stage.offsetHeight
    span=scene.offsetHeight-stageHeight
    if(w&&ctx&&(wires.width!==Math.round(w*1.5*Math.min(1.5,devicePixelRatio))||wires.height!==Math.round(h*1.5*Math.min(1.5,devicePixelRatio))))ctx=null
    dirty=false;prev=-1
  }
  function draw(p){
    const spread=smooth(.03,.46,p)
    const sink=smooth(.77,1,p)
    const points=[]
    const belt=smooth(.27,.5,p)
    const ink='#15171b'
    for(let i=0;i<4;i++){
      const side=i%2?1:-1,up=i<2?-1:1
      const breakAt=[.75,.555,.695,.87][i]
      const broken=smooth(breakAt,breakAt+.095,p)
      const wobble=broken*(1-broken)*4
      const x=mix(side*w*(.185+i*.025),side*w*.228,spread)+w*.026*wobble*Math.cos(206*p)
      const y=mix((i-1.5)*h*.121,up*h*.249,spread)+sink*up*h*.07
      const turn=(1-spread)*(i-1.5)*23+sink*side*(11+i)+wobble*3
      const a=cover[i]
      a.style.transform=`translate(-50%,-50%) translate3d(${x}px,${y}px,0) rotate(${turn}deg) scale(${1.2-.28*spread-.42*sink})`
      a.style.opacity=1-.69*sink
      a.toggleAttribute('data-broken',broken>.26)
      points.push([x+w*.75,y+h*.75,broken])
    }
    copy.forEach((line,i)=>{
      const f=smooth(.028+.067*i,.33+.065*i,p)
      line.style.clipPath='inset(0 0 '+((1-f)*112)+'% 0)'
      line.style.translate='0 '+((1-f)*28)+'px'
      if(i===2)line.style.color=p>.68?'#ffae9a':'#a8beff'
    })
    ctx.clearRect(0,0,w*1.5,h*1.5)
    ctx.save()
    for(let i=0;i<4;i++){
      const [x,y,broken]=points[i]
      const x2=w*.75,y2=h*.75
      ctx.strokeStyle=broken>.26?'#ffac97':'#9db2ff'
      ctx.globalAlpha=.94*belt
      ctx.setLineDash([4,3]);ctx.lineDashOffset=-p*210
      ctx.lineWidth=1.45
      ctx.beginPath();ctx.moveTo(x,y)
      ctx.lineTo(x2,mix(y,y2,broken*.4));ctx.lineTo(x2,mix(y2,y,broken*.16));ctx.stroke()
      ctx.setLineDash([])
      // The four paths stretch into the channels used by the next figure.
      for(let j=0;j<10;j++){
        ctx.globalAlpha=.38*(.4*belt+sink)
        ctx.beginPath();ctx.moveTo(x,y)
        const bx=i%2?w*1.52:0,by=y2+(j-4.5)*.007*h+(i<2?-.08:.08)*h
        ctx.bezierCurveTo(x,y2+Math.sin(j)*h*.27,bx*.55+x*.45,by-h*.07*Math.cos(j+p*11),bx,by)
        ctx.stroke()
      }
    }
    ctx.globalAlpha=belt
    ctx.fillStyle=ink
    ctx.beginPath();ctx.arc(w*.75,h*.75,w*.035,0,Math.PI*2);ctx.fill();ctx.stroke()
    ctx.fillStyle=p>.60?'#ffac97':'#9db2ff'
    ctx.font='bold '+Math.min(w*.046,38)+'px Geist'
    ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.fillText(p>.60?'×':'✓',w*.75,h*.751)
    ctx.restore()
  }
  new ResizeObserver(()=>{dirty=true;app.refresh()}).observe(scene)
  return function(changed){
    if(changed||dirty)resize()
    const top=start-scrollY
    if(top>=innerHeight||top< -span-stageHeight)return
    if(!ctx&&w)ctx=fitCanvas(wires,w*1.5,h*1.5,Math.min(1.5,devicePixelRatio))
    if(!ctx)return
    const p=app.pause?.56:clamp((innerHeight*.68-top)/Math.max(1,span+innerHeight*.68))
    if(p===prev&&!changed)return
    prev=p
    scene.classList.add('story-visible')
    scene.dataset.progress=p.toFixed(3)
    draw(p)
  }
}

export function storyBeats(app){
  const fault=failureSequence(app)
  const portrait=darkroom(app)
  let changed=true
  const invalidate=()=>{changed=true;app.refresh()}
  new ResizeObserver(invalidate).observe(document.body)
  addEventListener('resize',invalidate,{passive:true})
  document.fonts.ready.then(invalidate)
  return {frame(){
    fault(changed)
    portrait(changed)
    changed=false
  }}
}
