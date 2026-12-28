import {clamp,random,smooth,fitCanvas} from './math.js'

// Sample the actual set type, including its line breaks. Each fleck travels
// from its printed position to a line on the map. Scrubbing backward restores
// the letterforms in precisely the same order.
export function impression(canvas,block){
  const lines=[...block.querySelectorAll('#story-systems > span')]
  // Whole words lift together, so a slow scroll never maroons half a
  // character on the page. Preserve literal spaces for the accessibility tree.
  const runs=lines.map(line=>{
    const words=line.textContent.split(' ')
    line.replaceChildren()
    return words.map((word,i)=>{
      const span=document.createElement('span')
      span.className='set-word'
      span.textContent=word
      if(i)line.append(' ')
      line.append(span)
      return span
    })
  })
  let ctx,w,h,cloud=[],visible=false,last=-1
  function resize(s){
    w=s.w;h=s.h
    ctx=fitCanvas(canvas,w,h,Math.min(1.45,devicePixelRatio))
    cloud=[];last=-1
    if(!block.offsetWidth)return
    const snap=block.getBoundingClientRect(),sample=document.createElement('canvas')
    sample.width=w;sample.height=h
    const c=sample.getContext('2d',{willReadFrequently:true})
    const rng=random(4322)
    for(const [j,line] of lines.entries()){
      c.clearRect(0,0,w,h)
      const rect=line.getBoundingClientRect()
      const css=getComputedStyle(line)
      c.font=css.fontWeight+' '+css.fontSize+' '+css.fontFamily
      if('letterSpacing' in c)c.letterSpacing=css.letterSpacing
      const text=line.textContent.toUpperCase()
      const width=c.measureText(text).width
      const metrics=c.measureText('DH')
      const top=rect.top-snap.top+(rect.height+metrics.actualBoundingBoxAscent)/2
      c.fillText(text,rect.left-snap.left,top,Math.min(width,rect.width))
      const y0=Math.max(0,Math.floor(rect.y-snap.y)-3)
      const y1=Math.min(sample.height,Math.ceil(rect.bottom-snap.y+3))
      if(y1<=y0)continue
      const pixels=c.getImageData(0,y0,sample.width,y1-y0).data
      const step=w<650?2:Math.max(3,Math.floor(w/390))
      for(let y=y0;y<y1;y+=step)
        for(let x=Math.max(0,Math.floor(rect.x-snap.x));x<Math.min(w,rect.right-snap.x+1);x+=step)
          if(pixels[((y-y0)*sample.width+x)*4+3]>120)cloud.push([x,y,j,rng(),rng()])
    }
  }
  function draw(p){
    if(!ctx||p===last)return
    last=p
    if(p<=.13||p>=.81){
      if(visible)ctx.clearRect(0,0,w,h)
      visible=false
      block.style.visibility='hidden'
      return
    }
    visible=true
    block.classList.add('story-visible')
    block.style.visibility='visible'
    ctx.clearRect(0,0,w,h)
    for(const [i,line] of lines.entries()){
      for(const [k,word] of runs[i].entries()){
        const order=k/(runs[i].length-1)
        const intro=smooth(.191+i*.044+order*.039,.297+i*.048+order*.027,p)
        const end=smooth(.532+i*.008+order*.017,.612+i*.012+order*.018,p)
        word.style.opacity=String(intro*(1-end))
        word.style.translate=((1-intro)*-.085+end*.18)+'em '+((1-intro)*.15+end*end*.24)+'em'
        word.style.rotate=end*end*(k%2?-2.3:2.3)+'deg'
      }
    }
    for(const [x,y,j,r,v] of cloud){
      const t=smooth(.552,.754,p+(1-x/w)*.043-.031*r-.006*j)
      const l=1-smooth(.155+.045*j,.321+.054*j,p+(1-x/w)*.036-.022*r)
      const k=clamp(l+t)
      if(k<=.048||k>=.998)continue
      const a=k*(1-k)*4
      ctx.fillStyle=j?'#1f3dda':'#181a22'
      ctx.globalAlpha=a*(.78-.43*v)
      const dx=(r-.32)*w*.14*k+.37*w*k*k
      const dy=((.41+r*.35)*h-y)*k*k+(.06+.085*v)*h*a
      const size=1+v*(w<620?1.3:2)
      ctx.fillRect(x+dx,y+dy,size,size)
    }
    ctx.globalAlpha=1
  }
  return {resize,draw}
}
