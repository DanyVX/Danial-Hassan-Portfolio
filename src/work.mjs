import {parts} from './print-parts.mjs'
import {cutaway} from './cutaway.mjs'
import {catalogue} from './library.mjs'
import {projects} from './projects.mjs'
import {icon} from './icons.mjs'
export function projectMarkers(){
  return projects.map((p,i)=>`<div class="landmark" style="--color:${p.color}">
   <a href="#project/${p.id}" data-case="${p.id}" class="pin" aria-label="Open ${p.name}"><span class="map-label"><b class="mono">0${i+1}</b>${p.name} ${icon('arrow',15)}</span><span class="pinpoint" aria-hidden="true"></span></a></div>`).join('')
}

import {reversePrint} from './xray.mjs'
import {profile} from './profile.mjs'
import revisions from './revisions.json' with {type:'json'}
import {exampleMarkup} from './examples.mjs'

const repo=p=>profile.github+'/'+p.repo
const target='target="_blank" rel="noopener"'
export function poster(p,i,moving=false){
  const print=moving?['ground',...parts[p.id]].map(name=>`<use class="piece piece-${name}" href="./media/editions.svg#${p.id}-${name}"/>`).join(''):`<use href="./media/editions.svg#${p.id}"/>`
  return `<svg class="edition edition-${i}" role="img" aria-label="${p.art}" viewBox="0 0 800 800" focusable="false"><rect width="800" height="800" fill="${p.color}"/><text x="46" y="720" font-size="126" letter-spacing="-7" font-weight="650" fill="#141519">${p.name}</text>${print}</svg>`
}
function entry(p,i){
  return `<li><a href="#project/${p.id}" class="project-row ${i===0?'current':''}" data-case="${p.id}" data-id="${i}" data-cursor="Open">
    <span class="row-no mono">0${i+1}</span><span class="row-copy"><strong>${p.name}</strong><span>${p.type}</span></span>
    <span class="row-arrow">${icon('arrow',28)}</span>
  </a></li>`
}
function slide(p,i){
  return `<a class="cover ${i===0?'front cover-hit':''}" href="#project/${p.id}" data-case="${p.id}" data-cursor="Inspect" style="--color:${p.color};--order:${i};--slot:${i}" data-cover="${i}" aria-label="Open ${p.name}" tabindex="${i===0?0:-1}">
    ${poster(p,i,true)}
    <div class="reverse-print" aria-hidden="true">${reversePrint(p,i)}</div>
    <span class="beam"></span>
  </a>`
}
export function workMarkup(){
  return `<section class="work" id="work" aria-labelledby="work-heading">
   <div class="frame section-body">
    <div class="section-bar"><h2 class="headline" id="work-heading">Selected work<span>.</span></h2>
      <a href="#map" class="outline small" aria-label="Project map">${icon('map',16)} Project map</a>
    </div>
    <div class="index">
      <div class="directory">
    <section class="work-preview" aria-label="Selected project preview">
      <div>
        <h3 class="preview-name sr">${projects[0].name}</h3>
        <p class="project-caption">${projects[0].line}</p>
        <p class="preview-stack">${projects[0].stack.join(' · ')}</p>
      </div>
      <div class="preview-actions">
        <a class="quiet-link preview-case" data-case="listjet" href="#project/${projects[0].id}">Open project ${icon('arrow',15)}</a>
        <a class="quiet-link preview-source" href="${repo(projects[0])}" ${target}>Source code ${icon('arrow',15)}</a>
      </div>
      <details class="preview-demo">
        <summary>Try the demo</summary>
        <div class="preview-example"></div>
      </details>
    </section>
       <ol class="project-list">${projects.map(entry).join('')}</ol>
       <a class="quiet-link archive" href="#archive"><span>11 more</span> Explore the project archive ${icon('down',15)}</a>
      </div>
      <div class="deck-panel">
       <div class="deck">
          ${projects.map(slide).join('')}
       </div>
       <div class="deck-notes">
        <div class="cycle"><button type="button" class="prev" aria-label="Previous project">${icon('right',17)}</button><span class="mono current-id">01 / 04</span><button type="button" class="next" aria-label="Next project">${icon('right',17)}</button></div>
        <button class="xray-toggle" aria-pressed="false" aria-controls="project-diagram">${icon('iris',19)} X-ray</button>
       </div>
       <p id="project-diagram" class="sr" aria-live="polite"></p>
      </div>
    </div>
    ${catalogue()}
   </div>
   <dialog id="case" aria-labelledby="case-title">
    <div class="case-scroll">
     <div class="case-bar">
      <button class="back-case">${icon('right',19)} Back to portfolio</button>
      <div><span class="case-no mono"></span><button class="case-close" aria-label="Close project">${icon('close',21)}</button></div>
     </div>
     <div class="case-contents"></div>
    </div>
   </dialog>
   ${projects.map(caseMarkup).join('')}
  </section>`
}
function caseMarkup(project,i) {
  const p=project, next=projects[(i+1)%projects.length]
  const links=`<div class="source-links">
    <a href="${repo(p)}" class="quiet-link" ${target}>${icon('github',19)} Source code ${icon('arrow',15)}</a>
    ${i===0?`<a href="${profile.github}/listjet-web" class="quiet-link" ${target}>Web app source ${icon('arrow',15)}</a>`:''}
   </div>`
  return `<template id="tpl-${p.id}">
    <article class="case-article frame" data-project="${p.id}" style="--color:${p.color}">
      <div class="case-overview">
       <div class="case-titles"><span class="eyeline mono">${p.type}</span>
         <h2 id="case-title">${p.name}<span>.</span></h2>
         <p class="tagline">${p.line}</p>
         <a href="#case-example" class="quiet-link try-link">Try the example ${icon('down',17)}</a>
       </div>
       <div class="mini-art">${poster(p,i,true)}</div>
      </div>
      <div class="case-main">
        <div class="explanation">
          <h3>What I built</h3>
          <p>${p.story}</p>
          <h3>Design decision</h3>
          <p>${p.choice}</p>
          <div class="case-flow" role="group" aria-label="Explore the ${p.name} pipeline"><h3>How it works</h3><div class="flow-steps">${p.flow.map((stage,j)=>`<button type="button" data-flow="${j}" aria-pressed="${j===0}"><span class="mono">0${j+1}</span>${stage}</button>`).join('')}</div>${cutaway(i,p,repo(p)+'/blob/'+revisions[p.repo]+'/'+p.source)}<p class="flow-description" aria-live="polite">${p.flowDetails[0]}</p><button type="button" class="flow-play" aria-pressed="false">Play flow ${icon('play',14)}</button></div>
          <ul class="tools">${p.stack.map(label=>`<li>${label}</li>`).join('')}</ul>
          ${links}
        </div>
        <section class="example" id="case-example" aria-label="${p.name} interactive example">
          <div class="example-heading">
            <span class="mono"><i></i>Interactive example</span>
            <button type="button" aria-pressed="false" aria-controls="logic-panel" class="logic-toggle">${icon('iris',18)} X-ray</button>
          </div>
          ${exampleMarkup(i)}
          <div class="evidence"><p>${p.limit}</p><a ${target} class="quiet-link" href="${repo(p)}/blob/${revisions[p.repo]}/${p.source}">See the implementation ${icon('arrow',15)}</a></div>
        </section>
      </div>
      <a href="#project/${next.id}" class="next-case" data-case="${next.id}"><span class="mono">Next project</span><span class="project-next-name">${next.name} ${icon('right',32)}</span></a>
    </article>
   </template>`
}
