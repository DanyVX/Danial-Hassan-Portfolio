in vec4 samplePos;
out vec4 tint;
uniform vec3 focus;
uniform float entry;
vec3 land(vec3 point){
  vec2 av=vec2(point.x-.5,point.y-.65);
  float c=cos(camera.x),s=sin(camera.x);
  vec2 d=av*c+av.yx*vec2(.52,-1.5)*s;
  float q=1.+.31*d.y;
  float m=point.z*q*mix(.77,.63,camera.w);
  vec2 pos=vec2(d.x*q,d.y*mix(.46,.43,camera.w)+.158+camera.y*.067-m)*camera.z;
  return vec3((pos+.5)*size,-d.y*.83);
}
void main(){
  vec3 m=samplePos.xyz;
  vec2 fc=m.xy-focus.xy;
  float sway=exp(-dot(fc,fc)*51.)*focus.z;
  m.z+=.012*sway;
  vec3 dest=land(m);
  float elevation=m.z;
  float level=clamp(elevation*3.4,.0,.8);
  float gleam=samplePos.w;
  float front=smoothstep(-.04,.37,m.y)*(1.-smoothstep(.96,1.47,m.y));
  float density=(.145+level*1.3)*(.36+.9*gleam);
  vec3 jade=mix(vec3(.01,.37,.55),vec3(.50,.97,1.),smoothstep(.0,.33,elevation));
  float shimmer=.927+.073*sin(m.y*33.+m.x*19.-time*1.4);
  vec3 light=jade*density*shimmer+vec3(.07,.4,.48)*sway;
  vec3 pos=dest;
  float seed=float(gl_VertexID);
  vec2 h=hash2(m.xy+.3)*vec2(1.,0.);
  h.y=hash2(m.yx-1.21);
  float rnd=hash(seed*.596+7.);
  vec3 color=light*front*(.25+.59*h.x);
  float px=max(.89*ratio,min(2.6,ratio*(.92+.47*level)));
  vec2 uv=h;
  float depth=textureLod(zmap,uv,0.).r;
  vec4 ink=textureLod(materialMap,uv,1.1);
  vec3 src=vec3(ink.a*(1.-.72*ink.g));
  vec3 a=sculpture(uv,depth);
  a=attract(a);
  // Per vertex handoff, with a transient spiral through the camera plane.
  float f=smoothstep(.145,.93,stage+(rnd-.5)*.163-.077*(uv.x-.42));
  float arc=sin(3.14159265*f);
  float drift=hash2(m.xy-4.)-.5;
  float spark=sin(time*(.6+rnd)+17.1*uv.y+9.*uv.x);
  float fleck=smoothstep(.95,1.,rnd);
  float press=(.05*energy+.12*phases.x+.76*phases.z)*(.27+1.2*rnd)*(.22+.8*uv.x);
  float scatter=stage<=.01 ? .0 : smoothstep(.08,.48,stage);
  float mixin=entry*(1.-stage);
  a.x+=face.z*(drift*(.065*fleck+.12*press+.46*mixin)+(uv.x-.29)*press*.58);
  a.y+=face.z*(.036*spark*fleck+.096*press*drift+mixin*(uv.y-.61)*.53);
  float pwr=press*.5+scatter*.12+mixin;
  a.xy=face.xy+spin(pwr*.66*sin(uv.y*11.+time))* (a.xy-face.xy);
  if(phases.z>.001){
    float fly=smoothstep(0.,.79,phases.z-(rnd-.5)*.43);
    vec2 dir=uv-.5;
    float r=length(dir);
    float theta=atan(dir.y,dir.x)+fly*(3.52+4.62*(1.-1.71*r)+time*.86+rnd*.48);
    float dist=(.068+.89*r)*(.79+.26*rnd)+.03*fly*sin(4.*theta+9.*r-time*1.2);
    vec2 dy=vec2(cos(theta),sin(theta));
    vec2 disk=vec2(dy.x+.08*dy.y,dy.y*.845-.21*dy.x)*dist;
    a.xy=mix(a.xy,face.xy+face.z*(disk+drag*vec2(.27,.23)),fly);
  }
  // Print the same spreading sheet as the foreground vector slices.
  float peel=smoothstep(.105,.63,stage);
  vec2 landing=vec2(dest.x,size.y*.56+dest.y*.31);
  pos.xy=mix(a.xy,landing,peel)+sin(peel*3.14159)*vec2(
    size.x*.04*sin(uv.y*7.+rnd*.22),face.z*(.04*sin(uv.x*7.+h.x*.92)+.06*(uv.y-.5)));
  vec3 cold=mix(vec3(.15,.89,1.),vec3(1.),h.y);
  vec3 motes=mix(src,cold*src.g*1.83,.46+.5*energy);
  motes*=smoothstep(.0,.22,stage)*1.4+(.23+.54*phases.x+.14*energy+1.11*phases.z+.91*entry)+fleck*(1.05+spark*.74);
  vec3 streak=cold*(.035+src.g*1.63)*(1.+rnd);
  color=mix(mix(motes,streak,arc),color,f);
  color*=1.-smoothstep(.22,.457,stage);
  color*=max(max(smoothstep(.3,.41,energy),smoothstep(.001,.065,stage)),smoothstep(.003,.14,entry));
  px=mix((1.04+stage*.5+press*.86+arc*rnd*2.4)*ratio,px,f);
  pos.z=0.;
  tint=vec4(color,1.);
  gl_Position=screen(pos);
  gl_PointSize=px;
}
