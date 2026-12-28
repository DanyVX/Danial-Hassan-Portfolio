import {$,$$} from './math.js'
import {feedback} from './feedback.js'
import {paintBench} from './bench.mjs'
import {savedRun} from './run-store.js'
import {describeRun,initialRuns} from './runs.mjs'
import {usd,processListing,fusion,keys,queries,attention,sentence,claimCases,matchClaim} from './models.mjs'

const demo = [
  ({cost,margin,ads,selection})=>{
    const result=processListing(cost,margin,ads,selection)
    if(!result.accepted)return [`<span class="mono">Removed from batch</span><strong class="status-label reject">Skipped</strong><p>${result.text}</p>`,`<b>Stopped at ${['Inventory','Validation','Confidence','Duplicate check','Pricing'][result.stage]}</b><p>The sample follows the supplier checks in order. A rejected item does not enter listing generation or appear in either CSV.</p>`]
    const {bill}=result
    const {price,profit,promotion,fee,remaining}=bill
    const data=[['Cost',cost],['Fees',fee+promotion],['Profit',profit]]
    return [
      `<div class="receipt"><span class="mono">Suggested price</span><strong class="demo-value">${usd(price)}</strong>
      <div class="breakdown">${data.map(([k,v])=>`<i style="width:${Math.max(0,v/price*100)}%"></i>`).join('')}</div>
      <div class="parts">${data.map(([k,v])=>`<span><b>${k}</b> ${usd(v)}</span>`).join('')}</div><i class="ticket-code"></i></div>`,
      `<b>Formula pricing</b><code>(${usd(cost)} + $0.30) ÷ ${remaining.toFixed(3)} → ${usd(price)}</code>
       <p>Subtract the 13.6% marketplace fee, ${ads}% ad fee and ${margin}% margin from 100%. Add the fixed $0.30 to the cost, divide by that remaining share and round up to a cent. Supplier tax and financing are zero in this example.</p>`,
    ]
  },
  ({visual,silent,selection})=>{
    const order=fusion(visual,silent,selection)
    if(!order.length)return [`<strong class="status-label">No active channel</strong><p>Give the image channel some weight or restore speech to return a match.</p>`,`<b>Empty ranking</b><p>The combined active weight is zero. The method returns an empty list.</p>`]
    const stamp=v=>`00:${v}`
    return [
      `<span class="mono">Ranked moments</span><ol class="ranking">${order.map(m=>`<li><strong>${stamp(m.time)}</strong><span>${m.name}</span><code>${m.score.toFixed(5)}</code></li>`).join('')}</ol>`,
      `<b>Weighted reciprocal ranks</b><code>${order.map(m=>`${stamp(m.time)}  ${m.image.toFixed(6)} + ${m.audio.toFixed(6)}`).join('\n')}</code>
       <p>Each score adds the two normalized weights divided by 60 plus the channel rank. A smaller rank wins. ${silent?'With speech absent, visual rank carries all the weight.':'The earliest moment wins a tie.'}</p>`
    ]
  },
  ({selection,mask})=>{
    const weights=attention(selection,mask)
    const chosen=weights.indexOf(Math.max(...weights))
    return [
      `<div class="attention-bars">${weights.map((weight,i)=>`<div class="attn-column ${mask&&i>selection?'masked':''}">
         <span>${weight===0?'×':Math.round(weight*100)+'%'}</span><i style="height:${Math.max(2,weight*84)}px"></i>
         <b>${sentence[i]}</b></div>`).join('')}</div>
       <p>${mask?`“${sentence[selection]}” can attend to ${selection+1} of 5 words.`:`All five words are visible, including any that follow “${sentence[selection]}”.`}</p>`,
      `<b>Scaled dot-product attention</b><code>Q = [${queries[selection].join(', ')}]\nK(${sentence[chosen]}) = [${keys[chosen].join(', ')}]\nweights = softmax(QKᵀ / √2${mask?' + mask':''})</code>
      <p>Each query is compared with every key. ${mask?'Future positions get negative infinity before softmax, so their weight becomes zero.':'Every score enters softmax. A decoder trained this way could see the answer.'} Percentages are rounded.</p>`
    ]
  },
  ({selection})=>{
    const scenario=claimCases[selection], result=matchClaim(scenario)
    const format=n=>n.toLocaleString('en-US')
    return [
      `<div class="payment"><span>Claims <b>${scenario.request.map(format).join(' · ')}</b></span><span>Record <b>${scenario.notice?format(scenario.notice):'None'}</b></span></div>
       <strong class="status-label">${result.label}</strong>
       <p>${result.reason}</p>`,
      `<b>Matching trace</b><code>pending = ${scenario.request.length}\n${scenario.notice?'exact matches = '+scenario.request.filter(c=>c===scenario.notice).length:'listener gap = '+String(scenario.missed)}\nconsumed by = ${result.consumed==null?'none':'claim '+(result.consumed+1)}</code>
      <p>Check the provider and time window first, then compare exact amounts. The timeout sweep checks the listener heartbeat.</p>`,
    ]
  }
]

export function example(root,index,app){
  const panel=$('.example',root)
  const announce=feedback(panel)
  const out=$('.demo-output',panel), explain=$('.demo-explain',panel)
  const logic=$('.logic-toggle',panel),fields=$$('[data-field]',panel)
  const buttons=$$('[data-index]',panel)
  const compare=$('.compare-example',panel),comparison=$('.example-compare',panel)
  let current
  $('.make-card',panel).addEventListener('click',e=>app.openPrint(index,current,e.currentTarget))
  const sync=savedRun(panel,index,values=>{
    for(const [i,b] of buttons.entries())b.setAttribute('aria-pressed',String(i===values.selection))
    for(const el of fields){
      const value=values[el.dataset.field]
      if(el.type==='checkbox')el.checked=value
      else el.value=String(value)
    }
    read()
  })
  const read=(changed=true)=>{
    const values={selection:buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true')}
    for(const el of fields){
      const {field,pre,post}=el.dataset
      if(el.type==='checkbox')values[field]=el.checked
      else{
        values[field]=Number(el.value)
        $('[data-val='+field+']',panel).textContent=pre+el.value+post
        el.setAttribute('aria-valuetext',pre+el.value+post)
        el.style.setProperty('--fill',((el.value-el.min)/(el.max-el.min)*100)+'%')
      }
    }
    current=values
    paintBench(panel,index,values,announce)
    const [result,details]=demo[index](values)
    const receipt=out.querySelector('.receipt')
    if(index===0&&receipt&&result.startsWith('<div class="receipt">')){
      const template=document.createElement('template')
      template.innerHTML=result
      receipt.replaceChildren(...template.content.firstChild.childNodes)
    }else out.innerHTML=result
    explain.innerHTML=details
    const resultInfo=describeRun(index,values)
    updateComparison(resultInfo.summary)
    sync(values)
    if(changed)announce(`${resultInfo.label} ${resultInfo.value}. ${resultInfo.caption}`)
  }
  function updateComparison(now){
    const first=describeRun(index,initialRuns[index]).summary
    comparison.replaceChildren()
    for(const [title,value] of [['Starting settings',first],['Current settings',now]]){
      const row=document.createElement('div'),label=document.createElement('span'),result=document.createElement('strong')
      label.textContent=title;result.textContent=value;row.append(label,result);comparison.append(row)
    }
  }
  compare.addEventListener('click',()=>{
    comparison.hidden=!comparison.hidden;compare.setAttribute('aria-expanded',String(!comparison.hidden));compare.textContent=comparison.hidden?'Compare with starting settings +':'Hide comparison −'
  })
  logic.addEventListener('click',()=>{
    explain.hidden=!explain.hidden
    logic.setAttribute('aria-pressed',String(!explain.hidden))
    if(!explain.hidden&&explain.getBoundingClientRect().bottom>innerHeight-12){
      const reduce=document.documentElement.classList.contains('paused')
      explain.scrollIntoView({block:'nearest',behavior:reduce?'instant':'smooth'})
    }
  })
  panel.addEventListener('input',()=>read())
  for(const btn of buttons)btn.addEventListener('click',()=>{
    for(const b of buttons)b.setAttribute('aria-pressed',String(b===btn))
    read()
  })
  read(false)
}
