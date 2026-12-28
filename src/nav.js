import {$,$$,clamp} from './math.js'

export function navigation(app){
  const root=document.documentElement, menu=$('.hamburger')
  const links=$$('a[data-route]')
  const states=['scrolled','past-intro','on-contact','on-paper','on-map','on-lab']
  const stages=['home','map','work','lab','about','skills','contact']
  const subroutes={archive:['#archive',0],history:['.revision-log',91],attention:['.lab-experiments',91],retrieval:['.lab-experiments',91]}
  const detail=id=>/^(archive|skill)\/[a-z0-9-]+$/.test(id)
  const known=id=>stages.includes(id)||Object.hasOwn(subroutes,id)||detail(id)
  const mobile=matchMedia('(max-width:820px)')
  let req=0, focusFrame=0, page='', opened=false, bounds=[], end=0, nightStart=Infinity, viewportHeight=innerHeight, previous=[]
  function measure(){
    bounds=stages.map(id=>{
      const e=document.getElementById(id)
      if(!e)return Infinity
      return id==='contact'?$('#contact-start')?.getBoundingClientRect().top+scrollY||e.offsetTop:e.getBoundingClientRect().top+scrollY
    })
    nightStart=$('.fault-line').getBoundingClientRect().top+scrollY-45
    viewportHeight=innerHeight
    end=Math.max(0,document.body.scrollHeight-viewportHeight)
    active()
  }
  // The motion switch changes the length of three sticky scenes. Save the
  // nearest reading position so the same line stays below the header.
  const waypoints=['#home','#map','#work','#archive','.fault-line','#lab','.lab-experiments',
    '.portrait-take','#about','#skills','#contact-start'].map(selector=>$(selector))
  function remember(){
    const tops=waypoints.map(node=>node.getBoundingClientRect().top)
    const i=Math.max(0,tops.findLastIndex(top=>top<=1))
    if(i===0||i===4||i===7){
      const phase=clamp(-tops[i]/Math.max(1,tops[i+1]-tops[i]))
      return {i,phase}
    }
    return {i,offset:-tops[i]}
  }
  function restore({i,offset,phase}){
    const top=waypoints[i].getBoundingClientRect().top
    const span=phase===undefined?0:waypoints[i+1].getBoundingClientRect().top-top
    scrollBy(0,Math.round(top+(offset??span*phase)))
  }
  function active(){
    const pos=scrollY
    const night=pos>nightStart
    // Mark a boundary only when it is crossed. The header rules share the
    // root with the whole document, so avoid invalidating them on each scroll.
    const flags=[
      pos>38, pos>viewportHeight*.65, pos>=Math.min(end-2,bounds[6]-38),
      pos>=bounds[1]*.55&&!night, pos>=bounds[1]*.64&&pos<bounds[2]-36,
      night&&pos<bounds[4]-36
    ]
    for(let i=0;i<states.length;i++)if(previous[i]!==flags[i])root.classList.toggle(states[i],flags[i])
    previous=flags
    const line=pos+viewportHeight*.41
    let selected=stages[0]
    for(let i=1;i<stages.length;i++)if(line>=bounds[i])selected=stages[i]
    if(Number.isFinite(bounds[6])&&end>50&&pos>=end-4)selected='contact'
    if(selected==='map')selected='work'
    if(selected==='skills')selected='about'
    if(selected!==page){
      page=selected
      for(const link of links){
        if(link.dataset.route===page)link.setAttribute('aria-current','location')
        else link.removeAttribute('aria-current')
      }
    }
  }
  function toggleMenu(on){
    app.menu=opened=on
    app.cursor.hide()
    app.refresh()
    root.classList.toggle('menu',on)
    menu.setAttribute('aria-expanded',String(on))
    menu.setAttribute('aria-label',on?'Close navigation':'Open navigation')
    $('main').inert=on
    if($('footer'))$('footer').inert=on
    if(on)requestAnimationFrame(()=>{if(opened)links[0].focus({preventScroll:true})})
  }
  function stop(){
    app.signature?.stop()
    cancelAnimationFrame(req);cancelAnimationFrame(focusFrame);focusFrame=req=0;app.snapping=false
  }
  function focusTarget(target){
    if(!target)return
    if(!target.matches('a,button,input'))target.setAttribute('tabindex','-1')
    target.focus({preventScroll:true})
  }
  function afterScroll(dest){
    const source=document.activeElement
    focusFrame=requestAnimationFrame(()=>{
      focusFrame=0
      // Only restore focus if the visitor hasn't already started using
      // another control in the destination while the next frame was pending.
      if(source===document.activeElement||document.activeElement===document.body)focusTarget(dest)
    })
  }
  function go(id,historyAction='push',instant=false,focus=true){
    if(!known(id))return
    stop()
    if(opened)toggleMenu(false)
    const sub=Object.hasOwn(subroutes,id)?subroutes[id]:null
    const [family,key]=id.split('/')
    const destination=detail(id)?(family==='skill'?app.skillRoute(key):app.archiveRoute(key)):null
    if(detail(id)&&!destination){
      go(family==='skill'?'skills':'archive',historyAction,instant,focus)
      return
    }
    const to=destination?.anchor||(sub?$(sub[0]):document.getElementById(id))
    if(!to)return
    if(id==='retrieval'&&!$('[data-experiment="1"][aria-pressed="true"]'))$('[data-experiment="1"]').click()
    if(id==='attention'&&!$('[data-experiment="2"][aria-pressed="true"]'))$('[data-experiment="2"]').click()
    measure()
    const offset=destination||sub?to.getBoundingClientRect().top+scrollY-(destination?.offset??sub[1]):bounds[stages.indexOf(id)]
    let target=clamp(offset,0,end)
    if(historyAction==='push'&&location.hash!=='#'+id){
      history.replaceState({...history.state,scroll:scrollY,reading:remember()},'',location.href)
      history.pushState({portfolio:true,scroll:target},'','#'+id)
    }
    const dest=destination?destination.focus:id==='map'?$('.map-view'):id==='about'?$('.bio'):to
    const y=scrollY,dist=target-y
    if(instant||app.pause||Math.abs(dist)<5){
      scrollTo(0,target)
      app.refresh()
      if(focus)afterScroll(dest)
      return
    }
    const returning=id==='home'&&root.classList.contains('on-contact')&&app.signature.begin()
    const duration=returning?1290:clamp(660+Math.abs(dist)/innerHeight*405,800,1540)
    const start=performance.now()
    app.snapping=true
    app.sfx?.(Math.abs(dist)>innerHeight*.82?'warp':'swish')
    const next=now=>{
      const t=clamp((now-start)/duration)
      const v=returning?Number(t>.38):t*t*(3-2*t)
      if(returning)app.signature.draw(t)
      scrollTo(0,Math.round(y+dist*v))
      if(t<1)req=requestAnimationFrame(next)
      else{
        app.snapping=false;req=0
        if(focus)afterScroll(dest)
      }
    }
    req=requestAnimationFrame(next)
  }
  for(const event of ['touchstart','wheel','pointerdown'])addEventListener(event,stop,{passive:true})
  addEventListener('keydown',e=>{
    if(opened&&e.key==='Tab'){
      const order=[$('.identity'),...links,$('.open-find'),$('.motion-control'),$('.reality-control'),$('.top-cv'),menu].filter(el=>el.offsetWidth>0)
      const i=order.indexOf(document.activeElement)
      e.preventDefault()
      order[(i+(e.shiftKey?-1:1)+order.length)%order.length].focus({preventScroll:true})
      return
    }
    if(['ArrowDown','PageDown','PageUp','ArrowUp','Home','End',' ','Escape','Tab'].includes(e.key))stop()
    if(e.key==='Escape'&&opened){toggleMenu(false);menu.focus()}
  })
  menu.addEventListener('click',()=>toggleMenu(!opened))
  mobile.addEventListener('change',()=>{if(opened)toggleMenu(false)})
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[href^="#"]')
    if(!link||e.defaultPrevented||e.button!==0||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return
    const id=link.getAttribute('href').slice(1)
    if(!known(id))return
    e.preventDefault()
    if(app.modal)app.closeCase?.(false)
    go(id)
  })
  addEventListener('scroll',active,{passive:true})
  new ResizeObserver(measure).observe(document.body)
  addEventListener('resize',measure)
  addEventListener('pageshow',measure)
  function route(initial){
    if(opened)toggleMenu(false)
    stop()
    const id=location.hash.slice(1)
    if(id.startsWith('project/')){
      const key=id.slice(8)
      if(initial)go('work','none',true,false)
      if(!app.showCase?.(key,false)){
        if(app.modal)app.closeCase?.(false)
        history.replaceState({},'','#work')
        go('work','none',true,false)
      }
    }else{
      if(app.modal){app.closeCase?.(false);return}
      if(detail(id)){go(id,'none',true,!initial);return}
      if(!initial&&Number.isFinite(history.state?.scroll)){
        if(history.state.reading)restore(history.state.reading)
        else scrollTo(0,history.state.scroll)
        app.refresh()
      }else if(!initial||known(id))go(known(id)?id:'home','none',true,false)
    }
  }
  if('scrollRestoration' in history)history.scrollRestoration='manual'
  addEventListener('popstate',()=>route(false))
  measure()
  requestAnimationFrame(()=>route(true))
  return {go,measure,active,stop,remember,restore,dismissMenu:()=>{if(opened)toggleMenu(false)}}
}
