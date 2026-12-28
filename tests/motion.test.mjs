import test from 'node:test'
import assert from 'node:assert/strict'
import {unfold} from '../src/vortex.js'

function transforms(velocity){
  const {shear,lift}=unfold({velocity,p:.31})
  return {scales:lift,angles:shear}
}
test('scroll velocity changes terrain projection with a bounded effect',()=>{
  const rest=transforms(0),fast=transforms(3),reverse=transforms(-3),extreme=transforms(100)
  assert.notDeepEqual(rest.scales,fast.scales)
  assert.notDeepEqual(fast.angles,reverse.angles)
  assert.deepEqual(fast,extreme)
})

test('unfolding ends in an exact, velocity-independent map pose',()=>{
  assert.equal(unfold({velocity:3,p:1}).shear,0)
  assert.equal(unfold({velocity:-3,p:1}).lift,0)
  assert.equal(unfold({velocity:0,p:1}).rise,1)
  assert.equal(unfold({velocity:0,p:0}).spread,0)
})
