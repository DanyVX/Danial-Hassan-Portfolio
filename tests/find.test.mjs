import test from 'node:test'
import assert from 'node:assert/strict'
import {findPrints} from '../src/find-prints.mjs'
import {editions} from '../src/editions.mjs'
import {catalogue,matches,skillSlugs,artwork} from '../src/find-data.mjs'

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

test('All 43 results use a real matching illustration or photograph',()=>{
  assert.equal(new Set(catalogue.map(artwork)).size,catalogue.length)
  const screens=findPrints(),covers=editions()
  const images=new Set()
  for(const [group,n] of [['Archive',11],['Pages',13],['Work',4],['Tools',15]]){
    assert.equal(new Set(matches('',group).map(artwork)).size,n)
  }
  for(const row of catalogue){
    const [file,id]=artwork(row).split('#')
    if(file.endsWith('.webp')){
      assert.ok(['home','about'].includes(row.id))
      continue
    }
    const atlas=file.endsWith('editions.svg')?covers:screens
    assert.ok(atlas.includes('<symbol id="'+id+'"'), row.id+' points to '+id)
    if(atlas===screens)images.add(id)
  }
  assert.equal(images.size,37)
  assert.equal(screens.match(/<symbol/g).length,images.size)
  assert.ok(!screens.includes('undefined'))
})
