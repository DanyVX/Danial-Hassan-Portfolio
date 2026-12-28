import {$,$$} from './math.js'
import {matches,artwork} from './find-data.mjs'
import {icon} from './icons.mjs'

export function finder(app){
  const page=document.documentElement,trigger=$('.open-find'),sheet=$('#finder')
  const query=$('#find-input'),options=$('#find-options'),feature=$('.find-feature')
  const scopes=$$('[data-scope]',sheet),count=$('.find-count'),empty=$('.no-matches')
  let results=[],active=0,prior=trigger,scope='All',previousPrint=''
  const narrow=matchMedia('(max-width:660px),(max-height:460px)')
  function picture(item){
    const url=artwork(item)
    if(url.endsWith('.webp'))return `<img alt="" width="120" height="120" src="${url}" class="find-${item.id}">`
    return `<svg aria-hidden="true" focusable="false" viewBox="0 0 120 120"><use height="120" width="120" href="${url}"/></svg>`
  }
  function preview(item){
    feature.hidden=!item
    if(!item)return
    const cover=$('.find-art',feature)
    if(item.id!==previousPrint){
      previousPrint=item.id
      cover.innerHTML=picture(item)
      feature.setAttribute('aria-label','Open '+item.label)
      feature.scrollTop=0
      if(!app.pause)cover.animate([{opacity:.36,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:190,easing:'ease-out'})
    }
    $('strong',feature).textContent=item.label
    $('.find-summary',feature).textContent=item.summary
  }
  function highlight(i,move=false){
    if(!results.length)return
    options.children[active]?.setAttribute('aria-selected','false')
    active=(i+results.length)%results.length
    const row=options.children[active]
    row.setAttribute('aria-selected','true')
    query.setAttribute('aria-activedescendant',row.id)
    if(move){
      const r=row.getBoundingClientRect(),o=options.getBoundingClientRect()
      if(r.bottom>o.bottom)options.scrollTop+=r.bottom-o.bottom
      if(r.top<o.top)options.scrollTop+=r.top-o.top
    }
    preview(results[active])
  }
  function render(){
    results=matches(query.value,scope)
    options.replaceChildren()
    query.removeAttribute('aria-activedescendant')
    active=0
    const fragment=document.createDocumentFragment()
    for(const [i,item] of results.entries()){
      const row=document.createElement('div')
      row.className='find-row'
      row.id='find-row-'+i
      row.dataset.result=item.id
      row.setAttribute('role','option')
      row.setAttribute('aria-selected','false')
      const label=document.createElement('strong'),kind=document.createElement('span')
      label.textContent=item.label
      kind.textContent=item.group
      if(narrow.matches)row.insertAdjacentHTML('afterbegin','<span class="find-thumb" aria-hidden="true">'+picture(item)+'</span>')
      row.append(label,kind)
      row.insertAdjacentHTML('beforeend',icon('arrow',16))
      fragment.append(row)
    }
    options.append(fragment)
    options.scrollTop=0
    empty.hidden=!!results.length
    options.hidden=!results.length
    count.textContent=results.length+' '+(results.length===1?'match':'matches')
    for(const b of scopes)b.setAttribute('aria-pressed',String(b.dataset.scope===scope))
    if(results.length)highlight(0)
    else preview(null)
  }
  // A software keyboard can reduce the visual viewport without resizing
  // 100dvh. Keep the selected row visible above it, including after rotation.
  function fit(){
    const viewport=globalThis.visualViewport
    if(!viewport||!sheet.open)return
    sheet.style.setProperty('--find-height',viewport.height+'px')
    sheet.style.setProperty('--find-top',viewport.offsetTop+'px')
  }
  globalThis.visualViewport?.addEventListener('resize',fit)
  globalThis.visualViewport?.addEventListener('scroll',fit)
  function close(){
    if(!sheet.open)return
    sheet.close()
    page.classList.remove('finding')
    app.modal=false
    app.cursor.hide()
    if(prior.isConnected)prior.focus({preventScroll:true})
    app.refresh()
  }
  function launch(){
    if(app.modal)return
    const compact=matchMedia('(max-width:820px)').matches
    prior=app.menu?$('.hamburger'):document.activeElement
    if(prior===document.body||prior===query||prior===sheet)prior=compact?$('.hamburger'):trigger
    app.nav.stop()
    app.nav.dismissMenu()
    app.cursor.hide()
    app.modal=true
    page.classList.add('finding')
    scope='All'
    query.value=''
    sheet.showModal()
    fit()
    render()
    query.focus({preventScroll:true})
    app.sfx('pin')
  }
  function activate(i){
    const hit=results[i]
    if(!hit)return
    close()
    if(hit.id==='desk')app.openDesk(prior)
    else if(hit.id==='cv')app.readCV(prior)
    else if(hit.id.startsWith('project/'))app.showCase(hit.id.slice(8),true,prior)
    else app.nav.go(hit.id,'push',true,true)
  }
  feature.addEventListener('click',()=>activate(active))
  narrow.addEventListener('change',()=>{
    if(!sheet.open)return
    const choice=active
    render()
    highlight(choice,true)
  })
  query.addEventListener('input',render)
  query.addEventListener('keydown',e=>{
    if(e.isComposing)return
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault()
      highlight(active+(e.key==='ArrowDown'?1:-1),true)
    }else if(e.key==='Enter'){
      e.preventDefault()
      activate(active)
    }
  })
  for(const button of scopes)button.addEventListener('click',()=>{
    scope=button.dataset.scope
    render()
    query.focus({preventScroll:true})
  })
  for(const action of ['pointermove','click'])options.addEventListener(action,e=>{
    const row=e.target.closest('[role=option]')
    if(!row)return
    const i=Number(row.id.slice(9))
    if(action==='click')activate(i)
    else if(e.pointerType==='mouse'&&i!==active)highlight(i)
  })
  $('.reset-find').addEventListener('click',()=>{
    scope='All'
    query.value=''
    render()
    query.focus({preventScroll:true})
  })
  trigger.addEventListener('click',launch)
  $('.find-close').addEventListener('click',close)
  sheet.addEventListener('cancel',e=>{e.preventDefault();close()})
  sheet.addEventListener('click',e=>{if(e.target===sheet)close()})
  addEventListener('popstate',close,true)
  addEventListener('keydown',e=>{
    if(e.isComposing||e.repeat||e.defaultPrevented)return
    if(sheet.open&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();return}
    if(app.modal||e.altKey||e.target.closest?.('input,textarea,select,[contenteditable]'))return
    if(e.key==='/'&&!e.ctrlKey&&!e.metaKey||(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
      e.preventDefault()
      launch()
    }
  },true)
}
