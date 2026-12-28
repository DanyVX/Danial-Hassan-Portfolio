import {$,$$} from './math.js'

// Local inspection only. Timing is the recent interval between animation
// frames, including time waiting for the browser. It isn't a GPU timer.
export function diagnostics(app){
  const panel=document.createElement('div')
  panel.className='technical'
  panel.setAttribute('role','group')
  panel.setAttribute('aria-label','Live scene measurements')
  panel.innerHTML='<strong></strong><span></span>'
  $('.bar').append(panel)
  const heading=$('strong',panel),detail=$('span',panel)
  let active=false,stamp=0,report=0,intervals=[]
  const fmt=x=>x?.toLocaleString('en-US')
  const sections=['#home','#work','.fault-line','#lab','.portrait-take','#skills','#contact-start'].map(s=>$(s))
  const sample=x=>Math.round(x*100)+'%'
  function read(){
    const info=app.renderInfo
    const anchor=innerHeight*.43
    const id=sections.findLastIndex(node=>node.getBoundingClientRect().top<=anchor)
    if(id<1){
      if(!info)return ['Key · Loading','Waiting for geometry']
      if(info.phase>.63)return ['Terrain · '+sample(info.phase),fmt(info.survey)+' samples · '+info.camera.zoom.toFixed(2)+'×']
      const scene=info.phase>.065?'Fold · '+sample(info.phase):'Key · '+info.name
      const shape=info.triangles?fmt(info.triangles)+' triangles':fmt(info.points)+' point samples'
      return [scene,shape+' · '+sample(info.charge)+' load']
    }
    if(id===1){
      if($('#archive').getBoundingClientRect().top<anchor){
        const item=$('#record-name')?.textContent
        return ['Archive · '+(item||'Index'),$$('.record:not([hidden])').length+' projects · '+$$('#archive-preview [data-pick],#archive-preview input').length+' inputs']
      }
      const title=$('.project-row.current strong')?.textContent||'Index'
      return [title+' · SVG',$$('.ascii-plate').length+' character prints · '+$$('.project-row').length+' projects']
    }
    if(id===2)return ['Merge · Canvas 2D',$$('.fault-print[data-broken]').length+' of '+$$('.fault-print').length+' checks disrupted']
    if(id===3){
      const run=app.labState
      const name=$('[data-experiment][aria-pressed="true"]')?.textContent.trim()
      if($('.lab-experiments')?.getBoundingClientRect().top<anchor&&name)return [name+' · Demo',$$('.experiment-panel:not([hidden]) input').length+' input fields']
      return ['Concord · '+(run?.kind||'idle'),'Stage '+(run?.stage||0)+' · '+(run?.playing?'playing':'stopped')]
    }
    if(id===4)return ['Portrait · '+(sections[4].dataset.phase||'print'),$('.portrait img').naturalWidth+' px · Canvas 2D']
    if(id===5)return ['Globe · '+$('.skill-name').textContent,fmt(app.earthPoints)+' points · '+$$('.skill-network line').length+' links']
    return ['Contact · Springs',$$('.elastic').length+' letters · Canvas 2D']
  }
  function set(on){
    active=on;panel.hidden=!on
    stamp=report=0;intervals=[]
    if(on)frame()
  }
  function frame(){
    if(!active||app.modal||app.menu)return
    const ms=app.now
    if(!app.pause&&stamp&&ms>stamp&&ms-stamp<1000){
      intervals.push(ms-stamp)
      if(intervals.length>36)intervals.shift()
    }
    stamp=ms
    if(!app.pause&&report&&ms-report<235)return
    report=ms
    const timing=app.pause?'paused':intervals.length>3?(intervals.reduce((a,b)=>a+b)/intervals.length).toFixed(1)+' ms/frame':''
    const [title,value]=read()
    // Fit the instrument between the brand and the first visible control.
    // It must never cover the map, headings or the project hit targets.
    const start=$('.identity .mark').getBoundingClientRect().right
    const nav=$('.nav'),bar=$('.bar').getBoundingClientRect()
    const edge=(innerWidth>820?nav:$('.actions')).getBoundingClientRect().left
    const pad=Math.min(23,Math.max(7,.05*(edge-start)))
    const width=Math.max(0,edge-start-pad*2)
    panel.style.left=Math.round(start-bar.left+pad)+'px'
    panel.style.width=Math.floor(width)+'px'
    const n=Math.floor(width/(parseFloat(getComputedStyle(panel).fontSize)*.59))
    const full=[title,timing].filter(Boolean).join(' · ')
    const short=title.split(' · ')[0]
    const compact=n<10&&timing.includes('ms')?Math.round(parseFloat(timing))+'ms':timing.replace(' ms/frame','ms')
    const line=[short,compact].filter(Boolean).join(' ')
    const info=value.split(' · ')[0].replace('point samples','pts').replace('character prints','prints').replace('triangles','tris').replace('checks disrupted','broken')
    heading.textContent=full.length<=n?full:line.length<=n?line:compact||short
    detail.textContent=value.length<=n?value:info.length<=n?info:short.length<=n?short:short.split(' ')[0].slice(0,n)
    panel.setAttribute('aria-label',[full,value].join(', '))
  }
  set(false)
  return {frame,set}
}
