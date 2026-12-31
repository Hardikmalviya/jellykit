// Dock magnification. Every value is a critically damped spring: it starts softly, never overshoots,
// and can be interrupted at any point without a jump.
// and only transforms change, except the glass panel's width.
function mountDock(el,items){
  const links=[...el.querySelectorAll('a')],panel=el.querySelector('.dkp'),sep=el.querySelector('.dks'),tip=el.querySelector('.dkt'),tb=tip.querySelector('b'),ts=tip.querySelector('span'),N=links.length;
  let W=0,base=72,max=116,gap=12,pad=12,sepw=25,reach=190,left0=0,rest=[],restW=0;
  let inside=false,sel=-1,shown=-1,mx=0,tx=0,hov=0,tipX=0,tipO=0,tipW=0,tipC=0,down=-1,raf=0,last=0,touch=false,swapT=0;
  const still=()=>calm(),V={m:0,h:0,x:0,o:0,w:0},press=links.map(()=>0),pv=links.map(()=>0);
  // one exact step of a critically damped spring; w is its speed
  const spring=(x,t,k,w,dt)=>{const a=x-t,b=V[k]+w*a,e=Math.exp(-w*dt);V[k]=(V[k]-w*b*dt)*e;return t+(a+b*dt)*e};
  const size=()=>{const w=el.clientWidth;if(!w||w===W)return;W=w;const s=w<680;gap=s?7:12;pad=s?8:12;sepw=s?15:25;base=s?Math.min(46,(w-60-pad*2-gap*(N-1)-sepw)/N):72;max=Math.round(base*(s?1.4:1.62));reach=base*2.7;
    restW=pad*2+N*base+(N-1)*gap+sepw;left0=(w-restW)/2;let x=pad;rest=links.map((_,i)=>{if(i===N-1)x+=sepw;const c=x+base/2;x+=base+gap;return c});
    el.style.setProperty('--dh',base+pad*2+'px');el.style.setProperty('--dpad',pad+'px');el.style.setProperty('--dmax',max+'px');el.style.setProperty('--dr',Math.round((base+pad*2)*.29)+'px');draw()};
  const layout=()=>{const S=rest.map(c=>{const d=Math.min(1,Math.abs(c-mx)/reach),k=(1+Math.cos(d*Math.PI))/2;return base+(max-base)*k*hov});
    // place icons left to right, then slide the dock so the point under the cursor stays under it
    let x=pad,X=[],f=0,done=mx<=pad;if(done)f=mx;S.forEach((s,i)=>{if(i===N-1)x+=sepw;X.push(x);const a=rest[i]-base/2,b=a+base,g=i===N-2?gap+sepw:gap;if(!done){if(mx<=b){f=x+(mx-a)/base*s;done=true}else if(mx<=b+g||i===N-1){f=x+s+(mx-b);done=true}}x+=s+gap});
    return{S,X,w:x-gap+pad,shift:mx-f}};
  const draw=()=>{const{S,X,w,shift}=layout(),L=left0+shift;panel.style.width=w.toFixed(2)+'px';panel.style.transform=`translate3d(${L.toFixed(2)}px,0,0)`;
    links.forEach((a,i)=>a.style.transform=`translate3d(${(L+X[i]).toFixed(2)}px,0,0) scale(${(S[i]/max).toFixed(4)})${press[i]>.001?` translate(${(press[i]*4).toFixed(2)}%,${(press[i]*-4).toFixed(2)}%) scale(${(1-press[i]*.08).toFixed(4)})`:''}`);
    sep.style.transform=`translate3d(${(L+X[N-1]-gap/2-sepw/2).toFixed(2)}px,0,0)`;
    if(shown>=0){const c=L+X[shown]+S[shown]/2;return c}return tipX};
  const text=i=>{shown=i;tb.textContent=items[i][0];ts.textContent=items[i][1];tip.style.width='';tipW=tip.offsetWidth;if(tipO>.02)tip.style.width=tipC.toFixed(2)+'px'};
  const tick=now=>{raf=0;if(!el.isConnected)return;const dt=Math.min(.034,(now-last)/1000||.016);last=now;const q=still();
    mx=spring(mx,tx,'m',q?90:34,dt);hov=Math.max(0,spring(hov,sel>=0&&!q?1:0,'h',sel>=0?19:15,dt));
    let busy=false;press.forEach((p,i)=>{const t=i===down?1:0;V.p=pv[i];press[i]=spring(p,t,'p',t?48:26,dt);pv[i]=V.p;if(Math.abs(press[i]-t)>.001)busy=true;else press[i]=t});
    const c=draw();if(tipO<.02){tipC=tipW;V.w=V.x=0}else tipC=spring(tipC,tipW,'w',26,dt);
    const lim=Math.max(tipW/2+8,Math.min(W-tipW/2-8,c));tipX=tipO<.02?lim:spring(tipX,lim,'x',q?90:28,dt);tipO=Math.max(0,Math.min(1,spring(tipO,sel>=0?1:0,'o',sel>=0?24:28,dt)));
    tip.style.width=tipC.toFixed(2)+'px';tip.style.opacity=tipO.toFixed(3);tip.style.transform=`translate3d(${(tipX-tipC/2).toFixed(2)}px,${q?0:((tipO-1)*8).toFixed(2)}px,0) scale(${q?1:(.94+tipO*.06).toFixed(4)})`;
    if(busy||sel>=0&&(Math.abs(tx-mx)>.02||Math.abs(1-hov)>.0005&&!q||Math.abs(tipX-lim)>.02||Math.abs(tipC-tipW)>.02||tipO<.999)||sel<0&&(hov>.0005||tipO>.003))raf=requestAnimationFrame(tick);else if(sel<0){hov=tipO=V.h=V.o=0;tip.style.opacity=0;draw()}};
  const run=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
  const pick=i=>{if(i===sel)return;const was=sel;sel=i;if(i<0){run();return}
    clearTimeout(swapT);[tb,ts].forEach(n=>n.getAnimations?.().forEach(a=>a.cancel()));
    if(was<0&&tipO<.3||still())text(i);else{[tb,ts].forEach(n=>n.animate?.([{opacity:1},{opacity:0}],{duration:60,fill:'forwards'}));swapT=setTimeout(()=>{if(sel<0)return;text(sel);tip.style.width=tipC.toFixed(2)+'px';[tb,ts].forEach(n=>{n.getAnimations?.().forEach(a=>a.cancel());n.animate?.([{opacity:0},{opacity:1}],{duration:160,easing:'ease-out'})});run()},60)}run()};
  const near=x=>{let b=0,d=1e9;const{S,X,shift}=layout();S.forEach((s,i)=>{const q=Math.abs(shift+X[i]+s/2-x)-s/2;if(q<d){d=q;b=i}});return b};
  const inDock=(x,y)=>{const{w,shift}=layout(),r=el.getBoundingClientRect(),top=r.bottom-pad-base-(max-base)*hov-pad;return x>=shift-6&&x<=shift+w+6&&y>=top&&y<=r.bottom+6};
  const at=e=>{const r=el.getBoundingClientRect();return[e.clientX-r.left-left0,e.clientY]};
  const move=e=>{const[x,y]=at(e);if(!inDock(x,y)){if(inside){inside=false;pick(-1)}return}tx=Math.max(0,Math.min(restW,x));if(!inside&&hov<.05){mx=tx;V.m=0}inside=true;pick(near(tx));run()};
  const zone=el.parentNode;
  zone.addEventListener('pointermove',e=>{touch=e.pointerType==='touch';move(e)},{passive:true});zone.addEventListener('pointerleave',e=>{if(e.pointerType==='touch')return;inside=false;pick(-1)});
  let armed=-1;zone.addEventListener('pointerdown',e=>{touch=e.pointerType==='touch';if(touch){armed=sel;move(e)}},{passive:true});
  // On touch the first tap shows the description and the second opens the link.
  el.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&touch&&armed!==links.indexOf(a))e.preventDefault()});
  el.addEventListener('pointerdown',e=>{down=links.indexOf(e.target.closest('a'));run()},{passive:true});const up=()=>{if(down>=0){down=-1;run()}};['pointerup','pointercancel','pointerleave'].forEach(t=>zone.addEventListener(t,up));
  document.addEventListener('pointerdown',function out(e){if(!el.isConnected)return document.removeEventListener('pointerdown',out);if(!zone.contains(e.target)){inside=false;pick(-1)}},{passive:true});
  links.forEach((a,i)=>{a.addEventListener('focus',()=>{if(!a.matches(':focus-visible'))return;tx=rest[i];if(hov<.05)mx=tx;pick(i)});a.addEventListener('blur',()=>{if(!inside)pick(-1)});a.addEventListener('dragstart',e=>e.preventDefault())});
  new ResizeObserver(size).observe(el);size();
}
