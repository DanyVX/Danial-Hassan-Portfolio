import {feedback} from './feedback.js'
import {skillSlugs} from './find-data.mjs'
import pointFile from './earth.mesh'
import {$,$$, approach, clamp, fitCanvas} from './math.js'
import {skills,disciplines,evidence,relatedSkills} from './skills.mjs'
import {projects} from './projects.mjs'
const tau=2*Math.PI
function unpack(){
  const d=new DataView(pointFile.buffer,pointFile.byteOffset,pointFile.byteLength)
  const xyz=new Float32Array(d.byteLength*3/4)
  for(let i=0,j=0;i<d.byteLength;i+=4,j+=3){
    const lon=(d.getUint16(i,true)/170-180)*Math.PI/180
    const lat=(d.getUint16(i+2,true)/340-90)*Math.PI/180
    xyz[j]=Math.sin(lon)*Math.cos(lat)
    xyz[j+1]=-Math.sin(lat)
    xyz[j+2]=Math.cos(lon)*Math.cos(lat)
  }
  return xyz
}


export function globe(app){
  const wrap=$('.skill-space'),orbit=$('.orbit'),earth=$('.earth'),area=$('.planet'),link=$('.skill-case')
  const buttons=$$('.satellite'),chips=$$('.skill-chip')
  const filters=$$('[data-discipline]'),network=$('.skill-network')
  let discipline='all',suppressHoverUntil=0,center=0,stationary=false
  const pause=$('.spin-toggle')
  const layer=document.createElement('canvas'),ink=layer.getContext('2d')
  let image,data,ratio,lastHeading='',lastRaster=-1,startX=0,startY=0,dragged=false
  let globe
  app.earthPoints=pointFile.byteLength/4
  let angle=-.39, pitch=.32, spin=-.096,active=false, pointId=-1,seen=false
  const announce=feedback(wrap)
  let yawOff=0, tiltOff=0, d, c, activeSkill=0, pointer=0,oldY=0
  const lerp=buttons.map((_,i)=>({x:0,y:0,tx:0,ty:0,orbitX:0,orbitY:0,cx:skills[i][4],cy:skills[i][5],slot:i,width:83}))
  const observer=new IntersectionObserver(([item])=>{
    seen=item.isIntersecting
    if(seen&&!c)resize()
    app.refresh()
  },{rootMargin:'100px'})
  observer.observe(wrap)
  function resize(){
    d=orbit.clientWidth
    if(!d)return
    if(!seen){c=null;return}
    globe??=unpack()
    ratio=Math.min(app.constrained?1.4:1.8,Math.max(1,900/d),devicePixelRatio>1?devicePixelRatio:1.5)
    c=fitCanvas(earth,d,d,ratio)
    layer.width=layer.height=earth.width
    image=ink.createImageData(layer.width,layer.height)
    data=new Uint32Array(image.data.buffer)
    lastHeading=''
    layout()
    relationships()
    app.refresh()
  }
  new ResizeObserver(resize).observe(orbit)
  function layout(){
    if(!d)return
    const group=disciplines[discipline],where=group.indexOf(center)
    const ordered=group.slice(where).concat(group.slice(0,where))
    // Batch visibility writes, width reads and seat updates. Otherwise
    // each label forces a reflow before the next one can be measured.
    for(const [i,btn] of buttons.entries()){
      const hidden=!ordered.includes(i)
      btn.hidden=btn.inert=hidden
      btn.setAttribute('aria-hidden',String(hidden))
      btn.classList.toggle('skill-dim',hidden&&i<8)
      btn.toggleAttribute('data-center',i===center)
    }
    const widths=buttons.map(btn=>btn.offsetWidth)
    for(const [i,btn] of buttons.entries()){
      const q=lerp[i],slot=q.slot=ordered.indexOf(i)
      q.width=widths[i]
      if(slot<0)continue
      const [u,v]=seat(slot,0,q.width)
      if(!seen||app.pause||stationary||!q.placed){
        q.baseX=q.cx=u;q.baseY=q.cy=v;q.placed=true;q.place=null
        btn.style.translate='0px 0px'
        btn.style.setProperty('--left',u+'%')
        btn.style.setProperty('--top',v+'%')
      }
    }
  }
  function seat(slot,t,width){
    if(!slot)return [50,48.5]
    const polar=(slot-1)*tau/7+.043*Math.sin(t*.47)
    const edge=clamp((width*.5+6)/Math.max(d,1)*100,4,43)
    // Reserve two separate lower seats for the widest pair of labels
    // (PostgreSQL and WorkManager) even on a 320 px display.
    const extra=clamp((420-d)/128)*5.8
    const x=50+40.25*Math.sin(polar)+(slot===4?extra:slot===5?-extra:0)
    const lower=slot===3||slot===6?extra*1.36:slot===4||slot===5?extra*.57:slot===2||slot===7?extra*.55:0
    const y=Math.max(49-42*Math.cos(polar)+lower,2350/d)
    return [clamp(x,edge,100-edge),y]
  }
  function relationships(){
    const included=disciplines[discipline]
    const related=skills.map((_,i)=>included.includes(i)&&relatedSkills(i,activeSkill))
    const pos=i=>[lerp[i].cx,lerp[i].cy]
    const [x,y]=pos(activeSkill)
    network.replaceChildren()
    buttons.forEach((button,i)=>{
      button.classList.toggle('related',related[i])
      if(related[i]){const line=document.createElementNS('http://www.w3.org/2000/svg','line');line.setAttribute('x1',x);line.setAttribute('y1',y);line.setAttribute('x2',pos(i)[0]);line.setAttribute('y2',pos(i)[1]);line.dataset.target=i;network.append(line)}
    })
  }
  function choose(i,commit=true){
    if(commit){
      suppressHoverUntil=performance.now()+850
      center=i
      layout()
    }
    $('.skill-source').href=evidence(i)
    $('.skill-source').setAttribute('aria-label','Source for '+skills[i][1])
    if(activeSkill===i){relationships();app.refresh();return}
    activeSkill=i
    relationships()
    const [,skill,project,desc]=skills[i]
    for(const [j,b] of buttons.entries())b.setAttribute('aria-pressed',String(j===i))
    const p=projects[project]
    $('.skill-name').textContent=skill
    $('.skill-details p').textContent=desc
    if(commit)announce(skill+'. '+desc)
    if(p){
      link.dataset.case=p.id
      link.href='#project/'+p.id
      $('span',link).textContent=p.name
    }else{
      delete link.dataset.case
      link.href='#lab'
      $('span',link).textContent='Concord'
    }
    if(!app.pause){
      spin=-.36
      $('.skill-details').animate([{opacity:.58,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:420,easing:'cubic-bezier(.22,.8,.19,1)'})
    }
    app.sfx('pin')
    app.refresh()
  }
  for(const filter of filters)filter.addEventListener('click',()=>{
    discipline=filter.dataset.discipline
    filters.forEach(b=>b.setAttribute('aria-pressed',String(b===filter)))
    const group=disciplines[discipline]
    choose(group.includes(activeSkill)?activeSkill:group[0])
    app.refresh()
  })
  app.skillRoute=slug=>{
    const i=skillSlugs.indexOf(slug)
    if(i<0)return
    if(!disciplines[discipline].includes(i))discipline=Object.keys(disciplines).find(name=>disciplines[name].includes(i))
    filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.discipline===discipline)))
    choose(i)
    // Suppress incidental hovers as the globe passes under the pointer.
    suppressHoverUntil=performance.now()+1900
    return {anchor:wrap,focus:buttons[i],offset:Math.min(105,innerHeight*.15)}
  }
  for(const link of $$('.bio-skill'))link.addEventListener('click',()=>{
    const i=Number(link.dataset.bioSkill);discipline='all'
    filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.discipline==='all')))
    suppressHoverUntil=performance.now()+1000
    choose(i);wrap.scrollIntoView({block:'center',behavior:app.pause?'instant':'smooth'});buttons[i].focus({preventScroll:true})
  })
  for(const [i,btn] of buttons.entries()){
    btn.addEventListener('click',e=>{
      if(e.detail&&dragged){dragged=false;return}
      choose(i)
      const box=$('.skill-info').getBoundingClientRect()
      if(box.bottom>innerHeight-9&&innerHeight>390){
        $('.skill-info').scrollIntoView({block:'nearest',behavior:app.pause?'instant':'smooth'})
      }
    })
    btn.addEventListener('focus',()=>{if(!active||btn.matches(':focus-visible'))choose(i)})
    btn.addEventListener('pointerenter',e=>{if(!active&&e.pointerType==='mouse'&&performance.now()>suppressHoverUntil)choose(i,false)})
    btn.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse'||app.pause)return
      const b=btn.getBoundingClientRect()
      lerp[i].tx=.17*(e.clientX-b.x-b.width/2)
      lerp[i].ty=.26*(e.clientY-b.y-b.height/2)
    })
    btn.addEventListener('pointerleave',()=>{lerp[i].tx=lerp[i].ty=0})
  }
  pause.addEventListener('click',()=>{
    stationary=!stationary
    pause.setAttribute('aria-pressed',String(stationary))
    pause.setAttribute('aria-label',stationary?'Resume globe rotation':'Pause globe rotation')
    app.refresh()
  })
  orbit.addEventListener('pointerdown',e=>{
    if(e.button>0||pointId>=0)return
    startX=e.clientX;startY=e.clientY;dragged=false
    const target=e.target.closest('.satellite')||area
    target.setPointerCapture(e.pointerId)
    pointId=e.pointerId;pointer=e.clientX;oldY=e.clientY
    active=true;spin=0
  })
  orbit.addEventListener('pointermove',e=>{
    if(active&&pointId===e.pointerId){
      if(Math.hypot(e.clientX-startX,e.clientY-startY)>5)dragged=true
      const advance=(e.clientX-pointer)/d*3.42
      angle+=advance;spin=clamp(advance*29,-2.6,2.6)
      pitch=clamp(pitch-(e.clientY-oldY)*.004,-1.16,1.16)
      pointer=e.clientX;oldY=e.clientY;app.refresh()
    }
  })
  function release(){
    if(dragged)suppressHoverUntil=performance.now()+410
    pointId=-1;active=false
  }
  orbit.addEventListener('lostpointercapture',release)
  addEventListener('blur',release)
  area.addEventListener('click',e=>{
    if(dragged&&e.detail)return
    if(app.pause||stationary)angle-=.43
    else spin=-2.45
    app.refresh()
  })
  area.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return
    switch(e.key){
      case 'ArrowRight':angle+=.32;break
      case 'ArrowLeft':angle-=.32;break
      case 'ArrowUp':pitch=clamp(pitch+.16,-1.16,1.16);break
      case 'ArrowDown':pitch=clamp(pitch-.16,-1.16,1.16);break
      default:return
    }
    e.preventDefault()
    spin=0;app.refresh()
  })
  function draw(dt){
    if(!seen||!d||app.modal)return
    const reduced=app.pause||stationary
    if(pause.disabled!==app.pause)pause.disabled=app.pause
    const t=reduced?0:app.time
    const stillLabels=reduced||app.constrained
    const rect=app.mouse.visible&&!reduced?orbit.getBoundingClientRect():null
    if(!active&&!reduced){
      angle+=dt*spin
      spin=approach(spin,-.099,1.84,dt)
      pitch=approach(pitch,.29,1.3,dt)
    }
    const near=rect&&app.mouse.x>=rect.left-100&&app.mouse.x<=rect.right+100&&app.mouse.y>=rect.top-100&&app.mouse.y<=rect.bottom+100
    const dx=near?clamp((app.mouse.x-rect.left)/d-.5,-.6,.6):0
    const dy=near?clamp((app.mouse.y-rect.top)/d-.5,-.6,.6):0
    yawOff=approach(yawOff,dx*.18,4.5,dt);tiltOff=approach(tiltOff,-.13*dy,4.6,dt)
    let moved=false
    for(let i=0;i<lerp.length;i++){
      const q=lerp[i]
      if(q.slot<0)continue
      const [x,y]=seat(q.slot,stillLabels?0:t,q.width)
      q.cx=reduced?x:approach(q.cx,x,10,dt)
      q.cy=reduced?y:approach(q.cy,y,10,dt)
      // Keep the original seat as the layout anchor. Translate the hit
      // area and its label together without reflowing the page each frame.
      const place=((q.cx-q.baseX)*d*.01).toFixed(2)+'px '+((q.cy-q.baseY)*d*.01).toFixed(2)+'px'
      if(q.place!==place){
        buttons[i].style.translate=q.place=place
        moved=true
      }
      if(near&&!buttons[i].inert){
        const mx=app.mouse.x-rect.left-d*q.cx*.01,my=app.mouse.y-rect.top-d*q.cy*.01
        const influence=Math.exp(-(mx*mx+my*my)/18000)
        q.tx=clamp(mx*.12*influence,-9,9);q.ty=clamp(my*.12*influence,-9,9)
      }else q.tx=q.ty=0
      q.x=approach(q.x,q.tx,10,dt);q.y=approach(q.y,q.ty,10,dt)
      const phase=(stillLabels?0:t*.43)+i*2.1
      q.orbitX=stillLabels?0:Math.sin(phase)*Math.min(5,d*.009)
      q.orbitY=stillLabels?0:Math.cos(phase)*Math.min(4,d*.006)
      buttons[i].style.zIndex=i===activeSkill?'4':Math.sin(phase)>0?'3':'2'
      chips[i].style.scale=stillLabels?'1':String((.97+.03*(1+Math.sin(phase))).toFixed(3))
      chips[i].style.translate=reduced?'0 0':`${(q.x+q.orbitX).toFixed(2)}px ${(q.y+q.orbitY).toFixed(2)}px`
    }
    if(moved)for(const line of network.querySelectorAll('line')){
      const j=Number(line.dataset.target),a=lerp[activeSkill],b=lerp[j]
      line.setAttribute('x1',a.cx)
      line.setAttribute('y1',a.cy)
      line.setAttribute('x2',b.cx)
      line.setAttribute('y2',b.cy)
    }
    const radius=d*.337
    const cx=d*.5,cy=d*.485
    c.clearRect(0,0,d,d)
    c.save()
    c.translate(cx,cy)
    const cyaw=Math.cos(angle+yawOff),syaw=Math.sin(angle+yawOff)
    const cp=Math.cos(pitch+tiltOff),sp=Math.sin(pitch+tiltOff)
    // Three independent orbital planes, split into back and front arcs.
    function orbits(rear){
      for(let i=0;i<3;i++){
        const rot=[-.55,.54,-.20][i]+.06*Math.sin(t*.39+i)
        c.save();c.rotate(rot)
        const rx=radius*(1.4-i*.06),ry=radius*(.36+i*.093)
        c.lineWidth=.65
        c.strokeStyle=rear?'#1017204d':'#172aae91'
        c.beginPath()
        c.ellipse(0,0,rx,ry,0,rear?Math.PI:0,rear?tau:Math.PI)
        c.stroke()
        const a=(t*(.65-.11*i)+i*2.65)%tau
        if((a>Math.PI)===rear){
          const px=Math.cos(a)*rx,py=Math.sin(a)*ry
          c.fillStyle='#2545ec';c.beginPath()
          c.arc(px,py,3.3,0,tau);c.fill()
        }
        c.restore()
      }
    }
    orbits(true)
    c.save()
    c.rotate(-.185)
    c.strokeStyle='#1c293f';c.lineWidth=1.15
    c.beginPath();c.arc(0,0,radius,0,tau)
    c.fillStyle='#f6f7f6';c.fill();c.stroke();c.clip()
    // Project the latitude circles onto the same tilted sphere as the land.
    c.lineWidth=.66;c.strokeStyle='#0b1a4c40';c.beginPath()
    for(let i=-5;i<=5;i++){
      const latitude=i*Math.PI/12
      const a=radius*Math.cos(latitude)
      c.moveTo(a,radius*Math.sin(latitude)*cp)
      c.ellipse(0,radius*Math.sin(latitude)*cp,a,Math.abs(a*sp),0,0,tau)
    }
    for(let j=0;j<8;j++){
      const u=angle+yawOff+j*Math.PI/8
      for(let i=0;i<=86;i++){
        const v=tau*i/86,x=Math.cos(u)*Math.cos(v)
        const y=Math.sin(v)*cp+Math.sin(u)*Math.cos(v)*sp
        if(i===0)c.moveTo(x*radius,y*radius)
        else c.lineTo(x*radius,y*radius)
      }
    }
    c.stroke()
    // Stamp the visible hemisphere in a single transfer instead of constructing
    // thousands of paths every frame. The grain comes from the land sample.
    const key=[cyaw,syaw,cp,sp].map(x=>x.toFixed(4)).join('/')
    if(key!==lastHeading&&(reduced||active||Math.abs(spin)>.4||t-lastRaster>=1/30)){
      lastRaster=t
      data.fill(0)
      const width=layer.width,scale=width*.337,base=width/2
      const unit=Math.max(1.3,width/245)
      for(let i=0;i<globe.length;i+=3){
        const x=globe[i]*cyaw+globe[i+2]*syaw
        const y=globe[i+1],z=-globe[i]*syaw+globe[i+2]*cyaw
        const yy=y*cp+z*sp,zz=z*cp-y*sp
        if(zz<.008)continue
        const v=clamp(.42+.46*zz+.14*x+.09*yy)
        const span=Math.max(1,Math.round(unit*(.58+v*.49)))
        const sx=Math.round(x*scale+base-span/2),sy=Math.round(yy*scale+base-span/2)
        const color=zz<.16?0xff938474:0xff211a14
        for(let row=sy;row<sy+span;row++){
          const k=row*width+sx
          for(let dx=0;dx<span;dx++)data[k+dx]=color
        }
      }
      ink.putImageData(image,0,0)
      lastHeading=key
    }
    c.drawImage(layer,-d/2,-d/2,d,d)
    c.restore()
    orbits(false)
    c.restore()
    if(document.documentElement.classList.contains('reality')){
      const alphabet='DH01+/'
      const step=Math.max(11,d/32),width=layer.width
      c.save();c.font=Math.max(8,d/58)+'px monospace';c.fillStyle='#2545ec';c.textAlign='center'
      for(let y=step;y<d-step;y+=step)for(let x=step;x<d-step;x+=step){
        const k=Math.floor(y/d*width)*width+Math.floor(x/d*width)
        if(data[k]>>>24)c.fillText(alphabet[(Math.round(x/step)+Math.round(y/step))%alphabet.length],x,y)
      }
      c.restore()
    }
  }
  return {draw}
}
