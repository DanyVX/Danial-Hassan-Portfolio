// Print plates for the four project covers. Each one is a scalable drawing.
// We reuse one symbol per cover in the index, map preview and detail view.
import {attention, listing, usd, moments, claimCases, matchClaim, processListing, fusion} from './models.mjs'
import {random} from './math.js'
import {parts} from './print-parts.mjs'

const paper='#fffefb', black='#10131b', blue='#2046e9', indigo='#172783', sky='#c7d6ff', red='#ee532e'
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const group=(t,art)=>`<g transform="${t}">${art}</g>`
const path=(d,color,width=0,extra='')=>`<path d="${d}" ${width?`fill="none" stroke="${color}" stroke-width="${width}"`:`fill="${color}"`} ${extra}/>`
const rect=(x,y,w,h,fill,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const text=(x,y,value,sz,fill=black,fat=0,align='start')=>`<text x="${x}" y="${y}" text-anchor="${align}" font-family="${fat?'Geist,Arial,sans-serif':'Plex,monospace'}" font-size="${sz}" font-weight="${fat||500}" letter-spacing="${fat?-.065*sz:0}" fill="${fill}">${value}</text>`
const dots=(id,color,d,rad)=>`<pattern id="${id}" width="${d}" height="${d}" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">${circle(d/2,d/2,rad,color)}</pattern>`
const fill=id=>'url(#'+id+')'
const pat=fill('ink-screen'),white=fill('light-screen')
const dashed=(d,c,w=2.5,dash='10 8')=>path(d,c,w,`stroke-dasharray="${dash}"`)
function sheet(id,bg,...layers){
  if(parts[id].length!==layers.length)throw new Error('Mismatched artwork for '+id)
  const pieces=layers.map((body,i)=>`<g id="${id}-${parts[id][i]}">${body}</g>`)
  return `<symbol id="${id}" viewBox="0 0 800 800"><g id="${id}-ground">${rect(0,0,800,800,bg)}</g>${pieces.join('')}</symbol>`
}

// Thermal paper. Build the core as rings and warp the bars around the tear.
function receipt(v){
  const result=v?processListing(v.cost,v.margin,v.ads,v.selection):{accepted:true,bill:listing(25,15)}
  const {price,profit,fee,promotion,cost}=result.bill||{cost:v.cost}
  const amounts=result.accepted?[['Supplier cost',cost],['Fees',fee+promotion],['Net profit',profit]]:[['Supplier cost',cost],[result.label,null],['Not exported',null]]
  const rng=random(3534)
  let bars=''
  for(let i=0;i<356;){
    const w=[2,3,4,7,11,2][Math.floor(rng()*6)]
    bars+=path(`M${i+177} 612h${w}q13 40 70 77h-${w}q-57-37-70-77`,black)
    i+=w+2+Math.floor(rng()*5)
  }
  const edge='M165 50H589Q686 53 686 160V370H262V160Q262 53 165 50'
  const top=path(edge,paper)+
    path('M165 50H589Q653 52 676 102H252Q224 53 165 50',pat)+
    path('M167 50H589Q637 53 653 70H229Q203 50 167 50',black)
  const spool=repeat(22,i=>`<ellipse cx="165" cy="160" rx="${99-i*3}" ry="${110-i*3.2}" fill="${i%2?paper:indigo}"/>`)+
    `<ellipse cx="165" cy="160" rx="33" ry="38" fill="${black}"/>`+
    path('M160 127Q112 174 173 195Q139 196 133 163Q131 135 160 127',sky)
  const print=text(289,220,'ListJet',81,black,790)+
    path('M584 156H652V224H633V188L586 235L573 222L620 175H584Z',blue)+
    dashed('M291 263h366',black,3)+
    amounts.map(([label,n],i)=>
      text(291,303+i*33,label,25)+text(656,303+i*33,n===null?'—':usd(n),25,black,0,'end')).join('')
  const bend='M262 369H686C686 478 568 471 568 575Q568 652 720 726'+
    repeat(20,()=> 'l-15-11-6 11')+'H296Q144 652 144 575C144 471 262 478 262 369Z'
  const turn=path(bend,paper)+path('M260 399H684C654 477 568 474 568 575H144C144 474 230 477 260 400',fill('blue-screen'))+
    path('M198 473H622Q568 517 568 575H144Q144 518 198 473',sky)+
    path('M150 537H574Q567 551 568 575H144Q144 551 150 537',black)+
    group('matrix(1,0,-.90,1,0,0)',rect(650,396,358,3,black)+text(674,462,result.accepted?'Total':'Status',39,black,640)+text(1030,462,result.accepted?usd(price):'Skipped',result.accepted&&price<100?62:52,black,780,'end'))+
    dashed('M174 593h367',black)+bars
  const shadow='M165 153H686V382L557 577L699 718H303L143 605L154 496L251 385L149 259Z'
  const position=art=>group('rotate(-10 400 400) translate(-3 16)',art)
  return sheet('listjet',blue,
    position(group('translate(-35 34)',path(shadow,indigo)+path(shadow,pat))+
      path('M165 50H585V270H165',indigo)+top+spool),
    position(turn),position(print))
}

// A fictional three-frame reel, using the three time bins in the example.
// Volcanic ridges and layers of ash are drawn with the same two screens as the roll.
function film(v){
  const order=v?fusion(v.visual,v.silent,v.selection):null
  const flame='#ff633c',snow='#ffeecf',charcoal='#151517'
  const rng=random(2600)
  const frame=rect(0,0,552,380,flame,4)+rect(0,0,552,380,white,4)+
    circle(377,150,124,snow)+
    path('M0 202L70 187 182 251 339 202 456 213 552 167V355H0',red)+
    path('M0 270L152 231 283 292 374 205 437 246 552 208V355H0',pat)+
    path('M0 342L75 303 116 284 160 258 195 201 218 192 238 134 266 141 292 132 334 175 373 198 418 242 450 262 473 294 552 320V380H0Z',charcoal)+
    path('M10 344L159 264 195 201 218 192 238 134 266 141 292 132 294 174 272 153 227 232 246 181 190 260 200 233 168 267',snow)+
    path('M49 338L210 247 254 197 243 233 197 279 211 251 181 287M281 170L313 214 320 210 374 279 314 228 297 187',flame)+
    path('M344 203L373 213 403 251 448 268 487 307 463 300',white)+
    path('M278 159L273 187 279 210 259 252 258 272 202 326M274 237L315 282 369 310M267 207L245 243 195 280 183 303',red,5)+
    path('M0 322L129 311 184 343 240 338 343 311 428 321 500 279 552 294V380H0',pat)+
    path('M240 140C238 117 184 122 195 90Q126 111 128 72C99 85 65 68 76 48C33 51 8 40 8 28C23 32 46 32 68 23Q114 12 140 35Q192 6 229 40Q288 38 281 79Q322 96 286 117L274 137',charcoal)+
    path('M14 31Q77 38 94 60Q153 44 159 75Q195 62 217 98Q246 100 263 137C257 115 286 85 256 72C245 57 228 50 182 58Q166 31 127 46L84 39',white)+
    path('M400 97H510M329 80H417M412 108H482M49 169H156M78 152H206M69 182H102',snow,3)+
    repeat(28,i=>{
      const x=271+(rng()-.5)*194,y=28+rng()*116
      return circle(Math.round(x),Math.round(y),i%3+1,black)
    })
  // Two more frame widths of sprockets let the film advance without a seam.
  const strip=rect(-1270,-276,2540,552,charcoal)+repeat(36,i=>
    rect(i*71-1259,-255,42,29,red,5)+rect(i*71-1259,226,42,29,red,5))+
    repeat(3,i=>group(`translate(${(i-1)*584-276} -190)`,
      frame+(i===1?'':i===0?path('M243 138L229 192 199 216 218 225 192 276M259 137L275 196 294 210 296 240 354 316',flame,8):
        path('M53 376Q50 288 86 260L92 234Q61 190 98 167Q152 143 157 182L190 198H159Q153 235 134 242L142 267Q190 282 197 376Z',charcoal)+path('M120 268L131 286L151 270',snow,6))+
      text(0,-12,order?.length===0?'OFF':'00:'+(order?.[(i+2)%3]??moments[i]).time,15,flame)+text(551,215,'35 MM   '+(12+i)+' A',17,flame,0,'end')+
      path('M46 198h19l-9 14',flame)))
  return sheet('video',red,group('rotate(-24 400 400) translate(400 400)',strip))
}

// Project the five-token causal mask into a small stack of printing plates.
// The radius on the top plane encodes the actual masked attention weight.
function decoder(v){
  const mask=v?.mask??true
  const shade='#142a97',mint='#d2e0ff',wash='#789bff'
  const axes='matrix(.875 .452 -.875 .452 400 0)'
  function layer(y,c,front,side,ink,mode){
    const plane=path('M0 0H352V352H0Z',c)+
      repeat(4,i=>path(`M${(i+1)*70.4} 0V352M0 ${(i+1)*70.4}H352`,ink,1.5))+
      repeat(5,j=>repeat(5,k=>{
        const a=k*70.4+35.2,b=j*70.4+35.2
        if(mode===0){
          if(mask&&k>j)return path(`M${a-10} ${b-10}l20 20m0-20-20 20`,blue,3)
          return circle(a,b,(10+Math.sqrt(attention(j,mask)[k])*19).toFixed(2),j===v?.selection?red:blue)
        }
        if(mode===1)return rect(a-17,b-17,34,34,mask&&k>j?shade:paper,1)
        return repeat(5,n=>rect(a-23+n*10,b-18,5,36,ink))
      }))
    return group('translate(0 '+y+')',
      path('M92 159L400 318L708 159V188L400 348L92 188Z',side)+
      path('M92 159L400 318V348L92 188Z',front)+
      path('M92 159L400 318V348L92 188Z',pat)+
      group(axes,plane))
  }
  const guides=y=>group('translate(0 '+y+')',
    repeat(5,i=>dashed(`M${122+i*61.6} ${175+i*31.8}v156`,wash,1.9,'4 6')+
      dashed(`M${678-i*61.6} ${175+i*31.8}v156`,wash,1.9,'4 6')))
  return sheet('transformer',black,
    layer(406,wash,shade,paper,black,2)+guides(223),
    layer(231,blue,shade,wash,black,1)+guides(48),
    layer(56,paper,wash,blue,mint,0)+
    group('matrix(.875 .452 0 1 92 219)',text(10,0,'Q',17,paper,670))+
    group('matrix(.875 -.452 0 1 400 377)',text(319,1,'K',17,paper,670)))
}

// A deliberately fictional paper slip. The matching amount appears on the
// handset beneath it. This is a diagram, not a capture from a live payment app.
function payment(v){
  const item=claimCases[v?.selection??0]
  const amount=item.notice?.toLocaleString('en-US')??'—'
  const claimed=item.request[0].toLocaleString('en-US')
  const matched=matchClaim(item).winner>=0
  const mauve='#c7cafa',deep='#21205e', violet='#5246c8'
  const phone=group('rotate(12 410 421) translate(232 52)',
    rect(21,28,366,647,deep,54)+rect(11,17,365,649,black,53)+
    rect(4,5,364,651,black,53)+rect(10,9,351,639,paper,49)+
    rect(14,13,343,631,black,45)+rect(21,21,329,615,paper,38)+
    rect(366,88,10,50,black,5)+rect(366,170,10,88,black,5)+
    circle(184,43,9,black)+rect(116,610,137,7,black,4)+
    circle(184,162,89,blue)+circle(184,162,71,paper)+
    path(matched?'M140 158l31 32 58-62':'M145 162h78',blue,21)+
    text(184,318,amount,86,black,710,'middle')+
    text(184,364,'P K R',19,black,0,'middle'))
  const ring=repeat(21,i=>`<ellipse cx="0" cy="0" rx="103" ry="46" transform="rotate(${i*8.57})" fill="none" stroke="${paper}" stroke-width="1.5"/>`)
  const voucher=group('rotate(-14 407 576) translate(75 455)',
    rect(-7,10,657,252,deep)+rect(0,0,657,252,paper)+rect(8,8,641,236,blue)+
    rect(11,11,635,230,paper)+rect(15,15,627,222,blue)+
    repeat(22,i=>path(`M16 ${38+i*9}q165 -47 315 -3t310 -12`,sky,1.3))+
    rect(33,34,587,183,blue)+rect(33,34,587,183,pat)+
    group('translate(498 125)',ring+circle(0,0,48,indigo)+text(0,7,'PKR',31,paper,710,'middle'))+
    text(62,154,claimed,122,paper,750)+
    text(70,200,'P A Y B R I D G E',17,paper)+
    rect(602,15,12,222,paper)+repeat(9,i=>rect(602,18+i*25,12,10,blue))+
    path('M41 37h100M41 48h54',paper,5))
  return sheet('paybridge',mauve,phone,voucher)
}

function dotsMarkup(){
  return `<defs>${dots('ink-screen',black,5.8,1.42)}${dots('light-screen',paper,5.8,1.4)}${dots('blue-screen',blue,5.8,1.05)}</defs>`
}

// Make a self-contained plate for the visitor's exact run without an HTTP
// image dependency. The same drawing functions supply the main gallery.
export function runPlate(i,v){
  const plate=[receipt,film,decoder,payment][i](v).replace(/^<symbol [^>]*>/,'').replace(/<\/symbol>$/,'')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">${dotsMarkup()}${plate}</svg>`
}

export function editions(){
  return `<svg xmlns="http://www.w3.org/2000/svg">
    ${dotsMarkup()}
    ${receipt()}${film()}${decoder()}${payment()}
  </svg>`
}
