import {$,$$} from './math.js'
import {feedback} from './feedback.js'
import {article,library,foldStats,cartChange,priceRule,outcome} from './library.mjs'

export function archive(app){
  const root=$('#archive'), preview=$('#archive-preview'), grid=$('.collection',root)
  const records=$$('.record',root),filters=$$('[data-group]',root)
  const announce=feedback(root)
  const stacked=matchMedia('(max-width:820px)')
  let active=0,choice=-1,count=0
  function result(head,explain){
    $('.sample-result strong',preview).textContent=head
    $('.sample-result span',preview).textContent=explain
  }
  function report(){
    const head=$('.sample-result strong',preview).textContent
    const body=$('.sample-result span',preview).textContent
    announce(head+'. '+body)
  }
  function price(input){
    const offer=Number(input.value),amount=priceRule(offer)
    input.setAttribute('aria-valuetext','$'+offer)
    $('.rule output',preview).textContent='$'+offer
    result('$'+amount.toFixed(2),offer-1<15?'The floor keeps this offer at $15.':offer-1>32?'The seller’s ceiling caps the price at $32.':'One dollar below the competitor.')
  }
  function select(i){
    const {id}=library[active]
    choice=i
    if(id!=='cart')for(const button of $$('[data-pick]',preview)){
      button.setAttribute('aria-pressed',String(Number(button.dataset.pick)===i))
    }
    if(id==='face'){
      const {pairs,errors,missed,accuracy}=foldStats(i)
      const where=i===-1?'All folds':'Fold '+(i+1)
      result(accuracy+'%',where+' · '+errors+' errors across '+pairs.toLocaleString('en-US')+' pairs, including '+missed+' detection failures.')
    }else if(id==='cart'){
      const [items,why]=i<0?[0,'Pick an item to start.']:cartChange(count,i)
      count=items
      result(items===1?'1 item':items+' items',why)
    }else if(id==='reprice')price($('#offer',preview))
    else result(...outcome(id,i))
  }
  function open(i,reveal=false){
    active=i
    count=0
    for(const [k,button] of records.entries()){
      button.removeAttribute(stacked.matches?'aria-pressed':'aria-expanded')
      button.setAttribute(stacked.matches?'aria-expanded':'aria-pressed',String(k===i))
      button.classList.toggle('selected',k===i)
    }
    preview.hidden=i<0
    if(i<0){grid.append(preview);return}
    const item=library[i]
    if(stacked.matches)records[i].after(preview)
    else grid.append(preview)
    preview.innerHTML=article(item)
    select(item.id==='face'||item.id==='cart'?-1:item.id==='rag'?1:0)
    if(reveal){
      report()
      if(!app.pause)preview.animate([{opacity:.6,transform:'translateY(8px)'},{opacity:1,transform:'none'}],
        {duration:260,easing:'ease-out'})
      const top=records[i].getBoundingClientRect().top
      if(stacked.matches&&(top<82||preview.getBoundingClientRect().bottom>innerHeight-14)){
        records[i].scrollIntoView({block:'start',behavior:app.pause?'instant':'smooth'})
      }
      app.sfx('pin')
    }
    app.refresh()
  }
  function filter(group){
    for(const [j,b] of filters.entries())b.setAttribute('aria-pressed',String(group===j))
    for(const [i,b] of records.entries())b.hidden=group!==0&&library[i].group!==group
    open(stacked.matches?-1:records.findIndex(b=>!b.hidden))
  }
  // A search or a direct fragment may target a project that is filtered out.
  app.archiveRoute=id=>{
    const i=library.findIndex(item=>item.id===id)
    if(i<0)return
    if(records[i].hidden)filter(0)
    if(active!==i)open(i)
    return {anchor:stacked.matches?records[i]:grid,focus:records[i],offset:95}
  }
  filters.forEach((b,i)=>b.addEventListener('click',()=>filter(i)))
  records.forEach((b,i)=>{
    b.addEventListener('click',()=>open(active===i&&stacked.matches?-1:i,true))
    b.addEventListener('keydown',e=>{
      if(!['ArrowUp','ArrowDown'].includes(e.key)||e.altKey||e.metaKey||e.ctrlKey)return
      e.preventDefault()
      const items=records.filter(button=>!button.hidden)
      const next=items[(items.indexOf(b)+(e.key==='ArrowUp'?-1:1)+items.length)%items.length]
      open(records.indexOf(next))
      next.focus()
    })
  })
  preview.addEventListener('click',e=>{
    const step=e.target.closest('[data-phase-index]')
    if(step){
      const index=Number(step.dataset.phaseIndex)
      for(const [i,el] of $$('[data-phase-index]',preview).entries())el.setAttribute('aria-pressed',String(i===index))
      for(const [i,el] of $$('.code-decision',preview).entries())el.hidden=i!==index
      announce($('.code-decision:not([hidden]) p',preview).textContent)
      app.sfx('step');app.refresh()
      return
    }
    const button=e.target.closest('[data-pick]')
    if(!button)return
    const i=Number(button.dataset.pick)
    select(choice===i&&library[active].id==='face'?-1:i)
    report()
    app.sfx('step')
  })
  preview.addEventListener('input',e=>{
    if(e.target.id!=='offer')return
    price(e.target)
    report()
  })
  stacked.addEventListener('change',()=>open(active<0?records.findIndex(b=>!b.hidden):active))
  open(stacked.matches?-1:0)
}
