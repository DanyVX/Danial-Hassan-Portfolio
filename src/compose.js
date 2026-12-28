import {$,$$,clamp,smooth,fitCanvas,mix,random} from './math.js'

// Sample the same outlines as the moving film. This sits inside the title
// box so the introduction can't intercept a link or create a scroll lock.
export function compose(title){
  const art=$('.name-art',title)
  const plate=document.createElement('canvas')
  plate.className='typesetter'
  plate.setAttribute('aria-hidden','true')
  title.append(plate)
  const name='DANIAL'
  const bits=Array.from(name,c=>c.charCodeAt(0).toString(2).padStart(8,'0'))
  const letters=$$('[data-glyph]',title).map(p=>new Path2D(p.getAttribute('d')))
  const grid=document.createElement('canvas')
  const g=grid.getContext('2d',{willReadFrequently:true})
  const cloud=[],binary=[]
  let ctx,w,h,last=-1,dirty=false,glitch=0,nearAt=-1,done=false
  const caption=$('.intro-description')
  const question=$('.load-message')
  function fit(){
    w=title.offsetWidth;h=title.offsetHeight
    if(!w||!h)return
    ctx=fitCanvas(plate,w,h,Math.min(1.6,devicePixelRatio))
    const rand=random(2903)
    grid.width=132;grid.height=58
    g.scale(132/3755,58/1642)
    for(const path of letters)g.fill(path)
    const img=g.getImageData(0,0,132,58).data
    cloud.length=binary.length=0
    for(let i=0;i<48;i++){
      const sx=i%8,sy=Math.floor(i/8)
      // Left and right columns each hold three complete UTF-8 bytes.
      binary.push([(sy>=3?.514:0)+.025+.055*sx,.214+(sy%3)*.28,bits[sy][sx]])
    }
    for(let j=0;j<58;j++)for(let i=0;i<132;i++)if(img[(j*132+i)*4+3]>98){
      const x=(i+.5)/132,y=(j+.5)/58
      const from=Math.floor(rand()*48)
      cloud.push([x,y,from,rand(),rand(),rand()])
    }
    last=-1
  }
  function print(t){
    const born=smooth(.43,.58,t),shift=smooth(.6,.78,t)
    ctx.textBaseline='middle';ctx.textAlign='left'
    if(t<.58){
      const n=clamp(1+Math.floor(t/.068),1,6)
      ctx.globalAlpha=1-born
      ctx.fillStyle='#101115'
      ctx.font='500 '+w*.192+'px Plex,monospace'
      const word=name.slice(0,n)
      ctx.fillText(word,0,h*.48)
      ctx.fillStyle='#2345ed'
      ctx.fillRect(ctx.measureText(word).width+w*.01,h*.655,w*.089,h*.039)
    }
    if(born>0&&shift<1){
      ctx.font='500 '+w*.079+'px Plex,monospace'
      ctx.globalAlpha=born*(1-shift)
      for(const [x,y,b] of binary){
        ctx.fillStyle=b==='1'?'#1b39d8':'#111319'
        ctx.fillText(b,x*w,y*h)
      }
    }
    if(t<=.54)return
    for(const [x,y,k,r,q,b] of cloud){
      const [u,v]=binary[k]
      const p=smooth(.54+r*.125,.887+.092*x+.108*q,t)
      if(!p)continue
      const lift=4*p*(1-p)
      const dx=mix(u+.04*r,x,p)+lift*(q-.5)*.28
      const dy=mix(v+.146*(b-.5),y,p)+lift*(r-.5)*.42
      ctx.globalAlpha=clamp((p*4))*(1-smooth(.94+.155*x,1.18+.13*x,t))*(.43+.57*b)
      ctx.fillStyle=k%3===0?'#183dda':'#131416'
      const len=w/132*(.49+.55*q)
      ctx.fillRect(dx*w-len*.5,dy*h-len*.5,len,len)
    }
  }
  function negative(time){
    ctx.fillStyle='#d7e7ff'
    ctx.textBaseline='middle'
    ctx.textAlign='center'
    ctx.font='500 '+Math.max(6,w/86)+'px Plex,monospace'
    const skip=w<400?4:2
    for(const [x,y,k,r,q] of cloud){
      if(Math.round(x*132-.5)%skip||Math.round(y*58-.5)%skip)continue
      const u=(time*.65+x*1.8+y)%1
      ctx.globalAlpha=.32+.68*smooth(.33,.99,u)
      ctx.fillText(bits[k%6][Math.floor(time*2+q*8)%8],x*w,y*h)
    }
  }
  function interference(s){
    const within=s.aim.z>.48&&Math.hypot(s.aim.x-s.face.x,s.aim.y-s.face.y)<s.face.d*.4
    const allowed=!s.held&&!s.reduced&&!s.inspect&&s.p<.033&&s.entry===0
    if(nearAt<0&&within&&allowed&&!done)nearAt=s.time
    if(!within||!allowed)nearAt=-1
    if(nearAt>=0&&s.time-nearAt>1.05){glitch=s.time;done=true;nearAt=-1}
    if(!allowed)glitch=0
    const age=glitch?s.time-glitch:100
    const broken=age<.34
    if(broken)s.tick=Math.max(s.tick,.8*(1-age/.34))
    title.classList.toggle('misprint',broken)
    const phrase=s.held&&s.energy>.88?'What happens when you question the system?':age<1.86?'Reality is a rendering problem.':''
    if(phrase!==question.textContent){
      question.textContent=phrase
      caption.classList.toggle('load-revealed',!!phrase)
    }
  }
  function draw(s,age){
    interference(s)
    const boot=age<1.32&&!s.reduced
    const night=s.inspect&&!boot
    const frame=night?Math.floor(s.time*12):0
    if(!boot&&!night&&!dirty)return
    if(!ctx||w!==title.offsetWidth||h!==title.offsetHeight)fit()
    if(!ctx)return
    if(night&&frame===last)return
    ctx.clearRect(0,0,w,h)
    dirty=boot||night
    if(boot){
      const reveal=smooth(.876,1.26,age)
      art.style.clipPath='inset(0 '+(100-reveal*100)+'% 0 0)'
      print(age);last=-1
    }else{
      art.style.removeProperty('clip-path')
      if(night)negative(s.time)
      last=night?frame:-1
    }
    ctx.globalAlpha=1
  }
  return {draw,fit}
}
