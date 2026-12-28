// The comparison, saved run and image exporter use the same local models as
// the four live demonstrations. Only inputs are saved. Always recompute results.
import {usd,processListing,conditions,searches,fusion,sentence,attention,claimCases,matchClaim} from './models.mjs'

export const initialRuns=[
  {selection:0,cost:25,margin:15,ads:0},
  {selection:0,visual:65,silent:false},
  {selection:2,mask:true},
  {selection:1}
]
const range=(min,max)=>v=>Number.isInteger(v)&&v>=min&&v<=max
const toggle=v=>typeof v==='boolean'
const schema=[
  {selection:range(0,conditions.length-1),cost:range(5,150),margin:range(0,45),ads:range(0,15)},
  {selection:range(0,searches.length-1),visual:range(0,100),silent:toggle},
  {selection:range(0,sentence.length-1),mask:toggle},
  {selection:range(0,claimCases.length-1)}
]
export function parseRun(index,raw){
  if(!schema[index]||typeof raw!=='string'||raw.length>255)return null
  try{
    const data=JSON.parse(raw)
    const rules=Object.entries(schema[index])
    if(!data||Array.isArray(data)||Object.keys(data).length!==rules.length)return null
    return rules.every(([k,valid])=>Object.hasOwn(data,k)&&valid(data[k]))?data:null
  }catch{return null}
}
const percent=x=>x+'%'
const money=x=>x.toLocaleString('en-US')
export function describeRun(index,v){
  if(index===0){
    const r=processListing(v.cost,v.margin,v.ads,v.selection)
    const inputs=[['Item',conditions[v.selection].label],['Cost',usd(v.cost)],['Margin',percent(v.margin)],['Ad fee',percent(v.ads)]]
    if(!r.accepted)return {label:'Listing',value:'Skipped',caption:r.text,summary:'Skipped · '+r.label,inputs}
    const b=r.bill
    return {label:'Suggested price',value:usd(b.price),summary:usd(b.price),inputs,
      caption:usd(b.profit)+' profit after supplier cost and '+usd(b.fee+b.promotion)+' in fees.',
      distribution:[v.cost,b.fee+b.promotion,Math.max(b.profit,0)]}
  }
  if(index===1){
    const order=fusion(v.visual,v.silent,v.selection),winner=order[0]
    const value=winner?'00:'+winner.time:'No match'
    const mix=!winner?'None':v.silent||v.visual===100?'Image only':v.visual===0?'Speech only':v.visual+' / '+(100-v.visual)
    const inputs=[['Query',searches[v.selection].text],['Image slider',percent(v.visual)],['Speech',v.silent?'Off':'On'],['Image / audio',mix]]
    return {label:'First match',value,inputs,summary:winner?value+' · '+winner.name:'No active channel',
      caption:winner?'“'+winner.name+'” ranks first with a score of '+winner.score.toFixed(5)+'.':'Both channels have zero weight. There are no ranked moments.',
      distribution:order.map(item=>item.time)}
  }
  if(index===2){
    const weights=attention(v.selection,v.mask)
    const peak=Math.max(...weights),from=sentence[v.selection],to=sentence[weights.indexOf(peak)]
    const inputs=[['Query word',from],['Causal mask',v.mask?'On':'Off']]
    return {label:'Strongest attention',value:from+' → '+to,summary:'“'+from+'” → “'+to+'”',inputs,
      caption:'“'+to+'” gets '+percent(Math.round(peak*100))+' of the attention across '+(v.mask?v.selection+1:sentence.length)+' visible '+(v.mask&&v.selection===0?'word.':'words.'),distribution:weights}
  }
  const item=claimCases[v.selection],res=matchClaim(item)
  const inputs=[['Test',item.label],['Claims',item.request.map(money).join(' + ')],['Notification',item.notice?money(item.notice):'None'],['Listener',item.missed?'Offline':'Online']]
  return {label:'Claim decision',value:res.label,summary:res.label,inputs,caption:res.reason,
    distribution:item.request.map((_,i)=>res.consumed===i?(res.winner===i?1:-1):0)}
}
