// Only downloaded after the visitor asks for a print. Lay out the picture
// directly at 1200 × 1500 so output does not depend on viewport or pixel ratio.
import {runPlate} from './editions.mjs'
import {mark} from './icons.mjs'
import {profile} from './profile.mjs'
import {sentence} from './models.mjs'

const paper='#f7f7f3',ink='#101218',muted='#4a4f58',blue='#1c3fdc',white='#fffefb'
async function picture(svg){
  const img=new Image()
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
  await img.decode()
  return img
}
function drawing(ctx){
  const rectangle=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
  function type(size,weight,family){
    ctx.font=weight+' '+size+'px '+family+', sans-serif'
    if('letterSpacing' in ctx)ctx.letterSpacing=(family==='Plex'?0:-size*(size>=55?.048:.025))+'px'
  }
  function line(str,x,y,size,weight=535,color=ink,width=1080,family='Geist',align='left'){
    type(size,weight,family)
    while(ctx.measureText(str).width>width&&size>18)type(--size,weight,family)
    ctx.fillStyle=color
    ctx.textAlign=align
    ctx.fillText(str,x,y,width)
  }
  function wrap(str,x,y,size,width,color,maxLines){
    let lines
    do{
      type(size,460,'Geist')
      lines=['']
      for(const word of str.split(' ')){
        const next=(lines.at(-1)+' '+word).trim()
        if(ctx.measureText(next).width>width)lines.push(word)
        else lines[lines.length-1]=next
      }
      if(lines.length<=maxLines||size<=21)break
      size--
    }while(true)
    for(const [i,text] of lines.entries())line(text,x,y+i*size*1.24,size,460,color,width)
  }
  return {rectangle,line,wrap}
}
function chart(draw,index,run){
  const {rectangle:r,line:t}=draw,x=104,y=728,w=478
  const a=run.distribution
  const mono=(label,X,Y,sz,color,max)=>t(label,X,Y,sz,500,color,max,'Plex')
  if(index===0&&a){
    let left=x
    const parts=['Cost','Fees','Profit']
    const total=a.reduce((v,b)=>v+b)
    a.forEach((v,i)=>{
      const col=[white,'#a4c4ff','#587cff'][i]
      const width=w*v/total
      if(width>0)r(left,y,width,16,col)
      left+=width
      r(x+166*i,y+43,12,12,col)
      mono(parts[i],x+166*i+23,y+57,23,white,122)
    })
  }else if(index===1&&a.length){
    a.forEach((time,i)=>{
      const left=x+164*i
      r(left,y-8,149,68,i?'#313641':'#ff764a')
      mono('00:'+time,left+30,y+36,29,i?white:ink,115)
    })
  }else if(index===2){
    a.forEach((v,i)=>{
      const left=x+i*98
      r(left,y+15-104*v,78,Math.max(2,104*v),v===Math.max(...a)?'#ff794d':v?'#91afff':'#737880')
      mono(sentence[i],left,y+55,22,white,78)
    })
  }else if(index===3){
    a.forEach((v,i)=>{
      const col=v===0?'#bbc0ce':v>0?'#c7cafa':'#ff967c',left=x+241*i
      r(left,y+7,215,4,col)
      mono('Claim '+(i+1),left,y+44,22,white,100)
      mono(v===0?'open':v>0?'match':'mismatch',left+104,y+44,21,col,112)
    })
  }else{
    for(let i=0;i<24;i++)r(x+i*20,y+15,11,16,'#ff794d')
    mono(index===0?'REMOVED BEFORE LISTING':'NO ACTIVE CHANNEL',x,y+68,22,white,w)
  }
}
export async function printRun(index,values,run,project){
  const canvas=document.createElement('canvas')
  canvas.width=1200;canvas.height=1500
  const ctx=canvas.getContext('2d',{alpha:false})
  const [art]=await Promise.all([picture(runPlate(index,values)),...['600 90px Geist','500 24px Plex','800 100px "Barlow Condensed"'].map(font=>document.fonts.load(font).catch(()=>null))])
  const draw=drawing(ctx),{rectangle:r,line:t,wrap}=draw
  r(0,0,1200,1500,paper)
  ctx.save()
  ctx.translate(65,55);ctx.scale(1.21,1.21)
  for(const [i,path] of Array.from(mark.matchAll(/ d="([^"]+)"/g)).entries()){
    ctx.fillStyle=i===2?blue:ink
    ctx.fill(new Path2D(path[1]),'evenodd')
  }
  ctx.restore()
  t(profile.name,188,92,35,580)
  t('EXPERIMENT   0'+(index+1)+' / 04',1136,89,25,500,muted,550,'Plex','right')
  r(64,140,1072,3,ink)
  t(project.name.toUpperCase(),62,279,135,800,ink,865,'"Barlow Condensed"')
  t('LOCAL DEMO',1136,273,26,500,blue,189,'Plex','right')
  r(64,326,1072,504,ink)
  ctx.drawImage(art,632,326,504,504)
  t(run.label.toUpperCase(),104,402,25,500,project.color,484,'Plex')
  t(run.value,100,518,103,585,white,490)
  wrap(run.caption,104,588,32,484,'#e5e7ec',4)
  chart(draw,index,run)
  t(['Pricing inputs','Search settings','Attention weights','Simulated payment'][index],62,932,64,570)
  r(64,966,1072,2,'#9c9da0')
  const fields=run.inputs
  fields.forEach(([name,value],pos)=>{
    const left=64+(pos%2)*568,top=1016+Math.floor(pos/2)*137
    t(name.toUpperCase(),left,top,24,500,muted,507,'Plex')
    t(value,left,top+57,48,555,ink,505)
  })
  if(fields.length===2){
    const percentages=run.distribution.map(v=>Math.round(v*100)+'%')
    percentages.forEach((v,i)=>{
      t(sentence[i],64+i*218,1155,25,500,muted,192,'Plex')
      t(v,64+i*218,1212,49,540,ink,192)
    })
  }
  for(let x=64;x<1135;x+=22)r(x,1260,12,2,'#86898e')
  wrap(project.limit,64,1323,30,1072,muted,3)
  const repo=profile.github.replace('https://','')+'/'+project.repo
  t(repo,64,1441,29,550,blue,1040)
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>{
    if(blob)resolve(blob)
    else reject(new Error('PNG encoding unavailable'))
  },'image/png'))
}
