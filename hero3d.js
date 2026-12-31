// Hero: the app lies back in perspective with files around it. Scrolling stands it up flat
// while the files slide underneath. Only transforms and opacity change per frame.
const SHEETS=[ // html, class, x (fraction of width), y, width, height, depth, spin, where it slides to (dx fraction, dy)
  ['<b>contract.pdf</b><u></u><u></u><u style="width:72%"></u><span class="sg">Sign here</span>','pdf',.05,-236,250,206,-14,-3,.16,300],
  ['<b># Title</b><p>**bold** _it_</p><u></u><u style="width:60%"></u>','md',.275,-262,214,128,-52,2,.08,340],
  ['<table><tr><th>id</th><th>name</th><th>city</th><th>qty</th></tr><tr><td>1</td><td>Ada</td><td>Paris</td><td>12</td></tr><tr><td>2</td><td>Lin</td><td>Oslo</td><td>8</td></tr><tr><td>3</td><td>Mo</td><td>Rome</td><td>21</td></tr></table>','csv',.665,-222,330,176,-20,1.5,-.16,310],
  ['<img src="img/media.webp" alt="">','art',.478,-268,196,158,-46,-2.5,.02,360],
  ['<b>#FF8FC7</b><p>rgb(255 143 199)</p>','col',.36,-118,214,98,-34,3,.05,240],
  ['<pre>{\n  "tool": "json",\n  "local": true\n}</pre>','json',-.15,56,230,170,-26,-4,.3,60],
  ['<b>Invoice</b><p>#001</p><u></u><u style="width:80%"></u><strong>$3,480</strong>','inv',.955,24,220,236,-30,3,-.32,40]];
const sceneHTML=win=>`<div class="track"><div class="scene"><div class="sky" aria-hidden="true"><img src="img/field.webp" alt=""><canvas></canvas></div><svg class="wire" aria-hidden="true"><path/><path/></svg>
  <a class="call cl" href="#tools-pdf">${ic('pdf','color:var(--h-pdf)')}<b>PDF</b><span>contract.pdf</span></a><a class="call cr" href="#tools-data">${ic('data','color:var(--h-data)')}<b>Data</b><span>sales.csv</span></a>
  <div class="plane"><i class="ply"></i><i class="ply"></i>${SHEETS.map(s=>`<div class="sheet3 ${s[1]}" aria-hidden="true" style="left:${s[2]*100}%;top:${s[3]}px;width:${s[4]}px;height:${s[5]}px">${s[0]}</div>`).join('')}<button class="back"><span class="tl" aria-hidden="true"><i></i><i></i><i></i></span><b></b></button>${win}</div><aside class="panel" aria-label="Where your files go"><h3>${$('.logo').innerHTML}Jellykit</h3><ul><li><img src="img/icons/images.webp" alt=""><span>Tool</span><b id="pt"></b></li><li><img src="img/icons/files.webp" alt=""><span>Runs in</span><b>This browser tab</b></li><li><img src="img/icons/security.webp" alt=""><span>Your files</span><b>Never leave this device</b></li></ul><p>Nothing was uploaded.</p></aside><div class="fade3" aria-hidden="true"></div></div></div>`;

function mountHero3D(){
  const track=$('.track'),scene=$('.scene'),plane=$('.plane'),win=$('.win'),sheets=$$('.sheet3'),plies=$$('.ply'),fade=$('.fade3'),calls=$$('.call'),lead=$('.wire'),sky=$('.sky'),skyi=$('.sky img'),air=mountAscii(sky),back=$('.back'),panel=$('.panel'),paths=$$('path',lead);
  if(calm()){mountAscii($('.sky'));track.classList.add('still');return}
  let total=1,small=false,wide=true,cur=0,intro=0,mx=0,my=0,tx=0,ty=0,raf=0,last=0,flat=false,W=0,sw=0,off=0;
  const mix=(a,b,k)=>a+(b-a)*k,clamp=v=>Math.max(0,Math.min(1,v)),span=(v,a,b)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
  const measure=()=>{small=innerWidth<=680;wide=innerWidth>=1080;const h=scene.offsetHeight,top=Math.max(80,Math.round((innerHeight-h)/2+32));
    track.style.setProperty('--extra',small?'0px':Math.round(innerHeight*.86)+'px');scene.style.top=top+'px';
    const y=track.getBoundingClientRect().top+scrollY;total=small?Math.max(160,y-90):Math.max(200,y-top)+innerHeight*.86*.84;W=plane.offsetWidth;sw=scene.offsetWidth;off=(sw-W)/2-plane.offsetLeft;lead.setAttribute('viewBox',`0 0 ${sw} ${scene.offsetHeight}`);kick()};
  const place=()=>{
    const p=cur,f=Math.min(1,p/.74),e=f*.35+f*f*(3-2*f)*.65,u=1-e,rise=1-Math.pow(1-intro,3);
    if(p>.9994){if(!flat){flat=true;scene.classList.add('flat')}return}
    if(flat){flat=false;scene.classList.remove('flat')}
    const ang=(small?46:57)*u+(1-rise)*14,sc=mix(small?.86:Math.min(1.14,sw*.81/W),1,e),ty0=(small?26:50)*u+(1-rise)*70;
    plane.style.transform=`translate3d(${(off*(1-span(p,.68,.93))).toFixed(2)}px,${ty0.toFixed(2)}px,0) rotateX(${(ang-my*2.4*u).toFixed(3)}deg) rotateY(${(mx*3.2*u).toFixed(3)}deg) scale(${sc.toFixed(4)})`;
    scene.style.opacity=rise.toFixed(3);
    for(const[s,z]of[['.sbar',11],['.side',8],['.ph',12],['.cmp',26],['.ctl',16]]){const n=win.querySelector(s);if(n)n.style.transform=`translateZ(${(z*u*(small?.5:1)+(s==='.sbar'?1:.5)).toFixed(2)}px)`}
    plies.forEach((n,i)=>n.style.transform=`translateZ(${(-(i+1)*17*u-.5*(i+1)).toFixed(2)}px)`);
    sheets.forEach((n,i)=>{const s=SHEETS[i],k=span(e,.03+i*.022,.5+i*.025),lift=(1-rise)*(60+i*26);n.style.transform=`translate3d(${(s[8]*W*k).toFixed(2)}px,${(s[9]*k-lift).toFixed(2)}px,${(s[6]*(.35+.65*u)-6).toFixed(2)}px) rotate(${(s[7]*(1-k)).toFixed(3)}deg)`});
    fade.style.opacity=(1-span(e,.06,.5)).toFixed(3);
    const k=span(p,.68,.93),q=span(p,.82,1);sky.style.opacity=k.toFixed(3);air.kick(k>.01);sky.style.transform=`scale(${mix(.94,1,k).toFixed(4)})`;skyi.style.transform=`scale(${mix(1.16,1,k).toFixed(4)})`;
    back.style.opacity=k.toFixed(3);back.style.visibility=k<.02?'hidden':'';back.style.transform=`translate3d(0,${(44*(1-k)).toFixed(2)}px,-4px)`;
    panel.style.opacity=q.toFixed(3);panel.style.visibility=q<.02?'hidden':'';panel.style.transform=`translate3d(${(28*(1-q)).toFixed(2)}px,0,0)`;
    const co=wide?(1-span(e,.01,.13))*span(rise,.7,1):0;calls.forEach(c=>{c.style.opacity=co.toFixed(3);c.style.visibility=co<.02?'hidden':''});lead.style.opacity=co.toFixed(3);
    if(co>.02){const o=scene.getBoundingClientRect(),a=sheets[0].getBoundingClientRect(),b=sheets[2].getBoundingClientRect(),l=calls[0].offsetTop+34,r=calls[1].offsetTop+34;
      const ax=a.left-o.left+14,ay=a.top-o.top+a.height*.55,bx=b.right-o.left-12,by=b.top-o.top+b.height*.5;
      paths[0].setAttribute('d',`M0 ${l}H${(ax-Math.abs(ay-l)).toFixed(1)}L${ax.toFixed(1)} ${ay.toFixed(1)}`);paths[1].setAttribute('d',`M${sw} ${r}H${(bx+Math.abs(by-r)).toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}`)}
  };
  const loop=now=>{raf=0;if(!track.isConnected)return;const dt=Math.min(.05,(now-last)/1000)||.016;last=now;const goal=clamp(scrollY/total),f=1-Math.exp(-dt*11),g=1-Math.exp(-dt*5);
    cur+=(goal-cur)*f;if(Math.abs(goal-cur)<.0004)cur=goal;intro=Math.min(1,intro+dt/1.1);mx+=(tx-mx)*g;my+=(ty-my)*g;place();
    if(cur!==goal||intro<1||(cur<1&&Math.abs(tx-mx)+Math.abs(ty-my)>.002))raf=requestAnimationFrame(loop)};
  const kick=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}};
  const on=(t,n,fn)=>t.addEventListener(n,function h(e){if(!track.isConnected)return t.removeEventListener(n,h);fn(e)},{passive:true});
  on(window,'scroll',kick);on(window,'resize',measure);
  on(window,'pointermove',e=>{if(e.pointerType==='touch'||cur>=1)return;tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;kick()});
  win.addEventListener('click',()=>requestAnimationFrame(kick));
  let rh=0;new ResizeObserver(()=>{if(win.offsetHeight!==rh){rh=win.offsetHeight;measure()}}).observe(win);
  document.fonts?.ready.then(()=>track.isConnected&&measure());
  if(scrollY>40)intro=1;cur=clamp(scrollY/total);measure();place();
}
