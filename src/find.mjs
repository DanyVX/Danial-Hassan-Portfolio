import {icon} from './icons.mjs'

export function findButton(){
  return `<button class="open-find" type="button" title="Search portfolio (/)" aria-label="Search portfolio" aria-haspopup="dialog" aria-keyshortcuts="/ Control+k Meta+k">
    ${icon('find',19)}<span>Search</span>
  </button>`
}
export function findMarkup(){
  return `<dialog id="finder" aria-labelledby="find-heading">
   <div class="find-shell">
    <div class="find-bar">
      <h2 id="find-heading" class="sr">Search the portfolio</h2>
      ${icon('find',25)}
      <input type="search" id="find-input" role="combobox" aria-label="Search the portfolio" aria-controls="find-options" aria-autocomplete="list" aria-expanded="true" placeholder="Search portfolio" maxlength="90" spellcheck="false" autocomplete="off" enterkeyhint="go">
      <button class="find-close" aria-label="Close search" type="button">${icon('close',23)}</button>
    </div>
    <div class="find-tabs" role="group" aria-label="Narrow search">
      ${['All','Work','Archive','Tools','Pages'].map((s,i)=>`<button data-scope="${s}" type="button" aria-pressed="${i===0}">${s}</button>`).join('')}
    </div>
    <div class="find-panes">
     <div class="find-stream">
       <div id="find-options" role="listbox" aria-label="Search results"></div>
       <div class="no-matches" hidden><strong>No matches.</strong><p>Try “video”, “Git” or “payments”.</p><button class="reset-find" type="button">Clear search</button></div>
     </div>
     <button type="button" class="find-feature"><span class="find-art" aria-hidden="true"></span><strong></strong><span class="find-summary"></span></button>
    </div>
    <div class="find-foot"><span class="find-count" role="status"></span><span>↑ ↓ Choose &nbsp; ↵ Open &nbsp; Esc Close</span></div>
   </div>
  </dialog>`
}
