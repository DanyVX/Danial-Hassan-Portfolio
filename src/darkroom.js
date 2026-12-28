import {$,$$,clamp,smooth,fitCanvas,random,mix} from './math.js'

function samples(image){
  const s=document.createElement('canvas')
  const size=s.width=s.height=144
  const g=s.getContext('2d',{willReadFrequently:true})
  g.drawImage(image,0,0,size,size)
  const data=g.getImageData(0,0,size,size).data
  const color=(x,y)=>{
    const i=clamp(Math.floor(y*size),0,size-1)*size+clamp(Math.floor(x*size),0,size-1)
    return data[i*4]/255
  }
  return color
}
function logo(){
  const s=document.createElement('canvas')
  s.width=154;s.height=80
  const g=s.getContext('2d',{willReadFrequently:true})
  g.scale(2,2)
  for(const path of $$('.identity .mark path'))g.fill(new Path2D(path.getAttribute('d')),'evenodd')
  const data=g.getImageData(0,0,154,80).data
  return (x,y)=>x>=0&&x<1&&y>=0&&y<1&&data[(Math.floor(y*80)*154+Math.floor(x*154))*4+3]>75
}

const alphabet='01<>:()+/{}*·= DHmain.v1'
function typeAtlas(size){
  const sheet=document.createElement('canvas')
  const cell=size*2
  sheet.width=alphabet.length*cell;sheet.height=cell*2
  const g=sheet.getContext('2d')
  g.textAlign='center';g.textBaseline='middle'
  g.font='500 '+(cell*.95)+'px Plex, monospace'
  for(const [i,ch] of [...alphabet].entries()){
    g.fillStyle='#f6f6f8'
    g.fillText(ch,cell*(i+.5),cell*.5)
    g.fillStyle='#91aeff'
    g.fillText(ch,cell*(i+.5),cell*1.5)
  }
  return (ctx,x,y,i,blue=false)=>ctx.drawImage(sheet,i*cell,blue?cell:0,cell,cell,x-size*.5,y-size*.5,size,size)
}

// A single source image supplies all four states: photographic, stippled,
// glyphs and the illuminated reveal. The print stays usable on its own.
function proof(photo,button,app){
  const canvas=$('.print-surface',button),name=$('.portrait-label span',button)
  let color=null,printing=false,ascii=false,painted=false
  function paint(){
    if(!color||(!printing&&!ascii))return
    if(painted===(ascii?'characters':'dots'))return
    painted=ascii?'characters':'dots'
    const m=ascii?86:139
    const size=ascii?12:7,w=size*m
    const ctx=fitCanvas(canvas,w,w)
    ctx.fillStyle=ascii?'#0a101b':'#f7f7f4';ctx.fillRect(0,0,w,w)
    ctx.fillStyle=ascii?'#c3d1ff':'#10121a'
    ctx.textBaseline='middle';ctx.textAlign='center';ctx.font='500 13px Plex, monospace'
    const symbols=' ./:=+oi08DH#'
    for(let j=0;j<m;j++)for(let i=0;i<m;i++){
      const x=i+(j%2&&!ascii?.85:.5),y=j+.5
      const light=color(x/m,y/m)
      if(ascii){
        ctx.fillText(symbols[clamp(Math.round((light**.72)*15),0,12)],x*size,y*size)
      }else{
        const radius=clamp((1-light**.8)*.85,.08,.78)*size
        ctx.beginPath();ctx.arc(x*size,y*size,radius,0,Math.PI*2);ctx.fill()
      }
    }
  }
  button.addEventListener('click',()=>{
    printing=!printing
    button.setAttribute('aria-pressed',String(printing))
    button.setAttribute('aria-label',printing?'Show the photograph':'Dot print of my portrait')
    name.textContent=printing?'Photo':'Dot print'
    paint()
    app.sfx('pin')
    app.refresh()
  })
  const inspect=on=>{if(on===ascii)return;ascii=on;paint()}
  return {prepare(light){color=light;paint()},inspect}
}

export function darkroom(app){
  const section=$('.portrait-take'),stage=$('.exposure'),canvas=$('.transmission')
  const photo=$('.portrait img'),button=$('.portrait'),copy=$('.bio')
  const words=$$('.person-line span'),quote=$('.person-line')
  const picture=proof(photo,button,app)
  let topMask
  const lab=$('.lab-experiments')
  let w,h,g,stamp,box,size,cell,col,row,columns,origin,lead,light,prev=-2,dirty=true
  let oldPhase=-1,trim=[]
  function onPhoto(){
    light=samples(photo)
    picture.prepare(light)
    dirty=true;app.refresh()
  }
  function unavailable(){
    button.disabled=true;button.classList.add('no-proof')
    button.setAttribute('aria-label','Portrait unavailable')
    if(!button.querySelector('.mark'))button.append($('.identity .mark').cloneNode(true))
  }
  if(photo.complete&&photo.naturalWidth)onPhoto()
  else if(photo.complete&&photo.currentSrc)unavailable()
  else{
    photo.addEventListener('load',onPhoto,{once:true})
    photo.addEventListener('error',unavailable,{once:true})
  }
  function resize(){
    w=canvas.clientWidth
    h=canvas.clientHeight
    if(!w||!h){dirty=false;return}
    if(!topMask)topMask=logo()
    g=fitCanvas(canvas,w,h,Math.min(1.34,devicePixelRatio))
    size=Math.round(clamp(w/94,10,17))
    cell=Math.max(6,Math.round(size*.72))
    col=Math.ceil(w/cell)+1;row=Math.ceil(h/size)+1
    const rng=random(9041)
    columns=Array.from({length:col},()=>[rng(),rng(),rng(),rng()])
    stamp=typeAtlas(size)
    const st=stage.getBoundingClientRect(),r=button.getBoundingClientRect()
    box={x:r.left-st.left,y:r.top-st.top,d:r.width}
    trim=[copy,button,quote].map(el=>{
      const {left,width}=el.getBoundingClientRect()
      return {el,left,width}
    })
    prev=-1;dirty=false
  }
  function outline(p){
    const a=(1-smooth(.31,.58,p))*smooth(.0,.18,p)
    if(a<.01)return
    g.save()
    g.globalAlpha=a;g.lineWidth=1.1
    const step=h*.061
    const open=smooth(.09,.55,p)
    for(let k=0;k<4;k++){
      g.strokeStyle=k===3?'#9cb6ff':'#ccd7ff80'
      g.beginPath()
      for(let sub=0;sub<=90;sub++){
        const t=sub/90
        const s=Math.sin(Math.PI*t)
        const y=h*(.43+(k-1.5)*(.08+open*.16))+(s+.2)*step*Math.sin(t*10+6*open+k*1.32)
        g.lineTo(t*w,y)
      }
      g.stroke()
      for(let i=0;i<6;i++){
        const t=i/5
        const y=h*(.43+(k-1.5)*(.08+open*.16))+(Math.sin(Math.PI*t)+.2)*step*Math.sin(t*10+6*open+k*1.32)
        g.strokeRect(t*w-step*.25,y-step*.25,step*.5,step*.5)
      }
    }
    g.restore()
  }
  function expose(p){
    const onset=smooth(.07,.38,p)
    const displayLogo=smooth(.29,.48,p)*(1-smooth(.535,.692,p))
    const shade=smooth(.502,.706,p)
    const clear=0
    const dx=box.x+box.d*.5,dy=box.y+box.d*.5
    const md=box.d*.75
    const unfold=smooth(.47,.776,p)
    const falling=p*3.83
    const plateAlpha=1
    const mobile=w/h<.9||w<760
    for(let i=0;i<col;i++){
      const [seed,rate,tone,drift]=columns[i]
      const x=i*cell
      const inBox=x>=box.x&&x<box.x+box.d
      const flow=seed+falling*(.64+rate*.72)
      for(let j=0;j<row;j++){
        const y=j*size
        const inside=inBox&&y>=box.y&&y<box.y+box.d
        const emblem=displayLogo&&topMask((x-dx)/md+.5,(y-dy)/(md*.52)+.5)
        const behind=mobile?y>=box.y+box.d*.93:x<w*.48
        const sample=inside&&light?light((x-box.x)/box.d,(y-box.y)/box.d):0
        const n=(i*97+j*31+Math.floor(seed*90))%101
        const band=(flow-j/row*1.73+11)%1
        const fall=.075+.925*Math.pow(band,3)
        let alpha=onset*fall*(.19+tone*.59)*(1-shade*.89)
        alpha*=behind?1-.81*smooth(.185,.449,p):1
        if(emblem)alpha=mix(alpha,.78+n*.0021,displayLogo)
        if(inside&&light)alpha=mix(alpha,clamp(sample*1.59,.025,1)*(.61+n*.004),shade)
        alpha*=plateAlpha
        if(alpha<.028)continue
        const glyph=(Math.floor(flow*14+19*drift)+i*7+j*19+n)%alphabet.length
        const fy=y+((flow*5%1)-.5)*size*(1-unfold)
        g.globalAlpha=alpha
        stamp(g,x,fy,glyph,!emblem&&tone>.55&&shade<.72)
      }
    }
    if(light&&shade>.005&&clear<1){
      const n=app.constrained&&box.d<500?72:box.d>620?137:105
      const space=box.d/n
      g.fillStyle='#edf1ff'
      // The same columns become halftone dots before the photograph develops.
      for(let j=0;j<n;j++){
        const shift=Math.sin((j*.17+unfold)*5)*box.d*.21*(1-unfold)
        g.globalAlpha=shade*(1-clear)*(.26+.74*unfold)
        for(let i=0;i<n;i++){
          const brightness=light(i/n,j/n)
          if(brightness<.055)continue
          const width=space*Math.min(1,brightness*1.45)
          g.fillRect(box.x+i*space+shift,box.y+j*space,width,width)
        }
      }
    }
    g.globalAlpha=1
  }
  stage.addEventListener('focusin',()=>{
    if(!app.pause&&prev<.96)app.nav?.go('about','none',true,false)
  })
  new ResizeObserver(()=>{dirty=true;app.refresh()}).observe(button)
  return function(changed){
    if(changed||origin==null){
      origin=section.getBoundingClientRect().top+scrollY
      lead=$('.film-distance').offsetHeight
      dirty=true
    }
    if(!app.pause&&origin-scrollY>innerHeight*1.33){
      if(prev>0){document.documentElement.classList.remove('scroll-reality');prev=-1}
      return
    }
    picture.inspect(document.documentElement.classList.contains('reality'))
    if(dirty)resize()
    if(!g&&!app.pause)return
    const top=origin-scrollY
    const p=app.pause?1:clamp((h*.69-top)/(h*.69+lead))
    if(prev===p&&!changed)return
    prev=p
    const revealing=p>.012&&p<.97
    document.documentElement.classList.toggle('scroll-reality',revealing)
    section.dataset.progress=p.toFixed(3)
    const phase=p<.21?'connections':p<.395?'cascade':p<.56?'monogram':p<.79?'halftone':p<.978?'develop':'portrait'
    if(phase!==oldPhase){section.dataset.phase=phase;oldPhase=phase}
    if(revealing||p===1)section.classList.add('story-visible')
    if(g)g.clearRect(0,0,w,h)
    const paper=smooth(.725,.982,p)
    stage.style.setProperty('--develop',paper*100+'%')
    if(p>0&&p<1&&g){
      g.save()
      g.beginPath()
      g.rect(w*paper,0,w*(1-paper),h)
      g.clip()
      outline(p)
      expose(p)
      g.restore()
    }
    const wordAlpha=smooth(.205,.433,p)
    // Keep the next section in the keyboard order even before it enters.
    // A focus request jumps directly to the readable end frame.
    quote.style.opacity=wordAlpha
    for(const {el,left,width} of trim){
      const k=app.pause?1:clamp((paper*w-left)/width)
      if(el===quote)el.style.clipPath='inset(0 0 0 '+(k*100)+'%)'
      else el.style.setProperty('--born',k*100+'%')
    }
    for(const [i,line] of words.entries()){
      const fraction=smooth(.191+i*.05,.371+i*.055,p)
      line.style.clipPath='inset(0 '+(1-fraction)*101+'% 0 0)'
    }
    lab.style.setProperty('--dissolve',((p>0&&p<.56)?smooth(.01,.3,p):0).toFixed(3))
  }
}
