// Live jelly mark: a small ray-marched WebGL scene. Move over it to tilt, press to squish.
const JELLY_FRAG=`#version 300 es
precision highp float;
uniform vec2 R; uniform float T; uniform int S; uniform vec3 A,B,C,D; uniform float J; uniform vec2 M; uniform float Z; uniform vec2 OFF; uniform float LIVE; uniform float P;
uniform float CUT; uniform vec3 G; out vec4 o; float hitA;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec3 bg(vec2 p){
 vec2 q=p*1.1+J*7.; float w=fb(q+vec2(0,T*.02)); float v=fb(q*1.4+w*2.2+vec2(3.1,T*.015));
 float u=fb(q*vec2(.7,2.2)+v*1.8+9.);
 vec3 c=mix(A,B,smoothstep(.28,.68,v)); c=mix(c,C,smoothstep(.48,.78,u)*.85); c=mix(c,D,smoothstep(.6,.82,w)*.6);
 float br=fb(vec2(q.x*3.+v*3.,q.y*26.+u*6.)); c*=.9+.2*br; return c;}
float bx(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
float seg(vec2 p,vec2 a,vec2 b,float r){vec2 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.))-r;}
float ext(float d,float z,float t,float r){vec2 w=vec2(d+r,abs(z)-t+r);return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
float smn(float a,float b,float k){float e=max(k-abs(a-b),0.)/k;return min(a,b)-e*e*k*.25;}
float smx(float a,float b,float k){return -smn(-a,-b,k);}
float tri(vec2 p,float r){p=vec2(-p.y,p.x+.0);const float k=1.7320508;p.x=abs(p.x)-r;p.y=p.y+r/k;if(p.x+k*p.y>0.)p=vec2(p.x-k*p.y,-k*p.x-p.y)/2.;p.x-=clamp(p.x,-2.*r,0.);return -length(p)*sign(p.y);}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float cube(vec3 p,float s){vec3 d=abs(p)-s+.17;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-.17;}
float map(vec3 p){
 float w=.018*sin(p.x*5.+T*1.6)*sin(p.y*5.+T*1.3)*sin(p.z*4.+T);
 if(S==0){ // four cubes
  float d=9.; for(int i=0;i<4;i++){vec2 g=vec2(i%2==0?-.5:.5,i<2?.5:-.5);vec3 q=p-vec3(g,0);float fi=float(i);
   q.xy=ro(.05*sin(T*1.1+fi*1.7)+ .1*M.x)*q.xy; q.y+=.03*sin(T*1.4+fi*1.3); q.z+=.05*sin(T+fi*2.);
   float sq=1.+.05*sin(T*2.+fi*1.9)-P*.32; q*=vec3(1./sq,sq,1.);
   d=min(d,cube(q,.45));} return d*.85+w;}
 float d,z=p.z; vec2 q=p.xy;
 d=tri(q-vec2(-.08,0),.82)-.16; return ext(d,z,.3,.24)*.8+w;
}
vec3 nor(vec3 p){vec2 e=vec2(.0025,0);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
vec3 env(vec3 r){float a=smoothstep(.80,.93,dot(r,normalize(vec3(-.5,.75,.55)))); float b=smoothstep(.9,.96,dot(r,normalize(vec3(.8,.2,.5)))); float s=smoothstep(-.3,1.,r.y); return vec3(1)*(a*1.5+b*.55+s*.35);}
vec3 jc(vec3 p){ if(S!=0) return D; vec3 a=vec3(1.,.73,.12),b=vec3(.16,.42,1.),c=vec3(1.,.33,.22),d=vec3(.2,.78,.4); return p.x<0.?(p.y>0.?a:d):(p.y>0.?b:c);}
vec3 shade(vec2 uv){
 vec3 col=bg(uv);
 if(LIVE>.5) col=G; hitA=1.;
 vec3 ro_=vec3(0,0,6.2),rd=normalize(vec3((uv-OFF)/Z,-3.1));
 mat2 ry=ro(S==0?-.42-M.x*.5:-.44+sin(T*.4)*.03), rx=ro(S==0?.34+M.y*.4:S==3?.5:.26);
 ro_.yz=rx*ro_.yz;rd.yz=rx*rd.yz;ro_.xz=ry*ro_.xz;rd.xz=ry*rd.xz;
 float t=3.8;bool hit=false;vec3 p; for(int i=0;i<90;i++){p=ro_+rd*t;float d=map(p);if(d<.0012){hit=true;break;}t+=d;if(t>9.)break;}
 if(!hit){hitA=0.;return CUT>.5?vec3(0):col;}
 vec3 nn=nor(p),v=-rd; float fr=.03+.97*pow(1.-max(dot(nn,v),0.),5.);
 vec3 rf=refract(rd,nn,1./1.28); float s=.04; vec3 q; for(int i=0;i<46;i++){q=p+rf*s;float d=-map(q);if(d<.002)break;s+=max(d,.012);}
 vec3 n2=-nor(q); vec3 e2=refract(rf,n2,1.28); if(dot(e2,e2)<.01)e2=reflect(rf,n2);
 vec3 l=normalize(vec3(-.45,.8,.5)); l.yz=rx*l.yz; l.xz=ry*l.xz;
 vec3 J1=jc(p); vec3 ab=exp(-(1.02-J1)*s*2.3);
 vec3 back=LIVE>.5?mix(G,vec3(1),.5):bg(uv+e2.xy*.35+.1);
 vec3 thr=mix(back,vec3(1),.35)*ab;
 float sss=.5+.5*dot(-nn,l); float th=exp(-s*.8);
 vec3 c=thr*.72+J1*(.26+.34*max(dot(nn,l),0.)+.22*sss*th);
 vec3 r=reflect(rd,nn); mat2 iy=ro(S==0?.42+M.x*.5:.44), ix=ro(-.3); vec3 r2=r; r2.xz=iy*r2.xz; r2.yz=ix*r2.yz;
 c+=env(r2)*(.16+fr*.9);
 vec3 r3=reflect(rf,n2); c+=J1*pow(max(dot(r3,l),0.),6.)*.5;
 return c;
}
void main(){
 vec3 c=vec3(0); float al=0.; int N=CUT>.5?3:1; for(int i=0;i<N;i++)for(int j=0;j<N;j++){vec2 f=gl_FragCoord.xy+(vec2(i,j)+.5)/float(N)-.5; c+=shade((f*2.-R)/min(R.x,R.y)); al+=hitA;}
 if(CUT>.5)c/=max(al,.001); else c/=float(N*N); al/=float(N*N); c=pow(clamp(c,0.,1.),vec3(.97)); if(LIVE<.5)c+=(h(gl_FragCoord.xy*.37)-.5)*.045; if(CUT<.5&&hitA<.5)c=G; o=vec4(c,CUT>.5?al:1.);
}
`;
function mountJelly(canvas){
  const g=canvas.getContext('webgl2',{antialias:false,powerPreference:'low-power'});
  if(!g)return false;
  const p=g.createProgram();
  const vs='#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3:-1,gl_VertexID==2?3:-1);gl_Position=vec4(p,0,1);}';
  for(const[t,s]of[[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,JELLY_FRAG]]){const q=g.createShader(t);g.shaderSource(q,s);g.compileShader(q);if(!g.getShaderParameter(q,g.COMPILE_STATUS))return false;g.attachShader(p,q)}
  g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))return false;g.useProgram(p);
  const u=n=>g.getUniformLocation(p,n),U={T:u('T'),M:u('M'),P:u('P')};
  let px=Math.min(640,Math.round(canvas.clientWidth*2))||480;
  const size=n=>{canvas.width=canvas.height=px=n;g.viewport(0,0,n,n);g.uniform2f(u('R'),n,n)};size(px);
  g.uniform1i(u('S'),0);g.uniform1f(u('Z'),1.12);g.uniform1f(u('LIVE'),1);g.uniform1f(u('CUT'),0);const ground=()=>g.uniform3f(u('G'),...(document.documentElement.dataset.mode==='dark'?[18/255,18/255,18/255]:[1,1,1]));ground();
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  let mx=0,my=0,tx=0,ty=0,sq=0,v=0,down=0,seen=false,raf=0,last=0,slow=0,t=1.2;
  const draw=()=>{g.uniform1f(U.T,t);g.uniform2f(U.M,mx,my);g.uniform1f(U.P,sq);g.drawArrays(g.TRIANGLES,0,3)};
  const tick=now=>{raf=0;const ms=now-last,dt=Math.min(.033,ms/1000||.016);last=now;t+=dt;
    mx+=(tx-mx)*Math.min(1,dt*7);my+=(ty-my)*Math.min(1,dt*7);
    v+=((down-sq)*260-v*9)*dt;sq+=v*dt;draw();
    if(ms>34&&ms<400){if(++slow>12&&px>260){size(Math.round(px*.75));slow=0}}else slow=Math.max(0,slow-1);
    if(seen&&!still.matches)raf=requestAnimationFrame(tick)};
  addEventListener('modechange',function h(){if(!canvas.isConnected)return removeEventListener('modechange',h);ground();draw()});
  new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen){if(still.matches)draw();else if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}}).observe(canvas);
  addEventListener('pointermove',e=>{if(!seen)return;const r=canvas.getBoundingClientRect();tx=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/r.width));ty=Math.max(-1,Math.min(1,(e.clientY-r.top-r.height/2)/r.height))},{passive:true});
  canvas.addEventListener('pointerdown',()=>{down=1});
  for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{down=0});
  return true;
}
