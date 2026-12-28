import {clamp} from './math.js'

// Move captions independently of their surveyed point. Candidate slots are
// scored for leader length, clipping, and collisions with earlier labels.
export function placeLabels(centers,dimensions,view){
  const {width,height,top,gap}=view
  const edge=width<550?9:15
  const boxes=[]
  for(let i=0;i<centers.length;i++){
    const [x,y]=centers[i],{w,h}=dimensions[i]
    const left=edge+w/2,right=width-w/2-edge
    const ox=clamp(x,left,right)
    const oy=Math.max(top+h/2,y-gap-h/2)
    let best,penalty=Infinity
    for(const dy of [0,-h-10,h+9,-h*.55,h*.55,-2*h-14,2*h+12]){
      for(const dx of [0,-w*.18,w*.18,-w*.43,w*.43]){
        const cx=clamp(ox+dx,left,right)
        const cy=clamp(oy+dy,top+h/2,height-h/2-51)
        let weight=Math.abs(cx-x)*.96+Math.abs(cy-oy)*1.18
        for(const b of boxes){
          const px=.5*(w+b.w)+8-Math.abs(cx-b.cx)
          const py=.5*(h+b.h)+9-Math.abs(cy-b.cy)
          if(px>0&&py>0)weight+=1000+px*py
        }
        for(const [ax,ay] of centers){
          if(Math.abs(cx-ax)<w/2+7&&Math.abs(cy-ay)<h/2+8)weight+=250
        }
        if(cy>y)weight+=96
        if(weight<penalty){
          penalty=weight;best={cx,cy,x,y,w,h}
        }
        if(!penalty)break
      }
      if(!penalty)break
    }
    boxes.push(best)
  }
  return boxes
}
