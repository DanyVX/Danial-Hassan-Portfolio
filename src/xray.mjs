// Each reverse print is a diagram of the input, decision and output of one case.
import {listing,usd,attention,sentence,moments} from './models.mjs'
const label=(x,y,txt,size=16)=>`<text x="${x}" y="${y}" font-size="${size}">${txt}</text>`
const rules=(x,y,len)=>`<path d="M${x} ${y}h${len}" stroke="currentColor" stroke-dasharray="3 6" opacity=".6"/>`
function receipt(){
  const {price,cost,fee,profit}=listing(25,15)
  return `<g transform="translate(83 76) rotate(-6 170 160)">
   <path d="M30 0H315V352l-15-9-15 9-15-9-15 9-15-9-15 9-15-9-15 9-15-9-15 9-15-9-15 9-15-9-15 9-15-9-15 9-15-9-15 9-15-9-15 9Z" fill="#071113" stroke="currentColor" stroke-width="1.6"/>
   ${label(58,51,'LISTJET',26)}${label(233,46,'USD',17)}
   ${rules(50,75,243)}
   ${[['Cost',usd(cost)],['Fee + fixed',usd(fee)],['Net profit',usd(profit)]].map(([x,y],i)=>label(58,115+36*i,x,18)+label(212,115+36*i,y,18)).join('')}
   ${rules(50,211,243)}
   ${label(58,250,'Price',21)}${label(190,251,usd(price),25)}
   ${Array.from({length:47},(_,i)=>`<rect x="${58+i*4.75}" y="277" width="${(i*7127%7)%4+1}" height="37"/>`).join('')}
  </g>`
}
function film(){
  const paths=Array.from({length:3},(_,i)=>`<g transform="translate(62 ${114+i*105})">
    <rect width="117" height="80" fill="none" stroke="currentColor"/>
    <path stroke="currentColor" stroke-width="5" stroke-dasharray="9 5" d="M4 7h110M4 73h110"/>
    <path d="m7 60 37-34 16 15 12-6 37 26" fill="none" stroke="currentColor" opacity=".5"/>
    ${label(28,51,'00:'+moments[i].time,21)}
    <path d="M117 40C220 40 157 ${145-i*105} 223 ${145-i*105}" stroke="currentColor" fill="none" class="flow-line"/>
  </g>`).join('')
  return paths+`<circle cx="350" cy="259" r="59" fill="#071113" stroke="currentColor" stroke-width="2"/>${label(324,268,'RRF',27)}
  ${label(277,149,'VISUAL',18)}${label(305,374,'SPEECH',18)}
  <path d="M344 164v30M344 325v23" stroke="currentColor"/>`
}
function cells(){
  let cells=''
  for(const [row,word] of sentence.entries()){
    const y=87+row*62
    cells+=label(43,y+34,word,14)+label(126+row*62,74,word,13)
    for(const [col,weight] of attention(row).entries()){
      const x=119+col*62
      cells+=`<rect x="${x}" y="${y}" width="58" height="58" fill="currentColor" stroke="currentColor" fill-opacity="${weight*.33}"/>`
      cells+=label(x+15,y+34,weight?Math.round(weight*100)+'%':'×',15)
    }
  }
  return cells+label(119,434,'MASKED ATTENTION',19)
}
function bridge(){
  return `<path d="M144 176v92H237V316M368 176v92H237" stroke="currentColor" fill="none" stroke-width="2" class="flow-line"/>
  <path d="M62 110H225V176H62ZM286 110H447V176H286ZM126 313H368V395H126Z" stroke="currentColor" fill="#061114"/>
  ${label(86,146,'PKR 1200',21)}${label(312,146,'PKR 1200',21)}
  ${label(98,96,'CLAIM') }${label(330,96,'RECORD')}
  ${label(188,365,'RECEIVED',24)}
  <circle cx="235" cy="268" r="10"/>`
}
export function reversePrint(p,i){
  return `<svg viewBox="0 0 500 500" fill="currentColor" aria-hidden="true">
    <path d="M21 69V22H68M431 22h47v47M22 431v47h47M431 478h47v-47" stroke="currentColor" stroke-width="2" fill="none"/>
    ${label(46,53,'0'+(i+1)+'  /  '+p.name.toUpperCase(),15)}
    ${label(374,53,'X-RAY',15)}
    ${[receipt,film,cells,bridge][i]()}
  </svg>`
}
