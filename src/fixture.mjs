import passed from '../public/evidence/compatible.json' with {type:'json'}
import stopped from '../public/evidence/incompatible.json' with {type:'json'}

// This state machine mirrors the two disposable examples from Concord alpha.
// There is no shell, repository or network client in the browser simulation.
export const fixtures = {compatible:passed,incompatible:stopped}
export const names = ['Base','Backend','Frontend','Candidate','Contract','Review']
export const steps = ['Start','Plan','Workers','Scopes','Combine','Check','Review']

export function evaluate(kind,step){
  const data=fixtures[kind]
  if(!data)throw Error('Unknown fixture')
  const expected='v1'
  const writes=['v1',kind==='incompatible'?'wrong':'v1']
  const passes=writes.every(output=>output===expected)
  const stage=Math.max(0,Math.min(step,passes?6:5))
  const approval=stage===5&&passes
  const published=stage===6&&passes
  const fail=stage===5&&!passes
  const done=published||fail
  const values=[
    stage>0?data.fixture_base.slice(0,7):'main',
    stage>1?writes[0]:'pending',
    stage>1?writes[1]:'pending',
    stage>=4?'combined':'waiting',
    stage>=5?(passes?'passed':'failed'):'format v1',
    published?'created':approval?'approve':fail?'blocked':'waiting'
  ]
  const narrative=[
    ['Will the changes work together?', 'Two workers change different files. A clean merge can still break the build. Inspect a node or run both changes together.'],
    ['Pin the plan', 'The plan records the base commit, allowed paths and checks. The scripted run starts after comparing its fingerprint with the approved plan.'],
    ['Split into worktrees', `The backend writes “v1”. The frontend writes “${writes[1]}”. Each worker has its own Git worktree and a separate directory to edit.`],
    ['Both scope checks pass','Each worker touched only its assigned directory. Scope checks tell us which files changed. The format still needs testing.'],
    ['Combine the edits','The integrator applies both changes in worker ID order to a detached candidate. The two files merge cleanly. The original branch stays put.'],
    passes?['Ready for review',`The pinned check passed. Approve the exact tested commit ${data.candidate_commit?.slice(0,7)} to create a simulated local review branch.`]:
      ['Check failed', 'The frontend wrote “wrong”. The pinned check expected “v1” in both files. Concord blocks the review branch and leaves main unchanged.'],
    ['Review branch created','The simulated concord-review/demo branch points to the tested commit. Nothing was pushed, merged into main or accepted on anyone’s behalf.']
  ][stage]
  return {kind,stage,values,writes,expected,passes,approval,published,done,fail,title:narrative[0],text:narrative[1],
    lit:[true,stage>=2,stage>=2,stage>=4,stage>=5,published],
    pending:!done&&!approval}
}

// The file names, starting contents and scope rules are from concord/demo.py.
// Use the simulated stage to distinguish a planned edit from a completed one.
export function inspectNode(index,state){
  const {kind,stage,writes,expected,fail,approval,published}=state
  const data=fixtures[kind]
  switch(index){
    case 0:
      return ['Pinned base', data.fixture_base.slice(0,7),
        'Both worktrees start at this commit. The plan pins the allowed paths, contract and check before either worker starts.']
    case 1:
    case 2:{
      const dir=index===1?'backend':'frontend'
      const scoped=stage>=3
      const value=stage>=2?writes[index-1]:'pending'
      return [dir+'/format.txt', value,
        'This worker may edit only '+dir+'/. '+(scoped?'The path passed its scope check. The contents still need a separate test.':stage>=2?'The edit is ready for a scope check.':'The file starts with “pending”. The worker will replace it with “'+writes[index-1]+'”.')]
    }
    case 3:
      return ['Integration candidate',stage<4?'Waiting':data.candidate_commit?.slice(0,7)||'Combined',
        'Concord applies both edits to a detached candidate. They touch different files, so Git can combine them even when their formats disagree.']
    case 4:
      return ['contract.json', 'format = '+expected,
        'acceptance.py reads both format.txt files and requires each to contain “'+expected+'” with a newline. '+(stage<5?'The combined check has yet to run.':fail?'The frontend value fails this check.':published?'Both values passed. Approval created a local review branch.':'Both values passed. Publication still requires approval.')]
    case 5:
      return ['concord-review/demo',published?'Local only':fail?'Blocked':approval?'Awaiting approval':'Waiting',
        published?'The simulated branch points to the tested commit. No push or change to main occurred.':fail?'Verification failed. There is no review branch to approve.':'Passing the check allows a separate approval for the tested commit. Creating a review branch does not merge it into main.']
    default:throw Error('Unknown node')
  }
}
