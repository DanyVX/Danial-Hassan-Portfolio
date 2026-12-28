import {icon} from './icons.mjs'

// The line numbers belong to the exact revisions in library-sources.json.
// Capture each engineering choice next to the code or report supporting it.
export const decisions={
  face:[
    ['Protocol',28,34,'The evaluation uses ten folds. Each one takes a turn as the test set, so one easy split cannot decide the score.'],
    ['Threshold',44,61,'A different threshold is fitted for each fold. Hold out the pairs you score to keep them out of threshold selection.'],
    ['Misses',36,43,'Detection failed for 19 of 6,000 pairs. I include those pairs in the headline accuracy to reflect what a user sees when a face is missed.']
  ],
  rag:[
    ['Prepare',3,10,'I clean and deduplicate source files before splitting them. Otherwise the same passage can take several places in a short result list.'],
    ['Rank',14,24,'BM25 covers exact terms. The vector index covers similar meaning. Combining their ranks avoids comparing two different scoring scales.'],
    ['Evaluate',34,43,'I measure retrieval and answer faithfulness separately. That tells me whether a bad answer began with the search or with the text generator.']
  ],
  reprice:[
    ['Offer',45,52,'An empty competitor list returns no target. Keeping the old price is safer than inventing an offer.'],
    ['Adjustment',54,60,'The rule can subtract a fixed amount or a percentage. The example above uses a fixed dollar amount so the change is easy to check.'],
    ['Limits',62,65,'The seller’s minimum and maximum are applied after the adjustment. That keeps a cheap competing offer from pulling the listing below its floor.']
  ],
  cart:[
    ['Signals',50,62,'A pick is only as confident as the weaker of the shelf and hand signals. I ignore repeated events that arrive inside the debounce window.'],
    ['Attribution',62,80,'An uncertain association goes to review. Applying it to the nearest shopper would turn a tracking error into a billing error.'],
    ['Ledger',81,106,'Each temporary track has a separate cart. A return cannot drive its quantity below zero, even if a pick was missed.']
  ],
  mlops:[
    ['Baseline',14,21,'A fixed seed makes the 50 trials repeatable. Two independent samples from the same distribution provide a check for false alarms.'],
    ['Shift',22,24,'I move the mean by one unit for the third sample. That gives the detector a controlled change to find.'],
    ['Report',25,38,'I record both the shift detection rate and the false alarm rate. An alert on every trial would score well on the first measure and fail the second.']
  ],
  inventory:[
    ['Validate',514,523,'Each movement needs a valid whole quantity. Removing stock also requires a reason so the change can be explained later.'],
    ['Recheck',524,535,'I read the current quantity again inside the lock. A menu can be stale by the time the user confirms a sale.'],
    ['Record',536,555,'The stock update and the transaction log are separate spreadsheet writes. I handle a failed log write explicitly. The lock only protects this running process.']
  ],
  serving:[
    ['Decode',69,81,'The handler distinguishes a model that is starting up from an invalid image. Retrying corrupt input would keep repeating the error.'],
    ['Batch',82,85,'A full queue returns HTTP 429 and a one-second retry hint. Bounding the queue limits how much work piles up in memory.'],
    ['Map back',86,103,'I subtract the padding and undo the resize before returning the boxes. The client can draw them directly on the original image.']
  ],
  listing:[
    ['Input',46,54,'The run copies a fixed number of synthetic records into a temporary directory. A previous run cannot change which rows are tested.'],
    ['Execute',55,64,'Four concurrent workers use SQLite state. Successful listings and failed records have separate outputs, so rejected rows remain inspectable.'],
    ['Measure',65,79,'The report ties counts and timing to the environment. It measures a deterministic baseline and makes no claim about the quality of a language model.']
  ],
  liveness:[
    ['Split',374,379,'A person stays in one split. A random frame split could make familiar faces look like evidence that the model detects replay attacks.'],
    ['Train',273,288,'Training and validation use different loaders. Only the training step receives the optimizer, keeping validation examples out of the weight update.'],
    ['Select',289,305,'I select the checkpoint by validation error and retain its threshold. The test set stays separate from that decision.']
  ],
  kyc:[
    ['Input',47,52,'Either side can be missing a field. I check whether both values exist before comparing them to avoid treating missing data as a disagreement.'],
    ['Format',53,57,'An invalid identifier becomes a reason for review. One malformed value should not interrupt the rest of the record checks.'],
    ['Name',58,64,'I fold case and collapse repeated spaces before comparing names. A difference raises a quality flag for a human to review.']
  ],
  portal:[
    ['Fields',29,44,'Both edits and new postings use the same validator. Rejecting unknown fields catches typos that would otherwise silently disappear.'],
    ['Count',45,49,'An opening requires a positive integer within the database range. Fractions and true or false values cannot stand in for a headcount.'],
    ['Save',125,140,'The endpoint returns field errors before opening a database connection. On success it reads the inserted row back and returns its location.']
  ]
}

export function archiveProof(id,source){
  const rows=decisions[id]
  return `<details class="archive-proof">
   <summary>Inspect the logic ${icon('plus',17)}</summary>
   <div class="source-steps" role="group" aria-label="Engineering decisions">
    ${rows.map(([title],idx)=>`<button type="button" data-phase-index="${idx}" aria-pressed="${idx===0}"><small>0${idx+1}</small>${title}</button>`).join('')}
   </div>
   <div aria-live="polite">${rows.map(([,from,to,decision],idx)=>`<div class="code-decision" ${idx?'hidden':''}>
      <p>${decision}</p>
      <a href="${source}#L${from}-L${to}" target="_blank" rel="noopener">View lines ${from}–${to} ${icon('arrow',14)}</a></div>`).join('')}</div>
  </details>`
}
