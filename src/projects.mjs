export const projects = [
  {
    id:'listjet', name:'ListJet', type:'E-commerce automation', color:'#92afff', repo:'listjet-api',
    source:'core/pricing.py', stack:['Python','FastAPI','PostgreSQL','Next.js'],
    line:'From supplier inventory to a priced eBay upload.',
    story:'A seller can queue a batch and close the tab. A Python worker picks up the job, checks supplier listings and prices each item before it exports a bulk upload and a tracking sheet.',
    choice:'I moved long batches off the web request. Each worker claims a queued job in Postgres, so another worker can take the next one without waiting on the same row.',
    limit:'The example uses the formula pricing option. Fees are sample settings and no listing is submitted.',
    flow:['Supplier cost','Fee stack','Listing price'], flowDetails:['Start with a supplier price for the item.','Account for marketplace and optional promotion fees.','Export the calculated price for a bulk upload.'], art:'Rolled ListJet receipt with a $35.44 total'
  },
  {
    id:'video', name:'Video Search', type:'Multimodal retrieval', color:'#ff9c7a', repo:'video-understanding-search',
    source:'src/vsearch/retrieve/fusion.py',stack:['Python','OpenCLIP','Whisper','FAISS'],
    line:'Search for a moment inside a video.',
    story:'A phrase can describe something on screen, something someone says, or both. I index the frames and speech separately and return timestamps so you can jump to the relevant moment.',
    choice:'Image similarity and transcript scores use different scales. I combine ranks in two-second time bins and redistribute the weights if one channel has no hits.',
    limit:'The example starts with three synthetic search results. The full local project runs the models. Real-video accuracy is still unmeasured.',
    flow:['Frame + speech','Rank fusion','Timecode'], flowDetails:['Index video frames and speech transcripts separately.','Combine channel ranks in two-second time bins.','Return ranked moments with timestamps for playback.'],art:'Volcano on a strip of 35 mm film'
  },
  {
    id:'transformer',name:'Transformer',type:'Language modelling',color:'#9fbaff',repo:'transformer-from-scratch',
    source:'src/tfs/model/attention.py',stack:['Python','PyTorch','BPE','RoPE'],
    line:'A decoder and tokenizer, built from first principles.',
    story:'I built a GPT-style decoder in PyTorch, from byte-level tokenization to the key–value cache. The small CPU configuration makes it possible to inspect individual training steps.',
    choice:'With a cache, the first token in a new batch may be far into a sentence. The attention mask uses absolute positions so every query can reach the right part of its history.',
    limit:'The example uses fixed two-dimensional vectors for one attention head. It illustrates the masking math, without pretrained weights.',
    flow:['Query × keys','Causal mask','Attention'], flowDetails:['Compare each query with the keys using scaled dot products.','Hide future positions before applying softmax.','Weight the values using the resulting attention scores.'],art:'Three layers of a five-token attention mask'
  },
  {
    id:'paybridge',name:'PayBridge',type:'Android prototype',color:'#c7cafa',repo:'pay-bridge',
    source:'app/src/main/java/com/paybridge/domain/matching/MatchingEngine.kt',stack:['Kotlin','Android','Room','WorkManager'],
    line:'A second look at a payment screenshot.',
    story:'A customer shows a screenshot. What did the shopkeeper’s own phone see? This Android prototype matches a pending claim to an incoming record on the merchant’s device.',
    choice:'Two customers can owe the same amount. The oldest eligible claim gets the match and an ambiguity flag. If several claims are open and the amount is wrong, the engine leaves them unresolved.',
    limit:'The provider parsers are unfinished. The matcher accepts simulated records here. It cannot verify real payments.',
    flow:['Open claims','Exact match','Claim status'], flowDetails:['Keep the merchant’s pending payment claims on the device.','Compare provider, amount and time window.','Record a match, ambiguity or unresolved state.'],art:'A PKR 1,200 test record paired with the same amount on a phone'
  }
]
