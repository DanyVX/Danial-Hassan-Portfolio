import refs from './revisions.json' with {type:'json'}
import {profile} from './profile.mjs'
import {icon} from './icons.mjs'

// These are dates on the specific commits linked below, in UTC.
export const snapshots=[
  ['2026-09-15','PayBridge','pay-bridge','Recorded the Android build checks and the Diagnostics screen in the project notes.'],
  ['2026-10-10','Video Search','video-understanding-search','Added consistency checks across the stores that make up the search index, with a conservative repair path.'],
  ['2026-10-10','Transformer','transformer-from-scratch','Packaged the model profiles in the Python wheel and added offline comparison tests to the release process.'],
  ['2026-11-28','ListJet','listjet-api','Saved a work-in-progress pass on ListJet’s interface and usability.'],
  ['2026-12-10','Concord','Concord','Documented how two coding workers can coordinate and hand work over across sessions.']
]
export function historyMarkup(){
  return `<section class="revision-log" aria-labelledby="log-title">
    <h4 id="log-title">Project history</h4>
    ${snapshots.map(([date,label,slug,copy],i)=>`<details name="revisions" ${i===0?'open':''}>
    <summary><time datetime="${date}">${date.slice(8)} ${['Sep','Oct','Nov','Dec'][+date.slice(5,7)-9]} 2026</time> ${label} ${icon('plus',16)}</summary>
    <div><p>${copy}</p><a target="_blank" rel="noopener" href="${profile.github}/${slug}/commit/${refs[slug]}" class="quiet-link" aria-label="View commit for ${label}">View commit ${icon('arrow',14)}</a></div></details>`).join('')}
  </section>`
}
