// Four miniature working diagrams. The shapes share a baseline with the
// summit, so interaction never depends on hit testing a canvas.
export function summit(ctx,index,x,y,size,amount,time,camera){
  if(size<9||amount<.01)return
  ctx.save()
  ctx.globalAlpha=amount
  ctx.translate(x,y-12)
  const factor=size/56
  ctx.scale(factor,factor)
  ctx.transform(1,0,camera.yaw*.32,1,0,0)
  const blue='#1d3be0',paper='#fafaf8',ink='#15171b'
  ctx.lineJoin='round'
  ctx.lineCap='round'
  ctx.lineWidth=1.65
  function shape(points,color=paper,stroke=ink,close=true){
    ctx.beginPath()
    for(const [a,b] of points)ctx.lineTo(a,b)
    if(close)ctx.closePath()
    if(color){ctx.fillStyle=color;ctx.fill()}
    ctx.strokeStyle=stroke;ctx.stroke()
  }
  function line(points,color=ink){shape(points,null,color,false)}
  function node(u,v,rad,color){
    ctx.beginPath();ctx.arc(u,v,rad,0,Math.PI*2)
    ctx.strokeStyle=ink;ctx.fillStyle=color;ctx.fill();ctx.stroke()
  }
  if(index===0){
    // ListJet. Packages pass over a moving belt.
    shape([[-32,-13],[18,-13],[31,-23],[-19,-23]],'#b8c4ff')
    shape([[-32,-13],[18,-13],[18,-5],[-32,-5]])
    shape([[18,-13],[31,-23],[31,-15],[18,-5]],blue)
    for(let i=0;i<6;i++)node(-27+i*8,-9,1.6,ink)
    for(let j=0;j<2;j++){
      const k=((time*.35+j*.5)%1)*45-24
      shape([[k,-16],[k+13,-16],[k+13,-30],[k,-30]])
      shape([[k,-30],[k+13,-30],[k+19,-35],[k+6,-35]])
      shape([[k+13,-30],[k+19,-35],[k+19,-21],[k+13,-16]],blue)
      line([[k+6,-26],[k+6,-30],[k+12,-35]],blue)
    }
  }else if(index===1){
    // Four video frames fan out in perspective.
    for(let i=3;i>=0;i--){
      const a=-28+4.6*i,b=-28-4*i+Math.sin(time*2.4+i)*1.1
      shape([[a,b],[a+36,b],[a+36,b+24],[a,b+24]],i%2===1?blue:paper)
      if(!i)shape([[a+14,b+5],[a+14,b+19],[a+25,b+12]],blue,blue)
    }
  }else if(index===2){
    const nodes=Array.from({length:3},(_,j)=>Array.from({length:3-j},(_,k)=>[-23+j*22,-5-7*j-k*16+1.75*Math.sin(time*2.3+k+j)]))
    for(let j=1;j<3;j++)for(const a of nodes[j-1])for(const b of nodes[j])line([a,b],blue)
    for(const [j,list] of nodes.entries())for(const [i,a] of list.entries())node(...a,4.6,(j*3+i+Math.floor(time*2))%3?paper:blue)
  }else{
    shape([[-21,-36],[-3,-36],[-3,-5],[-21,-5]])
    shape([[9,-44],[26,-44],[26,-14],[9,-14]],blue)
    node(-12,-10,1.1,ink)
    line([[13,-28],[16,-25],[23,-34]],paper)
    const p=time*.64%1
    line([[-17,-30],[-8,-30]]);line([[-17,-25],[-12,-25]])
    node(-2+10*p,-18-p*14,2.4,blue)
  }
  ctx.restore()
}
