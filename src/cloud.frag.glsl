in vec4 tint;
out vec4 result;
void main(){
  float r=length(gl_PointCoord-.5);
  float value=clamp(max(tint.r,max(tint.g,tint.b)),0.,1.);
  float a=value*(1.-smoothstep(.24,.61,r));
  vec3 color=vec3(.055,.12,.32+.48*value);
  result=vec4(color*a,a);
}
