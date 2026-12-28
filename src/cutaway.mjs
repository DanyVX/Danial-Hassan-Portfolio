import {icon} from './icons.mjs'
import {clamp} from './math.js'

// Every highlighted layer links to the lines that implement that operation.
const locations=[
  ['124-L145','147-L169','171-L205'],
  ['11-L36','40-L78','79-L98'],
  ['62-L67','81-L88','89-L104'],
  ['34-L47','71-L82','83-L119']
]

export function cutaway(i,p,source){
 return `<div class="cutaway" data-source="${source}">
    <svg class="model" viewBox="0 0 420 298" role="img" aria-label="${p.name} processing layers from top to bottom. ${p.flow.join(', ')}. Drag sideways to rotate."></svg>
    <div class="tools-3d">
      <label><span>Rotate</span><input type="range" min="-180" max="180" value="-28" step="1" class="azimuth" aria-label="Rotate layers"></label>
      <label><span>Separate</span><input type="range" min="0" max="100" value="74" class="explosion" aria-label="Separate layers"></label>
      <button class="model-reset" type="button" aria-label="Reset rotation and spacing">${icon('reset',17)}</button>
    </div>
    <a class="line-source" href="${source}#L${locations[i][0]}" rel="noopener" target="_blank">${p.flow[0]} in source ${icon('arrow',14)}</a>
  </div>`
}
function diagram(index,layer,paper){
  // Plane-local details, projected with the layer itself.
  const rect=(x,y,w,h,fill='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`
  let a=''
  if(index===0){
    if(layer===0){
      for(let j=0;j<3;j++)a+=rect(-79+j*54,-34,43,69)+rect(-70+j*54,-25,24,26,paper)+rect(-70+j*54,15,24,5,paper)
    }else if(layer===1){
      for(let j=0;j<6;j++)a+=rect(-82,-39+j*14,[140,59,79,134,104,156][j],6,j%2?paper:'none')
    }else{
      for(let j=0;j<34;j++)a+=rect(-80+j*4.7,-29,j%3?2:4,57,paper)
    }
  }else if(index===1){
    for(let j=0;j<3;j++){
      const x=-83+54*j
      if(layer===0)a+=rect(x,-41,46,47)+`<path d="M${x+5} -3l22 -21 15 18" fill="none"/>`
      if(layer===1)a+=`<path d="M${x+23} -39L0 0L${x+23} 37"/><circle cx="${x+23}" cy="-39" r="6"/>`
      if(layer===2)a+=rect(x,-35,46,70,j===1?paper:'none')
    }
    if(layer===0)for(let j=0;j<42;j++){const h=3+Math.sin(6.43*j)*Math.sin(j)*15;a+=rect(j*4-82,28-Math.abs(h),1,Math.abs(h)*2,paper)}
  }else if(index===2){
    for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++){
      if(layer===0)a+=`<circle cx="${x*32}" cy="${y*19}" r="${2+(x+2)*.92+(y+2)*.43}" fill="${paper}"/>`
      else if(layer===1)a+=rect(x*32-11,y*19-6,22,12,x<=y?paper:'none')
      else if(x<=y)a+=rect(x*32-11,y*19-6,22/(y-x+1),12,paper)
    }
  }else{
    for(const x of [-48,48]){
      a+=rect(x-30,-39,60,77)
      if(layer===0)for(let j=0;j<5;j++)a+=rect(x-19,-25+j*11,j===0?23:38,4,paper)
      if(layer===1)a+=`<path d="M-59 0H59" stroke-width="5" stroke-dasharray="6 6"/><circle cx="${x}" cy="0" r="12" fill="${paper}"/>`
      if(layer===2)a+=`<path d="M${x-17} 1l11 13 22 -30" stroke-width="5" fill="none"/>`
    }
  }
  return a
}

export function bindCutaway(root,index,p){
  const model=root.querySelector('.model'),rotation=root.querySelector('.azimuth'),gap=root.querySelector('.explosion')
  const link=root.querySelector('.line-source')
  const paths=p.flow.map((_,i)=>[diagram(index,i,'#14171c'),diagram(index,i,'currentColor')])
  const ink='#12161c'
  let selected=0,drag=null
  function draw(){
    const theta=Number(rotation.value)*Math.PI/180
    const cos=Math.cos(theta),sin=Math.sin(theta),separation=13+.63*Number(gap.value)
    const point=(x,y,z)=>[210+x*cos-y*sin,149+(x*sin+y*cos)*.46+z]
    const corners=[[-99,-59],[99,-59],[99,59],[-99,59]]
    let html=''
    for(const [x,y] of corners){
      html+=`<path d="M${point(x,y,-separation)}L${point(x,y,separation)}" stroke="currentColor" stroke-dasharray="4 3" opacity=".66" class="flow-line"/>`
    }
    for(let j=2;j>=0;j--){
      const z=(j-1)*separation,base=point(0,0,z)
      const active=selected===j
      const face=active?'currentColor':ink
      const polygon=corners.map(([x,y])=>point(x,y,z))
      const a=polygon.reduce((k,v,i)=>v[0]>polygon[k][0]?i:k,0)
      html+=`<g data-pick="${j}">
        <polygon points="${polygon.map(([x,y])=>[x,y+7]).join(' ')}" fill="${ink}" stroke="currentColor"/>
        <g transform="matrix(${cos} ${sin*.46} ${-sin} ${cos*.46} ${base.join(' ')})">
          <rect x="-99" y="-59" width="198" height="118" fill="${face}" stroke="currentColor" stroke-width="2"/>
          <g fill="none" stroke="${active?ink:'currentColor'}" stroke-width="1.35">${paths[j][active?0:1]}</g>
        </g>
        <path d="M${polygon[a]}L340 ${base[1]}H361" stroke="currentColor" fill="none"/>
        <circle cx="376" cy="${base[1]}" r="13" stroke="currentColor" fill="${face}"/>
        <text x="376" y="${base[1]+5}" fill="${active?ink:'currentColor'}" text-anchor="middle" font-size="14">${j+1}</text>
      </g>`
    }
    model.innerHTML=html
    rotation.setAttribute('aria-valuetext',rotation.value+' degrees')
    gap.setAttribute('aria-valuetext',gap.value+' percent')
  }
  rotation.oninput=gap.oninput=draw
  root.querySelector('.model-reset').onclick=()=>{rotation.value=-28;gap.value=74;draw()}
  model.onpointerdown=e=>{
    if(e.button||!e.isPrimary)return
    drag={x:e.clientX,angle:+rotation.value,which:e.target.closest('[data-pick]')?.dataset.pick}
    model.setPointerCapture(e.pointerId)
  }
  model.onpointermove=e=>{
    if(!drag||!model.hasPointerCapture(e.pointerId))return
    rotation.value=clamp(drag.angle+1.23*(e.clientX-drag.x),-180,180)
    draw()
  }
  model.onpointerup=e=>{
    if(drag&&Math.abs(e.clientX-drag.x)<5&&drag.which!=null)root.querySelector('[data-flow="'+drag.which+'"]').click()
    drag=null
  }
  model.onlostpointercapture=()=>{drag=null}
  function select(step){
    selected=step
    link.href=root.querySelector('.cutaway').dataset.source+'#L'+locations[index][step]
    link.firstChild.textContent=p.flow[step]+' in source '
    draw()
  }
  select(0)
  return select
}
