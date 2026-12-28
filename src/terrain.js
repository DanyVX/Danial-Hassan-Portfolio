import {mix, smooth, random, clamp} from './math.js'

// A deterministic height field. The WebGL points, contour lines, pins and the
// software renderer share these coordinates to keep the project links attached.
const rng=random(104729)
let gradients
function noise(x,y){
  let i=Math.floor(x),j=Math.floor(y)
  const fx=smooth(0,1,x-i),fy=smooth(0,1,y-j)
  i&=255;j&=255
  const l=(i+1)&255, m=((j+1)&255)<<8
  j<<=8
  return mix(mix(gradients[j|i],gradients[j|l],fx),mix(gradients[m|i],gradients[m|l],fx),fy)
}

export function terrain(tall,cols=409,rows=233){
  if(!gradients){
    gradients=new Float32Array(65536)
    for(let i=0;i<gradients.length;i++)gradients[i]=rng()
  }
  // x, distance from rear, height, radius
  const summits=tall?
    [[.27,.195,.137,.21],[.715,.52,.142,.19],[.27,.868,.135,.20],[.695,1.218,.153,.29]]:
    [[.17,.592,.207,.147],[.401,1.013,.196,.155],[.602,.366,.162,.143],[.831,.871,.213,.173]]
  function altitude(x,z){
    let base=.017
    for(let i=0;i<4;i++){
      const [px,pz,amp,rad]=summits[i]
      const u=(x-px)/rad,v=(z-pz)/(tall?.237:.319)
      base+=amp*Math.exp(-(u*u+v*v)*1.24)
    }
    const sx=x*(tall?.82:1.5)
    const ripple=noise(sx*4.5+12,z*4.5+4)-.5
    let ridge=noise((sx+.06*ripple)*8.8+1,z*7+8)-.5
    ridge+=.45*(noise(sx*21+3,z*23+6)-.5)
    ridge+=.26*(noise(sx*40+4,z*39+11)-.5)
    ridge+=.13*(noise(sx*86+9,z*82+5)-.5)
    return Math.max(.002,base*(1+.32*ripple+.27*ridge)+.078*ripple+.055*ridge)
  }

  const points=new Float32Array(cols*rows*4)
  const dx=1.52/(cols-1),dz=1.55/(rows-1)
  for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){
    const x=-.26+i*dx,z=-.065+j*dz,k=(j*cols+i)*4
    points[k]=x;points[k+1]=z;points[k+2]=altitude(x,z)
  }
  for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){
    const k=(j*cols+i)*4
    const dh=i ? (points[k+2]-points[k-2])/dx:0
    const dv=j ? (points[k+2]-points[k-4*cols+2])/dz:0
    points[k+3]=clamp(.55+.16*dh-.1*dv,.08,1.25)
  }
  const anchors=summits.map(([x,z])=>[x,z,altitude(x,z)])
  return {points,anchors,cols,rows,altitude,tall}
}

// Also implemented in cloud.vert.glsl, in normalized screen coordinates.
export function project(u,v,height,s,cam){
  const {w,h,tall}=s, {yaw,pitch,zoom}=cam
  const x=u-.5,z=v-.65
  const c=Math.cos(yaw),d=Math.sin(yaw)
  const xx=x*c+z*d*.52
  const zz=z*c-x*d*1.5
  const perspective=1+.31*zz
  return [(xx*perspective*zoom+.5)*w,
    ((zz*(tall?.43:.46)+.158+pitch*.067-height*perspective*(tall?.63:.77))*zoom+.5)*h]
}
