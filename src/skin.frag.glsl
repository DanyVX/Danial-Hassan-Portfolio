in vec2 tex;
in vec2 here;
in vec4 lookup;
uniform sampler2D plates;
uniform float entry;
out vec4 result;
void main(){
  vec2 uv=lookup.xy;
  float row=hash2(vec2(floor(tex.y*120.),floor(time*14.)));
  float block=hash2(vec2(floor(tex.y*29.),floor(time*10.)));
  float strength=min(1.,entry*.34+phases.x*.55+phases.y*.86+tick*.52);
  uv.x+=(step(.945,row)*.053+step(.9,block)*.012)*(block-.5)*strength;
  vec4 paper=texture(plates,uv);
  vec3 pigment=lookup.z>2.5&&lookup.z<3.5?vec3(.99):abs(lookup.z-2.)<.5?vec3(.13,.18,.72):vec3(.09);
  vec3 col=mix(pigment,paper.rgb,paper.a);
  if(strength>.06){
    float shift=(.002+step(.78,row)*.004)*strength;
    col.rb=vec2(texture(plates,uv+vec2(shift,0.)).r,texture(plates,uv-vec2(shift,0.)).b);
  }
  float mag=lens(here);
  float ripple=pulse(here);
  float amount=clamp(phases.y+.4*mag+.5*ripple,0.,1.);
  float alpha=(1.-smoothstep(.055,.335,stage))*(1.-phases.z)*(1.-entry*.94);
  if(phases.x>.001){
    vec2 g=tex*mix(58.,41.,camera.w);
    vec3 cell=vec3(g,g.x+g.y);
    vec3 edge=abs(fract(cell-.5)-.5)/max(fwidth(cell),vec3(.0001));
    float wire=1.-smoothstep(.0,1.,min(edge.x,min(edge.y,edge.z*1.52)));
    float knot=1.-smoothstep(.18,1.82,length(edge.xy));
    vec3 grid=mix(vec3(.96,.97,1.),vec3(.11,.21,.91),max(knot,wire));
    col=mix(col,grid,phases.x);
  }
  if(amount>.002){
    vec2 cell=tex*face.z/min(13.,max(8.,face.z*.016))*vec2(1.24,1.);
    cell.y+=floor(hash(floor(cell.x))*37.)+time*(.55+hash(floor(cell.x))*2.)*phases.y;
    vec2 ix=floor(cell);
    float glyph=floor(15.99*hash2(ix+floor(time*5.)));
    vec2 atlas=vec2((glyph+fract(cell.x))/16.,fract(cell.y));
    float v=textureLod(glyphs,atlas,0.).r;
    vec3 code=mix(vec3(.04,.09,.17),vec3(.12,.2,.98),hash2(ix));
    float cascade=.58+.42*smoothstep(.05,.97,fract(ix.y*.066-.66*time+hash(ix.x)));
    col=mix(col,mix(vec3(.95,.96,1.),code,v*cascade),amount*(1.-phases.x*.7));
  }
  result=vec4(col*alpha,alpha);
}
