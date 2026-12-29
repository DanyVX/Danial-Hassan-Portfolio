import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {profile} from '../src/profile.mjs'
import {projects} from '../src/projects.mjs'
import {article,library,groups,outcome,priceRule,cartChange,foldStats} from '../src/library.mjs'
import {decisions} from '../src/archive-proof.mjs'
import {skills,disciplines,relatedSkills,evidence} from '../src/skills.mjs'
import {snapshots,historyMarkup} from '../src/revisions.mjs'
import {metadata,readingView} from '../src/static.mjs'
import {page} from '../src/page.mjs'
import {cvMarkup} from '../src/cv.mjs'
import cv from '../src/cv.json' with {type:'json'}
import archive from '../src/library-sources.json' with {type:'json'}
import refs from '../src/revisions.json' with {type:'json'}

const slugs=new Set([...projects.map(p=>p.repo),'Concord'])
const refPattern=/^[a-f0-9]{40}$/

test('The five CV entries cover the four cases and the lab and use the same contact details',()=>{
  const text=cvMarkup()
  assert.deepEqual(cv.projects.map(p=>p[2]),[...slugs])
  for(const value of [profile.name,profile.email,profile.github,profile.linkedin,profile.resume,...slugs])
    assert.ok(text.includes(value),value)
  assert.equal(readFileSync('public/'+profile.resume).subarray(0,5).toString(),'%PDF-')
})

test('History is chronological and each link targets the revision for that project',()=>{
  assert.deepEqual(new Set(snapshots.map(row=>row[2])),slugs)
  assert.equal(snapshots.length,slugs.size)
  const html=historyMarkup()
  let last=''
  for(const [date,label,slug,caption] of snapshots){
    assert.equal(new Date(date).toISOString().slice(0,10),date)
    assert.ok(date>=last)
    last=date
    assert.match(refs[slug],refPattern)
    assert.ok(html.includes(profile.github+'/'+slug+'/commit/'+refs[slug]))
    assert.ok(html.includes(label)&&html.includes(caption)&&html.includes('datetime="'+date+'"'))
  }
})

test('Three eight-seat globe layouts cover 15 linked skills and symmetric relationships',()=>{
  const order=Object.values(disciplines)
  assert.equal(order.length,3)
  for(const seats of order){
    assert.equal(seats.length,8)
    assert.equal(new Set(seats).size,8)
    for(const i of seats)assert.ok(seats.some(j=>relatedSkills(i,j)),skills[i][1])
  }
  assert.deepEqual(new Set(order.flat()),new Set(skills.keys()))
  assert.equal(skills.length,15)
  for(const [i,[,name,which]] of skills.entries()){
    assert.ok(which==='lab'||projects[which])
    const link=evidence(i)
    const parts=link.split('/')
    assert.ok(link.startsWith(profile.github+'/'),name)
    const revision=refs[parts[4]]||archive.sources[parts[4]]?.ref
    assert.match(revision,refPattern)
    assert.ok(link.includes('/blob/'+revision+'/'),name)
    if(link.includes('.md'))assert.ok(link.includes('.md?plain=1#L'),link)
    const match=/#L(\d+)-L(\d+)$/.exec(link)
    assert.ok(match&&+match[2]>=+match[1]&&+match[1]>0,name)
    assert.equal(relatedSkills(i,i),false)
    for(const j of skills.keys())assert.equal(relatedSkills(i,j),relatedSkills(j,i))
  }
})

test('Each archive entry exposes three source ranges, a working example and a real repository',()=>{
  assert.equal(library.length,11)
  assert.deepEqual(new Set(library.map(p=>p.id)),new Set(Object.keys(decisions)))
  assert.equal(new Set(library.map(p=>p.repo)).size,11)
  for(const row of library){
    const {id,group,repo}=row
    assert.ok(group>0&&groups[group]&&!slugs.has(repo))
    const {ref,file}=archive.sources[repo]
    assert.match(ref,refPattern)
    const html=article(row)
    assert.match(html,/data-pick=|type="range"/)
    assert.ok(html.includes(row.note))
    const base=profile.github+'/'+repo+'/blob/'+ref+'/'+file
    assert.equal(decisions[id].length,3)
    const ranges=new Set()
    for(const [title,start,end,text] of decisions[id]){
      assert.ok(start>=1&&end>=start&&Number.isInteger(start)&&Number.isInteger(end))
      const link=base+(file.endsWith('.md')?'?plain=1':'')+'#L'+start+'-L'+end
      assert.ok(html.includes(link)&&html.includes(text)&&html.includes(title))
      ranges.add(link)
    }
    assert.equal(ranges.size,3)
  }
})

test('All ten verification folds count failures in the recorded total',()=>{
  assert.equal(archive.folds.length,10)
  for(const i of archive.folds.keys()){
    const {pairs,missed,errors}=foldStats(i)
    assert.equal(pairs,600)
    assert.ok(errors>=missed&&missed>=0&&errors<=pairs)
  }
  assert.deepEqual(foldStats(-1),{pairs:6000,errors:30,missed:19,accuracy:'99.50'})
})

test('A lower offer respects the floor and cap and an uncertain event leaves the cart unchanged',()=>{
  for(let price=8;price<=42;price++)assert.equal(priceRule(price),Math.min(32,Math.max(15,price-1)))
  assert.equal(priceRule(22.45),21.45)
  assert.equal(cartChange(0,1)[0],0)
  assert.equal(cartChange(0,0)[0],1)
  assert.equal(cartChange(1,1)[0],0)
  assert.match(cartChange(0,1)[1],/review/)
  assert.equal(cartChange(3,2)[0],3)
  assert.equal(cartChange(3,3)[0],0)
})

test('Every choice in the other eight experiments has an expected result and explanation',()=>{
  const results={
    rag:['0% recall','50% recall','100% recall','100% recall'],
    mlops:['False alarm','Shift detected'],inventory:['3 left','1 left','Sale blocked'],
    serving:['503','400','429','200'],listing:['JSONL','4 workers','Run report'],
    liveness:['Overlap','No overlap'],kyc:['Consistent','Consistent','Quality flag'],
    portal:['Invalid count','Valid count','Invalid count']
  }
  for(const [id,expected] of Object.entries(results)){
    const rows=library.find(p=>p.id===id).choices.map((_,i)=>outcome(id,i))
    assert.deepEqual(rows.map(([label])=>label),expected)
    assert.ok(rows.every(([,text])=>text.length>10))
  }
  assert.throws(()=>outcome('missing',0),/Unknown/)
})

test('All case and archive links, both fixtures, the CV and contact details survive without script',()=>{
  const text=readingView()
  for(const repo of [...slugs,...library.map(p=>p.repo)])assert.ok(text.includes(profile.github+'/'+repo+'"'))
  assert.equal(text.match(/<article>/g).length,16)
  for(const item of [profile.email,profile.linkedin,profile.resume,'./evidence/compatible.json','./evidence/incompatible.json'])
    assert.ok(text.includes(item),item)
  assert.doesNotMatch(text,/<script|<canvas|<button/)
})

test('Static metadata works locally and for an optional subdirectory deployment',()=>{
  const local=page()
  assert.match(local,/noindex,nofollow,noarchive/)
  assert.doesNotMatch(local,/rel="canonical"/)
  const prefix='https://example.org/work/'
  assert.match(page(prefix),/noindex,nofollow,noarchive/)
  const live=page(prefix,{indexable:true})
  assert.match(live,/<meta name="robots" content="index,follow,max-image-preview:large">/)
  assert.doesNotMatch(live,/noindex/)
  assert.ok(live.includes('rel="canonical" href="'+prefix+'"'))
  const published=metadata(prefix.slice(0,-1))
  assert.ok(published.includes('rel="canonical" href="'+prefix+'"'))
  assert.ok(published.includes(prefix+'media/portfolio.jpg'))
  const person=JSON.parse(published.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])
  assert.equal(person.url,prefix)
  assert.deepEqual(person.sameAs,[profile.github,profile.linkedin])
  for(const invalid of ['ftp://example.org/','https://example.org/?ref=bad','https://example.org/#bad','https://name@example.org/'])
    assert.throws(()=>metadata(invalid),/SITE_URL/)
})
