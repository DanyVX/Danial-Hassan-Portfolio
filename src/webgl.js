import heights from './switch.mesh'
import space from './space.glsl'
import skinVert from './skin.vert.glsl'
import skinFrag from './skin.frag.glsl'
import cloudVert from './cloud.vert.glsl'
import cloudFrag from './cloud.frag.glsl'
import {vertices} from './mechanism.js'

function alphabet(){
  const c=document.createElement('canvas')
  c.width=16*20;c.height=24
  const ctx=c.getContext('2d')
  ctx.fillStyle='#000'
  ctx.fillRect(0,0,c.width,c.height)
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='bold 20px monospace';ctx.fillStyle='#fff'
  Array.from('01X*#>+{/:}<>DH=').forEach((ch,i)=>ctx.fillText(ch,i*20+10,13))
  return c
}

export function GPU(canvas,img,plates){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:true,powerPreference:'high-performance'})
  if(!gl) return null
  const vertex=gl.VERTEX_SHADER, fragment=gl.FRAGMENT_SHADER
  function shader(type,source){
    const s=gl.createShader(type)
    gl.shaderSource(s,'#version 300 es\n'+space+'\n'+source)
    gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
    return s
  }
  function program(vs,fs){
    const handle=gl.createProgram()
    for(const [type,source] of [[vertex,vs],[fragment,fs]]){
      const s=shader(type,source)
      gl.attachShader(handle,s)
      gl.deleteShader(s)
    }
    gl.bindAttribLocation(handle,0,'samplePos')
    gl.linkProgram(handle)
    if(!gl.getProgramParameter(handle,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(handle))
    const names='materialMap glyphs zmap size face tilt aim wave time stage energy ratio tick camera entry focus phases drag plates press stroke'.split(' ')
    const uniforms=Object.fromEntries(names.map(k=>[k,gl.getUniformLocation(handle,k)]))
    gl.useProgram(handle)
    gl.uniform1i(uniforms.materialMap,0)
    gl.uniform1i(uniforms.glyphs,1)
    gl.uniform1i(uniforms.zmap,2)
    gl.uniform1i(uniforms.plates,3)
    return {handle,uniforms}
  }
  function texture(unit,data){
    const t=gl.createTexture(), kind=gl.TEXTURE_2D
    gl.activeTexture(gl.TEXTURE0+unit)
    gl.bindTexture(kind,t)
    if(unit===2)gl.texImage2D(kind,0,gl.R8,256,256,0,gl.RED,gl.UNSIGNED_BYTE,data)
    else gl.texImage2D(kind,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,data)
    gl.texParameteri(kind,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    gl.texParameteri(kind,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    gl.texParameteri(kind,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    gl.texParameteri(kind,gl.TEXTURE_MIN_FILTER,unit===0||unit===3?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR)
    if(unit===0||unit===3)gl.generateMipmap(kind)
  }
  function collection(){
    const vao=gl.createVertexArray()
    const data=gl.createBuffer()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER,data)
    gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0)
    gl.enableVertexAttribArray(0)
    return {
      vao,
      set(samples){
        gl.bindVertexArray(vao)
        gl.bindBuffer(gl.ARRAY_BUFFER,data)
        gl.bufferData(gl.ARRAY_BUFFER,samples,gl.STATIC_DRAW)
        this.count=samples.length/4
      }
    }
  }
  const skin=program(skinVert,skinFrag), cloud=program(cloudVert,cloudFrag)
  texture(0,img);texture(1,alphabet());texture(2,heights)
  const model=vertices(plates)
  texture(3,model.atlas)
  const relief=collection()
  gl.bindVertexArray(relief.vao)
  gl.bufferData(gl.ARRAY_BUFFER,model.data,gl.STATIC_DRAW)
  gl.vertexAttribPointer(0,4,gl.FLOAT,false,32,0)
  gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,16)
  gl.enableVertexAttribArray(1)
  relief.count=model.data.length/8
  const axis=Float32Array.from(model.stroke)
  const land=collection()
  gl.enable(gl.BLEND)
  gl.depthFunc(gl.LEQUAL)
  function use(prog,buffer,s){
    gl.useProgram(prog.handle)
    gl.bindVertexArray(buffer.vao)
    const l=prog.uniforms, {w,h,face,aim,camera,wave,focus}=s
    gl.uniform2f(l.size,w,h)
    gl.uniform3f(l.face,face.x,face.y,face.d)
    gl.uniform2f(l.tilt,s.rx,s.ry)
    gl.uniform3f(l.aim,aim.x,aim.y,aim.z)
    gl.uniform4f(l.wave,wave.x,wave.y,wave.t,wave.a)
    gl.uniform1f(l.time,s.time)
    gl.uniform1f(l.press,s.press)
    gl.uniform3fv(l.stroke,axis)
    gl.uniform1f(l.stage,s.p)
    gl.uniform1f(l.energy,s.energy)
    gl.uniform4f(l.phases,s.wire,s.code,s.breakup,s.kick)
    gl.uniform2f(l.drag,s.dragX,s.dragY)
    gl.uniform1f(l.ratio,s.ratio)
    gl.uniform1f(l.tick,s.tick)
    gl.uniform1f(l.entry,s.entry)
    gl.uniform4f(l.camera,camera.yaw,camera.pitch,camera.zoom,s.tall?1:0)
    gl.uniform3f(l.focus,focus.x,focus.y,focus.a)
  }
  let empty=false
  return {
    get points(){return land.count},triangles:relief.count/3,
    resize({w,h,ratio,terrain:t}){
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
      gl.viewport(0,0,canvas.width,canvas.height)
      land.set(t.points)
      empty=false
    },
    draw(s){
      if(gl.isContextLost()||(s.p>=.457&&empty))return
      empty=s.p>=.457
      gl.depthMask(true)
      gl.clearColor(247/255,247/255,244/255,1)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.enable(gl.DEPTH_TEST)
      gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
      if(!empty&&s.breakup<.999){
        use(skin,relief,s)
        gl.drawArrays(gl.TRIANGLES,0,relief.count)
      }
      if(empty||s.p<.008&&s.energy<.30&&s.entry<.004){gl.bindVertexArray(null);return}
      use(cloud,land,s)
      gl.disable(gl.DEPTH_TEST)
      gl.depthMask(false)
      let count=land.count
      if(s.p<.04 && s.entry<.01 && s.energy<.04)count=Math.floor(count*.38)
      gl.drawArrays(gl.POINTS,0,count)
      gl.bindVertexArray(null)
    }
  }
}
