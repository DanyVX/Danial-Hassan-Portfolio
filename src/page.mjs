import {findButton,findMarkup} from './find.mjs'
import {deskMarkup} from './desk.mjs'
import {metadata,readingView} from './static.mjs'
import {cvMarkup} from './cv.mjs'
import {icon,mark} from './icons.mjs'
import {projects} from './projects.mjs'
import {profile as p} from './profile.mjs'
import lockup from './name.json' with {type:'json'}
import {workMarkup,projectMarkers,poster} from './work.mjs'
import {labMarkup} from './lab.mjs'
import {aboutMarkup,contactMarkup} from './about.mjs'

function wordmark() {
  const {width:w,height:h,glyphs,ratio}=lockup
  const shape = glyphs.map(({d,x,row},i)=>`<path d="${d}" data-glyph="${i}" data-x="${x/w}" data-row="${row}"/>`).join('')
  return `<div class="title" style="--ar:${ratio}" aria-hidden="true">
    <svg class="first-glyph" viewBox="0 0 3755 1642" aria-hidden="true" focusable="false"><text x="0" y="788" dominant-baseline="central" fill="#101115">D</text><path fill="#2345ed" d="M470 1076h334v64H470z"/></svg>
    <span class="name-art" aria-hidden="true">
      <svg width="0" height="0" class="def" aria-hidden="true" focusable="false"><defs>
        <clipPath id="letters" clipPathUnits="objectBoundingBox" transform="scale(${1/w} ${1/h})">${shape}
        </clipPath>
      </defs></svg>
      <span class="foil"><video aria-hidden="true" class="name-film" muted loop playsinline disablepictureinpicture preload="none" tabindex="-1" data-src="./media/liquid.mp4" data-webm="./media/liquid.webm"></video></span>
    </span>
  </div>`
}
const routes=[['home','Home'],['work','Work'],['lab','Lab'],['about','About'],['contact','Contact']]
function faultLine(){
  const pieces=projects.map((p,i)=>`<div class="fault-print" style="--item:${i}">
    ${poster(p,i)}
    <span>${p.name}</span>
    <i>×</i>
  </div>`).join('')
  return `<section class="story-beat fault-line" data-story-beat aria-labelledby="story-failure">
    <div class="failure-stage">
     <div class="frame story-inner">
      <div class="failure-copy">
        <h2 class="story-line" id="story-failure"><span>A clean merge</span><span>can still break</span><span>everything.</span></h2>
        <a href="#lab" class="quiet-link">Run the experiment ${icon('down',18)}</a>
      </div>
      <div class="test-field" aria-hidden="true"><canvas class="test-wires"></canvas>${pieces}</div>
     </div>
    </div>
  </section>`
}
function header(){
  return `<a href="#work" class="skip">Skip to work</a>
  <a href="#contact" class="skip">Skip to contact</a>
  <header class="header">
    <div class="bar frame">
      <a data-magnet href="#home" class="identity" title="Home · Double-click to inspect the mark" aria-label="Danial Hassan, home">${mark}</a>
      <nav id="navigation" class="nav" aria-label="Main">
        ${routes.map(([key,title],i)=>`<a href="#${key}" data-route="${key}" data-magnet aria-label="${title}" ${i===0?'aria-current="location"':''}><span aria-hidden="true" data-scramble>${title}</span></a>`).join('')}
        ${findButton()}
      </nav>
      <div class="actions">
        <button type="button" class="motion-control" aria-label="Pause motion" title="Pause motion">${icon('pause',16)}${icon('play',15)}</button>
        <button type="button" class="reality-control" aria-label="Toggle inspection mode" aria-pressed="false" title="Inspect the page · Hold M" aria-keyshortcuts="M">${icon('iris',16)}</button>
        <a class="top-cv" data-magnet href="${p.resume}" target="_blank" rel="noopener" aria-label="View CV, PDF in new tab"><span><span class="cv-verb">View </span>CV</span> ${icon('arrow',16)}</a>
        <button class="hamburger" aria-controls="navigation" aria-expanded="false" aria-label="Open navigation"><i></i><i></i></button>
      </div>
    </div>
  </header>`
}
function hero(){
  return `<section class="opening" id="home" aria-label="Introduction">
    <div class="theatre">
      <div class="world" aria-hidden="true">
        <img class="sculpture" src="./media/switch.webp" srcset="./media/switch-small.webp 768w, ./media/switch.webp 1536w" sizes="(max-width:650px) 87vw, (max-aspect-ratio:10/11) 65vw, 48vw" fetchpriority="high" alt="" width="1536" height="1536">
        <canvas class="universe"></canvas>
        <canvas class="atmosphere"></canvas>
        <canvas class="links"></canvas>
        <canvas class="impression"></canvas>
      </div>
      <div class="fold-copy frame" data-story-beat>
        <p id="story-systems"><span>I build systems.</span><span>Then I try to break them.</span></p>
      </div>
      <div class="intro frame">
        <div class="intro-copy">
          <div class="role">${p.role}</div>
          ${wordmark()}
          <p class="intro-description"><span>I build search systems, language models and software for online sellers.</span><span class="load-message" aria-hidden="true"></span></p>
          <div class="intro-actions">
            <a class="quiet-link direct-work" data-magnet href="#work">Selected work ${icon('down',16)}</a>
            <a class="pill map-entry" data-magnet href="#map">Project map ${icon('arrow',16)}</a>
          </div>
        </div>
        <button class="sculpture-target" type="button" aria-labelledby="press-label press-name" aria-keyshortcuts="D H" data-cursor="Press">
          <span class="accessory mono"><span class="pressure" aria-hidden="true"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="16" pathLength="100"/><circle class="charge" cx="18" cy="18" r="16" pathLength="100"/></svg><svg class="ic ic-key" viewBox="0 0 22 22" width="18" height="18" fill="none" aria-hidden="true"><path d="M3 8.5v5h16v-5" stroke="currentColor" stroke-width="1.6"/></svg></span><span class="hold-copy" id="press-label">Press &amp; hold</span><span class="sr" id="press-name"> the DH key. Use Space, D, H or the pointer, or tap for a pulse.</span></span>
        </button>
        <div class="lower">
          <div class="socials">
            <a data-magnet href="${p.github}" aria-label="GitHub" target="_blank" rel="noopener">GitHub ${icon('arrow',14)}</a>
            <a data-magnet href="${p.linkedin}" aria-label="LinkedIn" target="_blank" rel="noopener">LinkedIn ${icon('arrow',14)}</a>
            <a data-magnet href="mailto:${p.email}" aria-label="Email Danial">Email ${icon('arrow',14)}</a>
          </div>
          <a href="#map" class="scroll-cue mono">${icon('down',15)}Scroll</a>
          <div class="modes">
            <button type="button" class="sound mono" aria-pressed="false"><span class="waveform" aria-hidden="true">${[4,10,17,8,13,5,10,4].map((h,i)=>`<i style="--t:${h}px;--i:${i}"></i>`).join('')}</span><span class="sound-title">Sound off</span></button>
            <button type="button" class="pause" aria-label="Pause motion" title="Pause motion">${icon('pause',16)}${icon('play',15)}</button>
          </div>
        </div>
      </div>
      <div class="map-view frame" role="group" tabindex="-1" aria-label="Project map" data-cursor="Drag" inert>
        <div class="map-top"><h2>Project map<span class="accent">.</span></h2><a class="outline small" href="#work">${icon('list',18)} View index</a></div>
        <p class="sr" id="map-help">Use the arrow keys on any project to rotate. Use plus or minus to zoom and zero to reset.</p>
        <div class="landmarks" role="group" aria-label="Explore four projects" aria-describedby="map-help">${projectMarkers()}</div>
        <div class="map-foot"><div class="map-tip"><span class="mono">${icon('cursor',16)} <span class="map-hint">Drag to rotate</span></span>${projects.map((p,i)=>`<div class="peak-note" aria-hidden="true">${poster(p,i)}<div><b>${p.name}</b><span>${p.type}</span></div></div>`).join('')}</div><div class="map-buttons" role="group" aria-label="Map controls"><button data-zoom="out" aria-label="Zoom out">−</button><button data-zoom="in" aria-label="Zoom in">+</button><button data-zoom="reset" aria-label="Reset map">${icon('reset',17)}</button></div></div>
      </div>
    </div>
    <div id="map" aria-hidden="true"></div>
  </section>`
}
export function page(base,{indexable=false}={}){
  return `<!doctype html>
<html lang="en" class="no-js">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#f7f7f4">
<meta name="color-scheme" content="light">
<meta name="robots" content="${indexable?'index,follow,max-image-preview:large':'noindex,nofollow,noarchive'}">
${metadata(base)}
<link rel="icon" href="./dh.svg" type="image/svg+xml">
<link rel="preload" href="./fonts/geist.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="./media/switch.webp" imagesrcset="./media/switch-small.webp 768w, ./media/switch.webp 1536w" imagesizes="(max-width:650px) 87vw, (max-aspect-ratio:10/11) 65vw, 48vw" as="image" fetchpriority="high">
<link rel="stylesheet" href="./style.css">
<script>
(function(root){
  root.classList.replace('no-js','js')
  // Set the initial ink before first paint. Never rewind a name that a
  // visitor has already read while waiting for a slow or blocked bundle.
  var seen=false
  try {seen=sessionStorage.getItem('dh-composed')==='1'} catch(e){}
  if(!seen&&!location.hash&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!(navigator.connection&&navigator.connection.saveData)){
    root.classList.add('entering')
    function skip(){if(!root.classList.contains('is-ready'))root.classList.remove('entering')}
    ;['pointerdown','keydown','wheel','scroll'].forEach(function(name){
      addEventListener(name,skip,{passive:true,once:true})
    })
    setTimeout(skip,1300)
  }
  addEventListener('DOMContentLoaded',function(){
    if(!root.classList.contains('is-ready'))root.className='no-js'
  })
})(document.documentElement)
</script>
<script src="./site.js" defer></script>
</head>
<body>
${header()}
<main>
  <h1 class="sr">${p.name}</h1>
  ${readingView()}
  ${hero()}
  ${workMarkup()}
  ${faultLine()}
  ${labMarkup()}
  ${aboutMarkup()}
</main>
${contactMarkup()}
${cvMarkup()}
${deskMarkup()}
${findMarkup()}
<dialog id="print-preview" aria-labelledby="print-title">
  <div class="print-wrap">
    <div class="print-rail">
      <h2 id="print-title">Run card</h2>
      <button class="close-print" type="button" aria-label="Close card preview">${icon('close',22)}</button>
    </div>
    <div class="print-output">
      <img alt="" width="1200" height="1500">
      <span class="printing" role="status"></span>
    </div>
    <div class="print-controls">
      <a class="save-png" download hidden>Download PNG ${icon('download',20)}</a>
      <button class="retry-print" type="button" hidden>Try again ${icon('reset',17)}</button>
      <small>1200 × 1500</small>
    </div>
  </div>
</dialog>
<div class="pointer" aria-hidden="true"><i></i><span></span><em></em></div>
<div id="toast" role="status" aria-live="polite"></div>
</body></html>`
}
