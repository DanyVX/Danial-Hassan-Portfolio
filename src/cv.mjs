import {profile as p} from './profile.mjs'
import cv from './cv.json' with {type:'json'}
import {mark,icon} from './icons.mjs'

// The reader and the downloadable PDF share one text source. Native links
// remain available if the device has no built-in PDF viewer.
const external='target="_blank" rel="noopener"'
export function cvMarkup(){
  return `<dialog id="cv-reader" aria-labelledby="cv-heading">
    <div class="reader">
      <div class="cv-rail">
        <a href="${p.resume}" ${external}>Open PDF ${icon('arrow',15)}</a>
        <a href="${p.resume}" download="Danial-Hassan-CV.pdf">Download ${icon('download',16)}</a>
        <button type="button" aria-label="Close CV" class="cv-close">${icon('close',21)}</button>
      </div>
      <article class="cv-sheet">
        <div class="cv-byline">
          <div><h2 id="cv-heading">${p.name}</h2><p>${p.role}</p></div>${mark}
        </div>
        <address><a href="mailto:${p.email}">${p.email}</a><a href="${p.github}" ${external}>GitHub ${icon('arrow',14)}</a><a href="${p.linkedin}" ${external}>LinkedIn ${icon('arrow',14)}</a></address>
        <p>${cv.intro}</p>
        <h3 class="mono">Selected projects</h3>
        <ol>${cv.projects.map(([n,name,repo,tools,text])=>`<li><span class="mono">${n}</span><div>
          <h4><a href="${p.github}/${repo}" ${external}>${name} ${icon('arrow',17)}</a></h4>
          <small>${tools}</small><p>${text}</p></div></li>`).join('')}
        </ol>
        <h3 class="mono">Technical skills</h3>
        <dl>${cv.skills.map(([group,text])=>`<dt>${group}</dt><dd>${text}</dd>`).join('')}</dl>
      </article>
    </div>
  </dialog>`
}
