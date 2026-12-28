// Small deterministic examples. The full projects and exact source revisions
// are linked next to the controls. None of the inputs leave the browser.
export const usd = value => '$'+value.toFixed(2)
// Round like Python round(value, 2), including exactly representable half cents.
function cents(value){
  if(Number.isInteger(value*8)&&Math.abs(value*100)%1===.5){
    return (Math.floor(value*100)+Math.abs(Math.floor(value*100)%2))/100
  }
  return Number(value.toFixed(2))
}
export function listing(cost,margin,ads=0){
  const rate=.136, fixed=.30
  const remaining=1-rate-ads/100-margin/100
  if(cost<=0||remaining<=0||!Number.isFinite(cost+margin+ads))return {error:'No positive price covers these fees.'}
  // Formula mode with no supplier tax and no financing deduction.
  const price=Math.ceil((cost+fixed)/remaining*100)/100
  if(price>10*cost||price<.99)return {error:'Price outside the calculator limits.'}
  const fee=cents(price*rate+fixed)
  const promotion=cents(price*(ads/100))
  const profit=cents(price-fee-promotion-cost)
  return {price,fee,promotion,cost,margin,ads,profit,remaining}
}

// Three different synthetic two-second bins for a single local video.
// The small data set is already ranked within each channel, starting at 1.
export const moments=[
  {time:12,name:'The volcano in frame',visual:1,speech:3},
  {time:26,name:'Lava and narration',visual:2,speech:2},
  {time:44,name:'The guide speaking',visual:3,speech:1}
]
export const searches=[
  {text:'Volcano erupting',frames:[[1,3],[2,2],[3,1]]},
  {text:'Lava flow',frames:[[2,3],[1,1],[3,2]]},
  {text:'Guide explaining',frames:[[3,2],[2,3],[1,1]]}
]
export function fusion(vision,silent=false,query=0){
  const a=silent?0:100-vision, v=vision,total=a+v
  if(total<=0)return []
  return moments.map((moment,i)=>{
    const [visual,speechRank]=searches[query].frames[i]
    const m={...moment,visual,speech:speechRank}
    const image=v/total/(60+m.visual), speech=a/total/(60+m.speech)
    return {...m,image,audio:speech,score:image+speech}
  }).sort((x,y)=>y.score-x.score||x.time-y.time)
}

export const sentence=['I','write','code','that','learns']
export const keys=[[1.2,.2],[.1,1.2],[1.3,.9],[.6,-.4],[-.5,1.6]]
export const queries=[[.1,.5],[1.15,-.09],[.2,1.6],[1.46,.78],[-.22,1.47]]
export function attention(row,mask=true){
  const q=queries[row]
  const logits=keys.map(([a,b],i)=>mask&&i>row?-Infinity:(a*q[0]+b*q[1])/Math.sqrt(2))
  const peak=Math.max(...logits)
  const weights=logits.map(v=>Math.exp(v-peak))
  const sum=weights.reduce((a,b)=>a+b,0)
  return weights.map(v=>v/sum)
}

export const claimCases=[
  {label:'One claim',request:[1200],notice:1200},
  {label:'Two equal',request:[1200,1200],notice:1200},
  {label:'Wrong amount',request:[1200],notice:1000},
  {label:'Ambiguous',request:[1200,900],notice:1000},
  {label:'Listener off',request:[1200],notice:null,missed:true},
  {label:'Timeout',request:[1200],notice:null,missed:false},
]
// All sample claims have the same provider. Arrivals are within the time window.
// A null notification instead advances the example to the timeout sweep.
export function matchClaim({request,notice,missed}){
  const hits=request.map((n,i)=>n===notice?i:-1).filter(i=>i!==-1)
  if(notice==null)return {label:missed?'Could not verify':'Timed out',reason:missed?'The listener was offline during the window. A notification may have been missed.':'The listener stayed online for the entire window. No matching record arrived.',winner:-1}
  if(hits.length)return {consumed:hits[0],label:hits.length>1?'Received · ambiguous':'Received',reason:hits.length>1?'Two claims match exactly. The oldest takes the record and carries an ambiguity flag. The second claim stays open.':'One claim matches the amount, provider and time window. The engine consumes this notification once.',winner:hits[0]}
  if(request.length===1)return {label:'Mismatch',reason:'Only one claim is in scope. The engine records the amount mismatch against it and consumes the notification.',winner:-1,consumed:0}
  return {label:'Both pending',reason:'The amount matches neither claim. The engine cannot identify which one to mark as a mismatch.',winner:-1}
}

export const conditions=[
  {label:'Valid item',stage:6,text:'Ready for export. Both CSVs would include this listing.'},
  {label:'No image',stage:1,text:'This supplier item has no photo. Validation stops the listing before pricing.'},
  {label:'Weak match',stage:2,text:'The sample description does not match the search closely enough. Confidence filtering removes the item.'},
  {label:'Duplicate',stage:3,text:'The account registry already contains this supplier item. This batch skips it.'}
]
export function processListing(cost,margin,ads,condition=0){
  const route=conditions[condition]??conditions[0]
  if(route.stage!==6)return {...route,accepted:false}
  const bill=listing(cost,margin,ads)
  if(bill.error)return {stage:4,text:bill.error,accepted:false}
  return {...route,accepted:true,bill}
}
