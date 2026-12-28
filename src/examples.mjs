import {icon} from './icons.mjs'
import {bench} from './bench.mjs'
import {sentence,claimCases,conditions,searches} from './models.mjs'

function slider(key,title,low,high,value,suffix='%',prefix='',idPrefix=''){
  return `<div class="slider-row">
    <label for="${idPrefix}ex-${key}">${title}</label>
    <output aria-live="off" for="${idPrefix}ex-${key}" data-val="${key}">${prefix}${value}${suffix}</output>
    <input id="${idPrefix}ex-${key}" type="range" min="${low}" max="${high}" step="1" value="${value}" data-field="${key}" data-pre="${prefix}" data-post="${suffix}">
  </div>`
}
function buttonGroup(labels,selection,label){
  return `<div class="button-group" role="group" aria-label="${label}">${labels.map((name,i)=>`<button data-index="${i}" aria-pressed="${i===selection}">${name}</button>`).join('')}</div>`
}
const examples=[
  (prefix)=>`<h3>Price one listing</h3>
    <div class="demo-inputs">
       ${buttonGroup(conditions.map(c=>c.label),0,'Supplier record')}
       ${slider('cost','Supplier cost',5,150,25,'','$',prefix)}
       ${slider('margin','Target margin',0,45,15,'%','',prefix)}
       ${slider('ads','Promoted listing fee',0,15,0,'%','',prefix)}
    </div>`,
  (prefix)=>`<h3>Find the eruption</h3>
    <p>Choose a query and change the weight of the picture. These are illustrated frames with simulated model rankings.</p>
    <div class="demo-inputs">
      ${buttonGroup(searches.map(c=>c.text),0,'Video query')}
      ${slider('visual','Visual weight',0,100,65,'%','',prefix)}
      <label class="switch"><input type="checkbox" data-field="silent"><span></span>Remove the speech channel</label>
    </div>`,
  ()=>`<h3>Which words can it see?</h3>
    <p>Select a word to inspect its attention. Switch off the causal mask to see future words leak into the calculation.</p>
    <div class="demo-inputs tokens">
      ${buttonGroup(sentence,2,'Query token')}
      <label class="switch"><input type="checkbox" checked data-field="mask"><span></span>Causal mask</label>
    </div>`,
  ()=>`<h3>Match the payment</h3>
     <p>Choose a simulated payment. Compare the customer’s claim with the notification on the merchant’s phone.</p>
     <div class="demo-inputs claim-options">
       ${buttonGroup(claimCases.map(c=>c.label),1,'Payment test case')}
     </div>`
]
function runActions(i,prefix){
  return `<div class="run-tools" data-run="${i}">
    <div class="run-actions">
      <button type="button" class="save-run" aria-controls="${prefix}saved-run">${icon('plus',17)}<span class="save-label">Save run</span></button>
      <button type="button" class="make-card" aria-haspopup="dialog" aria-controls="print-preview">${icon('print',18)}Print card</button>
    </div>
    <span class="run-status sr" role="status" aria-atomic="true"></span>
    <div class="saved-run" id="${prefix}saved-run" hidden>
      <div class="saved-top">
        <span class="saved-note"></span>
        <div class="saved-actions">
          <button class="restore-run" type="button">${icon('reset',15)}Restore</button>
          <button class="clear-run" type="button">Clear saved</button>
        </div>
      </div>
      <table aria-label="Saved run compared with current settings">
        <thead><tr><th scope="col">Setting</th><th scope="col">Saved</th><th scope="col">Current</th></tr></thead>
        <tbody></tbody>
      </table>
    </div>
  </div>`
}
export function exampleMarkup(i,prefix=''){
  return examples[i](prefix)+bench(i)+`<div class="demo-output"></div><div id="${prefix}logic-panel" class="demo-explain" hidden></div><button type="button" class="compare-example" aria-expanded="false" aria-controls="${prefix}compare-example">Compare with starting settings +</button><div id="${prefix}compare-example" class="example-compare" hidden aria-live="polite"></div>`+runActions(i,prefix)
}
