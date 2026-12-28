import {comparison} from './compare.mjs'
import {icon} from './icons.mjs'
import {profile} from './profile.mjs'
import {names,fixtures,evaluate} from './fixture.mjs'
import revisions from './revisions.json' with {type:'json'}
const paths=[
  '<path d="M12 2v6m0 8v6M4 12h4m8 0h4"/><circle cx="12" cy="12" r="4"/>',
  '<path d="m8 5-6 7 6 7m8 0 6-7-6-7m-2-2-4 18"/>',
  '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 9h20M6 6.5h1m2 0h1"/>',
  '<circle cx="7" cy="5" r="2.4"/><circle cx="7" cy="19" r="2.4"/><circle cx="18" cy="17" r="2.4"/><path d="M7 7.5v9M9.5 6c1 9 4 11 6 11"/>',
  '<path d="m12 2 8 3v7q0 7-8 10-8-3-8-10V5ZM8 12l3 3 5-6"/>',
  '<path d="M5 22V2m0 1c6-4 8 4 15 0v12c-7 4-10-4-15 0"/>'
]
const match=evaluate('incompatible',0)
function node(name,i) {
  return `<div class="knot n-${i} ${i===0?'lit':''}">
    <button type="button" id="inspect-${i}" class="knot-glyph" aria-controls="lab-inspection" aria-expanded="false" data-cursor="Inspect"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${paths[i]}</svg></button>
    <label for="inspect-${i}"><span class="sr">Inspect </span><b>${name}</b><code>${match.values[i]}</code></label>
  </div>`
}
function proof(){
  const run=v=>`<a href="./evidence/${v}.json" target="_blank" rel="noopener">Run JSON ${icon('arrow',14)}</a>`
  const rows=[
   ['Backend file','v1','v1'],
   ['Frontend file','v1','wrong'],
   ['Scope checks','Both passed','Both passed'],
   ['Combined check','Passed','Failed'],
   ['Review branch','Local only','Blocked'],
   ['Original main','Unchanged','Unchanged'],
   ['Evidence',run('compatible'),run('incompatible')]
  ]
  return `<details class="compare">
    <summary>Compare recorded runs ${icon('plus',18)}</summary>
    ${comparison()}
    <div class="truth">
      <div><h4>One changed value.</h4>
      <p>These results come from two runs of Concord’s scripted demo in disposable Git repositories. The compatible run created a local branch at <code>${fixtures.compatible.candidate_commit.slice(0,7)}</code> using fixture-only approval.</p>
      <p>Both runs used scripted workers and zero model calls. They test the review rules. They don’t measure AI performance.</p>
      <a class="quiet-link" href="${profile.github}/Concord/blob/${revisions.Concord}/examples/browser_demo.py" target="_blank" rel="noopener">Read the script ${icon('arrow',15)}</a></div>
      <table><caption class="sr">Comparison of two local command-line runs</caption>
       <thead><tr><th scope="col">Test</th><th scope="col">Compatible</th><th scope="col">Incompatible</th></tr></thead>
       <tbody>${rows.map(([k,a,b])=>`<tr><th scope="row">${k}</th><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody>
      </table>
     </div>
   </details>`
}
export function labMarkup(){
  return `<section class="lab" id="lab" aria-labelledby="lab-heading">
    <div class="frame section-body">
      <div class="section-bar">
        <h2 class="headline" id="lab-heading">Engineering lab<span class="accent">.</span></h2>
        <a class="outline small source-lab" href="${profile.github}/Concord" target="_blank" rel="noopener" aria-label="Source code for Concord on GitHub">${icon('github',18)} Source code ${icon('arrow',15)}</a>
      </div>
      <div class="lab-stripe">
        <div class="lab-name"><h3>Concord</h3><span class="mono">Alpha</span><span class="subtitle">Scripted simulation</span></div>
        <div class="fixtures" role="group" aria-label="Choose scenario">
          <button data-scenario="compatible" aria-pressed="false">Compatible</button>
          <button data-scenario="incompatible" aria-pressed="true">Incompatible</button>
        </div>
      </div>
      <div class="lab-stage">
       <div class="diagram" role="group" aria-label="Simulated worker branches">
        <canvas class="threads" aria-hidden="true"></canvas>
        ${names.map(node).join('')}
       </div>
       <section class="trace" id="lab-inspection" aria-label="Node details" hidden>
         <div class="trace-body" aria-live="polite" aria-atomic="true">
           <h4><code class="trace-file"></code><span class="trace-value"></span></h4>
           <p class="trace-description"></p>
         </div>
         <div class="trace-tools">
           <a class="quiet-link" href="${profile.github}/Concord/blob/${revisions.Concord}/concord/demo.py" target="_blank" rel="noopener">Demo source ${icon('arrow',15)}</a>
           <button type="button" class="trace-close" aria-label="Close node details">${icon('close',17)}</button>
         </div>
       </section>
       <div class="timeline"><label for="simulation-progress">Simulation stage</label><input id="simulation-progress" type="range" min="0" max="5" value="0" aria-valuetext="Stage 0 of 5"></div>
       <div class="lab-bottom">
         <div class="annotation" role="status" aria-live="polite" aria-atomic="true">
          <span class="lab-counter mono">00 / 05</span>
          <div><h4>${match.title}</h4><p>${match.text}</p></div>
         </div>
         <div class="simulation-controls">
          <button class="pill primary run" type="button">${icon('play',17)}<span>Run simulation</span></button>
          <button class="outline small previous-step" type="button" aria-label="← Back one simulation stage">← Back</button>
          <button class="outline small step" type="button">${icon('step',16)}Step</button>
          <button class="reset" type="button" aria-label="Reset simulation" title="Reset simulation">${icon('reset',19)}</button>
         </div>
       </div>
      </div>
      <div class="fault-row">
        <span>Frontend output <code class="fault-value">wrong</code></span>
        <button type="button" class="inject">Introduce failure ${icon('plus',15)}</button>
        <button type="button" class="repair">Repair &amp; rerun ${icon('reset',15)}</button>
      </div>
      <div class="lab-legend">
        <span class="mono">Scripted example · Runs locally</span>
        ${proof()}
      </div>
      <section class="lab-experiments" aria-labelledby="experiments-heading"><div class="experiment-head"><div><span class="mono">Explore the mechanics</span><h3 id="experiments-heading">More experiments<span class="accent">.</span></h3></div><p class="experiment-intro"></p><a class="quiet-link experiment-link" href="#project/video" data-case="video">Open case study ${icon('arrow',15)}</a><div class="experiment-tabs" role="group" aria-label="Choose an experiment"><button type="button" data-experiment="1" aria-pressed="true">Video search</button><button type="button" data-experiment="2" aria-pressed="false">Attention</button></div></div><div class="experiment-panel"></div></section>
    </div>
  </section>`
}
