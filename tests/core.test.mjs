import test from 'node:test'
import assert from 'node:assert/strict'
import {listing,fusion,attention,claimCases,matchClaim} from '../src/models.mjs'
import {evaluate,fixtures,inspectNode} from '../src/fixture.mjs'
test('ListJet fee and price',()=>{
  assert.equal(listing(25,15).price,35.44)
  assert.equal(listing(25,15).profit,5.32)
})
test('Video search ranks and missing channels',()=>{
  assert.equal(fusion(100)[0].time,12)
  assert.equal(fusion(0)[0].time,44)
  assert.equal(fusion(0,true).length,0)
})
test('Causal attention',()=>{
  for(let i=0;i<5;i++){
    const w=attention(i)
    assert.ok(Math.abs(w.reduce((x,y)=>x+y)-1)<1e-8)
    assert.ok(w.slice(i+1).every(n=>n===0))
  }
})
test('Payment cases',()=>{
  assert.deepEqual(claimCases.map(c=>matchClaim(c).label),['Received','Received · ambiguous','Mismatch','Both pending','Could not verify','Timed out'])
})
test('Concord outcomes agree with recorded CLI runs',()=>{
  for(const [k,v] of Object.entries(fixtures)){
    assert.equal(evaluate(k,6).published,v.review_published_locally)
    assert.equal(evaluate(k,5).published,false)
    assert.equal(v.fixture_main_unchanged,true)
  }
})
test('A single mismatch consumes the record without a successful match',()=>{
  const mismatch=matchClaim(claimCases[2])
  assert.equal(mismatch.winner,-1)
  assert.equal(mismatch.consumed,0)
  assert.equal(matchClaim(claimCases[3]).consumed,undefined)
  assert.equal(matchClaim(claimCases[1]).consumed,0)
})

test('Concord separates file scope from checking the merged result',()=>{
  for(const kind of ['compatible','incompatible']){
    const pending=evaluate(kind,1)
    assert.equal(inspectNode(1,pending)[1],'pending')
    assert.equal(inspectNode(2,pending)[1],'pending')
    const scoped=evaluate(kind,3)
    assert.equal(inspectNode(1,scoped)[0],'backend/format.txt')
    assert.equal(inspectNode(2,scoped)[0],'frontend/format.txt')
    assert.equal(inspectNode(1,scoped)[1],'v1')
    assert.equal(inspectNode(2,scoped)[1],kind==='compatible'?'v1':'wrong')
    assert.equal(inspectNode(3,scoped)[1],'Waiting')
    const candidate=evaluate(kind,4)
    assert.equal(candidate.values[3],'combined')
    assert.equal(candidate.published,false)
    assert.equal(inspectNode(4,candidate)[1],'format = v1')
    for(let i=0;i<6;i++)assert.equal(inspectNode(i,candidate).length,3)
  }
  assert.throws(()=>inspectNode(9,evaluate('compatible',0)),/Unknown node/)
})
test('Review requires a separate approval and cannot bypass a rejection',()=>{
  const success=evaluate('compatible',5)
  assert.ok(success.approval&&!success.published&&!success.done)
  assert.equal(inspectNode(5,success)[1],'Awaiting approval')
  const after=evaluate('compatible',6)
  assert.equal(inspectNode(5,after)[1],'Local only')
  assert.match(inspectNode(3,after)[1],/^[0-9a-f]{7}$/)
  const failed=evaluate('incompatible',99)
  assert.ok(failed.fail&&failed.done&&!failed.approval&&!failed.published)
  assert.equal(inspectNode(5,failed)[1],'Blocked')
  assert.equal(failed.stage,5)
  for(const data of Object.values(fixtures)){
    assert.equal(data.provider_calls,0)
    assert.equal(data.human_acceptance,false)
  }
})
test('All visible price controls keep a valid fee breakdown',()=>{
  for(let cost=5;cost<=150;cost+=5)for(let margin=0;margin<=45;margin+=5)for(let ads=0;ads<=15;ads+=3){
    const result=listing(cost,margin,ads)
    assert.equal(result.error,undefined)
    assert.ok(result.price>=cost)
    assert.ok(Math.abs(result.price-result.cost-result.profit-result.promotion-result.fee)<.001)
  }
  assert.ok(listing(40,95,2).error)
})
test('Removing speech falls back to the visual ranking, and masking prevents leakage',()=>{
  assert.deepEqual(fusion(30,true),fusion(100))
  assert.ok(attention(1,false).every(x=>x>0))
  assert.ok(attention(1,true).slice(2).every(x=>x===0))
})
