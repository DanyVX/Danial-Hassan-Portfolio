import test from 'node:test'
import assert from 'node:assert/strict'
import {parseRun,describeRun,initialRuns} from '../src/runs.mjs'
import {processListing,usd,conditions,searches,fusion,sentence,attention,claimCases,matchClaim} from '../src/models.mjs'

test('Only validated inputs can be loaded into their own experiment',()=>{
  initialRuns.forEach((v,i)=>{
    assert.deepEqual(parseRun(i,JSON.stringify(v)),v)
    for(const raw of [null,'','{}','[]','null','false','{','{"selection":2,"text":"HTML"}',JSON.stringify({...v,selection:4295}),JSON.stringify({...v,selection:-1}),JSON.stringify({...v,selection:'0'}),JSON.stringify({...v,selection:0.5}),JSON.stringify({...v,payload:123}),JSON.stringify(initialRuns[(i+1)%4])])assert.equal(parseRun(i,raw),null)
  })
  for(const [i,wrong] of [[0,{cost:4}],[0,{cost:151}],[0,{margin:46}],[0,{ads:16}],[1,{visual:101}],[1,{silent:0}],[2,{mask:'true'}],[3,{selection:6}]])assert.equal(parseRun(i,JSON.stringify({...initialRuns[i],...wrong})),null)
})

test('A saved listing captures the price or rejection and amounts include the ad fee',()=>{
  conditions.forEach((c,i)=>{
    for(const cost of [5,25,150])for(const margin of [0,15,45])for(const ads of [0,15]){
      const run=describeRun(0,{selection:i,cost,margin,ads})
      const result=processListing(cost,margin,ads,i)
      assert.equal(run.value,result.accepted?usd(result.bill.price):'Skipped')
      if(result.accepted)assert.equal(usd(run.distribution.reduce((a,b)=>a+b)),run.value)
      else assert.equal(run.caption,c.text)
    }
  })
})

test('All speech and mask settings produce the same saved result as the interactive model',()=>{
  searches.forEach((_,selection)=>{
    for(const visual of [0,25,50,65,100])for(const silent of [false,true]){
      const output=describeRun(1,{selection,visual,silent})
      const ranked=fusion(visual,silent,selection)
      assert.deepEqual(output.distribution,ranked.map(o=>o.time))
      assert.equal(output.value,ranked.length?'00:'+ranked[0].time:'No match')
    }
  })
  sentence.forEach((word,selection)=>{
    for(const mask of [true,false]){
      const run=describeRun(2,{selection,mask})
      const weights=attention(selection,mask)
      assert.deepEqual(run.distribution,weights)
      assert.equal(run.value,word+' → '+sentence[weights.indexOf(Math.max(...weights))])
    }
  })
})

test('All six payment scenarios retain their decisions and distinguish consumed records',()=>{
  claimCases.forEach((item,selection)=>{
    const {value,caption,distribution}=describeRun(3,{selection})
    const result=matchClaim(item)
    assert.equal(value,result.label)
    assert.equal(caption,result.reason)
    assert.equal(distribution.findIndex(x=>x!==0),result.consumed??-1)
    assert.equal(distribution.indexOf(1),result.winner)
  })
})

test('Each print derives its illustration from the run and stays self-contained',async()=>{
  const {runPlate}=await import('../src/editions.mjs')
  const changes=[{margin:25},{selection:1},{mask:false},{selection:2}]
  for(const [i,defaults] of initialRuns.entries()){
    const input={...defaults,...changes[i]}
    const svg=runPlate(i,input)
    assert.notEqual(svg,runPlate(i,defaults))
    assert.match(svg,/^<svg.*width="800" height="800"/)
    assert.ok(svg.endsWith('</svg>'))
    assert.doesNotMatch(svg,/undefined|NaN|<script|<foreignObject|<image|<symbol|href=/)
    if(i===0)assert.ok(svg.includes(describeRun(0,input).value))
  }
})
