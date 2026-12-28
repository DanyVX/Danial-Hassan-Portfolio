import {projects} from './projects.mjs'
import {library} from './library.mjs'
import {skills} from './skills.mjs'

// All strings come from the bundled project catalogue. No text entered by
// visitors is sent to a service or inserted as markup.
export const skillSlugs=skills.map(([id,name])=>id||name.toLowerCase().replace(/[^a-z0-9]/g,''))
const pages=[
  ['lab','Concord','Engineering Lab','worker worktree integration approval failure conflict contract Git'],
  ['map','Project map','Move between the four summits','terrain mountains roadmap'],
  ['cv','Read my CV','Open the reader or download the PDF','resume résumé credentials experience'],
  ['desk','Explore my desk','Turn the desk and choose an object','laptop notebook printer robot'],
  ['attention','Attention experiment','Mask the next token','transformer AI neural causal mask'],
  ['retrieval','Search experiment','Reweight vision and speech','video retrieval fusion RRF'],
  ['about','About me','Portrait and the story behind the work','Danial Hassan profile bio computer science'],
  ['skills','Tools I use','Rotate the skills globe','technology stack language'],
  ['history','Project history','Five dated changes and their commits','timeline Git notebook'],
  ['archive','Project archive','Eleven smaller experiments','all projects'],
  ['work','Selected work','Compare four project covers','case studies X-ray'],
  ['contact','Contact','Email and profiles','LinkedIn GitHub get in touch hire'],
  ['home','Home','Back to the DH switch','introduction Danial Hassan']
]
const normalize=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
function item(id,group,label,summary,tags,print=-1){
  return {id,group,label,summary,print,term:normalize(label),search:normalize([label,summary,tags].join(' '))}
}
const demoTerms={
  listjet:'margin cost eBay pricing price fees export seller supplier',
  video:'film picture image vision clip timestamps speech RRF multimodal',
  transformer:'tokens mask decoder language model causal weights neural attention GPT',
  paybridge:'payments payment verification merchant notification listener Android'
}
export const catalogue=[
  ...projects.map((p,i)=>item('project/'+p.id,'Work',p.name,p.line,[p.type,...p.stack,p.repo,p.story,demoTerms[p.id],'demo'].join(' '),i)),
  ...pages.map(([id,label,summary,tags])=>item(id,'Pages',label,summary,tags)),
  ...library.map(p=>item('archive/'+p.id,'Archive',p.name,p.title,p.tools+' '+p.repo+' '+p.body)),
  ...skills.map(([,name,project,text],i)=>item('skill/'+skillSlugs[i],'Tools',name,text,(projects[project]?.name||'Concord')+' technology'))
]
// The project illustrations already live in the gallery. Page and archive
// artwork share a lighter sheet that is only requested on opening Search.
export function artwork({id,print}){
  if(id==='about')return './media/danial.webp'
  if(id==='home')return './media/switch-small.webp'
  if(id.startsWith('skill/'))return './media/find-prints.svg#tool-'+id.slice(6)
  if(print>=0)return './media/editions.svg#'+projects[print].id
  const plate=id.replace('archive/','')
  return './media/find-prints.svg#'+plate
}

export function matches(query,group='All'){
  const phrase=normalize(query),words=phrase.split(' ').filter(Boolean)
  if(!phrase&&query.trim())return []
  const results=[]
  for(const record of catalogue){
    if(group!=='All'&&record.group!==group)continue
    if(!words.every(w=>record.search.includes(w)))continue
    const score=!words.length?0:record.term===phrase?100:record.term.startsWith(phrase)?80:record.term.includes(phrase)?65:words.filter(w=>record.term.includes(w)).length*5
    results.push({record,score})
  }
  return results.sort((a,b)=>b.score-a.score).map(x=>x.record)
}
