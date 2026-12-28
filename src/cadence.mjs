// An occasional long frame (loading, backgrounding or resuming a tab) isn't
// a reason to change the artwork. Recover detail more slowly than we shed it
// so a phone near the threshold doesn't alternate between two densities.
export function cadence(){
  let slow=0,fast=0,constrained=false
  return (ms,playing=true)=>{
    if(!playing||ms<=0||ms>320){slow=fast=0;return constrained}
    slow=ms>39?slow+1:Math.max(0,slow-1)
    fast=ms<26?fast+1:0
    if(slow>=4)constrained=true
    if(fast>=80)constrained=false
    return constrained
  }
}
