import refs from './revisions.json' with {type:'json'}
import {profile,lineView} from './profile.mjs'
import archive from './library-sources.json' with {type:'json'}

export const skills=[
  ['python','Python',0,'I use Python to reject bad supplier items and calculate a listing price that covers the fees.',50,49],
  ['pytorch','PyTorch',2,'I wrote the attention layer in PyTorch. A causal mask keeps future words out of each prediction.',50,7],
  ['postgresql','PostgreSQL',0,'Postgres lets workers take different jobs from a queue without claiming the same row.',80,23],
  ['kotlin','Kotlin',3,'I use Kotlin to match a payment to the oldest open claim and flag ambiguous matches.',87,58],
  ['git','Git','lab','Concord gives each worker a separate Git worktree at the same starting commit.',68,88],
  ['fastapi','FastAPI',1,'The FastAPI endpoint accepts a text query and returns moments from a local video index.',32,88],
  ['nextdotjs','Next.js',0,'The Next.js seller interface starts a listing job and follows its progress.',13,58],
  ['typescript','TypeScript',0,'My recovery code saves the job ID locally so a seller can return to a batch after closing a tab.',20,23],
  ['','Room',3,'The Android app stores notifications and pending claims in Room so they survive a process restart.',50,49],
  ['','WorkManager',3,'A periodic worker backs up the listener heartbeat. Its 15-minute minimum can still miss a short interruption.',50,49],
  ['','OpenCLIP',1,'An optional image encoder embeds frames for visual similarity search. It requires local weights.',50,49],
  ['','Whisper',1,'A local speech model creates timestamped transcripts that can be searched separately from the frames.',50,49],
  ['','FAISS',1,'The optional FAISS index accelerates vector search when a clip has many sampled frames.',50,49],
  ['','BPE',2,'The tokenizer merges frequently paired bytes into units that can represent less common words.',50,49],
  ['','RoPE',2,'The model can rotate queries and keys by position, including when decoding with a cached prefix.',50,49],
]
const list='listjet-api',video='video-understanding-search',trans='transformer-from-scratch',pay='pay-bridge',web='listjet-web'
const sources=[
  [list,'core/pricing.py#L124-L205'],
  [trans,'src/tfs/model/attention.py#L52-L104'],
  [list,'core/jobs.py#L53-L76'],
  [pay,'app/src/main/java/com/paybridge/domain/matching/MatchingEngine.kt#L35-L103'],
  ['Concord','concord/workspaces.py#L94-L110'],
  [video,'src/vsearch/api/app.py#L82-L112'],
  [web,'package.json#L5-L18'],
  [web,'lib/job-recovery.ts#L1-L23'],
  [pay,'README.md#L75-L79'],[pay,'README.md#L75-L87'],
  [video,'README.md#L44-L50'],[video,'README.md#L46-L51'],[video,'README.md#L46-L61'],
  [trans,'README.md#L19-L31'],[trans,'src/tfs/model/attention.py#L64-L68']
]
export function evidence(i){
  const [slug,file]=sources[i]
  return lineView(profile.github+'/'+slug+'/blob/'+(refs[slug]||archive.sources[slug].ref)+'/'+file)
}
export const disciplines={
  all:[0,1,2,3,4,5,6,7],
  software:[0,2,3,4,6,7,8,9],
  ai:[0,1,5,10,11,12,13,14]
}
export function relatedSkills(a,b){
  if(a===b)return false
  if(skills[a][2]===skills[b][2])return true
  const pair=[a,b]
  if(pair.includes(0))return pair.some(i=>[1,4,5,10,11,12,13,14].includes(i))
  if(pair.includes(4))return pair.some(i=>[3,7].includes(i))
  return pair.includes(5)&&pair.includes(2)
}
