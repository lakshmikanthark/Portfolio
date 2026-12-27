/* Loading embers. They run in their own thread, so they keep drifting while the page is busy.
   Each ember is simulated: hot air lifts it, turbulence turns it, and it cools from gold to dark red. */
'use strict';
if(typeof document==='object'){
  // On the page: start at once, before the rest of the site's code arrives. A separate thread is best.
  // Where threads cannot draw (some Safari versions), the page draws the same embers itself.
  // LKEmbers is null only when neither works; loader.js then draws a simple version.
  window.LKEmbers=null;
  const canvas=document.querySelector('#embers'),box=()=>({w:innerWidth,h:innerHeight,d:devicePixelRatio||1});
  const run=(send,end)=>{
    const resize=()=>send(box());addEventListener('resize',resize);
    window.LKEmbers={stop(){removeEventListener('resize',resize);end();}};
  };
  const fresh=()=>{const old=document.querySelector('#embers'),copy=old.cloneNode();old.replaceWith(copy);return copy;};
  const onPage=()=>{
    window.LKEmbers?.stop();window.LKEmbers=null;if(document.querySelector('#opening')?.hidden)return;
    let on=true;
    const here={requestAnimationFrame:f=>{if(on)requestAnimationFrame(f);},postMessage(){on=false;window.LKEmbers?.stop();window.LKEmbers=null;fresh();}};
    engine(here);run(data=>here.onmessage({data}),()=>{on=false;});
    here.onmessage({data:{canvas:fresh(),...box()}});
  };
  if(canvas&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    if(typeof Worker==='function'&&canvas.transferControlToOffscreen)try{
      const worker=new Worker(document.currentScript.src),view=canvas.transferControlToOffscreen();
      worker.onmessage=worker.onerror=onPage;worker.postMessage({canvas:view,...box()},[view]);
      run(data=>worker.postMessage(data),()=>worker.terminate());
    }catch{onPage();}
    else onPage();
  }
}else engine(self);
function engine(self){
const NOISE=`float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}`;
// Warm light and thin smoke, lit from below the screen.
const airVertex='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const airFragment=`precision highp float;uniform vec2 r;uniform float t,grow;${NOISE}
void main(){
  vec2 p=gl_FragCoord.xy/r.y;float x=gl_FragCoord.x/r.x;
  vec2 q=vec2(p.x*1.7,p.y*1.5-t*.10);q+=.45*vec2(noise(q*1.4+t*.07),noise(q*1.4-t*.05+9.));
  float smoke=noise(q*1.6)*.6+noise(q*3.4+4.)*.28+noise(q*7.1+8.)*.12;
  float flicker=.86+.10*noise(vec2(t*2.1,1.))+.08*noise(vec2(t*6.3,5.));
  float side=.70+.30*noise(vec2(x*2.4+t*.10,t*.22));
  vec3 c=vec3(1.,.36,.08)*exp(-p.y*7.)*.07*side+vec3(.72,.15,.03)*exp(-p.y*2.6)*.07*(.35+smoke);
  c+=vec3(.40,.13,.04)*smoothstep(.48,.86,smoke)*exp(-p.y*1.5)*.06;
  c=c*flicker*grow+(hash(gl_FragCoord.xy+fract(t))-.5)/255.;
  gl_FragColor=vec4(c,clamp(max(c.r,max(c.g,c.b)),0.,1.));
}`;
// Every ember is a small quad stretched along its own movement, like a camera would see it.
const emberVertex=`attribute vec4 a;attribute vec4 b;attribute vec2 c;varying vec2 v;varying vec4 s;uniform float ratio;
void main(){vec2 d=b.xy;vec2 at=a.xy+d*c.x+vec2(-d.y,d.x)*c.y;v=c;s=vec4(b.z,b.w,a.z,a.w);gl_Position=vec4(at.x/ratio*2.-1.,at.y*2.-1.,0.,1.);}`;
const emberFragment=`precision highp float;varying vec2 v;varying vec4 s;
void main(){
  float d=length(vec2(v.x/(s.x+s.y),v.y/s.y)),round=length(vec2(max(abs(v.x)-s.x*.6,0.),v.y))/s.y,heat=s.z;
  float core=exp(-d*d*2.6),halo=max(0.,1.-round/9.);halo*=halo*halo;
  vec3 edge=mix(vec3(.55,.05,.01),vec3(1.,.40,.07),smoothstep(.15,.75,heat));
  vec3 middle=mix(vec3(.85,.14,.02),mix(vec3(1.,.56,.14),vec3(1.,.90,.62),smoothstep(.62,1.,heat)),smoothstep(.12,.62,heat));
  vec3 c=(middle*core*1.5+edge*(exp(-d*d*.62)*.38+halo*.30))*s.w;
  gl_FragColor=vec4(c,clamp(max(c.r,max(c.g,c.b)),0.,1.));
}`;
let canvas,gl,air,ember,ratio=1,last=0,clock=0,burst=2,list=[],data;
const rand=(a=1,b=0)=>b+Math.random()*(a-b),FLOATS=10,CORNERS=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];
const next=self.requestAnimationFrame?f=>self.requestAnimationFrame(f):f=>setTimeout(()=>f(performance.now()),16);
// The curl of a moving field: air that swirls without bunching the embers together.
const field=(x,y,t)=>Math.sin(x*3.1+t*.42+Math.sin(y*2.3-t*.31)*1.3)*Math.cos(y*3.7-t*.36+Math.sin(x*1.9+t*.23))
  +.42*Math.sin(x*8.3-t*.9+Math.sin(y*6.1+t*.5))*Math.cos(y*9.1-t*1.1);
function wind(x,y,t){
  const e=.012,k=.030;
  return [(field(x,y+e,t)-field(x,y-e,t))/(2*e)*k,-(field(x+e,y,t)-field(x-e,y,t))/(2*e)*k];
}
function light(p,x,y,speed=0){
  // Most embers are far and tiny; a few pass close to the lens, large and soft.
  const near=Math.pow(Math.random(),3.2);
  p.near=near;p.x=x;p.y=y;p.vx=rand(.05,-.05)+speed*rand(1,-1);p.vy=rand(.16,.05)+speed*rand(1.5,.4);
  p.size=(.0010+.0021*Math.random()+.0042*near)*(ratio<.8?1.12:1);p.mass=rand(1,.35);
  p.life=rand(9,3.2);p.age=0;p.seed=rand(100);p.rate=rand(13,5);return p;
}
function step(dt){
  clock+=dt;const gust=.045*Math.sin(clock*.23)+.03*Math.sin(clock*.61+1.4);
  if((burst-=dt)<0){
    // A log settles somewhere below: a small shower leaves from one point.
    burst=rand(7,3.5);const x=rand(ratio);let left=Math.round(rand(6,3));
    for(const p of list)if(left&&(p.age>p.life||p.y>1.1)){light(p,x+rand(.02,-.02),-.02,rand(.22,.08));left--;}
  }
  for(const p of list){
    p.age+=dt;
    if(p.age>p.life||p.y>1.12||p.y<-.12){light(p,rand(ratio+.1,-.1),rand(-.01,-.09));continue;}
    const heat=1-p.age/p.life,[wx,wy]=wind(p.x,p.y,clock),depth=.65+p.near*.9;
    // Hot embers climb quickly. Cooler ones lose their lift and follow the air.
    const tx=(wx*1.25+gust)*depth,ty=(wy+.035+.185*heat*heat)*depth,follow=1-Math.exp(-dt*(3.4-2.2*p.mass));
    p.vx+=(tx-p.vx)*follow+rand(.10,-.10)*dt;p.vy+=(ty-p.vy)*follow+rand(.08,-.08)*dt;
    p.x+=p.vx*dt;p.y+=p.vy*dt;
  }
}
function paint(){
  const grow=Math.min(1,.35+clock*2.6),W=canvas.width,H=canvas.height;let n=0;
  gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(air.program);gl.bindBuffer(gl.ARRAY_BUFFER,air.buffer);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);
  gl.uniform2f(air.r,W,H);gl.uniform1f(air.t,clock);gl.uniform1f(air.grow,grow);gl.drawArrays(gl.TRIANGLES,0,3);
  for(const p of list){
    const cooling=1-p.age/p.life,air=Math.hypot(p.vx,p.vy)||.001;
    // Moving air fans an ember, so its glow trembles more while it is hot.
    const tremble=.80+.14*Math.sin(clock*p.rate+p.seed)+.12*Math.sin(clock*p.rate*2.37+p.seed*3.1);
    const heat=Math.min(1,Math.pow(cooling,.75)*tremble*1.12),soft=Math.max(0,p.near-.45)*2.4;
    const radius=p.size*(1+soft*1.5)*(.55+.45*cooling),power=.62*grow*Math.min(1,p.age*3)*Math.min(1,cooling*4)*(.45+.85*heat)/(1+soft*2.1);
    const streak=Math.min(air*.016,radius*2.6),far=radius*9,ux=p.vx/air,uy=p.vy/air;
    for(const [cx,cy] of CORNERS){
      data[n++]=p.x;data[n++]=p.y;data[n++]=heat;data[n++]=power;data[n++]=ux;data[n++]=uy;data[n++]=streak;data[n++]=radius;
      data[n++]=cx*(streak+far);data[n++]=cy*far;
    }
  }
  gl.useProgram(ember.program);gl.bindBuffer(gl.ARRAY_BUFFER,ember.buffer);gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,n),gl.DYNAMIC_DRAW);
  [[0,4,0],[1,4,16],[2,2,32]].forEach(([i,count,at])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,count,gl.FLOAT,false,FLOATS*4,at);});
  gl.uniform1f(ember.ratio,ratio);gl.drawArrays(gl.TRIANGLES,0,n/FLOATS);
}
function draw(now){
  // Equal small steps keep the movement smooth even when a frame arrives late.
  let dt=Math.min(.1,last?(now-last)/1000:.016);last=now;
  while(dt>0){step(Math.min(dt,.02));dt-=.02;}
  paint();next(draw);
}
function fit({w,h,d=1}){
  const scale=Math.min(d,1.5,1700/Math.max(w,h));canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));ratio=w/h;
  const count=Math.round(Math.min(95,38+36*ratio));
  while(list.length<count)list.push(light({},rand(ratio),rand(-.01,-.09)));
  list.length=count;data=new Float32Array(count*6*FLOATS);
}
function build(vertex,fragment,names){
  const program=gl.createProgram();
  for(const [type,text] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);gl.attachShader(program,s);
  }
  names.forEach((name,i)=>gl.bindAttribLocation(program,i,name));
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Ember shader unavailable');
  return {program,buffer:gl.createBuffer()};
}
self.onmessage=({data:message})=>{
  if(!message.canvas){if(gl)fit(message);return;}
  try{
    canvas=message.canvas;gl=canvas.getContext('webgl',{alpha:true,antialias:false,depth:false,powerPreference:'low-power'});
    air=build(airVertex,airFragment,['a']);ember=build(emberVertex,emberFragment,['a','b','c']);
    for(const name of ['r','t','grow'])air[name]=gl.getUniformLocation(air.program,name);
    ember.ratio=gl.getUniformLocation(ember.program,'ratio');
    gl.bindBuffer(gl.ARRAY_BUFFER,air.buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR);
    fit(message);
    // Begin with embers already in the air, then let the light come up.
    for(let i=0;i<160;i++)step(.045);clock=0;next(draw);
  }catch{self.postMessage('failed');}
};
}
