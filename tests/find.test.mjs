import test from 'node:test'
import assert from 'node:assert/strict'
import {catalogue,matches,skillSlugs} from '../src/find-data.mjs'

test('Every catalogue entry is the first hit for its own name',()=>{
  assert.equal(catalogue.length,43)
  assert.equal(new Set(catalogue.map(item=>item.id)).size,43)
  for(const row of catalogue)assert.equal(matches(row.label)[0].id,row.id)
  assert.equal(new Set(skillSlugs).size,15)
  const categories=['Work','Archive','Tools','Pages']
  assert.deepEqual(categories.map(g=>matches('',g).length),[4,11,15,13])
})
test('Search understands mixed case, topical terms and plain text without markup',()=>{
  for(const [term,dest] of [['payments','project/paybridge'],['PyTorch','skill/pytorch'],['Next.js','skill/nextdotjs'],['rÉsuMé','cv'],['globe','skills'],['face','archive/face'],['FAISS','skill/faiss'],['margin','project/listjet']]){
    assert.equal(matches(term)[0]?.id,dest,term)
  }
  assert.equal(matches('  ').length,43)
  assert.equal(matches('!@#').length,0)
  assert.equal(matches('xyzpqr').length,0)
  assert.equal(matches('PayBridge','Tools').some(x=>x.group!=='Tools'),false)
})
