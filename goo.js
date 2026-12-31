// "Your files stay with you": jelly files inside a liquid glass bubble.
// Matter.js moves the jellies, a ring of springs is the glass wall, and one shader draws it all.
const HULLS={"pdf":[[-0.275,-0.3],[-0.233,-0.35],[-0.175,-0.358],[0.033,-0.367],[0.083,-0.35],[0.233,-0.183],[0.25,-0.15],[0.25,0.075],[0.233,0.267],[0.183,0.308],[-0.133,0.367],[-0.2,0.367],[-0.258,0.3],[-0.275,0.083]],"images":[[-0.383,-0.2],[-0.342,-0.267],[-0.3,-0.283],[-0.058,-0.308],[0.267,-0.317],[0.308,-0.3],[0.342,-0.25],[0.325,0.183],[0.292,0.225],[0.242,0.242],[-0.05,0.3],[-0.258,0.325],[-0.325,0.308],[-0.367,0.242]],"media":[[-0.275,-0.325],[-0.25,-0.358],[-0.2,-0.367],[0.017,-0.258],[0.3,-0.092],[0.342,-0.05],[0.342,-0.008],[0.283,0.05],[0.008,0.267],[-0.158,0.383],[-0.2,0.383],[-0.25,0.342],[-0.258,0.317],[-0.275,0.058]],"data":[[-0.325,-0.267],[-0.275,-0.333],[-0.083,-0.392],[0.108,-0.392],[0.258,-0.333],[0.317,-0.25],[0.308,0.0],[0.283,0.267],[0.183,0.375],[0.025,0.417],[-0.133,0.4],[-0.2,0.367],[-0.292,0.25],[-0.317,0.017]],"text":[[-0.325,-0.283],[-0.3,-0.308],[-0.258,-0.317],[-0.042,-0.333],[0.233,-0.342],[0.267,-0.333],[0.3,-0.3],[0.3,-0.2],[0.158,0.275],[0.125,0.3],[-0.025,0.333],[-0.108,0.342],[-0.167,0.292],[-0.325,-0.167]],"files":[[-0.383,-0.15],[-0.367,-0.242],[-0.342,-0.267],[-0.067,-0.292],[0.275,-0.233],[0.342,-0.192],[0.383,-0.058],[0.375,0.217],[0.317,0.258],[0.058,0.308],[-0.258,0.358],[-0.308,0.342],[-0.367,0.258],[-0.383,-0.017]],"security":[[-0.308,-0.05],[-0.183,-0.308],[-0.117,-0.375],[-0.042,-0.4],[0.05,-0.4],[0.117,-0.375],[0.175,-0.3],[0.292,-0.058],[0.275,0.25],[0.225,0.3],[-0.183,0.375],[-0.242,0.358],[-0.292,0.292],[-0.308,0.1]],"developer":[[-0.442,-0.008],[-0.367,-0.1],[-0.2,-0.275],[0.008,-0.317],[0.175,-0.292],[0.308,-0.167],[0.392,-0.05],[0.383,-0.008],[0.317,0.083],[0.167,0.242],[-0.033,0.308],[-0.158,0.3],[-0.375,0.142],[-0.45,0.067]]};
const GOO_FRAG=`#version 300 es
precision highp float; precision highp sampler2DArray;
uniform vec2 R; uniform float K,T,SZ,DK; uniform vec2 C; uniform sampler2D W; uniform sampler2DArray J; uniform vec4 I[8]; uniform vec2 Q[8]; uniform vec3 B[7]; out vec4 o;
const float N=256.,PI=6.2831853;
float rf(float i){return texelFetch(W,ivec2(int(mod(i,N)),0),0).r;}
vec2 wall(float a){float x=a/PI*N,i=floor(x),f=x-i;float p0=rf(i-1.),p1=rf(i),p2=rf(i+1.),p3=rf(i+2.); // cubic b-spline: smooth radius and slope
 float f2=f*f,f3=f2*f;float v=(p0*(1.-3.*f+3.*f2-f3)+p1*(4.-6.*f2+3.*f3)+p2*(1.+3.*f+3.*f2-3.*f3)+p3*f3)/6.;
 float d=(p0*(-1.+2.*f-f2)+p1*(-4.*f+3.*f2)+p2*(1.+2.*f-3.*f2)+p3*f2)*.5;return vec2(v,d*N/PI);}
float g(float x,float c,float w){x=(x-c)/w;return exp(-x*x);}
vec4 item(int i,vec2 p,float blur){vec2 q=p-I[i].xy;q/=vec2(1.+Q[i].x*.8,1.-Q[i].x);float c=cos(I[i].z),s=sin(I[i].z);q=mat2(c,-s,s,c)*q;q=q/SZ+.5;
 if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return vec4(0);return textureLod(J,vec3(q,float(i)),max(blur,log2(320./(SZ*K))));}
void main(){
 vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/K,v=p-C;float r=length(v)+.001,a=atan(v.y,v.x);if(a<0.)a+=PI;
 vec2 w=wall(a);vec2 er=v/r,et=vec2(-er.y,er.x);vec2 G=er-et*(w.y/max(r,60.));float gl=length(G);vec2 n=G/gl;float d=(w.x-r)/gl;
 float al=smoothstep(-.6/K,.6/K+.35,d);if(al<=0.){o=vec4(0);return;}
 vec2 ext=vec2(rf(0.),rf(64.));vec2 uv=v/ext;
 float rim=clamp(min(ext.x,ext.y)*.3,30.,54.),t=clamp(d/rim,0.,1.),k=1.-t;float bend=k*k;
 vec3 Nn=normalize(vec3(n*pow(k,1.35),sqrt(max(0.,1.-pow(k,2.7)))+.02));
 // liquid body: pale, with light pooling low right
 vec3 col=mix(vec3(.80,.905,.985),vec3(.66,.825,.955),smoothstep(-1.,.9,uv.y+uv.x*.25));
 col=mix(col,vec3(.93,.975,1.),.75*exp(-dot((uv-vec2(.5,.62))*vec2(1.1,1.9),(uv-vec2(.5,.62))*vec2(1.1,1.9))*1.6));
 vec3 night=mix(vec3(.085,.17,.34),vec3(.045,.10,.225),smoothstep(-1.,.9,uv.y+uv.x*.25))+vec3(.05,.10,.18)*exp(-dot((uv-vec2(.5,.62))*vec2(1.1,1.9),(uv-vec2(.5,.62))*vec2(1.1,1.9))*1.6);col=mix(col,night,DK);
 col+=.03*(1.-DK*.6)*sin(uv.x*5.+T*.35+sin(uv.y*4.-T*.27)*1.3)*vec3(.8,1.,1.1)*(1.-bend);
 vec2 ps=p+n*bend*rim*.55-n*g(d,rim*.85,rim*.4)*3.; // the rim bends what is behind it
 float sh=0.;for(int i=0;i<8;i++){vec2 o1=ps-vec2(SZ*.06,SZ*.14),j=vec2(SZ*.045,-SZ*.03);sh=max(sh,(item(i,o1+j,4.4).a+item(i,o1-j,4.4).a+item(i,o1+j.yx,4.4).a+item(i,o1-j.yx,4.4).a)*.25);}
 col=mix(col,col*vec3(.46,.68,.90),sh*.55);
 for(int i=0;i<7;i++){float L=length(ps-B[i].xy),z=B[i].z;if(L<z+1.){float e=L/z;vec2 u=(ps-B[i].xy)/z;col=mix(col,col*vec3(.72,.87,.97),smoothstep(.55,1.,e)*smoothstep(1.1,.95,e)*.8);col+=.75*exp(-dot(u+vec2(.38,.42),u+vec2(.38,.42))*14.)+.25*exp(-dot(u-vec2(.4,.45),u-vec2(.4,.45))*9.)*smoothstep(1.,.8,e);}}
 for(int i=0;i<8;i++){vec4 c=item(i,ps,0.);col=col*(1.-c.a)+c.rgb;}
 // glass wall: absorption, edge lines, then reflections of a studio
 float up=dot(n,normalize(vec2(-.45,-.9))),dn=dot(n,normalize(vec2(.6,.8)));
 col=mix(col,col*vec3(.50,.76,.95),bend*.62*(1.-DK*.7));
 float deep=g(d,2.2,2.4)*.85+g(d,rim*.3,rim*.085)*(.20+.55*smoothstep(.35,1.,abs(up)))+g(d,rim*.62,rim*.07)*.16;
 col=mix(col,mix(vec3(.05,.36,.68),vec3(.22,.55,1.),DK),clamp(deep,0.,1.)*(.42+.4*smoothstep(-.2,.95,up)+.28*smoothstep(.2,-.9,uv.x)));
 col=mix(col,mix(vec3(.90,.97,1.),vec3(.45,.68,1.),DK),(1.-DK*.35)*(g(d,rim*.17,rim*.055)*(.55+.35*dn)+g(d,rim*.46,rim*.075)*.38));
 float arc=g(d,rim*.62,rim*.15),ta=atan(v.y/ext.y,v.x/ext.x); // long window highlight, upper left
 float win=smoothstep(-2.85,-2.5,ta)*smoothstep(-1.84,-2.2,ta);col=mix(col,vec3(1),arc*win*mix(.95,.75,DK));
 float w2=smoothstep(-1.80,-1.70,ta)*smoothstep(-1.50,-1.64,ta);col=mix(col,vec3(1),arc*w2*.45);
 float bot=smoothstep(.18,.55,ta)*smoothstep(1.35,.75,ta);col=mix(col,vec3(1),g(d,rim*.5,rim*.30)*bot*mix(.58,.22,DK));
 float bl=smoothstep(2.0,2.3,ta)*smoothstep(2.9,2.6,ta);col=mix(col,vec3(.93,.98,1.),g(d,rim*.42,rim*.12)*bl*mix(.6,.25,DK));
 col+=pow(1.-Nn.z,4.)*vec3(.10,.13,.16);
 o=vec4(clamp(col,0.,1.)*al,al);}`;
function mountGoo(el,said){
  const cats=Object.keys(HULLS),cv=el.querySelector('canvas'),still=calm(),{Engine,Bodies,Body,Composite,Sleeping}=Matter,N=256,TAU=Math.PI*2;
  const g=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});
  const fail=()=>{el.classList.add('nogl');el.innerHTML=cats.map(c=>`<img src="img/jelly/${c}.webp" alt="">`).join('')};
  if(!g)return fail();
  const P=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3:-1,gl_VertexID==2?3:-1);gl_Position=vec4(p,0,1);}'],[g.FRAGMENT_SHADER,GOO_FRAG]]){const q=g.createShader(t);g.shaderSource(q,s);g.compileShader(q);if(!g.getShaderParameter(q,g.COMPILE_STATUS)){console.error(g.getShaderInfoLog(q));return fail()}g.attachShader(P,q)}
  g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))return fail();g.useProgram(P);
  const u=n=>g.getUniformLocation(P,n),U={};for(const n of['R','K','T','SZ','DK','C','W','J','I','Q','B'])U[n]=u(n);
  const wt=g.createTexture(),jt=g.createTexture();
  g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,wt);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);
  g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D_ARRAY,jt);g.texStorage3D(g.TEXTURE_2D_ARRAY,9,g.RGBA8,320,320,8);
  g.texParameteri(g.TEXTURE_2D_ARRAY,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D_ARRAY,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D_ARRAY,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
  g.uniform1i(U.W,0);g.uniform1i(U.J,1);

  let W=0,H=0,K=1,cap=2,cx,cy,rx,ry,S,ready=false,seen=false,raf=0,last=0,acc=0,time=0,slow=0,grab=null,tries=0,out=false,ptr=null;
  const rad=new Float32Array(N),vel=new Float32Array(N),tgt=new Float32Array(N),tmp=new Float32Array(N),base=new Float32Array(N),cosA=new Float32Array(N),sinA=new Float32Array(N);
  for(let i=0;i<N;i++){cosA[i]=Math.cos(i/N*TAU);sinA[i]=Math.sin(i/N*TAU)}
  const rest=a=>{const c=Math.abs(Math.cos(a))/rx,s=Math.abs(Math.sin(a))/ry,n=2.75;return Math.pow(Math.pow(c,n)+Math.pow(s,n),-1/n)};
  const eng=Engine.create({positionIterations:10,velocityIterations:8});eng.gravity.y=0;
  let items=[],walls=[];const air=[...Array(7)].map((_,i)=>({s:i*2.399,z:0,x:0,y:0}));
  const seed=()=>{Composite.clear(eng.world,false);items=[];walls=[];
    // solid wall just outside the resting glass, so a jelly can press the glass a little before it stops
    const M=72;for(let i=0;i<M;i++){const a=i/M*TAU,b=(i+1)/M*TAU,A=rest(a)+4,B=rest(b)+4,x1=Math.cos(a)*A,y1=Math.sin(a)*A,x2=Math.cos(b)*B,y2=Math.sin(b)*B,t=Math.atan2(y2-y1,x2-x1),L=Math.hypot(x2-x1,y2-y1);
      walls.push(Bodies.rectangle(cx+(x1+x2)/2+Math.sin(t)*30,cy+(y1+y2)/2-Math.cos(t)*30,L+14,60,{isStatic:true,angle:t,friction:.05,restitution:.35,collisionFilter:{category:2}}))}
    items=cats.map((c,i)=>{const v=HULLS[c].map(p=>({x:p[0]*S,y:p[1]*S})),m=Matter.Vertices.centre(Matter.Vertices.create(v,null)),per=W<700?2:4,row=Math.floor(i/per),x=cx+(per===2?((i%2)-.5)*rx*.82:((i%per)-1.5)*rx*.44+(row?rx*.09:-rx*.07)),y=cy+(per===2?(row-1.5)*.42:row?.33:-.33)*ry+((i*5)%3-1)*ry*.05;
      const b=Bodies.fromVertices(x,y,[v],{restitution:.28,friction:.08,frictionStatic:.1,frictionAir:.028,density:.001,angle:((i*71)%50-25)/80,collisionFilter:{category:1,mask:3}});return{b,m,hx:x,hy:y,q:0,qv:0,free:false}});
    Composite.add(eng.world,walls.concat(items.map(t=>t.b)))};
  const size=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||(w===W&&h===H))return;W=w;H=h;const sm=W<700;rx=sm?W*.455:Math.min(W*.365,462);ry=sm?H*.43:H*.385;S=sm?Math.min(124,W*.3):Math.min(168,W*.133);cx=W/2;cy=H/2;res();
    for(let i=0;i<N;i++){base[i]=rest(i/N*TAU);rad[i]=base[i];vel[i]=0}grab=null;seed();if(still){for(let i=0;i<900;i++)step(1/120);items.forEach(t=>t.q=0)}draw();wake()};
  const res=()=>{K=Math.min(devicePixelRatio||1,cap);cv.width=Math.round(W*K);cv.height=Math.round(H*K);g.viewport(0,0,cv.width,cv.height)};
  const at=(x,y)=>{const a=Math.atan2(y-cy,x-cx);return{a:a<0?a+TAU:a,r:Math.hypot(x-cx,y-cy)}};
  const push=(a,f,wd)=>{for(let i=0;i<N;i++){let d=Math.abs(i/N*TAU-a);d=Math.min(d,TAU-d);vel[i]+=f*Math.exp(-d*d/(wd*wd))}};
  Matter.Events.on(eng,'collisionStart',e=>{for(const p of e.pairs){const A=p.bodyA,B=p.bodyB,s=Math.hypot(A.velocity.x-B.velocity.x,A.velocity.y-B.velocity.y);if(s<.5)continue;for(const b of[A,B]){const t=items.find(t=>t.b===b);if(t)t.qv+=Math.min(4.5,s*.55)}
    if(A.isStatic||B.isStatic){const m=A.isStatic?B:A,q=at(m.position.x,m.position.y);push(q.a,Math.min(170,s*26),.16)}}});
  const step=dt=>{time+=dt;
    items.forEach((t,i)=>{const b=t.b,m=b.mass;
      if(grab?.i===i){const q=at(grab.x,grab.y),lim=rest(q.a)-S*.46,ov=Math.max(0,q.r-lim),e=ov?lim+165*(1-Math.exp(-ov/230)):q.r;
        const gx=Math.max(S*.62,Math.min(W-S*.62,cx+Math.cos(q.a)*e)),gy=Math.max(S*.62,Math.min(H-S*.62,cy+Math.sin(q.a)*e));if(ov>S*.45)out=true;
        const vx=(gx-b.position.x)*.16,vy=(gy-b.position.y)*.16;Body.setVelocity(b,{x:b.velocity.x*.35+vx*.65,y:b.velocity.y*.35+vy*.65});Body.setAngularVelocity(b,b.angularVelocity*.94+vx*.0009)}
      else{const f=.00000034*m*S; // neutrally buoyant: slow currents, and a faint drift back so they stay spread out
        Body.applyForce(b,b.position,{x:(t.hx-b.position.x)*.0000019*m,y:(t.hy-b.position.y)*.0000019*m});
        Body.applyForce(b,b.position,{x:Math.sin(time*.55+i*1.9+b.position.y*.006)*f,y:Math.cos(time*.43+i*2.3+b.position.x*.005)*f*1.25});
        if(ptr&&!grab){const dx=b.position.x-ptr.x,dy=b.position.y-ptr.y,l=Math.hypot(dx,dy);if(l<S){const z=(1-l/S)*.0000022*m*S/150;Body.applyForce(b,b.position,{x:ptr.vx*z,y:ptr.vy*z})}}
        const a=Math.atan2(Math.sin(b.angle),Math.cos(b.angle));Body.setAngularVelocity(b,b.angularVelocity*.992-a*.00034)}
      // a jelly beyond the wall ignores it, and the glass hauls it home
      const q=at(b.position.x,b.position.y),lim=rest(q.a)-S*.44;const outside=q.r>lim+4;
      if(outside&&(t.free||grab?.i===i)){t.free=true;if(grab?.i!==i){const pull=Math.min(130,q.r-lim)*.000034*m;Body.applyForce(b,b.position,{x:-Math.cos(q.a)*pull,y:-Math.sin(q.a)*pull})}}
      else if(t.free&&q.r<lim-2)t.free=false;
      b.collisionFilter.mask=t.free||grab?.i===i?1:3;
      if(!t.free&&grab?.i!==i&&q.r>rest(q.a)){t.free=true} // safety net: never lose one
      t.qv+=(-t.q*300-t.qv*12)*dt;t.q=Math.max(-.2,Math.min(.24,t.q+t.qv*dt))});
    Engine.update(eng,dt*1000);
    // where the glass wants to be: its resting shape, or around whatever presses on it
    for(let i=0;i<N;i++){const a=i/N*TAU;tgt[i]=base[i]+Math.sin(a*2+time*.7)*2.4+Math.sin(a*3-time*.9)*1.8}
    const m=S*.12;for(const t of items)for(const p of t.b.vertices){const x=p.x-cx,y=p.y-cy,l=Math.hypot(x,y);if(l<40)continue;let ai=Math.atan2(y,x)/TAU*N;if(ai<0)ai+=N;if(l+m<rest(ai/N*TAU)-6)continue;const h=Math.ceil(Math.asin(Math.min(.9,m/l))/TAU*N)+1;
      for(let j=-h;j<=h;j++){const i=((Math.round(ai)+j)%N+N)%N,bb=x*cosA[i]+y*sinA[i],q=bb*bb-(x*x+y*y-m*m);if(q>0&&bb>0)tgt[i]=Math.max(tgt[i],bb+Math.sqrt(q))}}
    for(let k=0;k<44;k++)for(let i=0;i<N;i++)tgt[i]=Math.max(tgt[i],(tgt[(i+N-1)%N]+tgt[(i+1)%N])/2-.11);
    for(let k=0;k<5;k++){for(let i=0;i<N;i++)tmp[i]=(tgt[(i+N-1)%N]+2*tgt[i]+tgt[(i+1)%N])/4;tgt.set(tmp)}
    let A0=0,A1=0;for(let i=0;i<N;i++){A0+=base[i]*base[i];A1+=tgt[i]*tgt[i]}const sq=1-Math.max(0,A1/A0-1)*.16; // stretch one side and the rest slims down
    for(let i=0;i<N;i++){const L=(rad[(i+N-1)%N]+rad[(i+1)%N])/2-rad[i];tmp[i]=((tgt[i]*sq-rad[i])*210+L*5200-vel[i]*7.5)*dt}
    for(let i=0;i<N;i++){vel[i]+=tmp[i];rad[i]+=vel[i]*dt}
    for(const[i,b]of air.entries()){b.z=(3+(i*37%5))*(W<700?.8:1.15);const c=(time*.045*(1+(i%3)*.35)+i*.37)%1,x0=((i*61)%100/50-1)*rx*.72;b.x=cx+x0*(1-c*.25)+Math.sin(time*1.3+b.s)*6;b.y=cy+ry*(.74-1.42*c)}};
  const I=new Float32Array(32),Q=new Float32Array(16),B=new Float32Array(21);
  const draw=()=>{if(!ready)return;items.forEach((t,i)=>{const a=t.b.angle,c=Math.cos(a),s=Math.sin(a);I[i*4]=t.b.position.x-(c*t.m.x-s*t.m.y);I[i*4+1]=t.b.position.y-(s*t.m.x+c*t.m.y);I[i*4+2]=a;Q[i*2]=t.q});air.forEach((b,i)=>{B[i*3]=b.x;B[i*3+1]=b.y;B[i*3+2]=b.z||.01});
    g.activeTexture(g.TEXTURE0);g.texImage2D(g.TEXTURE_2D,0,g.R32F,N,1,0,g.RED,g.FLOAT,rad);
    g.uniform2f(U.R,cv.width,cv.height);g.uniform1f(U.K,K);g.uniform1f(U.T,time);g.uniform1f(U.SZ,S);g.uniform1f(U.DK,document.documentElement.dataset.mode==='dark'?1:0);g.uniform2f(U.C,cx,cy);g.uniform4fv(U.I,I);g.uniform2fv(U.Q,Q);g.uniform3fv(U.B,B);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.drawArrays(g.TRIANGLES,0,3)};
  const loop=now=>{raf=0;if(!el.isConnected){g.getExtension('WEBGL_lose_context')?.loseContext();return}const ms=now-last;last=now;acc+=Math.min(50,ms)/1000;let n=0;while(acc>=1/120&&n++<7){step(1/120);acc-=1/120}if(n>7)acc=0;if(ptr){ptr.vx*=.8;ptr.vy*=.8}draw();
    if(ms>26&&ms<300){if(++slow>30&&cap>1){cap=cap>1.5?1.5:1;res();slow=0}}else slow=Math.max(0,slow-1); // drop resolution before dropping frames
    if(seen)raf=requestAnimationFrame(loop)};
  const wake=()=>{if(!raf&&seen&&!still&&ready){last=performance.now();acc=0;raf=requestAnimationFrame(loop)}};
  addEventListener('modechange',function h(){el.isConnected?draw():removeEventListener('modechange',h)});
  const pos=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  const hit=p=>{for(let i=items.length-1;i>=0;i--)if(Matter.Vertices.contains(items[i].b.vertices,p))return i;for(let i=0;i<items.length;i++)if(Math.hypot(items[i].b.position.x-p.x,items[i].b.position.y-p.y)<S*.36)return i;return-1};
  if(!still){
    cv.addEventListener('pointerdown',e=>{if(e.button)return;const p=pos(e),i=hit(p);if(i<0){const q=at(p.x,p.y);if(q.r<rest(q.a))push(q.a,-150,.3);return}const b=items[i].b;grab={i,x:b.position.x,y:b.position.y,ox:b.position.x-p.x,oy:b.position.y-p.y,id:e.pointerId};out=false;items[i].qv+=2.4;cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing';e.preventDefault()});
    cv.addEventListener('pointermove',e=>{const p=pos(e);if(grab){if(grab.id===e.pointerId){grab.x=p.x+grab.ox;grab.y=p.y+grab.oy}return}if(e.pointerType==='touch')return;ptr=ptr?{x:p.x,y:p.y,vx:ptr.vx*.5+(p.x-ptr.x)*.5,vy:ptr.vy*.5+(p.y-ptr.y)*.5}:{x:p.x,y:p.y,vx:0,vy:0};cv.style.cursor=hit(p)<0?'':'grab'});
    cv.addEventListener('pointerleave',()=>{ptr=null});
    const up=e=>{if(!grab||grab.id!==e.pointerId)return;grab=null;cv.style.cursor='';if(out){tries++;said(tries)}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('lostpointercapture',up);
    cv.addEventListener('touchstart',e=>{const t=e.touches[0];if(t&&hit(pos(t))>=0)e.preventDefault()},{passive:false});
  }
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(el.isConnected)fail()});
  Promise.all(cats.map(c=>{const i=new Image();i.src=`img/jelly/${c}.webp`;return i.decode().then(()=>createImageBitmap(i,{premultiplyAlpha:'premultiply'}))})).then(bs=>{if(!el.isConnected)return;g.activeTexture(g.TEXTURE1);bs.forEach((b,i)=>g.texSubImage3D(g.TEXTURE_2D_ARRAY,0,0,0,i,320,320,1,g.RGBA,g.UNSIGNED_BYTE,b));g.generateMipmap(g.TEXTURE_2D_ARRAY);ready=true;draw();wake()}).catch(fail);
  new ResizeObserver(size).observe(el);new IntersectionObserver(([e])=>{seen=e.isIntersecting;wake()},{rootMargin:'80px'}).observe(el);
}
