import {icon} from './icons.mjs'

export const objects=[
  ['Laptop','Four builds, from a listing pipeline to an Android prototype.','Selected work'],
  ['Notebook','Five changes I can point to in the commit history.','Project history'],
  ['CV','The short version of what I build and the tools I use.','Read CV'],
  ['Attention layers','Choose a word and see which earlier words the model can use.','Try attention'],
  ['Receipt printer','What does a $25 item have to sell for after fees?','Try ListJet'],
  ['Desk robot','A familiar face is waiting at the bottom of the page.','Say hello']
]
export function deskMarkup(){
  return `<dialog id="desk" aria-labelledby="desk-title" aria-describedby="desk-help">
    <div class="desk-room">
     <div class="desk-head">
       <div><h2 id="desk-title">On my desk<span>.</span></h2>
         <p id="desk-help">Drag to rotate. Pick an object to explore.</p></div>
       <div class="desk-tools">
        <button class="desk-zoom" type="button" aria-label="Magnify selected object" title="Magnify selected object" aria-pressed="false">
         <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22M6 10H14"/><path class="plus-line" d="M10 6V14"/></svg>
        </button>
        <button class="desk-close" type="button" aria-label="Close desk">${icon('close',22)}</button>
       </div>
     </div>
     <div class="desk-table">
      <svg aria-hidden="true" viewBox="0 0 1080 690" stroke-linejoin="round" stroke-width="1.7"></svg>
      ${objects.map(([label],i)=>`<button type="button" class="desk-dot" aria-label="0${i+1} · ${label}" aria-pressed="${i===0}" title="${label}" data-object="${i}">0${i+1}</button>`).join('')}
     </div>
     <div class="desk-info">
       <div class="desk-turn">
        <button type="button" class="turn-back" aria-label="Previous object">${icon('right',20)}</button>
        <button type="button" class="desk-reset" aria-label="Reset desk view" title="Reset view">${icon('reset',17)}</button>
        <button type="button" class="turn-next" aria-label="Next object">${icon('right',20)}</button>
       </div>
       <div class="desk-caption" aria-live="polite" aria-atomic="true"><h3></h3><p></p></div>
       <button class="desk-follow" type="button"><span></span> ${icon('arrow',17)}</button>
     </div>
    </div>
  </dialog>`
}
