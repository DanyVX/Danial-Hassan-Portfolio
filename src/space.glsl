precision highp float;
precision highp int;
uniform vec2 size;
uniform vec3 face;
uniform vec2 tilt;
uniform vec3 aim;
uniform vec4 wave;
uniform float time;
uniform float stage;
uniform float energy;
uniform vec4 phases; // mesh, code, collapse, rebound
uniform vec2 drag;
uniform float ratio;
uniform float tick;
uniform vec4 camera;
uniform sampler2D materialMap;
uniform sampler2D glyphs;
uniform sampler2D zmap;
float sat(float a){ return clamp(a,0.,1.); }
float hash(float a){ return fract(sin(a)*43758.5453); }
float hash2(vec2 p){
  vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}
mat2 spin(float r){ float s=sin(r),c=cos(r);return mat2(c,s,-s,c); }
vec4 screen(vec3 p){return vec4(p.xy/size*vec2(2.,-2.)+vec2(-1.,1.),p.z,1.);}
vec3 sculpture(vec2 uv,float depth){
  // The samples were reconstructed from a frontal projection, so unproject
  // the color UV into camera space before the first rotation.
  float z=(depth-.625)*.568;
  vec3 p=vec3((uv-.5)*(1.-z*.38),z);
  float f=smoothstep(.0,.55,stage);
  p.xz=spin(tilt.x+f*.98+energy*.18)*p.xz;
  p.yz=spin(tilt.y-f*.32)*p.yz;
  p.xy=spin(-.18*f)*p.xy;
  p.xy=p.xy/(1.-p.z*.38)*face.z*(1.+f*.68+energy*.042+phases.w*.064);
  p.xy+=drag*face.z*.19;
  p.xy+=mix(face.xy,size*vec2(.51,.47),f);
  return p;
}
float lens(vec2 p){vec2 d=(p-aim.xy)/face.z;return exp(-dot(d,d)*60.)*aim.z;}
float pulse(vec2 p){
  float r=length(p-wave.xy)/face.z;
  float a=r-wave.z*.95;
  return exp(-a*a*168.)*wave.w;
}
vec3 attract(vec3 p){
  float r=length(p.xy-aim.xy)/face.z;
  float pull=lens(p.xy);
  p.xy+=((p.xy-aim.xy)*-.21+vec2(0.,-.006*face.z))*pull;
  vec2 q=p.xy-wave.xy;
  p.xy+=normalize(q+vec2(.01))*pulse(p.xy)*face.z*.048;
  vec2 o=mix(face.xy,aim.xy,.36);
  vec2 from=p.xy-o;
  float d=length(from)/face.z;
  float twirl=(.48*sin(19.*d-time*4.)+.68)*exp(-d*4.)*(.25*energy+phases.z*1.31);
  p.xy=o+spin(twirl)*from*(1.-energy*exp(-d*10.)*.56);
  p.x+=energy*sin(from.y/face.z*33.+time*3.)*face.z*.009;
  p.xy+=drag*face.z*.31*pull;
  return p;
}
