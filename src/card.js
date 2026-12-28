import {$} from './math.js'
import {projects} from './projects.mjs'
import {describeRun} from './runs.mjs'

// This dialog can sit above a case, the inline example or a Lab experiment.
// Keep its parent mounted and restore both the current input and keyboard focus.
export function printer(app){
  const sheet=$('#print-preview'),html=document.documentElement
  const output=$('.print-output',sheet),img=$('img',output),status=$('.printing',sheet)
  const download=$('.save-png',sheet),exit=$('.close-print',sheet),retry=$('.retry-print',sheet)
  let origin,priorModal,url,job=0,last
  function close(){
    if(!sheet.open)return
    job++
    sheet.close()
    html.classList.remove('print-open')
    app.modal=priorModal
    app.cursor.hide()
    if(origin?.isConnected)origin.focus({preventScroll:true})
    download.removeAttribute('href')
    img.removeAttribute('src')
    if(url)URL.revokeObjectURL(url)
    url=null
    last=null
    app.refresh()
  }
  async function feed({index,values}){
    const id=++job,project=projects[index],run=describeRun(index,values)
    const label=project.name+' run card'
    $('#print-title').textContent=label
    status.textContent='Preparing your print…'
    output.classList.remove('fed')
    retry.hidden=download.hidden=true
    img.alt=label+'. '+run.label+' · '+run.value+'. '+run.caption+' '+run.inputs.map(([name,value])=>name+' '+value).join(', ')+'. '+project.limit
    try{
      const {printRun}=await import('./print-run.js')
      if(id!==job)return
      const file=await printRun(index,values,run,project)
      if(id!==job)return
      if(url)URL.revokeObjectURL(url)
      url=URL.createObjectURL(file)
      img.src=url
      await img.decode()
      if(id!==job)return
      download.href=url
      download.download='DH-'+project.name.replaceAll(' ','-')+'.png'
      download.hidden=false
      status.textContent=''
      output.classList.add('fed')
      app.sfx('paper')
    }catch{
      if(id!==job)return
      status.textContent='Couldn’t make the PNG. Check the connection to the portfolio and try again.'
      retry.hidden=false
    }
  }
  app.openPrint=(index,values,button)=>{
    if(sheet.open)return
    origin=button
    priorModal=app.modal
    app.nav.stop()
    app.modal=true
    app.cursor.hide()
    html.classList.add('print-open')
    last={index,values:{...values}}
    sheet.showModal()
    exit.focus({preventScroll:true})
    feed(last)
  }
  exit.addEventListener('click',close)
  retry.addEventListener('click',()=>{exit.focus({preventScroll:true});feed(last)})
  sheet.addEventListener('click',e=>{if(e.target===sheet)close()})
  sheet.addEventListener('cancel',e=>{e.preventDefault();close()})
  addEventListener('popstate',close,true)
}
