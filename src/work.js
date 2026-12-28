import {icon} from './icons.mjs'
import {feedback} from './feedback.js'
import {bindCutaway} from './cutaway.mjs'
import {$,$$,clamp,smooth,approach} from './math.js'
import {projects} from './projects.mjs'
import {profile} from './profile.mjs'
import {exampleMarkup} from './examples.mjs'
import {example} from './examples.js'

export function work(app){
  const root=document.documentElement
  const section=$('#work'), deck=$('.deck'), art=deck
  const preview=$$('.cover'), entries=$$('.project-row')
  const xray=$('.xray-toggle'), view=$('#case'), details=$('.case-contents')
  const stage=$('.case-scroll')
  const demo=$('.preview-demo',section)
  const demoHost=$('.preview-example',demo)
  let demoProject=-1
  const pointer=$('.pointer')
  let idx=0, fixed=false, inFrame=false, radius=0, x=50, y=50, px=50, py=50, activated=false
  let tiltX=0,tiltY=0,backTarget, startingHash, startDepth, previousProgress=-1
  let touchStart=null, swipe=false, visible=false,flowTimer=null
  function stopFlow(){if(flowTimer!==null)clearInterval(flowTimer);flowTimer=null}
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden||flowTimer===null)return
    stopFlow();const button=$('.flow-play',details)
    if(button){button.setAttribute('aria-pressed','false');button.innerHTML='Play flow '+icon('play',14)}
  })
  const viewObserver=new IntersectionObserver(records=>{
    visible=records[0].isIntersecting
    if(!visible){inFrame=false;previousProgress=-1}
    app.refresh()
  },{rootMargin:'12% 0px'})
  viewObserver.observe(section)
  const deckObserver=new IntersectionObserver(([entry])=>{
    const inView=entry.intersectionRatio>=.25
    deck.classList.toggle('in-view',inView)
    preview[idx].classList.toggle('play-press',inView&&!app.pause&&!app.modal&&!fixed)
  },{threshold:.25})
  deckObserver.observe(deck)
  function describe(){
    const p=projects[idx]
    $('#project-diagram').textContent=fixed?p.name+' architecture. '+p.flow.join(' → '):''
  }
  function renderPreviewDemo(){
    if(!demo.open||demoProject===idx)return
    demoProject=idx
    const project=projects[idx]
    demoHost.style.setProperty('--color',project.color)
    demoHost.innerHTML=`<div class="example"><div class="example-heading">
      <span class="mono">Interactive example</span>
      <button class="logic-toggle" type="button" aria-pressed="false" aria-controls="preview-logic-panel">Show logic</button>
    </div>${exampleMarkup(idx,'preview-')}</div>`
    example(demoHost,idx,app)
  }
  demo.addEventListener('toggle',renderPreviewDemo)
  function select(chosen){
    idx=(chosen+projects.length)%projects.length
    const current=projects[idx]
    preview.forEach((cover,i)=>{
      const z=(i-idx+projects.length)%projects.length
      cover.style.setProperty('--order',z)
      cover.classList.toggle('front',i===idx)
      cover.classList.toggle('play-press',activated&&i===idx&&!app.pause&&!fixed&&!app.modal)
      cover.classList.toggle('cover-hit',z===0)
      cover.tabIndex=z===0?0:-1
      entries[i].classList.toggle('current',i===idx)
    })
    deck.style.setProperty('--chosen',idx)
    $('.preview-case',section).dataset.case=current.id
    $('.current-id').textContent=`0${idx+1} / 0${projects.length}`
    const caption=$('.project-caption')
    caption.textContent=current.line
    $('.preview-name',section).textContent=current.name
    $('.preview-stack',section).textContent=current.stack.join(' · ')
    $('.preview-case',section).href='#project/'+current.id
    $('.preview-source',section).href=profile.github+'/'+current.repo
    renderPreviewDemo()
    describe()
    if(!app.pause&&activated){
      caption.getAnimations().forEach(a=>a.cancel())
      caption.animate([{opacity:.24,transform:'translateX(9px)'},{opacity:1,transform:'none'}],{duration:330,easing:'ease-out'})
    }
    if(!app.pause&&activated){
      app.sfx('swish')
    }
    activated=true
  }
  for(const [i,cover] of preview.entries()){
    const cue=()=>{if(i===idx&&!app.pause&&!fixed)cover.classList.add('play-press')}
    cover.addEventListener('pointerenter',cue)
    cover.addEventListener('focus',cue)
    cover.addEventListener('animationend',e=>{
      if(e.target.matches('.piece'))cover.classList.remove('play-press')
    })
  }
  for(const [i,link] of entries.entries()){
    link.addEventListener('pointerenter',e=>{
      if(e.pointerType==='mouse'&&i!==idx&&!demo.open)select(i)
    })
    link.addEventListener('focus',()=>{if(!demo.open&&i!==idx)select(i)})
  }
  $('.prev').addEventListener('click',()=>select(idx-1))
  $('.next').addEventListener('click',()=>select(idx+1))
  xray.addEventListener('click',()=>{
    fixed=!fixed
    xray.setAttribute('aria-pressed',String(fixed))
    deck.classList.toggle('xray',fixed)
    for(const cover of preview)cover.dataset.cursor=fixed?'Open':'Inspect'
    describe();app.cursor.retarget();app.refresh()
    app.sfx('pin')
  })
  art.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||app.pause)return
    const hit=e.target.closest('.cover')
    if(!hit){inFrame=false;return}
    if(hit!==preview[idx]&&!demo.open){inFrame=false;select(+hit.dataset.cover)}
    const r=hit.getBoundingClientRect()
    px=clamp((e.clientX-r.left)/r.width)*100
    py=clamp((e.clientY-r.top)/r.height)*100
    if(!inFrame){x=px;y=py;inFrame=true}
  })
  art.addEventListener('focusin',e=>{
    const hit=e.target.closest('.cover')
    if(hit&&+hit.dataset.cover!==idx)select(+hit.dataset.cover)
  })
  art.addEventListener('pointerleave',()=>{inFrame=false})
  art.addEventListener('touchstart',e=>{
    swipe=false
    touchStart=[e.touches[0].clientX,e.touches[0].clientY]
  },{passive:true})
  art.addEventListener('touchcancel',()=>{touchStart=null;swipe=false})
  art.addEventListener('touchend',e=>{
    if(!touchStart)return
    const dx=e.changedTouches[0].clientX-touchStart[0],dy=e.changedTouches[0].clientY-touchStart[1]
    if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)){
      swipe=true
      select(idx+(dx>0?-1:1))
      setTimeout(()=>{swipe=false},435)
    }
    touchStart=null
  })
  deck.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.altKey||e.metaKey||e.ctrlKey)return
    e.preventDefault();select(idx+(e.key==='ArrowLeft'?-1:1));preview[idx].focus({preventScroll:true})
  })
  const scrollToExample=()=>{
    const panel=$('.example',view)
    stage.scrollTo({top:stage.scrollTop+panel.getBoundingClientRect().top-$('.case-bar').offsetHeight-16,behavior:app.pause?'instant':'smooth'})
  }
  function showCase(key,push=true,origin=null){
    stopFlow()
    const k=projects.findIndex(c=>c.id===key)
    if(k<0)return false
    app.nav?.stop()
    const p=projects[k]
    // Keep a running example and its height stable when an adjacent case opens.
    // This also keeps the pointer on its target between pointerdown and click.
    if(!app.modal&&!demo.open&&idx!==k)select(k)
    // Carry the selected artwork into the case when its source is on screen.
    const pin=origin?.closest('.pin')
    const diving=pin&&!app.pause
    const source=app.modal?$('.mini-art .edition',view):$('.edition',preview[k])
    const bounds=source?.getBoundingClientRect()
    const visible=!!bounds&&bounds.width>20&&bounds.bottom>0&&bounds.top<innerHeight&&bounds.right>0&&bounds.left<innerWidth
    const flying=!app.pause&&(visible||diving)?source.cloneNode(true):null
    if(!app.modal){
      backTarget=document.activeElement
      startingHash=location.hash
      startDepth=scrollY
      app.modal=true
      root.classList.add('case-open')
      app.cursor.hide()
      view.showModal();view.append(pointer)
      app.refresh()
      if(push)history.pushState({caseOrigin:startingHash},'','#project/'+key)
    }else if(push){
      history.replaceState(history.state,'','#project/'+key)
    }
    if(!demo.open&&idx!==k)select(k)
    details.replaceChildren($('#tpl-'+p.id).content.cloneNode(true))
    $('.case-no').textContent=`0${k+1} / 0${projects.length}`
    example(view,k,app)
    const flowButtons=$$('[data-flow]',details),playFlow=$('.flow-play',details)
    const layer=bindCutaway(details,k,p)
    const announce=feedback($('.case-flow',details))
    let flowStep=0
    function flow(step){
      flowStep=step
      layer(step)
      for(const b of flowButtons)b.setAttribute('aria-pressed',String(Number(b.dataset.flow)===step))
      $('.flow-description',details).textContent=p.flowDetails[step]
      announce(p.flowDetails[step])
    }
    function haltFlow(){stopFlow();playFlow.setAttribute('aria-pressed','false');playFlow.innerHTML='Play flow '+icon('play',14)}
    for(const btn of flowButtons)btn.addEventListener('click',()=>{haltFlow();flow(Number(btn.dataset.flow));app.sfx('pin')})
    playFlow.addEventListener('click',()=>{
      if(flowTimer!==null){haltFlow();return}
      flow(0);playFlow.setAttribute('aria-pressed','true');playFlow.innerHTML='Pause flow '+icon('pause',14)
      flowTimer=setInterval(()=>{if(!view.open||!details.isConnected){haltFlow();return}if(flowStep>=flowButtons.length-1){haltFlow();return}flow(flowStep+1)},1250)
    })
    $('.try-link',details).addEventListener('click',e=>{
      e.preventDefault();scrollToExample()
      const input=$('.example input[type=range]',details)||$('.example .button-group button[aria-pressed=true], .example input',details)
      input?.focus({preventScroll:true})
    })
    stage.scrollTop=0
    if(diving){
      const pt=$('.pinpoint',pin).getBoundingClientRect()
      const pos=(pt.left+pt.width/2)+'px '+(pt.top+pt.height/2)+'px'
      view.dataset.entrance='map'
      const css={duration:775,easing:'cubic-bezier(.55,.04,.18,1)',fill:'backwards'}
      $('.world').animate([{transformOrigin:pos,transform:'scale(1)'},{transformOrigin:pos,transform:'scale(2.35)'}],css)
      view.animate([{clipPath:'circle(0px at '+pos+')'},{clipPath:'circle(151vmax at '+pos+')'}],{...css,delay:90,duration:680})
    }else delete view.dataset.entrance
    if(flying){
      flying.setAttribute('aria-hidden','true');flying.removeAttribute('role');flying.removeAttribute('aria-label')
      flying.classList.add('case-flying');view.append(flying)
      const destination=$('.mini-art',details).getBoundingClientRect()
      const center=diving?$('.pinpoint',pin).getBoundingClientRect():bounds
      const start={left:center.left+'px',top:center.top+'px',width:center.width+'px',height:center.height+'px',opacity:1}
      const end={left:destination.left+'px',top:destination.top+'px',width:destination.width+'px',height:destination.height+'px',opacity:0}
      const midway={left:innerWidth*.5-Math.min(innerWidth,innerHeight)*.29+'px',top:innerHeight*.5-Math.min(innerWidth,innerHeight)*.29+'px',width:Math.min(innerWidth,innerHeight)*.58+'px',height:Math.min(innerWidth,innerHeight)*.58+'px',opacity:1,transform:'rotate(-8deg)'}
      const animation=flying.animate(diving?[start,midway,end]:[start,end],{duration:diving?970:560,easing:'cubic-bezier(.22,.73,.18,1)'})
      animation.finished.catch(()=>{}).finally(()=>flying.remove())
    }
    $('.case-close').focus({preventScroll:true})
    if(!app.pause){
      details.getAnimations().forEach(a=>a.cancel())
      details.animate([{opacity:.15,transform:'translateY(50px)'},{opacity:1,transform:'translateY(0)'}],{duration:565,easing:'cubic-bezier(.21,.8,.15,1)'})
    }
    app.sfx('swish')
    return true
  }
  function closeCase(back=true){
    if(!app.modal)return
    stopFlow()
    if(back&&history.state?.caseOrigin!==undefined){
      history.back()
      return
    }
    if(back)history.replaceState({},'','#work')
    app.cursor.hide()
    view.close()
    details.replaceChildren()
    document.body.append(pointer)
    root.classList.remove('case-open');app.modal=false
    if(typeof startDepth==='number')scrollTo(0,startDepth)
    if(backTarget instanceof HTMLElement&&backTarget.isConnected)backTarget.focus({preventScroll:true})
    app.refresh()
  }
  $('.case-close').addEventListener('click',()=>closeCase())
  $('.back-case').addEventListener('click',()=>closeCase())
  view.addEventListener('cancel',e=>{e.preventDefault();closeCase()})
  document.addEventListener('click',e=>{
    const link=e.target.closest('[data-case]')
    if(!link||e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey||e.button!==0)return
    e.preventDefault()
    if(art.contains(link)&&swipe)return
    showCase(link.dataset.case,true,link)
    if(link.isConnected&&!view.contains(link))backTarget=link
  })
  app.showCase=showCase;app.closeCase=closeCase
  function frame(dt){
    if(!visible||app.modal)return
    const pos=section.getBoundingClientRect()
    const progress=app.pause?1:smooth(.915,.053,pos.top/innerHeight)
    if(progress!==previousProgress){
      section.style.setProperty('--fan',(1-progress).toFixed(4))
      previousProgress=progress
    }
    const tilting=inFrame&&!app.pause&&!fixed
    if(tilting||tiltX||tiltY){
      deck.style.setProperty('--spread',tilting?(1.03-px*.008).toFixed(2):'0')
    }
    if(tilting||tiltX||tiltY){
      const tilt=(v,dest)=>app.pause||Math.abs(v-dest)<.03?dest:approach(v,dest,13,dt)
      tiltX=tilt(tiltX,tilting?(50-py)*.096:0)
      tiltY=tilt(tiltY,tilting?(px-50)*.105:0)
      art.style.setProperty('--tiltx',tiltX.toFixed(2)+'deg')
      art.style.setProperty('--tilty',tiltY.toFixed(2)+'deg')
    }
    const desired=inFrame&&!app.pause?27:0
    if(inFrame||radius>.03){
      x=approach(x,px,15,dt);y=approach(y,py,15,dt)
      radius=app.pause?0:approach(radius,desired,15,dt)
      if(radius<.04&&desired===0)radius=0
      deck.style.setProperty('--x',x.toFixed(2)+'%')
      deck.style.setProperty('--y',y.toFixed(2)+'%')
      deck.style.setProperty('--r',radius.toFixed(2)+'%')
    }
  }
  select(0)
  return {frame,select}
}
