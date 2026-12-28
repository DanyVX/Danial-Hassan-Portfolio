import {sentence,moments,attention,claimCases,matchClaim,processListing,fusion} from './models.mjs'

const stages=['Item','Check','Match','Unique','Price','Write','CSV']
function belt(){
  return `<div class="conveyor" aria-label="Listing pipeline">
    <svg viewBox="0 0 420 95" aria-hidden="true" class="line-art">
      <g fill="none" stroke="currentColor">
        <rect x="15" y="39" width="390" height="10" rx="5"/>
        <path d="M23 50v8m374-8v8M17 59h12m362 0h12"/>
        ${Array.from({length:24},(_,i)=>`<circle cx="${26+16*i}" cy="44" r="3"/>`).join('')}
        ${stages.map((_,i)=>`<path d="M${30+i*60} 37v-20h20v20" stroke-dasharray="2 3"/>`).join('')}
      </g>
      <g class="chute" stroke="currentColor" fill="none"><path d="M30 46v30h32m-6-6 6 6-6 6"/><path d="M69 64h26l-3 23H72Z"/><path d="m78 72 8 8m0-8-8 8"/></g>
      <g class="parcel" fill="#161719" stroke="currentColor" stroke-linejoin="round" stroke-width="1.4">
        <path d="M-13 18H6v20h-19zM-13 18l8-6h19l-8 6M6 18l8-6v20l-8 6"/>
        <path d="M-8 24h8m-8 5h5M-4 18l8-6"/>
      </g>
    </svg>
    <ol>${stages.map(l=>`<li>${l}</li>`).join('')}</ol>
  </div>`
}
function artwork(i){
  const stars=Array.from({length:80},(_,n)=>`<circle cx="${(n*91+7)%249}" cy="${(n*43+7)%133}" r="${n%3*.57+.36}" opacity=".5"/>`).join('')
  const lava=Array.from({length:9},(_,n)=>`<path d="M${122+3*n} 62q${-12+n*4} 19 ${(n-4)*24} 66" stroke-width="${1+.7*(n%4)}" fill="none" stroke="#ff633a"/>`).join('')
  return `<svg viewBox="0 0 250 136" aria-hidden="true">
   <rect width="250" height="136" fill="${i===1?'#9e3f37':i===2?'#d9a17c':'#f35831'}"/>
   <circle cx="183" cy="43" r="30" fill="#ffebbd"/>
   <path d="M0 80Q60 66 130 87T250 67V136H0Z" fill="#603435"/>
   <path d="M-9 127 60 106 95 83 122 58 148 62 193 96 250 119V140H0Z" fill="#121318"/>
   <path d="M85 102 120 62l20 4-16 2-8 14-2-9Zm55-35 17 8 11 17Z" fill="#faeacf"/>
   <path d="M133 60q-7-20-31-18Q52 47 49 26q35 2 43-9 28-11 41 9 32-3 7 34" fill="#19181c"/>
   ${i===1?lava:''}
   ${i===2?'<path fill="#19181c" d="M33 133q-1-46 28-53c-24-34 10-64 32-41l32 13-21 2-8 20-11 4 7 9q33 6 44 49ZM132 105l55-28 5 6-50 42Z"/><path stroke="#f5c992" fill="none" stroke-width="2" d="M34 129q0-37 29-48m-1-1q-21-48 17-48"/>' :''}
   <g fill="#fff4ce">${stars}</g>
   <path d="M-1 4h252M-1 132h252" fill="none" stroke="#13131c" stroke-width="10"/>
   <path d="M6 4h239M6 132h239" fill="none" stroke="#ffeece" stroke-width="4" stroke-dasharray="6 6"/>
  </svg>`
}
function footage(){
  return `<div class="film-stage">
     <div class="film-strip" role="group" aria-label="Inspect ranked video frames">${moments.map((m,i)=>`<button type="button" class="film-frame" data-time="${m.time}" aria-pressed="false" aria-label="Inspect 00:${m.time}, ${m.name}">${artwork(i)}<span>00:${m.time}</span></button>`).join('')}</div>
     <p class="film-detail"></p>
   </div>`
}
function arcs(){
  return `<div class="attention-drawing" aria-hidden="true"><svg viewBox="0 0 410 130">
   <g class="weights" fill="none" stroke="currentColor" stroke-linecap="round">${sentence.map(()=>'<path/>').join('')}</g>
   <g>${sentence.map((word,i)=>`<g class="token-tile" transform="translate(${i*82+2} 88)"><rect width="77" height="35" rx="2"/><text x="38" y="23" text-anchor="middle">${word}</text></g>`).join('')}</g>
  </svg></div>`
}
function phones(){
  return `<div class="channels">
    <div><small>Customer</small><span>Pending claims</span><b></b></div>
    <svg viewBox="0 0 56 54" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 27h47m-9-8 9 8-9 8" stroke-dasharray="4 3"/><circle r="3" cy="27" cx="7" fill="currentColor"/></svg>
    <div><small>Merchant</small><span>Device record</span><b></b></div>
  </div>`
}
export const bench=i=>[belt,footage,arcs,phones][i]()

function moveItem(panel,v){
  const {stage,accepted}=processListing(v.cost,v.margin,v.ads,v.selection)
  const track=panel.querySelector('.conveyor')
  if(track.dataset.stage===String(stage))return
  track.dataset.stage=stage
  track.classList.toggle('rejected',!accepted)
  const parcel=track.querySelector('.parcel')
  const end=30+stage*60
  track.querySelector('.chute').style.transform='translateX('+(end-30)+'px)'
  const path=[{transform:'translate(12px,0px)'},{transform:'translate('+end+'px,0px)',offset:accepted?1:.62}]
  if(!accepted)path.push({transform:'translate('+end+'px,44px) scale(.61)',offset:.78},{transform:'translate('+(end+51)+'px,56px) scale(.52)'})
  parcel.style.transform=path.at(-1).transform
  if(!document.documentElement.classList.contains('paused')){
    parcel.getAnimations().forEach(a=>a.cancel())
    parcel.animate(path,{duration:accepted?1180:920,easing:'cubic-bezier(.27,.5,.3,1)'})
  }
  track.querySelectorAll('li').forEach((l,i)=>{
    l.classList.toggle('reached',i<=stage);l.classList.toggle('rejection',i===stage&&!accepted)
  })
}

function rank(panel,v,announce){
  const order=fusion(v.visual,v.silent,v.selection)
  const stage=panel.querySelector('.film-stage')
  stage.hidden=!order.length
  if(stage.hidden)return
  const frames=[...stage.querySelectorAll('button')]
  function inspect(time){
    for(const frame of frames)frame.setAttribute('aria-pressed',String(+frame.dataset.time===time))
    const m=order.find(x=>x.time===time)
    stage.querySelector('.film-detail').textContent=`00:${m.time} · ${m.name} — image rank ${m.visual}, ${v.silent?'speech off':'speech rank '+m.speech}. Combined score ${m.score.toFixed(6)}.`
  }
  for(const frame of frames){
    const i=order.findIndex(x=>x.time===+frame.dataset.time)
    frame.style.setProperty('--rank',i)
    frame.dataset.place=[1,0,2][i]
    frame.style.setProperty('--place',frame.dataset.place)
    frame.style.setProperty('--spin',[0,16,-16][i]+'deg')
    frame.onclick=()=>{
      inspect(+frame.dataset.time)
      announce(stage.querySelector('.film-detail').textContent)
    }
  }
  inspect(order[0].time)
}

function connect(panel,v){
  const weights=attention(v.selection,v.mask)
  const svg=panel.querySelector('.attention-drawing')
  const from=v.selection*82+40
  const tiles=svg.querySelectorAll('.token-tile')
  svg.querySelectorAll('path').forEach((el,i)=>{
    const to=i*82+40
    const top=Math.max(-15,69-Math.abs(to-from)*.31)
    el.setAttribute('d',from===to?`M${from-11} 88c-22-51 44-51 22 0`:`M${from} 88C${from} ${top} ${to} ${top} ${to} 88`)
    el.style.strokeWidth=(1+weights[i]*9).toFixed(2)
    el.style.opacity=weights[i] ? (.27+.73*Math.sqrt(weights[i])).toFixed(2):0
    el.style.visibility=weights[i]?'visible':'hidden'
    tiles[i].classList.toggle('future',weights[i]===0)
    tiles[i].classList.toggle('query',i===v.selection)
  })
  if('IntersectionObserver' in window&&!svg.dataset.watch&&!document.documentElement.classList.contains('paused')){
    svg.dataset.watch='true'
    // Native view timelines are local to the relevant scroller, including
    // the modal case. Other browsers keep the full static word diagram.
    svg.classList.add('separate-words')
  }
}

function devices(panel,v){
  const stage=panel.querySelector('.channels')
  const claim=claimCases[v.selection]
  const resolution=matchClaim(claim)
  stage.dataset.verdict=resolution.winner<0?'pending':claim.request.length>1?'ambiguous':'received'
  const [left,right]=stage.querySelectorAll('b')
  const format=x=>'Rs. '+x.toLocaleString('en-US')
  left.replaceChildren()
  claim.request.forEach((n,i)=>{
    const el=document.createElement('span')
    el.textContent=format(n)
    if(i===resolution.consumed)el.classList.add('consumed')
    left.append(el)
  })
  right.textContent=claim.notice?format(claim.notice):claim.missed?'Listener off':'No record'
}
export function paintBench(panel,index,values,announce){
  ;[moveItem,rank,connect,devices][index](panel,values,announce)
}
