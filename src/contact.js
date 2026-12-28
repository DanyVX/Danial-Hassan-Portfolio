import {$,$$,clamp,smooth,approach,fitCanvas} from './math.js'
export function finale(app){
  const wrap=$('.footer-wrap'),foot=$('.contact'),letters=$$('.elastic'),invite=$('.invitation')
  const canvas=$('.ribbons'),bot=$('.peek'),copy=$('.copy-mail'),toast=$('#toast')
  const tail=$('.paper-tail'),cap=$('.lost-cap')
  let hops=0,caught=false,since=0,prior=-1
  let w=0,h=0,c,show=false,burst=0,delay,blink,grip=null,helloCount=0
  const observer=new IntersectionObserver(([e])=>{
    show=e.isIntersecting
    if(show&&!c)resize()
    app.refresh()
  },{rootMargin:'24% 0px'})
  observer.observe(wrap)
  const letterMotion=letters.map(()=>({v:0,y:0}))
  function resize(){
    if(!show){c=null;return}
    w=foot.clientWidth;h=foot.clientHeight
    c=fitCanvas(canvas,w,h,Math.min(1.24,devicePixelRatio))
    const phrase=$('.phrase')
    const scale=invite.offsetWidth/Math.max(1,phrase.offsetWidth)
    phrase.style.setProperty('--fit',String(scale))
    app.refresh()
  }
  new ResizeObserver(resize).observe(wrap)
  document.fonts.ready.then(resize)
  function speak(note){
    const say=typeof note==='string'?note:''
    const greetings=['Hi there!','Thanks for visiting!','Curious? Try the lab.']
    bot.dataset.expression=String(helloCount%3)
    $('.speech',bot).textContent=say?note:copy.classList.contains('copied')?'Copied!':greetings[helloCount++%greetings.length]
    clearTimeout(blink)
    bot.classList.add('hello')
    burst=app.pause?0:1
    if(!app.pause){
      const face=$('.faceplate',bot)
      face.getAnimations().filter(a=>a.id==='duck').forEach(a=>a.cancel())
      face.animate([
        {transform:'translateY(0)'},
        {transform:'translateY(60px) scaleY(.5)',offset:.23},
        {transform:'translateY(60px) scaleY(.5)',offset:.39},
        {transform:'translateY(-7px) scaleY(1.04)',offset:.76},
        {transform:'translateY(0)'}
      ],{duration:750,easing:'ease-in-out',id:'duck'})
    }
    app.sfx('step')
    app.refresh()
    blink=setTimeout(()=>{bot.classList.remove('hello');$('.speech',bot).textContent=''},2080)
  }
  bot.addEventListener('click',speak)
  cap.addEventListener('pointerenter',e=>{
    const now=performance.now()
    if(e.pointerType!=='mouse'||app.pause||caught||hops>=2||now-since<420||cap.matches(':focus-visible'))return
    hops++;since=now
    cap.dataset.hop=String(hops)
    app.sfx('pin')
  })
  cap.addEventListener('click',()=>{
    caught=!caught;hops=0
    cap.dataset.hop='0'
    cap.setAttribute('aria-pressed',String(caught))
    cap.setAttribute('aria-label',caught?'Release the loose Esc key':'Catch the loose Esc key')
    cap.dataset.cursor=caught?'Free':'Catch'
    cap.title=caught?'Let go':'Catch the key'
    bot.classList.toggle('rescued',caught)
    speak(caught?'You caught Esc!':'There it goes.')
  })
  invite.addEventListener('pointerdown',e=>{
    if(e.button!==0||app.pause||!e.isPrimary)return
    const i=letters.indexOf(e.target.closest('.elastic'))
    if(i<0)return
    grip={i,x:e.clientX,y:e.clientY,offset:0}
    letterMotion[i].v=e.pointerType==='touch'?-2.8:-1.55
    invite.setPointerCapture(e.pointerId)
  })
  invite.addEventListener('pointermove',e=>{
    if(!grip)return
    grip.offset=clamp((e.clientY-grip.y+(e.clientX-grip.x)*.48)/Math.max(110,w*.18),-.47,.47)
  })
  invite.addEventListener('lostpointercapture',()=>{grip=null})
  addEventListener('blur',()=>{grip=null})
  function notify(text){
    toast.textContent=text
    toast.classList.add('visible')
    clearTimeout(delay)
    delay=setTimeout(()=>{toast.classList.remove('visible');copy.classList.remove('copied')},2250)
  }
  copy.addEventListener('click',async()=>{
    const address=copy.dataset.email
    try{
      try{await navigator.clipboard.writeText(address)}
      catch{
        const el=document.createElement('textarea')
        el.value=address;el.setAttribute('readonly','')
        el.style.cssText='position:fixed;opacity:0;top:0;left:0'
        document.body.append(el)
        el.focus();el.select()
        const ok=document.execCommand('copy')
        el.remove()
        copy.focus({preventScroll:true})
        if(!ok)throw Error('Clipboard unavailable')
      }
      copy.classList.add('copied')
      notify('Email address copied')
      app.sfx('step');speak()
    }catch{
      const range=document.createRange()
      range.selectNodeContents($('.mail-out'))
      const selection=getSelection()
      selection.removeAllRanges();selection.addRange(range)
      notify('Address selected. Copy with your device’s menu.')
    }
  })
  function draw(dt){
    if(!show||app.modal)return
    const rect=wrap.getBoundingClientRect()
    const gap=clamp(rect.bottom-innerHeight,0,h)
    const tall=h>innerHeight+1
    const offset=app.pause||tall?0:gap*.94
    foot.style.transform=`translate3d(0,${-offset}px,0)`
    const progress=app.pause||tall?1:clamp(1-gap/h)
    const lift=app.pause||tall?0:smooth(0,.69,progress)
    if(lift!==prior){
      tail.style.setProperty('--lift',lift.toFixed(4))
      prior=lift
    }
    const m=app.mouse
    const t=app.pause?0:app.time
    const looking=m.visible&&!app.pause
    const b=looking?bot.getBoundingClientRect():null
    const mx=looking?m.x-(b.x+b.width*.5):0,my=looking?m.y-(b.y+b.height*.54):0
    const q=Math.hypot(mx,my)||1
    bot.style.setProperty('--ex',(looking?mx/q:0)*4+'px')
    bot.style.setProperty('--ey',(looking?my/q:0)*3+'px')
    const rise=smooth(.43,.885,progress)
    bot.style.setProperty('--rise',rise)
    bot.style.opacity=smooth(.12,.35,progress)
    cap.style.opacity=smooth(.48,.86,progress)
    const title=looking?invite.getBoundingClientRect():null
    const dx=looking?(m.x-title.left)/title.width:-2
    const dy=looking?clamp((m.y-title.top)/title.height,-.2,1.2):.5
    const strength=looking?1-smooth(.5,1.5,Math.abs((m.y-title.top)/title.height-.5)):0
    for(let i=0;i<letters.length;i++){
      const v=letterMotion[i]
      const kick=(1-smooth(.15+i*.024,.52+i*.039,progress))*.76
      const pull=grip?Math.exp(-((i-grip.i)**2)*.86)*grip.offset:looking?Math.exp(-((dx-(i+.5)/letters.length)**2)*127)*strength*(dy-.5)*.53:0
      for(let j=0;j<4;j++){
        v.v+=((pull-v.y)*355-v.v*18)*(dt/4)
        v.y+=v.v*(dt/4)
      }
      if(app.pause)v.y=v.v=0
      letters[i].style.transform=`translateY(${(kick+v.y)*100}%) scaleY(${1+Math.abs(v.y)*.47})`
    }
    c.clearRect(0,0,w,h)
    c.lineWidth=w>800?.89:.66
    burst=approach(burst,0,2.3,dt)
    // One continuous set of contour lines frames the letterpress.
    const N=app.inspect?11:w<700?15:25
    if(app.inspect)c.font='500 12px Plex,monospace'
    for(let i=0;i<N;i++){
      const r=i/(N-1)
      c.strokeStyle=i===N-3?'#8296ff82':`rgba(200,208,220,${.067+.23*r})`
      c.beginPath()
      for(let j=-1;j<=120;j++){
        const f=j/119
        const x=f*w
        const angle=f*6.6-.54*t+r*.62
        const amplitude=Math.pow(f,3)*.28
        const y=h*(.64+r*.26-.097*Math.sin(2.89*f+1.3+.57*r+Math.cos(.48*t))-.048*Math.sin(angle*1.4)-amplitude*(.94+Math.sin(angle*1.01))*.74)
        const press=looking?Math.exp(-(((x-m.x)*.82)**2+(y+rect.y-offset-m.y)**2)/67500):0
        const v=y+h*(.077*press+burst*.11*Math.sin(f*22+burst*6))
        if(app.inspect&&i%2&&j>0&&j%(w>700?2:5)===0){
          const str='DANIALHASSAN0101'
          c.fillStyle=press>.16?'#f6f8ff':'#9aaefaa1'
          c.fillText(str[(j+i+Math.floor(t*2))%str.length],x,v)
        }else c.lineTo(x,v)
      }
      if(!app.inspect||!(i%2))c.stroke()
    }
  }
  return {draw}
}
