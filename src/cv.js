import {$} from './math.js'

export function reader(app){
  const root=document.documentElement
  const trigger=$('.cv-preview'),sheet=$('#cv-reader')
  const pointer=$('.pointer')
  if(!sheet.showModal)return
  let previous=trigger
  trigger.addEventListener('click',e=>{
    if(e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey||app.modal||app.menu)return
    e.preventDefault()
    open(trigger)
  })
  function open(from){
    previous=from
    app.nav.stop()
    app.cursor.hide()
    app.modal=true
    root.classList.add('cv-open')
    sheet.append(pointer)
    sheet.showModal()
    $('.reader',sheet).scrollTop=0
    $('.cv-close',sheet).focus({preventScroll:true})
    app.refresh()
    app.sfx('swish')
  }
  app.readCV=open
  function close(){
    if(!sheet.open)return
    sheet.close()
    document.body.append(pointer)
    app.cursor.hide()
    app.modal=false
    root.classList.remove('cv-open')
    previous.focus({preventScroll:true})
    app.refresh()
  }
  $('.cv-close',sheet).addEventListener('click',close)
  sheet.addEventListener('cancel',e=>{e.preventDefault();close()})
  sheet.addEventListener('click',e=>{if(e.target===sheet)close()})
  addEventListener('popstate',close)
}
