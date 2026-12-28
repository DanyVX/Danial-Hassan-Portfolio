import {$,random} from './math.js'

// Short non-musical UI sounds. No microphone, audio downloads or autoplay.
export function sounds(){
  let audio, white, active=false, lastClick=-Infinity
  const trigger=$('.sound')
  if(!(window.AudioContext||window.webkitAudioContext)){
    trigger.hidden=true;trigger.style.display='none'
    return ()=>{}
  }
  function setup(){
    audio=new (window.AudioContext||window.webkitAudioContext)()
    white=audio.createBuffer(1,audio.sampleRate*1.5,audio.sampleRate)
    const data=white.getChannelData(0)
    const rng=random(2389)
    for(let i=0;i<data.length;i++)data[i]=rng()*2-1
  }
  function grain(start,end,volume,duration,attack,delay=0){
    const t=audio.currentTime+delay
    const src=audio.createBufferSource()
    const filter=audio.createBiquadFilter(),amp=audio.createGain()
    src.buffer=white
    filter.type='bandpass';filter.Q.value=2
    filter.frequency.setValueAtTime(start,t)
    filter.frequency.exponentialRampToValueAtTime(end,t+duration)
    amp.gain.setValueAtTime(.0001,t)
    amp.gain.exponentialRampToValueAtTime(volume,t+attack)
    amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
    src.connect(filter);filter.connect(amp);amp.connect(audio.destination)
    src.start(t);src.stop(t+duration+.015)
    src.onended=()=>{amp.disconnect();filter.disconnect();src.disconnect()}
  }
  function play(kind){
    if(!active||document.hidden||audio.state!=='running')return
    if(kind==='paper'){
      // Three short bursts of paper feed, timed to the travel of the print.
      for(const delay of [0,.4,.79]){
        grain(1440,360,.082,.18,.023,delay)
        grain(2850,840,.047,.083,.002,delay+.085)
      }
    }else if(kind==='warp'){
      grain(95,4740,.23,1.16,.36)
      grain(460,50,.5,1.12,.095)
    }else if(kind==='swish'){
      grain(1800,85,.17,.48,.073)
    }else if(kind==='step'){
      grain(3750,160,.12,.14,.003)
      grain(340,170,.15,.2,.04)
    }else if(audio.currentTime-lastClick>.062){
      lastClick=audio.currentTime
      grain(kind==='pin'?7200:4640,140,.102,.094,.002)
    }
  }
  trigger.addEventListener('click',async()=>{
    try{
      if(!audio)setup()
      if(!active&&audio.state!=='running')await audio.resume()
      active=!active
      if(active)play('step')
      else await audio.suspend()
    }catch{active=false}
    trigger.setAttribute('aria-pressed',String(active))
    $('.sound-title').textContent=active?'Sound on':'Sound off'
  })
  document.addEventListener('pointerover',e=>{
    const a=e.target.closest('a,button')
    if(a&&!a.contains(e.relatedTarget)&&e.pointerType==='mouse')play('hover')
  })
  return play
}
