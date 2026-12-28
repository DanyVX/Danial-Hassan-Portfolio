import {evaluate, steps} from './fixture.mjs'

function summary(kind){
  return `<div class="parallel-run" data-trace="${kind}">
    <h5>${kind==='compatible'?'Compatible':'Incompatible'}</h5>
    <div class="parallel-branches">
      <span>Backend <b></b></span>
      <span>Frontend <b></b></span>
    </div>
    <svg viewBox="0 0 200 42" fill="none" stroke="currentColor" aria-hidden="true" preserveAspectRatio="none"><path d="M50 0c0 26 50 8 50 42M150 0c0 26-50 8-50 42" vector-effect="non-scaling-stroke"/></svg>
    <p></p><strong></strong>
  </div>`
}
export function comparison(){
  return `<div class="parallel">
    <div class="parallel-label"><h4>Follow both runs</h4><output for="both-stage" aria-live="off"></output></div>
    <div class="split">
      ${summary('compatible')}${summary('incompatible')}
      <div class="split-line" aria-hidden="true"><span>↔</span></div>
      <input class="split-control" type="range" min="31" max="69" value="50" aria-label="Resize the compatible and incompatible runs">
    </div>
    <label class="timeline">Both runs<input id="both-stage" type="range" min="0" max="5" value="5" aria-label="Move both runs through the same stages"></label>
    <p class="parallel-note"></p>
  </div>`
}
export function bindComparison(root,app,announce){
  const divider=root.querySelector('.split-control'),both=root.querySelector('#both-stage'),split=root.querySelector('.split')
  function setSide(){
    const left=Number(divider.value)
    split.style.setProperty('--left-run',left+'%')
    divider.setAttribute('aria-valuetext',left+' percent compatible, '+(100-left)+' percent incompatible')
  }
  function paint(){
    const stage=Number(both.value)
    both.setAttribute('aria-valuetext',steps[stage])
    root.querySelector('.parallel-label output').textContent=steps[stage]+' · '+stage+' / 5'
    for(const run of root.querySelectorAll('[data-trace]')){
      const result=evaluate(run.dataset.trace,stage)
      const [backend,frontend]=run.querySelectorAll('b')
      backend.textContent=result.values[1]
      frontend.textContent=result.values[2]
      run.classList.toggle('failed',result.fail)
      run.classList.toggle('passed',result.approval)
      run.querySelector('p').textContent=stage>=4?'Combined':stage===3?'Scopes pass':stage===2?'Edits ready':stage===1?'Base pinned':'Waiting'
      run.querySelector('strong').textContent=result.fail?'Blocked':result.approval?'Awaiting approval':'Unchecked'
    }
    root.querySelector('.parallel-note').textContent=[
      'The two fixtures begin with the same task in separate disposable repositories.',
      'Both plans require version v1. Each worker can change one directory.',
      'One frontend writes the wrong value. Both edit the same permitted path.',
      'Both workers pass their scope checks. Those checks only examine the files that changed.',
      'Both pairs merge cleanly. The next check reads the files together.',
      'Only the v1 pair passes. Creating a local review branch still needs separate approval.'
    ][stage]
  }
  divider.oninput=setSide
  both.oninput=()=>{paint();announce(root.querySelector('.parallel-note').textContent);app.sfx('step')}
  setSide();paint()
}
