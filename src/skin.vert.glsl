in vec4 samplePos;
layout(location = 1) in vec4 plate;
uniform vec3 stroke;
uniform float press;
out vec2 tex;
out vec2 here;
out vec4 lookup;
void main(){
  // Rotate the complete mesh around one axis. The fourth sample coordinate
  // is per-vertex travel, so the spring closes gradually, winding by winding.
  vec3 q=samplePos.xyz-vec3(.5,.5,0.)+stroke*samplePos.w*press;
  float f=smoothstep(.01,.45,stage);
  q.xz=spin(tilt.x+.91*f)*q.xz;
  q.yz=spin(tilt.y-.39*f)*q.yz;
  q.xy=spin(-.24*f+drag.x*.21)*q.xy;
  // A shallow projection change follows the moving camera without clipping the key.
  q.xy/=max(.72,1.-q.z*(.10+.20*f));
  vec3 p=vec3(mix(face.xy,.5*size,f)+face.z*(q.xy*(1.+.43*f+.053*phases.w)+drag*.14),q.z);
  vec3 bent=attract(p);
  p=mix(p,bent,max(.16,energy));
  gl_Position=screen(vec3(p.xy,-p.z));
  tex=samplePos.xy;
  lookup=plate;
  here=p.xy;
}
