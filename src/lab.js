import {$,$$} from './math.js'
import {feedback} from './feedback.js'
import {bindComparison} from './compare.mjs'
import {profile} from './profile.mjs'
import revisions from './revisions.json' with {type:'json'}
import {strands} from './threads.js'
import {evaluate,inspectNode} from './fixture.mjs'
import {icon} from './icons.mjs'
import {exampleMarkup} from './examples.mjs'
import {example} from './examples.js'

export function laboratory(app){
  const lab=$('#lab'), graph=$('.diagram',lab), knots=$$('.knot',graph)
  const announce=feedback(lab)
  const variants=$$('[data-scenario]',lab)
  const run=$('.run',lab), single=$('.step',lab), restart=$('.reset',lab), previous=$('.previous-step',lab), timeline=$('#simulation-progress',lab)
  const title=$('.annotation h4',lab),copy=$('.annotation p',lab),ticker=$('.lab-counter',lab)
  let shown=false, timer=null, playing=false, kind='incompatible',state=evaluate(kind,0)
  const paths=strands($('.threads',graph),graph,knots,app)
  const inspector=$('.trace',lab),buttons=$$('.knot-glyph',graph)
  let selected=-1
  const inject=$('.inject',lab),repair=$('.repair',lab)
  bindComparison(lab,app,announce)
  function detail(){
    if(selected<0)return
    const [file,value,description]=inspectNode(selected,state)
    $('.trace-file',inspector).textContent=file
    $('.trace-value',inspector).textContent=value
    $('.trace-description',inspector).textContent=description
    const ranges=['L16-L31','L32-L39','L32-L39','L46-L62','L24-L29','L58-L72']
    const source=$('.trace-tools a',inspector)
    const which=selected===3||selected===5?'examples/browser_demo.py':'concord/demo.py'
    source.href=profile.github+'/Concord/blob/'+revisions.Concord+'/'+which+'#'+ranges[selected]
    source.setAttribute('aria-label','Open the source lines for '+file)
    inspector.classList.toggle('failed',state.fail&&selected>=4)
  }
  function inspect(index,restore=false){
    const previous=selected
    selected=index
    for(const [i,button] of buttons.entries()){
      const current=i===selected
      button.setAttribute('aria-expanded',String(current))
      knots[i].classList.toggle('inspected',current)
    }
    inspector.hidden=index<0
    if(index>=0){
      suspend()
      detail()
      if(!app.pause)inspector.animate([{opacity:.45,translate:'0 -6px'},{opacity:1,translate:'0 0'}],{duration:260,easing:'ease-out'})
      const box=inspector.getBoundingClientRect()
      if(box.bottom>innerHeight-14||box.top<75){
        inspector.scrollIntoView({block:'nearest',behavior:app.pause?'instant':'smooth'})
      }
    }else if(restore&&previous>=0)buttons[previous].focus()
    app.refresh()
  }
  for(const [i,button] of buttons.entries()){
    button.addEventListener('click',()=>inspect(i===selected?-1:i))
    button.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.metaKey||e.altKey)return
      e.preventDefault()
      const next=(i+(e.key==='ArrowRight'?1:buttons.length-1))%buttons.length
      buttons[next].focus({preventScroll:true})
      inspect(next)
    })
  }
  $('.trace-close',inspector).addEventListener('click',()=>inspect(-1,true))
  lab.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&selected>=0)inspect(-1,true)
  })
  function paint(){
    detail()
    lab.classList.toggle('rejected',state.fail)
    lab.classList.toggle('approved',state.published)
    title.textContent=state.title;copy.textContent=state.text
    $('.fault-value',lab).textContent=state.writes[1]
    repair.disabled=kind==='compatible'
    graph.classList.toggle('wrong-front',kind==='incompatible'&&state.stage>=2)
    lab.dataset.stage=state.stage
    app.labState={stage:state.stage,kind,selected,playing,fail:state.fail}
    ticker.textContent=`0${state.stage} / 0${state.passes?6:5}`
    knots.forEach((el,i)=>{
      el.classList.toggle('lit',state.lit[i])
      el.classList.toggle('pending',state.approval&&i===5)
      el.classList.toggle('reject',state.fail&&i>=4)
      el.classList.toggle('worker-active',playing&&state.stage>=1&&state.stage<=3&&(i===1||i===2))
      $('code',el).textContent=state.values[i]
    })
    for(const btn of variants)btn.setAttribute('aria-pressed',String(btn.dataset.scenario===kind))
    let word=state.approval?'Approve for review':state.done?'Run again':playing?'Pause':state.stage?'Resume':'Run simulation'
    let symbol=state.approval?'check':state.done?'reset':playing?'pause':'play'
    run.innerHTML=icon(symbol,16)+'<span>'+word+'</span>'
    single.disabled=state.done||state.approval
    previous.disabled=state.stage===0
    timeline.value=Math.min(state.stage,5)
    timeline.setAttribute('aria-valuetext',`Stage ${state.stage} of ${state.passes?6:5}${state.published?', approved':''}`)
    if(shown)paths.draw(state,app.time,selected)
    app.refresh()
  }
  function halt(){
    if(timer!==null)clearInterval(timer)
    timer=null;playing=false
  }
  function change(stage){
    state=evaluate(kind,stage)
    if(state.done||state.approval)halt()
    paint()
    const progress=timeline.getAttribute('aria-valuetext')
    announce(`${progress}. ${state.title}${playing?'':'. '+state.text}`)
    if(stage>0)app.sfx('step')
  }
  function advance(){if(state.pending)change(state.stage+1)}
  run.addEventListener('click',()=>{
    if(playing){halt();paint();return}
    if(state.approval){change(6);return}
    if(state.done)change(0)
    playing=true
    advance()
    if(playing)timer=setInterval(advance,2450)
  })
  function rerun(scenario){
    halt()
    kind=scenario
    // Start with both worktrees visible, then apply the same three checks.
    inspect(-1)
    playing=true
    change(2)
    timer=setInterval(advance,1220)
    const r=graph.getBoundingClientRect()
    if(r.top<72||r.top>innerHeight*.44){
      const top=r.top+scrollY-78
      scrollTo({top,behavior:app.pause?'instant':'smooth'})
    }
  }
  inject.addEventListener('click',()=>rerun('incompatible'))
  repair.addEventListener('click',()=>rerun('compatible'))
  single.addEventListener('click',()=>{halt();advance()})
  previous.addEventListener('click',()=>{halt();change(Math.max(0,state.stage-1))})
  timeline.addEventListener('input',()=>{halt();change(Number(timeline.value))})
  restart.addEventListener('click',()=>{halt();change(0)})
  for(const el of variants)el.addEventListener('click',()=>{
    if(kind===el.dataset.scenario)return
    halt();kind=el.dataset.scenario
    change(Math.min(5,state.stage))
  })
  function suspend(){
    if(playing){halt();paint()}
  }
  const observer=new IntersectionObserver(([entry])=>{
    shown=entry.isIntersecting
    if(!shown)suspend()
    else{paths.resize();paths.draw(state,app.time,selected);app.refresh()}
  })
  observer.observe($('.lab-stage',lab))
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
  document.addEventListener('click',()=>{if(app.modal||app.menu)suspend()})
  $('.compare',lab)?.addEventListener('toggle',()=>app.nav?.measure())
  const experimentPanel=$('.experiment-panel',lab),experimentTabs=$$('[data-experiment]',lab)
  function experiment(index){
    const search=index===1
    $('.experiment-intro',lab).textContent=search?'What if the words you search for never appear in the transcript? Rank the same scene by image and speech, then take speech away.':'Pick a word and inspect which earlier words influence it. Turn the mask off to see why a decoder needs it.'
    const link=$('.experiment-link',lab)
    link.dataset.case=search?'video':'transformer'
    link.href='#project/'+link.dataset.case
    link.firstChild.textContent=search?'Video Search case study ':'Transformer case study '
    experimentTabs.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.experiment)===index)))
    experimentPanel.innerHTML=`<div class="example" style="--color:${index===1?'#ffae91':'#b5c7ff'}"><div class="example-heading"><span class="mono"><i></i>Interactive example</span><button type="button" class="logic-toggle" aria-pressed="false" aria-controls="lab-logic-panel">${icon('iris',18)} X-ray</button></div>${exampleMarkup(index,'lab-')}</div>`
    example(experimentPanel,index,app)
    if(!app.pause)experimentPanel.animate([{opacity:.4,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'})
  }
  for(const tab of experimentTabs)tab.addEventListener('click',()=>{experiment(Number(tab.dataset.experiment));app.refresh()})
  experiment(1)
  paint()
  return {frame(){
    if(!shown)return
    if(app.modal){suspend();return}
    paths.draw(state,app.time,selected)
  },suspend}
}
