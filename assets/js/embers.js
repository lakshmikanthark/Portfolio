/* Loading embers. They run in their own thread, so they keep drifting while the page is busy. */
'use strict';
const vertex='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const fragment=`precision highp float;uniform vec2 r;uniform float t;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// One depth of embers: rows rise at one speed; each ember sways, breathes and cools on its own.
vec3 embers(vec2 p,float scale,float speed,float soft,float share,float seed){
  vec2 u=vec2(p.x,p.y-t*speed)*scale;float column=floor(u.x);u.y+=hash(vec2(column,seed))*7.;
  vec2 id=vec2(column,floor(u.y));float k=hash(id+seed);if(k>share)return vec3(0.);
  float a=hash(id+seed+3.1),b=hash(id+seed+7.7);
  vec2 c=vec2(.5+(a-.5)*.3+sin(t*(.5+a)+b*6.3)*.16,.5+(b-.5)*.3),d=fract(u)-c;
  float q=dot(d,d),core=exp(-q*soft*(1.+2.*a)),halo=exp(-q*32.)*.16*smoothstep(.25,.05,q);
  float breathe=.62+.38*sin(t*(1.4+3.*b)+a*6.3),cool=smoothstep(1.08,.12,p.y+a*.25);
  return (mix(vec3(.80,.16,.03),vec3(1.,.74,.36),core)*core+vec3(.75,.20,.04)*halo)*breathe*cool;
}
void main(){
  vec2 p=gl_FragCoord.xy/r.y;
  vec3 col=embers(p,16.,.035,420.,.30,23.)*.45+embers(p,9.5,.062,520.,.34,9.)*.85
    +embers(p,5.6,.095,620.,.32,1.)+embers(p+.31,2.7,.13,150.,.16,41.)*.30;
  col+=vec3(.17,.035,.008)*exp(-p.y*4.2)*(.85+.15*sin(t*.8));
  col*=smoothstep(0.,1.2,t);
  gl_FragColor=vec4(col,clamp(max(col.r,max(col.g,col.b)),0.,1.));
}`;
let canvas,gl,at,size,start=0;
const next=self.requestAnimationFrame?f=>self.requestAnimationFrame(f):f=>setTimeout(()=>f(performance.now()),16);
function draw(now){
  start=start||now;
  gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(size,canvas.width,canvas.height);gl.uniform1f(at,(now-start)/1000);
  gl.drawArrays(gl.TRIANGLES,0,3);next(draw);
}
function fit({w,h}){
  // A slightly smaller picture looks the same and leaves the graphics chip free for the Knight.
  const scale=Math.min(1,1200/Math.max(w,h));canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
}
self.onmessage=({data})=>{
  if(!data.canvas){if(gl)fit(data);return;}
  try{
    canvas=data.canvas;gl=canvas.getContext('webgl',{alpha:true,antialias:false,depth:false,powerPreference:'low-power'});
    const program=gl.createProgram();
    for(const [type,text] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);gl.attachShader(program,s);
    }
    gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Ember shader unavailable');
    gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const a=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    at=gl.getUniformLocation(program,'t');size=gl.getUniformLocation(program,'r');fit(data);next(draw);
  }catch{self.postMessage('failed');}
};
