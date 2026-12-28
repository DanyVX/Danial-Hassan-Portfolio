import {profile as p} from './profile.mjs'
import {icon,mark} from './icons.mjs'
import {historyMarkup} from './revisions.mjs'
import {skills,evidence} from './skills.mjs'
import brands from './brands.json' with {type:'json'}

const brand=key=>`<svg width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="${brands[key]}"/></svg>`
const skill=(row,i)=>{
  const [key,name,,,x,y]=row
  return `<button class="satellite" data-skill="${i}" ${i>=8?'hidden inert':''} aria-pressed="${i===0}" aria-controls="skill-info" style="--left:${x}%;--top:${y}%;--index:${i}"><span class="skill-chip">${key?brand(key):''}${name}</span></button>`
}
const external='target="_blank" rel="noopener"'
export function aboutMarkup(){
 return `<section class="about" aria-labelledby="about-heading">
  <div class="portrait-take" data-story-beat>
   <div class="exposure">
    <div class="frame section-body about-grid">
     <div class="bio">

      <h2 class="headline" id="about-heading">About me<span class="accent">.</span></h2>
      <p class="bio-intro">I’m Danial Hassan. I study computer science and build <span>software and AI systems.</span></p>
      <p class="bio-detail">A seller closes the tab halfway through a batch. Two customers pay the same amount. Which one gets the receipt?</p>
      <p class="bio-detail">Those are the questions I like working through. Follow the code behind <button type="button" class="bio-skill" data-bio-skill="0">e-commerce</button>, <button type="button" class="bio-skill" data-bio-skill="1">language models</button> and <button type="button" class="bio-skill" data-bio-skill="5">search systems</button>.</p>
      <div class="bio-actions">
       <a class="pill primary" data-magnet href="${p.resume}" download="Danial-Hassan-CV.pdf">Download CV ${icon('download',18)}</a>
       <a href="${p.github}" class="quiet-link" ${external}>GitHub ${icon('arrow',16)}</a>
      </div>
      <div class="bio-extras"><a class="cv-preview quiet-link" aria-haspopup="dialog" aria-controls="cv-reader" href="${p.resume}">Preview CV ${icon('arrow',16)}</a>
       <button type="button" aria-haspopup="dialog" aria-controls="desk" class="desk-entry quiet-link">Explore my desk ${icon('plus',17)}</button></div>
     </div>
     <button type="button" class="portrait" aria-label="Dot print of my portrait" aria-pressed="false" data-cursor="Print">
       <img src="./media/danial.webp" loading="lazy" width="1024" height="1024" decoding="async" alt="Stylized monochrome profile in a black cap against a textured wall">
       <canvas class="print-surface" aria-hidden="true"></canvas>
       <span class="portrait-label"><i></i> <span>Dot print</span></span>
     </button>
     <p class="story-line person-line" id="story-person"><span>There’s a person</span> <span>behind all these</span> <span>particles.</span></p>
    </div>
    <canvas class="transmission" aria-hidden="true"></canvas>
   </div>
   <div class="film-distance" aria-hidden="true"></div>
   <div class="portrait-stop" id="about" tabindex="-1" aria-label="About Danial" role="group"></div>
  </div>
  <div id="skills" class="hinge"><div class="paper-tail">
  <div class="frame capabilities">
    <div class="skill-journal">
     <h3>Tools I use<span class="accent">.</span></h3>
     <p>Pick a technology to see a decision I made with it and the code behind it.</p>
     ${historyMarkup()}
    </div>
    <section class="skill-space" aria-label="Explore technical skills">
      <div class="skill-filters" role="group" aria-label="Explore disciplines"><button type="button" data-discipline="all" aria-pressed="true">Core</button><button type="button" data-discipline="software" aria-pressed="false">Software</button><button type="button" data-discipline="ai" aria-pressed="false">AI &amp; data</button><button class="spin-toggle" aria-label="Pause globe rotation" aria-pressed="false">${icon('pause',14)}${icon('play',14)}</button></div>
      <div class="orbit">
        <svg class="skill-network" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>
        <button type="button" class="planet" aria-label="Rotate globe. Drag, tap, or use the arrow keys." data-cursor="Drag">
          <canvas class="earth" aria-hidden="true"></canvas>
        </button>
        <div class="orbital" role="group" aria-label="Select a skill to view a project">${skills.map(skill).join('')}</div>
      </div>
      <div id="skill-info" class="skill-info" aria-live="polite">
        <div class="skill-details">
          <span class="skill-name mono">${skills[0][1]}</span><p>${skills[0][3]}</p>
        </div>
        <div class="evidence-links"><a class="skill-case quiet-link" href="#project/listjet" data-case="listjet"><span>ListJet</span> ${icon('arrow',15)}</a>
        <a class="skill-source quiet-link" href="${evidence(0)}" ${external}>Source ${icon('arrow',15)}</a></div>
      </div>
    </section>
  </div>
  <div class="page-edge" aria-hidden="true"></div>
  </div></div>
  </section>`
}
function peek(){
  return `<button class="peek" aria-label="Say hi to the little robot" title="Say hi" aria-describedby="bot-reply">
    <span class="faceplate"><span class="bot-ear"></span>
    <span class="display"><span class="eyes"><i></i><i></i></span></span>
    <span class="smirk"></span>
    <span class="bot-finger left-finger"></span>
    <span class="bot-finger right-finger"></span>
    </span><span class="speech mono" id="bot-reply" aria-live="polite"></span>
  </button>
  <button type="button" class="lost-cap" title="Catch the key" aria-label="Catch the loose Esc key" aria-pressed="false" data-cursor="Catch"><span><i>esc</i></span></button>`
}
export function contactMarkup(){
  return `<div class="footer-wrap" id="contact-start">
    <footer class="contact" id="contact" tabindex="-1" aria-labelledby="contact-heading">
      <canvas class="ribbons" aria-hidden="true"></canvas>
      <div class="frame foot-inner">
        <div class="contact-main">
          <h2 class="invitation" data-cursor="Pull" id="contact-heading" aria-label="Let’s talk.">
            <span aria-hidden="true" class="phrase">${['Let’s','talk.'].map(word=>`<span class="contact-word">${Array.from(word).map(g=>`<span class="elastic">${g}</span>`).join('')}</span>`).join('<span class="word-space">&nbsp;</span>')}</span>
          </h2>
          <div class="outreach">
            <a class="mail-out" href="mailto:${p.email}">${p.email} ${icon('arrow',29)}</a>
            <button class="copy-mail" aria-label="Copy email address" title="Copy email address" data-email="${p.email}">${icon('copy',21)}${icon('check',21)}</button>
          </div>
        </div>
        <div class="foot-note">
          <div class="foot-mark">${mark}<span>© ${new Date().getFullYear()} ${p.name}</span></div>
          <div class="foot-links">
            <a href="${p.github}" ${external}>GitHub ${icon('arrow',16)}</a>
            <a href="${p.linkedin}" ${external}>LinkedIn ${icon('arrow',16)}</a>
            <a href="${p.resume}" ${external}>View CV ${icon('arrow',16)}</a>
          </div>
          <a class="return" data-magnet href="#home" aria-label="Back to top">Back to top ${icon('up',19)}</a>
        </div>
        ${peek()}
      </div>
    </footer>
  </div>`
}
