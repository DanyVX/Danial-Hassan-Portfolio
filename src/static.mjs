import {profile} from './profile.mjs'
import {projects} from './projects.mjs'
import {library} from './library.mjs'
import {mark} from './icons.mjs'

// Server-rendered index for a browser without scripting. Its text and URLs
// come from the same records as the animated gallery and archive.
export function readingView(){
  const {name,role,email,resume,linkedin,github}=profile
  return `<div class="reading-view frame">
    <div class="reading-head">${mark}<a href="${resume}">View CV ↗</a></div>
    <div class="reading-lead">
      <div><p>${role}</p><p class="plain-name">${name}</p>
      <p>I study computer science and build search systems, language models and software for online sellers.</p></div>
      <img width="1536" height="1536" alt="An exploded illustration of my custom DH keyboard switch" src="./media/switch.webp" srcset="./media/switch-small.webp 768w, ./media/switch.webp 1536w" sizes="(max-width:650px) 87vw, (max-aspect-ratio:10/11) 65vw, 48vw" loading="lazy">
    </div>
    <p><a href="mailto:${email}">${email}</a> · <a href="${github}">GitHub</a> · <a href="${linkedin}">LinkedIn</a></p>
    <h2>Selected work</h2>
    ${projects.map(item=>`<article><h3><a href="${github}/${item.repo}">${item.name} ↗</a></h3>
       <p>${item.story}</p><p>${item.choice}</p><small>${item.stack.join(' · ')}</small>
    </article>`).join('')}
    <h2>Engineering lab</h2>
    <article><h3><a href="${github}/Concord">Concord ↗</a></h3>
    <p>Two workers can edit separate directories, pass scope checks and still break a build. These recordings show how Concord tests both changes together before a reviewer can approve a local review branch.</p>
    <p><a href="./evidence/compatible.json">Compatible run</a> · <a href="./evidence/incompatible.json">Incompatible run</a></p></article>
    <h2>Project archive</h2>
    ${library.map(item=>`<article><h3><a href="${github}/${item.repo}">${item.name} ↗</a></h3>
       <p>${item.body}</p><small>${item.tools}</small></article>`).join('')}
    <h2>Let’s talk.</h2><a href="mailto:${email}">${email}</a>
  </div>`
}

export function metadata(base=''){
  const {name,role,linkedin,github}=profile
  const title=`${name} — ${role}`
  const description='Explore Danial Hassan’s work in video search, language models and e-commerce automation. Try four interactive examples and a multi-agent engineering lab.'
  let url=''
  if(base){
    const target=new URL(base)
    if(!['http:','https:'].includes(target.protocol)||target.search||target.hash||target.username||target.password)
      throw new Error('SITE_URL must be an HTTP(S) directory URL without credentials, query or fragment')
    if(!target.pathname.endsWith('/'))target.pathname+='/'
    url=target.href
  }
  const image=(url||'./')+'media/portfolio.jpg'
  const person={
    '@context':'https://schema.org','@type':'Person',name,jobTitle:role.replace('&','and'),
    sameAs:[github,linkedin],...(url?{url}:{})
  }
  const alt='Danial Hassan, Software and AI Engineer, beside his blue DH keyboard switch.'
  return `<title>${title}</title>
<meta name="description" content="${description}">
<meta property="og:type" content="profile">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${alt}">
${url?`<meta property="og:url" content="${url}"><link rel="canonical" href="${url}">`:''}
<script type="application/ld+json">${JSON.stringify(person)}</script>`
}
