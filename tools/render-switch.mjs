// Optional offline mechanical print generator. The site builds from the checked-in
// WebP plates. To regenerate them run node tools/render-switch.mjs with FFmpeg.
import {writeFileSync,mkdirSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {parts,projection,switchGeometry,view} from '../src/key-shape.mjs'
import {clamp,mix,smooth} from '../src/math.js'

const {sin,cos,floor,round,abs,hypot,max,min,ceil}=Math
const sample=process.argv[2]
const out=sample||'public/media'
const size=Number(process.argv[3])||1536
const supersample=sample?2:2
const n=size*supersample
if(process.argv[4])view.azimuth=Number(process.argv[4])
if(process.argv[5])view.elevation=Number(process.argv[5])
if(process.argv[6])view.roll=Number(process.argv[6])
if(process.argv[7])view.span=Number(process.argv[7])
mkdirSync(out,{recursive:true})
const buf=new Float32Array(n*n), ids=new Int32Array(n*n)
const light=new Float32Array(n*n)
const material=new Int8Array(n*n)
const pixels=new Uint8ClampedArray(n*n*4)
const meshes=switchGeometry()
const project=v=>projection(...v).map(x=>x*n)
const vsub=(a,b)=>a.map((x,i)=>x-b[i])
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
function reset(){
  pixels.fill(0);buf.fill(-100000);ids.fill(-1);light.fill(0);material.fill(-1)
}
function paint(faces){
  for(const [p,q,r,mat,id] of faces){
    const a=project(p),b=project(q),c=project(r)
    const u=vsub(b,a),v=vsub(c,a)
    const norm=cross(u,v),d=hypot(...norm)
    const det=norm[2]
    if(abs(det)<.001)continue
    const [nx,ny,nz]=norm.map(x=>x/d*Math.sign(det))
    const shadow=clamp(.53+.51*(-nx*.16-ny*.87+nz*.61))
    const l=max(0,ceil(min(a[0],b[0],c[0]))),h=min(n-1,floor(max(a[0],b[0],c[0])))
    const t=max(0,ceil(min(a[1],b[1],c[1]))),k=min(n-1,floor(max(a[1],b[1],c[1])))
    for(let y=t;y<=k;y++)for(let x=l;x<=h;x++){
      const s=((x-a[0])*v[1]-(y-a[1])*v[0])/det
      if(s<-.000001||s>1.000001)continue
      const w=((y-a[1])*u[0]-(x-a[0])*u[1])/det
      if(w<-.000001||s+w>1.000001)continue
      const i=y*n+x,z=a[2]+s*u[2]+w*v[2]
      if(z<=buf[i])continue
      buf[i]=z;light[i]=shadow;ids[i]=id;material[i]=mat
    }
  }
}
const scale=n/740
const dirs=[1,0,-1,0,1]
const aoKernel=Array.from({length:20},(_,j)=>{
  const len=scale*(2+28*(j/20)**1.6)
  return [round(len*cos(j*2.4))+n*round(len*sin(j*2.4)),len]
})
function processInk(){
  let x0=n,y0=n,x1=0,y1=0
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=y*n+x,mat=material[i]
    if(mat<0)continue
    x0=min(x,x0);x1=max(x,x1);y0=min(y,y0);y1=max(y,y1)
    const depth=buf[i],l=light[i]
    let rim=0,ao=0
    if(mat!==3){
      for(let j=0;j<4;j++){
        const k=round(scale*1.52)*(dirs[j]+dirs[j+1]*n)+i
        if(material[k]===3)continue
        if(ids[k]===-1){rim=1;break}
        if(depth-buf[k]>3.2*scale)rim=max(rim,.95)
        if(ids[i]!==ids[k]&&depth>=buf[k]-.1*scale)rim=max(rim,.87)
        if(abs(l-light[k])>.20)rim=max(rim,.77)
      }
      for(const [offset,r] of aoKernel){
        const jump=buf[i+offset]-depth
        if(jump>r*.52)ao+=min(1,(jump/r-.52)*1.25)*min(1,r*3.2/jump)
      }
      ao=clamp(ao/9)
    }
    const X=x/scale,Y=y/scale
    const u=(X*.879+Y*.477)/3.05,v=(Y*.879-X*.477)/3.05
    const pattern=hypot(u-round(u),v-round(v))
    const hatch=abs((u-round(u)))
    const shade=clamp((1-l)*1.68+.72*ao)
    const grain=(((x*19997^y*6493)*99347)%1153)/1153-.5
    let ink=0,base
    if(mat===3)base=[252,253,250]
    else if(mat===2){
      base=[42,68,253]
      const f=1-.33*shade+grain*.077
      base=base.map((a,idx)=>a*f+(1-shade)*[2,2,0][idx])
      ink=max(rim*.69,.48*(1-smooth(shade*.35,shade*.35+.074,pattern))*shade)
    }else{
      base=[248,248,244]
      const dots=1-smooth(.29*shade,.29*shade+.06,pattern)
      const stroke=1-smooth(.16*shade,.16*shade+.085,hatch)
      const spread=clamp((shade-.35)*1.65)
      ink=max(rim,.15*shade+.53*dots*shade+.48*stroke*spread+.32*spread*spread)
      if(mat===1)ink=max(rim,.81+shade*.18)
      if(mat===4)ink=max(rim,.03+.95*smooth(.16,.81,shade))
    }
    ink=clamp(ink)
    for(let j=0;j<3;j++)pixels[4*i+j]=mix(base[j],mat===2?[8,14,69][j]:[17,19,22][j],ink)
    pixels[4*i+3]=255
  }
  return [x0,y0,x1,y1]
}
function writeFile(name,crop,mode){
  const [x0,y0,x1,y1]=crop
  const x=max(0,floor(x0/supersample)-2),y=max(0,floor(y0/supersample)-2)
  const width=min(size,ceil(x1/supersample)+3)-x,height=min(size,ceil(y1/supersample)+3)-y
  const w=width*supersample,h=height*supersample
  const raw=new Uint8ClampedArray(w*h*4)
  for(let j=0;j<h;j++){
    const i=((y*supersample+j)*n+x*supersample)*4
    raw.set(pixels.subarray(i,i+w*4),j*w*4)
  }
  const args=['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s',w+'x'+h,'-i','-','-vf','scale='+width+':'+height+':flags=lanczos']
  if(mode==='webp')args.push('-c:v','libwebp','-q:v','96','-compression_level','5')
  const r=spawnSync('ffmpeg',[...args,out+'/'+name+'.'+mode],{input:raw,maxBuffer:raw.length})
  if(r.status!==0)throw Error(r.stderr?.toString()||'Install FFmpeg to regenerate the plates')
  return {x:x/size,y:y/size,w:width/size,h:height/size}
}
reset()
for(const mesh of meshes)paint(mesh)
const limits=processInk()
console.log('Bounds',limits.map(v=>(v/n).toFixed(2)),meshes.map(m=>m.length))
writeFile('switch',[0,0,n-1,n-1],sample?'png':'webp')
if(!sample){
  const smaller=spawnSync('ffmpeg',['-y','-loglevel','error','-i',out+'/switch.webp','-vf','scale=768:768:flags=lanczos','-c:v','libwebp','-q:v','91','-compression_level','5',out+'/switch-small.webp'])
  if(smaller.status!==0)throw Error(smaller.stderr?.toString()||'Mobile illustration export failed')
  const map=Buffer.alloc(256*256)
  for(let j=0;j<map.length;j++){
    const k=round((j%256+.5)*n/256)+round((floor(j/256)+.5)*n/256)*n
    map[j]=material[k]<0?145:round(255*clamp(.57+buf[k]/n*1.19))
  }
  writeFileSync('src/switch.mesh',map)
  const frames=[]
  for(const [i,mesh] of meshes.entries()){
    reset();paint(mesh)
    frames.push({file:'key-'+parts[i],...writeFile('key-'+parts[i],processInk(),'webp')})
  }
  writeFileSync('src/plates.json',JSON.stringify(frames,null,2)+'\n')
}
