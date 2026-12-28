import {archiveProof} from './archive-proof.mjs'
// The second index keeps the four full case studies at the top of Work.
// Only aggregate counts from the published verification report are used here.
import sourceData from './library-sources.json' with {type:'json'}
import {profile,lineView} from './profile.mjs'
import {icon} from './icons.mjs'
const {sources,folds}=sourceData
export const groups=['All','Computer vision','ML systems','Applications']
export const library=[
  {
    id:'face',group:1,repo:'face-recognition-pipeline',name:'Face verification',
    tools:'Python · LFW',title:'How often did it get a pair wrong?',
    body:'I tested whether two photos show the same person. For each fold I chose the threshold on the other nine, then counted missed detections as errors.',
    prompt:'Errors by fold · Select a bar',
    note:'Recorded Labeled Faces in the Wild benchmark. This score applies to the pairs in that dataset.',
  },
  {
    id:'rag',group:2,repo:'rag-with-evals',name:'Retrieval with evaluations',
    tools:'BM25 · FAISS',title:'Did the search find the right passages?',
    body:'I compare keyword search, vector search and a hybrid of both. I measure retrieval separately so a fluent answer can’t hide a missing source.',
    prompt:'Two relevant passages at ranks 2 and 5', choices:['Top 1','Top 3','Top 5','Top 10'],
    note:'Illustrative recall calculation. The human-reviewed benchmark is still in progress.',
  },
  {
    id:'reprice',group:3,repo:'ebay-automation-bot',name:'eBay repricing',
    tools:'TypeScript · Next.js',title:'How low should a price go?',
    body:'I built an inventory dashboard around the eBay Sell API. This rule undercuts the lowest competing offer by $1 and respects the seller’s price limits.',
    prompt:'Lowest competing offer',note:'Sample rule with a $15 floor and a $32 ceiling. Moving the slider has no effect on a live listing.',
  },
  {
    id:'cart',group:1,repo:'cashierless-retail-tracker',name:'Cashierless retail tracker',
    tools:'Python · Computer vision',title:'Was that really a pick?',
    body:'In a mock shop, a shelf change and a nearby hand are two different signals. I send uncertain events for review and keep a separate cart for each temporary session.',
    prompt:'One shelf, one item type, one session',choices:['Pick','Return','Unclear pick','Reset'],
    note:'Simulated events spaced beyond the debounce interval. The prototype uses temporary track IDs and takes no payments.',
  },
  {
    id:'mlops',group:2,repo:'ml-platform-starter',name:'ML serving platform',
    tools:'MLflow · FastAPI',title:'When should a drift alarm sound?',
    body:'I connected training, model registration, rollout and monitoring on one machine. The drift experiment compares each reference sample with an unchanged sample and one with a shifted mean.',
    prompt:'Suppose the detector flags this input',choices:['Same distribution','Shifted by +1'],
    note:'Illustration of how the experiment scores an alert. The script uses 50 trials with synthetic data.',
  },
  {
    id:'inventory',group:3,repo:'madina-stock-bot',name:'Inventory manager',
    tools:'Telegram · Google Sheets',title:'What if two people sell the last item?',
    body:'I built a Telegram workflow for stock, sales and customer credit. The bot re-reads the quantity under a lock before recording a change, even if the menu showed more stock.',
    prompt:'Try a sale with 4 units left',choices:['Sell 1','Sell 3','Sell 5'],
    note:'Each example starts with the same fictional stock. It never contacts a shop or a spreadsheet.',
  },
  {
    id:'serving',group:1,repo:'realtime-cv-',name:'Vision inference API',
    tools:'ONNX · FastAPI',title:'What does a busy server tell a client?',
    body:'I put a bounded batch queue in front of an object detector. The API distinguishes a model that is still loading from a full queue and an unreadable image.',
    prompt:'Simulate a detection request',choices:['Loading','Bad image','Queue full','Ready'],
    note:'A walkthrough of the HTTP handlers. No model runs in this page and no latency result is claimed.',
  },
  {
    id:'listing',group:2,repo:'ebay-listing-llm-pipeline',name:'Listing evaluation pipeline',
    tools:'Python · SQLite',title:'Can a batch be checked offline?',
    body:'Separate from ListJet, I built a repeatable test for synthetic supplier records. It uses a temporary database to track work and separates rejected records from the exported listings.',
    prompt:'Inspect the offline run',choices:['Input','Process','Report'],
    note:'The deterministic baseline measures the pipeline. A model-quality comparison still needs real evaluation runs.',
  },
  {
    id:'liveness',group:1,repo:'liveness_detection',name:'Liveness detection',
    tools:'Python · CNN',title:'Can the test recognise a familiar face?',
    body:'A random frame split can put the same person in training and testing. I kept identities separate so the evaluation asks whether a classifier can spot a replay on an unseen subject.',
    prompt:'Compare two ways to divide a dataset',choices:['By frame','By subject'],
    note:'Illustrative subject IDs. I tested the pipeline with synthetic fixtures. Real-data evaluation is pending.',
  },
  {
    id:'kyc',group:3,repo:'kyc-verification',name:'Identity checks',
    tools:'Python · Validation',title:'Do the two sides agree?',
    body:'I built an offline document review workflow using synthetic cards. One rule compares names after trimming whitespace and ignoring differences in letter case.',
    prompt:'Compare a fictional name with “Ari Khan”',choices:['ARI KHAN','Ari   Khan','Ari Ali'],
    note:'One name-consistency rule only. The synthetic demo cannot establish a person’s identity.',
  },
  {
    id:'portal',group:3,repo:'research-opportunity-portal',name:'Research opportunities',
    tools:'Flask · MySQL',title:'What makes a valid opening?',
    body:'I built a university project board where people can post, edit, close and reopen research opportunities. The API validates the entire record before it writes to MySQL.',
    prompt:'Test the number of open positions',choices:['0 positions','2 positions','2.5 positions'],
    note:'One validation rule from the Flask service. Other required fields are assumed valid.',
  },
]

export function priceRule(lowest){
  return Math.round(Math.max(15,Math.min(32,lowest-1))*100)/100
}
export function cartChange(count,action){
  if(action===3)return [0,'Cart cleared.']
  if(action===2)return [count,'Low confidence. The event goes to review.']
  if(action===1&&count===0)return [count,'Nothing to return. The event goes to review.']
  return [count+(action===0?1:-1),action===0?'Pick added to this session.':'Return applied to this session.']
}
export function foldStats(index){
  const entries=index===-1?folds:[folds[index]]
  const sum=field=>entries.reduce((a,b)=>a+b[field],0)
  const pairs=sum('pairs'),errors=sum('errors')
  return {pairs,errors,missed:sum('detectionFailures'),accuracy:((1-errors/pairs)*100).toFixed(2)}
}
export function outcome(id,i){
  switch(id){
    case 'rag':{
      const top=[1,3,5,10][i]
      const found=[2,5].filter(rank=>rank<=top).length
      return [found*50+'% recall',found+' of 2 relevant passages in the first '+top+' results.']
    }
    case 'mlops':return i===0?['False alarm','The inputs have the same distribution. The alert counts against the detector.']:['Shift detected','The shifted sample was flagged. This counts toward the detection rate.']
    case 'inventory':{
      const qty=[1,3,5][i]
      return qty>4?['Sale blocked','Only 4 units are available. The quantity stays at 4.']:[(4-qty)+' left','The sale removes '+qty+' of the 4 available units.']
    }
    case 'serving':return [
      ['503','The model is not ready to serve detections.'],
      ['400','The uploaded image failed decoding or size checks.'],
      ['429','The queue is full. The response asks the client to retry in one second.'],
      ['200','The handler maps detections back to the original image coordinates.']
    ][i]
    case 'listing':return [
      ['JSONL','Read the requested rows from the synthetic evaluation file.'],
      ['4 workers','Run the batch with concurrency set to four and keep checkpoint state in SQLite.'],
      ['Run report','Record successes, warnings, failures, elapsed time and the software environment.']
    ][i]
    case 'liveness':return i===0?['Overlap','Subject B appears in training (A, B) and in testing (B, C).']:['No overlap','Training uses A and B. Testing uses C and D.']
    case 'kyc':{
      const value=library.find(row=>row.id===id).choices[i]
      const same=value.trim().toLowerCase().replace(/\s+/g,' ')==='ari khan'
      return same?['Consistent','The two normalized names agree. Other checks still apply.']:['Quality flag','The normalized names differ. The record needs another look.']
    }
    case 'portal':{
      const n=[0,2,2.5][i]
      return Number.isInteger(n)&&n>=1?['Valid count','Two available positions pass the integer check.']:['Invalid count','The number of positions must be a positive whole number.']
    }
    default:throw Error('Unknown example')
  }
}
const tab=(name,i)=>`<button type="button" data-group="${i}" aria-pressed="${i===0}">${name}<sup>${i?library.filter(p=>p.group===i).length:library.length}</sup></button>`
function entry(p,i){
  return `<button type="button" class="record" data-record="${p.id}" aria-controls="archive-preview" aria-pressed="${i===0}">
    <span class="seq mono">${String(i+5).padStart(2,'0')}</span><span>${p.name}</span>${icon('right',20)}
  </button>`
}
export function catalogue(){
  return `<section class="catalogue" id="archive" aria-labelledby="archive-title">
    <div class="catalogue-top"><h3 id="archive-title">Project archive<span>.</span></h3>
      <a href="${profile.github}?tab=repositories" class="quiet-link" target="_blank" rel="noopener">${icon('github',18)} GitHub ${icon('arrow',16)}</a>
    </div>
    <div class="filters" role="group" aria-label="Filter projects">${groups.map(tab).join('')}</div>
    <div class="collection">
      <div class="records">${library.map(entry).join('')}</div>
      <article id="archive-preview" aria-labelledby="record-name"></article>
    </div>
  </section>`
}
function interactive(p){
  if(p.id==='face')return `<div class="folds" role="group" aria-label="Verification errors by fold">${folds.map((fold,i)=>`<button class="fold" type="button" data-pick="${i}" aria-label="Fold ${i+1}, ${fold.errors} errors" aria-pressed="false"><i style="--height:${Math.max(2,fold.errors*10)}%"></i><span>${i+1}</span></button>`).join('')}</div>`
  if(p.id==='reprice')return `<div class="rule"><label for="offer">Competitor price</label><output for="offer">$24</output><input type="range" id="offer" min="8" max="42" value="24"></div>`
  return `<div class="options">${p.choices.map((choice,i)=>`<button type="button" data-pick="${i}">${choice}</button>`).join('')}</div>`
}
export function article(p){
  const {ref,file}=sources[p.repo]
  const url=profile.github+'/'+p.repo
  return `<span class="byline mono">${p.tools}</span>
    <h4 id="record-name">${p.name}</h4>
    <p class="record-body">${p.body}</p>
    <div class="sample" role="group" aria-label="${p.title}">
      <p class="prompt">${p.prompt}</p>
      ${interactive(p)}
      <div class="sample-result" role="status" aria-atomic="true"><strong></strong><span></span></div>
    </div>
    <p class="record-note">${p.note}</p>
    ${archiveProof(p.id,lineView(url+'/blob/'+ref+'/'+file))}
    <div class="record-links">
      <a class="quiet-link" href="${url}/blob/${ref}/${file}" target="_blank" rel="noopener">${p.id==='face'?'Benchmark data':p.id==='rag'?'Architecture':'Implementation'} ${icon('arrow',16)}</a>
      <a class="quiet-link" href="${url}" target="_blank" rel="noopener">Repository ${icon('arrow',16)}</a>
    </div>`
}
