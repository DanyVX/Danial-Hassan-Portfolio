export const clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x))
export function smooth(a,b,x){
  const t=clamp((x-a)/(b-a))
  return t*t*(3-2*t)
}
export const mix=(a,b,t)=>a+(b-a)*t
export const approach=(a,b,rate,dt)=>mix(a,b,1-Math.exp(-dt*rate))
export const $=(s,r=document)=>r.querySelector(s)
export const $$=(s,r=document)=>Array.from(r.querySelectorAll(s))
export function random(seed){
  return function(){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    return seed/4294967296
  }
}
export function fitCanvas(canvas,w,h,ratio=1){
  const width=Math.round(w*ratio),height=Math.round(h*ratio)
  if(canvas.width!==width)canvas.width=width
  if(canvas.height!==height)canvas.height=height
  const ctx=canvas.getContext('2d')
  ctx.setTransform(ratio,0,0,ratio,0,0)
  return ctx
}
