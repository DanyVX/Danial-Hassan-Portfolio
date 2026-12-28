// Mechanical drawing for Danial's key. Millimetres, Z is the direction of travel.
// Faces are deliberately split into moving assemblies so the coil can compress
// without scaling the housing. The same triangles make the static first frame.
const {sin,cos,PI,hypot}=Math
const TAU=2*PI
export const parts=['frame','coil','shell','slider','cap']
export const view={azimuth:-.687,elevation:.521,roll:.665,span:55.5,pivot:19.42}
export function projection(x,y,z,settings=view){
  const {azimuth:a,elevation:b,roll:r,span,pivot}=settings
  const side=x*cos(a)+y*sin(a),front=x*sin(a)-y*cos(a)
  const up=(z-pivot)*cos(b)-front*sin(b)
  const depth=front*cos(b)+(z-pivot)*sin(b)
  return [(side*cos(r)+up*sin(r))/span+.5,(side*sin(r)-up*cos(r))/span+.5,depth/span]
}
export function switchGeometry(){
  const meshes=parts.map(()=>[])
  let layer=meshes[0],group=0
  // 0 ivory polymer, 1 anthracite, 2 ultramarine, 3 bone white print, 4 contacts.
  function tri(a,b,c,m){layer.push([a,b,c,m,group])}
  function quad(a,b,c,d,m){tri(a,b,c,m);tri(a,c,d,m)}
  function ring(x,y,z,w,h,r,segments=5){
    const loop=[]
    const R=Math.min(r,w*.49999,h*.49999)
    for(let quadrant=0;quadrant<4;quadrant++){
      const dx=quadrant===0||quadrant===3?1:-1,dy=quadrant<2?1:-1
      for(let i=0;i<=segments;i++){
        const a=PI*.5*(quadrant+i/segments)
        loop.push([x+dx*(w/2-R)+R*cos(a),y+dy*(h/2-R)+R*sin(a),z])
      }
    }
    return loop
  }
  function skin(row,next,m){
    for(let i=0;i<row.length;i++){
      const j=(i+1)%row.length
      quad(row[i],row[j],next[j],next[i],m)
    }
  }
  function end(loop,center,m){
    for(let j=0;j<loop.length;j++)tri(center,loop[j],loop[(j+1)%loop.length],m)
  }
  function loft(x,y,profiles,m,segments=3){
    group++
    const rings=profiles.map(([z,w,h,r])=>ring(x,y,z,w,h,r,segments))
    for(let i=1;i<rings.length;i++)skin(rings[i-1],rings[i],m)
    end(rings[0].slice().reverse(),[x,y,profiles[0][0]],m)
    end(rings.at(-1),[x,y,profiles.at(-1)[0]],m)
  }
  function box(x,y,z,w,h,d,m=0,r=.09){
    const b=Math.min(.095,r*.65,d*.24,w*.22,h*.22)
    const z0=z-d*.5,z1=z+d*.5
    loft(x,y,[[z0,w-2*b,h-2*b,r-b],[z0+b,w,h,r],[z1-b,w,h,r],[z1,w-2*b,h-2*b,r-b]],m,r>.35?5:1)
  }
  function post(x,y,z,r,h,m=0){
    loft(x,y,[[z-h/2,r*2,r*2,r],[z+h/2-.07,r*2,r*2,r],[z+h/2,2*r-.1,2*r-.1,r-.05]],m,7)
  }
  function lip(x,y,z,w,h,inside,depth,m=0,r=.28){
    const [wi,hi]=inside
    const a=ring(x,y,z,w,h,r),b=ring(x,y,z+depth,w,h,r)
    const u=ring(x,y,z,wi,hi,r),v=ring(x,y,z+depth,wi,hi,r)
    group++;skin(a,b,m);skin(v,u,m);skin(b,v,m);skin(u,a,m)
  }
  function tube(points,r,m,segments=8){
    group++
    let last
    for(let j=0;j<points.length;j++){
      const [x,y,z]=points[j],p=points[Math.max(0,j-1)],q=points[Math.min(points.length-1,j+1)]
      const length=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])
      const a=(q[0]-p[0])/length,b=(q[1]-p[1])/length,c=(q[2]-p[2])/length
      const l=hypot(a,b)||1
      const u=[b/l,-a/l,0],v=[c*a/l,c*b/l,-l]
      const loop=[]
      for(let k=0;k<segments;k++){
        const theta=TAU*k/segments
        loop.push([x,y,z].map((n,i)=>n+r*(u[i]*cos(theta)+v[i]*sin(theta))))
      }
      if(last)skin(last,loop,m)
      last=loop
    }
  }
  // Bottom case. Two stepped rims, locating post, guide rails and solder legs.
  loft(0,0,[[-3.3,12.6,12.6,.54],[-2.95,13.4,13.4,.42],[-.24,14,14,.35]],0)
  box(0,0,-.29,15.62,15.62,.78,0,.56)
  lip(0,0,.07,14.7,14.7,[13.52,13.52],.7)
  lip(0,0,.07,6.38,6.38,[4.6,4.6],.61,0,3.18)
  post(0,0,.16,2.24,.18,1)
  post(0,0,-4.78,1.96,3.96,0)
  post(0,0,-6.79,1.54,.21,1)
  for(const sign of [-1,1]){
    const x=sign*5.1
    post(x,.3,-4.55,.8,3.46)
    box(x,0,.61,.86,6.56,1.04)
    box(0,5.4*sign,.35,5.6,.74,.51)
    for(const j of [-1,1]){
      const y=j*5.62
      post(x,y,.69,1.02,1.15)
      post(x,y,1.26,.58,.11,1)
      box(6.61*sign,3.65*j,-1.83,1.09,1.14,2.55)
      box(3.53*j,6.61*sign,-1.81,1.02,1.1,2.52)
    }
    box(0,sign*6.93,-1.54,4.82,.52,1.67)
    box(0,sign*7.22,-1.33,3.53,.12,.48,1,.02)
    box(sign*6.98,0,-1.63,.45,4.13,1.42)
    box(sign*7.25,0,-1.59,.14,2.86,.49,1,.02)
    for(let k=-2;k<=2;k++)box(6.11*sign,k*.81,.4,.59,.3,.62,1,.045)
  }
  for(const [x,y,z] of [[-4.2,-3,-5.23],[3.6,-4.9,-5.72]]){
    box(x,y,z,.92,.34,5,4,.065)
    box(x,y,z-2.55,.56,.32,.52,4,.04)
  }
  for(let j=0;j<2;j++){
    const x=3.42+j*1.1
    box(x,2.45,2.15,.29,3.2,4.16,4,.03)
    box(x+.18,2.45,4.12,.69,3.2,.28,4,.04)
    box(x+.46,2.45,3.82,.18,2.1,.53,4,.035)
  }
  // Closed end windings and lighter active windings between them.
  layer=meshes[1]
  const wire=[]
  for(let k=0;k<=364;k++){
    const f=k/364,t=f*TAU*7.25+.72
    const phase=f<.1?f*.43:f>.9?1-(1-f)*.43:.043+(f-.1)*1.1425
    wire.push([2.54*cos(t),2.54*sin(t),1.2+phase*11.74])
  }
  tube(wire,.265,4,10)
  // Top housing with an open centre and opposing snap legs.
  layer=meshes[2]
  lip(0,0,10.8,15.7,15.7,[12.9,12.9],.8,0,.56)
  lip(0,0,11.56,14.64,14.64,[8.89,8.2],1.84,0,.37)
  lip(0,0,13.38,12.86,12.4,[8.62,8.15],1.13,0,.29)
  lip(0,0,14.49,10.2,9.8,[8.26,7.76],.54,0,.28)
  for(const side of [-1,1]){
    for(const q of [-1,1]){
      box(side*5.51,q*5.26,14.68,1.32,1.39,.46)
      post(side*5.51,q*5.26,14.93,.341,.08,1)
      box(2.45*q,side*7.2,10.06,.99,.78,3.22)
      box(7.32*side,q*4.38,12.34,.91,.91,1.75)
      box(side*6.84,q*5.79,11.94,.91,1.09,.68)
    }
    box(0,7.2*side,8.86,5.81,.84,.89,0)
    box(0,7.43*side,8.72,3.47,.73,.43,1)
    box(side*7.4,0,11.67,.61,3.74,.84)
    box(side*7.72,0,11.77,.2,2.76,.35,1,.025)
    for(let j=-2;j<=2;j++)box(j*.85,7.09*side,12.51,.43,1.3,1.69)
    box(0,side*5.56,14.53,3.94,.67,.08,1,.03)
  }
  // Cruciform stem, travel stop and guide keys.
  layer=meshes[3]
  post(0,0,16.46,1.57,2.05,1)
  box(0,0,17.58,7.43,6.74,1.24,2,.32)
  box(0,0,18.51,6.43,6.34,1.45,2,.52)
  for(const side of [-1,1]){
    box(side*3.4,0,17.88,.95,2.35,3.23,2)
    box(0,side*3.16,17.83,2,.71,2.21,2)
  }
  box(0,0,20.97,1.51,5.19,3.64,2)
  box(0,0,20.98,5.19,1.51,3.65,2)
  // Sculpted cap. Top and skirt follow separate radii.
  layer=meshes[4]
  loft(0,0,[[26.35,21.55,17.26,1],[26.41,21.91,17.62,1.08],
    [26.59,22.03,17.73,1.13],[27,21.95,17.64,1.18],
    [31.62,19.26,15.16,1.46],[32.01,18.98,14.89,1.54],
    [32.39,18.46,14.36,1.63],[32.55,18,13.8,1.6],
    [32.62,17.18,13,1.56]],2,10)
  // Sketch the same cut D and H as the navigation mark, on the key surface.
  const v=(x,y)=>[(x-38.5)*.176,(20-y)*.176,32.638]
  function print(coords){
    const row=coords.map(([x,y])=>v(x,y))
    for(let i=2;i<row.length;i++)tri(row[0],row[i-1],row[i],3)
  }
  group++
  print([[10,1],[24.5,1],[24.5,10],[7.7,10]])
  print([[7.1,12],[17.3,12],[10.3,39],[0,39]])
  print([[9.9,30],[19,30],[19,39],[7.5,39]])
  function bezier(a,b,c,d,t){
    const q=1-t
    return a.map((x,i)=>x*q*q*q+3*b[i]*t*q*q+3*c[i]*t*t*q+d[i]*t*t*t)
  }
  const o=[],i=[]
  for(const [op,ip] of [
    [[[24.5,1],[40,1],[45,9],[42,20.7]],[[24.5,10],[31,10],[33.8,13.6],[31.9,20.6]]],
    [[[42,20.7],[39,32.6],[30.7,39],[19,39]],[[31.9,20.6],[30.2,27.1],[25.8,30],[19,30]]]
  ])for(let k=0;k<=15;k++){
    o.push(v(...bezier(...op,k/15)));i.push(v(...bezier(...ip,k/15)))
  }
  for(let j=1;j<o.length;j++)quad(o[j-1],o[j],i[j],i[j-1],3)
  print([[47,1],[57.2,1],[47,39],[36.8,39]])
  print([[66.8,1],[77,1],[66.9,39],[56.6,39]])
  print([[52.4,15],[64,15],[61.4,24.3],[49.7,24.3]])
  // Leave air around the moving stem in the exploded position.
  for(const [i,lift] of [[2,2.55],[3,7.1],[4,13.15]]){
    for(const v of new Set(meshes[i].flatMap(t=>t.slice(0,3))))v[2]+=lift
  }
  return meshes
}
