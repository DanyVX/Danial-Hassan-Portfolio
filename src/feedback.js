// A native dialog temporarily removes the page behind it from the accessibility
// tree. A populated live region can be read as new content when the dialog closes.
// Keep the visible results readable and announce only changes the visitor made.
export function feedback(panel){
  const note=document.createElement('span')
  note.className='sr change-note'
  note.setAttribute('role','status')
  note.setAttribute('aria-atomic','true')
  panel.append(note)

  let pending,expiry
  function clear(){
    clearTimeout(pending)
    clearTimeout(expiry)
    if(note.textContent)note.textContent=''
  }
  panel.addEventListener('focusout',event=>{
    if(!panel.contains(event.relatedTarget))clear()
  })
  return message=>{
    clearTimeout(pending)
    clearTimeout(expiry)
    // During a scrub, speak the settled result after the native slider value.
    pending=setTimeout(()=>{
      if(!note.isConnected||document.hidden)return
      note.textContent=message
      expiry=setTimeout(clear,4800)
    },160)
  }
}
