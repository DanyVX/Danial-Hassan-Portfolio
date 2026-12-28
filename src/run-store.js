import {$,$$} from './math.js'
import {parseRun,describeRun} from './runs.mjs'
import {projects} from './projects.mjs'

// A stored run belongs to a project, not to a particular view of its model.
// Bind only to the controls themselves so removed case nodes can be collected.
const temp=new Map()
const slot=i=>'dh.run.v1.'+projects[i].id
function get(i){
  if(temp.has(i))return temp.get(i)
  try{return parseRun(i,localStorage.getItem(slot(i)))}
  catch{return null}
}
function save(i,values){
  try{
    if(values)localStorage.setItem(slot(i),JSON.stringify(values))
    else localStorage.removeItem(slot(i))
    temp.delete(i)
  }catch{temp.set(i,values)}
  sync(i)
}
function sync(i){
  for(const panel of $$('[data-run="'+i+'"]'))panel.dispatchEvent(new Event('run-change'))
}
addEventListener('storage',event=>{
  for(let i=0;i<projects.length;i++)if(!event.key||event.key===slot(i))sync(i)
})

export function savedRun(panel,index,restore){
  const root=$('.run-tools',panel),record=$('.saved-run',root)
  const saveBtn=$('.save-run',root),loadBtn=$('.restore-run',root)
  const status=$('.run-status',root),table=$('tbody',root)
  const label=$('.save-label',root),note=$('.saved-note',root)
  let saved=get(index),current=null,rows=[]
  function refresh(){
    if(!current)return
    record.hidden=!saved
    saveBtn.classList.toggle('editing',!!saved)
    label.textContent=saved?'Update run':'Save run'
    if(!saved)return
    const before=describeRun(index,saved),after=describeRun(index,current)
    const same=Object.keys(saved).every(k=>saved[k]===current[k])
    note.textContent=temp.has(index)?'Saved in this tab':'Saved on this device'
    loadBtn.setAttribute('aria-disabled',String(same))
    const values=before.inputs.map(([k,v],i)=>[k,v,after.inputs[i][1]])
    values.push(['Result',before.summary,after.summary])
    if(!rows.length){
      rows=values.map(()=>{
        const tr=document.createElement('tr')
        const th=document.createElement('th')
        th.scope='row'
        tr.append(th,document.createElement('td'),document.createElement('td'))
        table.append(tr)
        return tr
      })
    }
    for(const [i,row] of rows.entries()){
      row.classList.toggle('changed',values[i][1]!==values[i][2])
      for(const [j,cell] of Array.from(row.cells).entries()){
        if(cell.textContent!==values[i][j])cell.textContent=values[i][j]
      }
    }
  }
  root.addEventListener('run-change',()=>{
    saved=get(index)
    status.textContent=''
    refresh()
  })
  saveBtn.addEventListener('click',()=>{
    const replacing=!!saved
    save(index,{...current})
    status.textContent=temp.has(index)?'Device storage unavailable. Saved for this tab only.':replacing?'Saved run updated.':'Run saved on this device.'
    if(!replacing){
      const rect=record.getBoundingClientRect()
      if(rect.bottom>innerHeight&&rect.height+135<innerHeight)
        record.scrollIntoView({block:'nearest',behavior:document.documentElement.classList.contains('paused')?'instant':'smooth'})
    }
  })
  loadBtn.addEventListener('click',()=>{
    if(!saved||loadBtn.getAttribute('aria-disabled')==='true')return
    restore(saved)
    status.textContent='Saved inputs restored.'
  })
  $('.clear-run',root).addEventListener('click',()=>{
    save(index,null)
    status.textContent=temp.has(index)?'Cleared in this tab. Device storage unavailable.':'Saved run cleared.'
    saveBtn.focus({preventScroll:true})
  })
  return values=>{
    current=values
    status.textContent=''
    refresh()
  }
}
