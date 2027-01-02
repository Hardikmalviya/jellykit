/* tools load on their own, with only the files they need */
const NV=(document.currentScript?.src.match(/\?.*$/)||[''])[0],GOT={},OWN={};
const getF=i=>GOT[i]||=new Promise((ok,no)=>{const s=document.createElement('script');s.src=(typeof i==='number'?TMAP.f[i]:i)+NV;s.async=false;s.onload=()=>{for(const t in TMAP.t)if(TMAP.t[t][0]===i&&!OWN[t])OWN[t]=MOUNT[t];ok()};s.onerror=()=>{delete GOT[i];s.remove();no(new Error('load'))};document.head.append(s)});
const need=s=>{const i=TMAP.t[s]?.[0];if(i===undefined)return Promise.reject(new Error('none'));if(i<0){OWN[s]||=MOUNT[s];return Promise.resolve()}return Promise.all([...TMAP.d[i],i].map(getF))};
for(const t in TMAP.t)LIVE[t]=TMAP.t[t][1];
// Fetch a tool's files as soon as somebody points at it
const warmed=new Set(),warm=s=>{if(warmed.has(s)||!TMAP.t[s]||navigator.connection?.saveData)return;warmed.add(s);const i=TMAP.t[s][0];if(i>=0)for(const k of[...TMAP.d[i],i])if(!GOT[k]&&!warmed.has(k)){warmed.add(k);const l=document.createElement('link');l.rel='preload';l.as='script';l.href=TMAP.f[k]+NV;document.head.append(l)}},warmE=e=>{const a=e.target.closest?.('a[href^="#"]');if(a)warm(a.getAttribute('href').slice(1))};
for(const e of['pointerover','focusin','touchstart'])document.addEventListener(e,warmE,{passive:true});
const HUE=Object.fromEntries(Object.keys(CATS).map(c=>[c,`var(--h-${c})`]));
const SITE='https://jellykit.site',cic=c=>ic(c,`color:${HUE[c]}`),href=t=>LIVE[t.slug]?'#'+t.slug:`${SITE}/tools/${t.slug}/`,main=$('#main');
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('jk-'+k))||[];localStorage.setItem('jk-'+k,JSON.stringify(v))}catch{return v===undefined?[]:0}};
let favs=store('favs').filter(s=>BY[s]),recent=store('recent').filter(s=>BY[s]);
const visit=s=>{recent=[s,...recent.filter(x=>x!==s)].slice(0,12);store('recent',recent)};
const row=t=>`<li class="row"><a href="${href(t)}" data-t="${t.slug}"${LIVE[t.slug]?'':' title="Opens on jellykit.site"'}>${cic(t.cat)}<span>${esc(t.name)}</span>${ic(LIVE[t.slug]?'right':'out').replace('class="ic"','class="ic go"')}</a></li>`;

/* shared moving highlight: appears in place, then glides between rows */
function glide(ul){if(ul.querySelector(':scope>i'))return;const i=document.createElement('i');i.setAttribute('aria-hidden','true');ul.prepend(i);let on=false;
  const to=li=>{const w=li.offsetWidth,h=li.offsetHeight;i.classList.toggle('mv',on);i.style.width=w+'px';i.style.height=h+'px';i.style.transform=`translate(${li.offsetLeft}px,${li.offsetTop}px)`;i.style.opacity=1;on=true};
  ul.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const li=e.target.closest('li');li&&to(li)});ul.addEventListener('pointerleave',()=>{i.style.opacity=0;on=false})}
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');seen.unobserve(e.target);e.target.onseen?.()}}),{rootMargin:'0px 0px -8% 0px'});

function home(){
  const words=['Everything','you','need.'];let i=0;
  main.innerHTML=`<div class="wrap hero"><h1>${words.map(w=>w==='<br>'?w:`<span style="--i:${i++}">${w}</span>`).join(' ')}</h1>
  <p class="sub">555 free tools for images, PDFs, data, code and files, right in your browser. Your files never leave this device.</p>
  <div class="acts"><a class="btn dark" href="#tools">Browse all tools</a><button class="btn" data-pick>Drop a file</button></div>
  ${sceneHTML(`<div class="win">${CHROME}<div class="side"><button class="dropb" data-pick>${ic('upload')}Drop or choose a file</button><h3>Try it here</h3><ul>${DEMO.map((s,k)=>`<li><button data-demo="${s}" aria-pressed="${!k}">${cic(BY[s].cat)}${BY[s].name}</button></li>`).join('')}</ul></div><div class="pane"></div></div>`)}</div>

  <section class="wrap"><div class="sh rv"><div><h2>Most used</h2><p>The 20 tools people open most, ranked by anonymous visit counts.</p></div></div>
  <ul class="top hov rv">${TOP.map(s=>row(BY[s])).join('')}</ul>
  <p class="tasks rv"><span>Common tasks</span>${TASKS.map(s=>`<a class="lnk" href="${href(BY[s])}" data-t="${s}">${esc(BY[s].name)}</a>`).join('')}</p></section>

  <section id="kits"><div class="wrap sh rv"><div><h2>A kit for every kind of file.</h2></div><div class="acts"><button class="ib round" data-shelf="-1" aria-label="Previous kits" disabled>${ic('left')}</button><button class="ib round" data-shelf="1" aria-label="Next kits">${ic('right')}</button></div></div>
  <div class="shelf rv" tabindex="0" role="region" aria-label="Tool categories">${Object.entries(CATS).map(([c,[n,,w]],k)=>`<article class="kit"><a class="art" href="#tools-${c}" tabindex="-1" aria-hidden="true"><img src="img/${c}.webp" alt=""${k>4?' loading="lazy"':''} width="560" height="840"></a><div class="kp"><h3>${n}</h3><ul class="hov">${kitList(c).map(t=>`<li><a href="${href(t)}" data-t="${t.slug}"${LIVE[t.slug]?'':' title="Opens on jellykit.site"'}>${esc(t.name)}</a></li>`).join('')}</ul><p><a class="lnk" href="#tools-${c}">All ${w} tools</a></p></div></article>`).join('')}</div></section>

  <section class="wrap" id="privacy"><div class="sh rv" style="margin:0"><div><h2>Your files stay with you.</h2><p id="said" role="status">Every file is processed inside this browser tab. Go on, try to pull one out.</p></div></div>
  <div class="goo" aria-hidden="true"><canvas></canvas></div>
  <div class="cols">${[['No uploads','Files are read by this tab and processed with browser APIs.'],['No account','Nothing to sign in to. No tracking of your files.'],['No cloud AI','No external processing services, ever.'],['Works offline','Once a tool is open, it keeps working without a connection.']].map(([a,b])=>`<div class="rv"><h3>${a}</h3><p>${b}</p></div>`).join('')}</div></section>

  ${dockHTML()}

  <section class="wrap two" id="faq"><div class="rv"><h2>Questions</h2><p>Anything else? <a class="lnk" href="${SITE}/contact/">Contact Abhinav</a></p></div><div class="rv">${FAQ.map(([q,a],k)=>`<div class="qa${k?'':' open'}"><button aria-expanded="${!k}" aria-controls="qa${k}">${q}${ic('plus')}</button><div id="qa${k}"><p>${a}</p></div></div>`).join('')}</div></section>

  <section class="wrap end"><div class="jel"><img src="img/cube-mark.webp" alt=""><canvas aria-hidden="true"></canvas></div><h2 class="rv">Nothing leaves your device.</h2><div class="acts rv"><a class="btn dark" href="#tools">Browse all tools</a><a class="btn" href="https://buymeacoffee.com/colehardik">Buy me a coffee</a></div></section>`;
  trail=[];at=-1;demo('image-compress');getF(TMAP.f.indexOf('pro-heic.js')).catch(()=>{});mountHero3D();mountDock($('.dk'),DOCK);
  $('.sbar').onclick=e=>{const b=e.target.closest('[data-br]');if(!b)return;const k=b.dataset.br,w=$('.win');
    if(k==='back')demo(trail[--at],1);if(k==='fwd')demo(trail[++at],1);if(k==='side')b.setAttribute('aria-pressed',!w.classList.toggle('noside'));};
  $$('.qa button').forEach(b=>b.onclick=()=>{const o=b.parentNode.classList.toggle('open');b.setAttribute('aria-expanded',o)});
  const sh=$('.shelf'),[pv,nx]=$$('[data-shelf]'),upd=()=>{pv.disabled=sh.scrollLeft<8;nx.disabled=sh.scrollLeft>sh.scrollWidth-sh.clientWidth-8},go=d=>sh.scrollBy({left:d*316*Math.max(1,Math.floor((sh.clientWidth-40)/316)-1),behavior:calm()?'auto':'smooth'});
  sh.onscroll=upd;pv.onclick=()=>go(-1);nx.onclick=()=>go(1);sh.onkeydown=e=>{if(e.target!==sh)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();sh.scrollBy({left:e.key==='ArrowRight'?316:-316,behavior:'auto'})}};
  const hm=$('.goo');Promise.all(['physics.min.js','goo.js','jelly.js'].map(getF)).then(()=>{if(!hm.isConnected)return;
  mountGoo($('.goo'),n=>{$('#said').textContent=`You tried ${n===1?'once':n===2?'twice':n+' times'}. Files that got out: 0.`});
  const jc=$('.jel canvas');const jo=new IntersectionObserver(([e])=>{if(e.isIntersecting){jo.disconnect();let ok=false;try{ok=mountJelly(jc)}catch{}if(ok)$('.jel img').remove();else jc.remove()}},{rootMargin:'300px'});jo.observe($('.jel'));}).catch(()=>{});
}
const kitList=c=>{const t=TOOLS.filter(x=>x.cat===c),r=x=>{const i=TOP.indexOf(x.slug);return DEMO.includes(x.slug)?-1:i<0?99:i};return t.map((x,i)=>[x,r(x),i]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).slice(0,6).map(x=>x[0])};
const CHROME=`<div class="sbar"><span class="tl" aria-hidden="true"><i></i><i></i><i></i></span><button data-br="side" aria-label="Show or hide the sidebar" aria-pressed="true"><svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><rect x="1.75" y="3" width="14.5" height="12" rx="2.6"/><path d="M7 3v12M3.8 6h1.3M3.8 8.3h1.3M3.8 10.6h1.3"/></svg></button><button data-br="back" aria-label="Previous tool" disabled><svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path d="M11 3.5 5.5 9l5.5 5.5"/></svg></button><button data-br="fwd" aria-label="Next tool" disabled><svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path d="M7 3.5 12.5 9 7 14.5"/></svg></button></div>`;
let trail=[],at=-1;
function demo(s,keep){if(!keep&&trail[at]!==s){trail=trail.slice(0,at+1).concat(s);at=trail.length-1}$('[data-br=back]').disabled=at<1;$('[data-br=fwd]').disabled=at>=trail.length-1;const all=DEMO,nx=all[(all.indexOf(s)+2)%all.length],bk=$('.back');if(bk){bk.dataset.demo=nx;$('b',bk).textContent=BY[nx].name;bk.setAttribute('aria-label','Switch to '+BY[nx].name);$('#pt').textContent=BY[s].name;$('.panel li img').src=`img/icons/${BY[s].cat}.webp`}const p=$('.pane');$$('.side [data-demo]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.demo===s));p.innerHTML=`<div class="ph swap"><h3>${BY[s].name}</h3><a class="lnk mut" href="#${s}">Open full page</a></div><div class="body swap"></div>`;(MINI[s]||MOUNT[s])($('.body',p))}

/* directory */
let q='';
function directory(cat){
  const tabs=[['all','All'],['favorites','Favorites'],['recent','Recent'],...Object.entries(CATS).map(([k,v])=>[k,v[0]])],bs=t=>tabs.map(([k,l])=>`<button data-tab="${k}"${t}>${l}</button>`).join('');
  main.innerHTML=`<div class="wrap page"><h1>All 555 tools</h1><p class="lead mut">Free, with no sign-up. Each one runs in your browser, so your files never leave your device.</p>
  <label class="find">${ic('search')}<input id="dq" type="text" placeholder="Search by name, format or task" autocomplete="off" spellcheck="false" aria-label="Filter tools"><button class="ib" id="clr" hidden aria-label="Clear search">${ic('x')}</button></label>
  <div class="tabsw"><div class="tabs"><div>${bs('')}</div><div class="inv" aria-hidden="true">${bs(' tabindex="-1"')}</div></div></div><p class="sr mut" id="cnt" role="status" style="font-size:14px;padding-top:20px"></p><div id="dl"></div></div>`;
  const inp=$('#dq'),inv=$('.inv'),box=$('.tabs');let cur=cat||'all';inp.value=q;
  const mark=(first)=>{const b=$(`.tabs>div:first-child [data-tab="${cur}"]`),l=b.offsetLeft,r=inv.offsetWidth-l-b.offsetWidth;if(first)inv.style.transition='none';inv.style.clipPath=`inset(0 ${r}px 0 ${l}px round 99px)`;if(first){inv.getBoundingClientRect();inv.style.transition=''}
    $$('.tabs>div:first-child button').forEach(x=>x.setAttribute('aria-pressed',x===b));box.scrollTo({left:l-box.clientWidth/2+b.offsetWidth/2,behavior:first||calm()?'auto':'smooth'})};
  const li=t=>`<li class="row t"><a href="${href(t)}" data-t="${t.slug}"${LIVE[t.slug]?'':' title="Opens on jellykit.site"'}>${cic(t.cat)}<span>${esc(t.name)}</span>${LIVE[t.slug]?'':ic('out').replace('class="ic"','class="ic xo"')}</a><button class="star${favs.includes(t.slug)?' on':''}" data-fav="${t.slug}" aria-label="Favorite ${esc(t.name)}" aria-pressed="${favs.includes(t.slug)}">${ic(favs.includes(t.slug)?'star':'star-o')}</button></li>`;
  const draw=()=>{q=inp.value;$('#clr').hidden=!q;let pool=cur==='all'?TOOLS:cur==='favorites'?favs.map(s=>BY[s]):cur==='recent'?recent.map(s=>BY[s]):TOOLS.filter(t=>t.cat===cur);if(q.trim())pool=search(q,pool);
    $('#cnt').textContent=q.trim()?`${pool.length} ${pool.length===1?'tool matches':'tools match'} “${q.trim()}”`:'';$('#cnt').style.display=q.trim()?'':'none';
    const dl=$('#dl');if(!pool.length){dl.innerHTML=`<div class="none">${q.trim()?`<b>No match here.</b>${cur==='all'?'Try a file format, like HEIC or CSV.':'<button class="lnk" data-all>Search all tools instead</button>'}`:cur==='favorites'?'<b>No favorites yet.</b>Tap the star on any tool to keep it here. Favorites are stored in this browser.':'<b>Nothing here yet.</b>Tools you open show up here so you can pick up where you left off.'}</div>`;return}
    const flat=q.trim()||cur==='favorites'||cur==='recent';dl.innerHTML=flat?`<div class="grp" style="padding-top:20px"><ul class="list hov">${pool.map(li).join('')}</ul></div>`:Object.keys(CATS).filter(c=>cur==='all'||c===cur).map((c,i)=>`<div class="grp"><h2>${CATS[c][0]}</h2>${cur==='all'?'':`<p class="mut" style="margin:-6px 0 16px">${CATS[c][1]}</p>`}<ul class="list hov">${TOOLS.filter(t=>t.cat===c).map(li).join('')}</ul></div>`).join('');$$('.hov',dl).forEach(glide)};
  inp.oninput=draw;$('#clr').onclick=()=>{inp.value='';draw();inp.focus()};
  const set=k=>{cur=k;mark();draw();const y=$('.tabsw').offsetTop-64;if(scrollY>y)scrollTo(0,y);try{history.replaceState(null,'','#'+(k==='all'?'tools':'tools-'+k))}catch{}};
  main.onclick=e=>{const t=e.target.closest('[data-tab]');if(t)set(t.dataset.tab);if(e.target.closest('[data-all]')){set('all')}};
  mark(true);document.fonts?.ready.then(()=>inv.isConnected&&mark(true));draw();if(matchMedia('(hover:hover)').matches&&!cat)inp.focus({preventScroll:true});
}
const near=(a,b)=>{if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,d=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++d>1)return false;if(a[i]===b[j+1]&&a[i+1]===b[j]){i+=2;j+=2}else if(a.length>b.length)i++;else if(a.length<b.length)j++;else{i++;j++}}return d+(a.length-i)+(b.length-j)<2},IDX=new Map();
function search(s,pool=TOOLS){const q=s.toLowerCase().trim(),all=q.split(/[\s,/+&-]+/).filter(Boolean),w=all.filter(x=>!/^(to|a|an|the|my|for|of|in|into|on|with|from|and|how|do|i|free|online|tool|app)$/.test(x));if(!w.length)w.push(...all);if(!w.length)return[];
  const pt=(h,x)=>{const i=h.indexOf(x);return i===0?6:i>0?/[\s(/]/.test(h[i-1])?4:x.length>2?1.5:0:0},score=(t,loose)=>{let e=IDX.get(t);if(!e){e={n:t.name.toLowerCase(),s:t.slug.replace(/-/g,' ')+' '+t.cat,k:KW[t.slug]||'',d:(LIVE[t.slug]||'').toLowerCase()};e.w=(e.n+' '+e.s+' '+e.k).split(/[\s()/&]+/);IDX.set(t,e)}let k=0,hit=0;for(const x of w){let b=Math.max(pt(e.n,x),pt(e.s,x)*.6,pt(e.k,x)?e.k.split(' ').includes(x)?3:1.6:0);if(b<3)for(const y of SAME[x]||[])b=Math.max(b,pt(e.n,y)*.8,pt(e.s,y)*.5,e.k.split(' ').includes(y)?1.5:0);if(!b&&x.length>3&&e.d.includes(x))b=.8;if(!b&&loose&&x.length>3&&e.w.some(y=>near(x,y)))b=1.2;if(b)hit++;k+=b}if(hit<w.length&&!(loose>1&&hit))return null;if(e.n===q)k+=9;if(e.k.split(' ').includes('!'+q.replace(/\s+/g,'-')))k+=7;if(e.k.includes(q)&&w.length>1)k+=3;const m=q.match(/(\w+) (?:to|into|in) (\w+)/);if(m){const A=[m[1],...(SAME[m[1]]||[])],B=[m[2],...(SAME[m[2]]||[])],z=(e.n+' | '+e.s).split(' to ');if(z.length>1){const l=z[0],r=z.slice(1).join(' ');if(A.some(a=>l.includes(a))&&B.some(a=>r.includes(a)))k+=6;else if(B.some(a=>l.includes(a)))k-=6}}const r=TOP.indexOf(t.slug);if(r>=0)k+=1.5-r*.04;return[t,(loose>1?hit*20:0)+k-e.n.length*.01]};
  for(const L of[0,1,2]){const r=pool.map(t=>score(t,L)).filter(Boolean);if(r.length)return r.sort((a,b)=>b[1]-a[1]).slice(0,L>1?8:999).map(x=>x[0])}return[]}

/* tool + about pages */
/* dock: tools, then the open sponsor spot. [name, line, link, picture, tile colour, picture size %] */
const DOCK=[['OpenAI','The team behind ChatGPT','https://openai.com','openai.svg','#000',62],['Claude','Anthropic’s AI. It helped build this site','https://claude.com','claude.svg','#d97757',62],['Higgsfield','AI video and images','https://higgsfield.ai','higgsfield.webp','#d1fe17',100],['Figma','Where designs start','https://www.figma.com','figma.svg','#1e1e1e',56],['Notion','Notes, docs and projects','https://www.notion.com','notion.svg','#fff',62],['GitHub','Hosts this site’s code','https://github.com/Hardikmalviya/jellykit','github.svg','#24292f',62],['Your brand','This spot is open. Message me on X','https://x.com/coleHardik']];
const dockHTML=()=>`<section class="wrap" id="sponsors"><div class="dkh rv"><h2>Tools I like.</h2><p class="mut">None of these are sponsors. The open spot at the end is for one.</p></div><div class="dkb rv"><div class="dk"><div class="dkp" aria-hidden="true"></div><div class="dkt" aria-hidden="true"><b></b><span></span></div><ul>${DOCK.map(([n,d,u,p,c,z])=>`<li><a href="${u}" target="_blank" rel="noopener" aria-label="${n}. ${d}"${p?` style="background:${c}"`:' class="you"'}>${p?`<img src="img/dock/${p}" alt="" style="width:${z}%">`:ic('plus')}</a></li>`).join('')}</ul><i class="dks" aria-hidden="true"></i></div></div></section>`;
const HOW={'image-compress':[['Drop an image','JPEG, PNG, WebP and AVIF all work. Drop it anywhere on the page.'],['Pick a quality','Drag the handle to compare. The new size updates as you go.'],['Download','Re-encoding also removes EXIF data, including GPS location.']]};
const GEN=[['Free','No sign-up, no watermark and no daily limits.'],['Private','It runs entirely in your browser, on your own device.'],['Anywhere','Chrome, Safari, Edge or Firefox, with nothing to install.']];
function toolPage(s){const t=BY[s],rel=[...TOOLS.filter(x=>x.cat===t.cat&&x!==t&&(LIVE[x.slug]||TOP.includes(x.slug))),...TOOLS.filter(x=>x.cat===t.cat&&x!==t&&!LIVE[x.slug]&&!TOP.includes(x.slug))].slice(0,8),on=favs.includes(s);visit(s);
  main.innerHTML=`<div class="wrap page"><p class="crumb"><a class="lnk" href="#tools-${t.cat}">${CATS[t.cat][0]}</a></p><div class="th"><div><h1>${t.name}</h1><p>${LIVE[s]}</p></div><button class="star show ib${on?' on':''}" data-fav="${s}" aria-label="Favorite ${t.name}" aria-pressed="${on}">${ic(on?'star':'star-o')}</button></div><div class="tool swap"></div><div class="tcols">${(HOW[s]||GEN).map(([a,b])=>`<div><h3>${a}</h3><p>${b}</p></div>`).join('')}</div>
  <section style="margin-top:112px"><h2 style="font-size:28px;line-height:34px;letter-spacing:-.018em;margin-bottom:12px">Related tools</h2><ul class="top hov">${rel.map(row).join('')}</ul></section></div>`;const T=$('.tool');T.classList.add('wait');const slow=setTimeout(()=>{if(T.isConnected&&T.classList.contains('wait'))T.innerHTML='<p class="mut tw8" role="status">Opening</p>'},400);need(s).then(()=>{clearTimeout(slow);if(!T.isConnected)return;T.classList.remove('wait');T.innerHTML='';OWN[s](T)},()=>{clearTimeout(slow);if(!T.isConnected)return;T.innerHTML='<div class="tw8" role="alert"><p>This tool could not load. Check your connection.</p><button class="btn" type="button">Try again</button></div>';$('button',T).onclick=()=>{page='';route()}})}
function about(){main.innerHTML=`<div class="wrap page"><h1>About Jellykit</h1><div class="about"><div class="txt"><h2>What it is</h2><p>Jellykit is a collection of 555 free tools that run in your browser. Compress an image, merge a PDF, format JSON, count words or convert units, all in one place and without signing up.</p><h2>How it works</h2><p>Pick a tool, or search for one. It loads as a small program that runs inside your browser tab.</p><p>Your file is read from your device, processed there and saved back to it. It is never uploaded, so contracts, IDs and private photos stay with you.</p><h2>What it can see</h2><p>Jellykit counts page visits, without cookies and without storing IP addresses. It never sees file names, file contents or what you type.</p><h2>Why it’s free</h2><p>The tools run on your device, so they cost almost nothing to serve. Sponsors and supporters cover the rest.</p><h2>The official site</h2><p>The only official website is <a class="lnk" href="${SITE}/">jellykit.site</a>. Sites at other addresses that use the Jellykit name are not affiliated with it.</p></div>
  <dl class="facts">${[['Tools','555'],['Price','Free, with no paid plan'],['Account','Not needed'],['Where files go','Nowhere'],['Languages','25'],['Official site',`<a class="lnk" href="${SITE}/">jellykit.site</a>`],['Contact',`<a class="lnk" href="${SITE}/contact/">Contact page</a>`],['Redesigned by','<a class="lnk" href="https://x.com/coleHardik">Hardik Malviya</a>']].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></div>`}

/* routing: plain #names only */
let page='',shown='';
/* tabs glide to their section. The target is read again every frame, and any wheel, touch or key hands control back. */
const SEC=['privacy','faq','kits','sponsors','home'];let gl=0;
function glideTo(id,near){cancelAnimationFrame(gl);const el=id==='home'?null:$('#'+id),goal=()=>{if(!el)return 0;const pad=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0,mar=parseFloat(getComputedStyle(el).scrollMarginTop)||0;return Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,el.getBoundingClientRect().top+scrollY-pad-mar))};
  const end=()=>{if(el){el.tabIndex=-1;el.style.outline='none';el.focus({preventScroll:true})}};
  if(calm()){scrollTo({top:goal(),behavior:'instant'});return end()}
  if(near)scrollTo({top:Math.max(0,goal()-700),behavior:'instant'});
  const from=scrollY,dist=Math.abs(goal()-from);if(dist<2)return end();const ms=Math.min(1450,620+dist*.16),ev=['wheel','touchstart','keydown','pointerdown'];let t=0,was=0;
  const stop=()=>{cancelAnimationFrame(gl);ev.forEach(e=>removeEventListener(e,stop))};ev.forEach(e=>addEventListener(e,stop,{passive:true}));
  const step=now=>{t+=was?Math.min(34,now-was):0;was=now;const p=Math.min(1,t/ms),k=p<.5?4*p**3:1-(-2*p+2)**3/2;scrollTo({top:from+(goal()-from)*k,behavior:'instant'});if(p<1)gl=requestAnimationFrame(step);else{stop();end()}};gl=requestAnimationFrame(step)}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const h=a.getAttribute('href').slice(1);if(!SEC.includes(h))return;e.preventDefault();const away=page!=='home';if(location.hash.slice(1)!==h)history.pushState(null,'','#'+h);if(away)route(true);else closeMenu();glideTo(h,away&&h!=='home')});
function route(soft){soft=soft===true;
  const h=decodeURIComponent(location.hash.slice(1))||'home',sec=SEC.includes(h);closeMenu();$$('dialog[open]').forEach(d=>d.close());if(h==='main')return;
  const next=sec?'home':h;main.onclick=null;
  if(next!==page||!sec){page=next;if(sec)home();else if(h==='about')about();else if(LIVE[h])toolPage(h);else if(h==='tools'||h.startsWith('tools-'))directory(h.slice(6));else{page='home';home()}
    $$('.rv').forEach(e=>seen.observe(e));$$('.hov',main).forEach(glide);if(main.dataset.b)main.focus({preventScroll:true});main.dataset.b=1;scrollTo(0,0);if(h==='tools'&&matchMedia('(hover:hover)').matches)$('#dq')?.focus({preventScroll:true})}
  if(shown&&!calm()&&next!==shown){(sec?main:$('.page',main)||main).animate?.(sec?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:sec?300:420,easing:'cubic-bezier(.16,1,.3,1)'})}shown=next;
  if(sec&&!soft)h==='home'?scrollTo({top:0,behavior:'auto'}):$('#'+h).scrollIntoView();
}
addEventListener('hashchange',route);

/* header + menu */
const mb=$('#menuBtn'),menu=$('#menu');let mt;
menu.innerHTML=`<ul class="hov">${Object.entries(CATS).map(([c,[n,d]])=>`<li><a href="#tools-${c}">${cic(c)}<b>${n}</b><span>${d.replace(/\.$/,'')}</span></a></li>`).join('')}</ul><p><a class="lnk" href="#tools">See all 555 tools</a></p>`;
function openMenu(){clearTimeout(mt);if(mb.getAttribute('aria-expanded')==='true')return;menu.classList.add('off');menu.hidden=false;menu.getBoundingClientRect();menu.classList.remove('off');mb.setAttribute('aria-expanded',true)}
function closeMenu(){if(mb.getAttribute('aria-expanded')!=='true')return;mb.setAttribute('aria-expanded',false);menu.classList.add('off');clearTimeout(mt);mt=setTimeout(()=>menu.hidden=true,140)}
mb.onclick=()=>mb.getAttribute('aria-expanded')==='true'?closeMenu():openMenu();
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#menu,#menuBtn'))closeMenu()});
menu.addEventListener('focusout',e=>{if(e.relatedTarget&&!menu.contains(e.relatedTarget)&&e.relatedTarget!==mb)closeMenu()});
addEventListener('scroll',()=>$('#top').classList.toggle('on',scrollY>44),{passive:true});

/* command palette: a click animates it in, the shortcut opens it instantly */
const pal=$('#pal'),pq=$('#palq'),pr=$('#palr');let sel=0;
function palette(anim){closeMenu();$$('dialog[open]').forEach(d=>d.close());pal.classList.toggle('an',anim);pq.value='';palDraw();pal.showModal();pq.focus()}
function palDraw(){const s=pq.value.trim(),it=t=>`<a href="${href(t)}" data-t="${t.slug}" role="option" tabindex="-1">${cic(t.cat)}${esc(t.name)}<small>${CATS[t.cat][0]}</small></a>`;
  if(s){const r=search(s).slice(0,40);pr.innerHTML=r.length?r.map(it).join(''):'<p>Nothing matches that yet. Try a file format, like HEIC or CSV.</p>'}
  else pr.innerHTML=(recent.length?`<h3>Recent</h3>${recent.slice(0,4).map(x=>it(BY[x])).join('')}`:'')+`<h3>Most used</h3>${TOP.slice(0,8).map(x=>it(BY[x])).join('')}`;sel=0;pr.scrollTop=0;palSel()}
function palSel(scroll){const a=$$('a',pr);a.forEach((x,i)=>{x.setAttribute('aria-selected',i===sel);x.id='po'+i});pq.setAttribute('aria-activedescendant',a.length?'po'+sel:'');if(scroll)a[sel]?.scrollIntoView({block:'nearest'})}
pq.oninput=palDraw;pq.onkeydown=e=>{const a=$$('a',pr);if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(a.length){sel=(sel+(e.key==='ArrowDown'?1:-1)+a.length)%a.length;palSel(true)}}else if(e.key==='Enter'){e.preventDefault();a[sel]?.click()}};
pr.addEventListener('pointermove',e=>{const i=$$('a',pr).indexOf(e.target.closest('a'));if(i>=0&&i!==sel){sel=i;palSel()}});
addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();pal.open?pal.close():palette(false)}else if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();palette(false)}else if(e.key==='Escape'&&mb.getAttribute('aria-expanded')==='true'){closeMenu();mb.focus()}});
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))d.close()}));

/* universal drop */
const KIND=f=>{const x=(f.name.split('.').pop()||'').toLowerCase(),t=f.type;if(/^image\//.test(t)||/^(heic|avif|svg|ico)$/.test(x))return['images','Image','image-compress image-convert photo-editor image-resize remove-metadata images-to-pdf'];if(x==='pdf')return['pdf','PDF','pdf-editor pdf-compress pdf-merge pdf-split pdf-sign pdf-to-jpg'];if(/^(csv|tsv|xlsx?)$/.test(x))return['data','Spreadsheet','csv-studio csv-cleaner csv-chart csv-to-json'];if(x==='json')return['data','JSON','json-formatter json-studio json-to-csv json-to-typescript'];if(/^audio\//.test(t))return['media','Audio','audio-trimmer audio-inspector audio-volume audio-converter'];if(/^video\//.test(t))return['media','Video','video-compress video-trim video-to-gif extract-audio'];if(/^(zip|jar)$/.test(x))return['files','Archive','zip-tool zip-browser file-hash'];if(x==='md')return['text','Markdown','markdown-editor markdown-to-pdf markdown-to-html'];if(/^text\//.test(t))return['text','Text','word-counter text-cleaner text-to-pdf diff-checker'];if(/^docx?$/.test(x))return['pdf','Document','docx-to-pdf file-inspector'];return['files','File','file-inspector file-type-detector file-hash hex-viewer']};
function received(f,all){if(all?.length>1&&$('.tool')?.acceptAll){$('.tool').acceptAll(all);return}const act=$('.tool')?.accept||null,tk=$('.tool')?.takes??'image/*';if(act&&(!tk||tk.split(',').some(a=>f.type.startsWith(a.replace('*',''))||f.name.toLowerCase().endsWith(a)))){act(f);return}
  const[c,label,list]=KIND(f),sh=$('#sheet');pending=f;let img='';if(/^image\/(png|jpe?g|webp|gif|avif|svg)/.test(f.type)){const u=URL.createObjectURL(f);img=`<img src="${u}" alt="">`}
  $('#sheetb').innerHTML=`<div class="fi">${img||cic(c)}<div><b>${esc(f.name)}</b><span class="mut">${label}, ${kb(f.size)}</span></div><button class="ib" data-close aria-label="Close">${ic('x')}</button></div><ul class="sug hov">${list.split(' ').filter(s=>BY[s]).map(s=>`<li><a href="${href(BY[s])}" data-t="${s}">${cic(BY[s].cat)}${esc(BY[s].name)}<small>${s.startsWith('image-c')&&LIVE[s]?'Opens with this file':''}</small></a></li>`).join('')}</ul><p>Read on this device. Nothing was uploaded.</p>`;
  $$('.hov',sh).forEach(glide);sh.classList.add('an');$$('dialog[open]').forEach(d=>d.close());sh.showModal()}
let depth=0;const over=$('#over'),hasFile=e=>[...(e.dataTransfer?.types||[])].includes('Files');
addEventListener('dragenter',e=>{if(hasFile(e)){depth++;over.classList.add('on')}});addEventListener('dragleave',e=>{if(hasFile(e)&&--depth<=0){depth=0;over.classList.remove('on')}});addEventListener('dragover',e=>hasFile(e)&&e.preventDefault());
addEventListener('drop',e=>{if(!hasFile(e))return;e.preventDefault();depth=0;over.classList.remove('on');const f=[...e.dataTransfer.files],en=[...e.dataTransfer.items||[]].map(i=>i.webkitGetAsEntry?.()).filter(Boolean);
  // a dropped folder: read everything in it, and remember where each file was
  if(en.some(x=>x.isDirectory)&&$('.tool')?.folders){const out=[],go=async(x,p)=>{if(out.length>50000)return;if(x.isFile){const q=await new Promise((a,b)=>x.file(a,b)).catch(()=>null);if(q){q.path=p+x.name;out.push(q)}return}const r=x.createReader();for(;;){const b=await new Promise((a,c)=>r.readEntries(a,c)).catch(()=>[]);if(!b.length)break;for(const y of b)await go(y,p+x.name+'/')}};(async()=>{for(const x of en)await go(x,'');$('.tool').folders(out)})();return}
  f[0]&&received(f[0],f)});
addEventListener('paste',e=>{const f=e.clipboardData?.files?.[0];if(f){e.preventDefault();received(f)}});

document.addEventListener('click',e=>{const t=e.target,a=t.closest('a[data-t]'),f=t.closest('[data-fav]'),d=t.closest('[data-demo]');
  if(a)visit(a.dataset.t);if(t.closest('[data-pick]'))pick('',received);if(t.closest('[data-search]'))palette(e.detail>0);if(d)demo(d.dataset.demo);
  const same=t.closest('a[href^="#"]');if(same&&!e.defaultPrevented&&same.hash===location.hash&&same.hash!=='#main'){e.preventDefault();route()}
  if(f){const s=f.dataset.fav,on=!favs.includes(s);favs=on?[s,...favs]:favs.filter(x=>x!==s);store('favs',favs);f.classList.toggle('on',on);f.setAttribute('aria-pressed',on);$('use',f).setAttribute('href','#i-star'+(on?'':'-o'));toast(on?'Added to favorites':'Removed from favorites')}});

$('#foot').innerHTML=(()=>{const col=(h,l)=>`<div><h3>${h}</h3><ul>${l.map(([n,u])=>`<li><a href="${u}">${n}</a></li>`).join('')}</ul></div>`,c=Object.entries(CATS).map(([k,v])=>[v[0],'#tools-'+k]);return`<div class="fg"><div><a class="logo" href="#home" aria-label="Jellykit home">${$('.logo').innerHTML}</a></div>${col('Tools',c.slice(0,6))}${col('More tools',c.slice(6))}${col('Popular',TOP.slice(0,6).map(s=>[BY[s].name,href(BY[s])]))}${col('Jellykit',[['About','#about'],['Sponsors','#sponsors'],['Privacy',SITE+'/privacy/'],['Blog',SITE+'/blog/'],['Contact',SITE+'/contact/'],['Settings',SITE+'/settings/'],['Terms',SITE+'/terms/']])}</div><p class="fb"><span>Redesign made by <a class="lnk" href="https://x.com/coleHardik">Hardik Malviya</a></span><a class="lnk" href="mailto:hardikmalviy@gmail.com">hardikmalviy@gmail.com</a><a class="lnk" href="https://buymeacoffee.com/colehardik">Buy me a coffee</a><span>Original Jellykit by <a class="lnk" href="https://x.com/AbhinavXJ">Abhinav Jha</a></span></p>`})();
$$('.hov',menu).forEach(glide);
route();
// A small label on hover that says what a button, or a tool in a list, does
{const W={Paste:'Paste from clipboard',Clear:'Clear everything',Adjust:'Change this color',Keep:'Keep this one',Turn:'Turn sideways',Fit:'Fit to screen',Corner:'Drag to round this corner','Open or close':'Show or hide','Cut after this page':'Split after this page','Put first':'Compare with this one',Hide:'Cover with a black bar','Pick from the screen':'Pick a color from your screen'},
  DULL=/^((Background|Palette|Preset|Colors?|Turn|Point|Beat|Stop)\b.*\d|#[\da-f]{3,8}|[\d.,\s]+)$/i,el=document.createElement('div');el.className='hint_';el.id='hint_';el.setAttribute('role','tooltip');el.popover='manual';document.body.append(el);
  let on=null,tm=0,warm=0,back=null;
  const words=b=>{if(b.matches('a[data-t]')){const d=LIVE[b.dataset.t];return d&&!b.textContent.includes(d.slice(0,18))?d:''}let s=b.dataset.tip;if(!s){const seen=b.innerText?.trim(),i=b.matches('label')&&b.querySelector('input[aria-label]');s=b.title||(seen?'':b.getAttribute('aria-label')||i&&i.getAttribute('aria-label')||'');if(!s||DULL.test(s)||s===seen)return'';s=W[s]||s}return s},
  find=x=>{const b=x.closest?.('[data-tip],[title],button,summary,a[data-t],main label,[role=button]');return b&&!b.closest('iframe,.dock,svg')?b:null},
  hide=()=>{clearTimeout(tm);if(back){const[b,t]=back;back=null;if(!b.hasAttribute('title'))b.title=t}if(on&&el.classList.contains('on'))warm=performance.now();on=null;el.classList.remove('on');try{el.hidePopover()}catch{}},
  show=(b,s)=>{if(!b.isConnected||on!==b)return;el.textContent=s;try{el.showPopover()}catch{return}const r=b.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight,up=r.top-h-8>=6;el.style.left=Math.round(Math.max(8,Math.min(document.documentElement.clientWidth-w-8,r.left+r.width/2-w/2)))+'px';el.style.top=Math.round(up?r.top-h-8:r.bottom+8)+'px';el.classList.add('on')},
  over=(b,wait)=>{if(b===on)return;hide();const s=words(b);if(!s)return;on=b;if(b.hasAttribute('title')){if(!b.textContent.trim()&&!b.getAttribute('aria-label'))b.setAttribute('aria-label',b.title);back=[b,b.title];b.removeAttribute('title')}tm=setTimeout(()=>show(b,s),performance.now()-warm<300?0:wait??(b.matches('a[data-t]')?450:220))};
  document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||e.buttons)return;const b=find(e.target);b?over(b):on&&hide()});
  document.addEventListener('pointerdown',()=>hide(),true);document.addEventListener('pointerleave',hide);addEventListener('scroll',()=>on&&hide(),{capture:true,passive:true});addEventListener('hashchange',hide);
  document.addEventListener('keydown',e=>{if(e.key!=='Tab')hide()},true);
  document.addEventListener('focusin',e=>{const b=find(e.target);if(b&&b===e.target&&b.matches(':focus-visible'))over(b,0);else if(on)hide()});
  // fingers can't hover, so a tapped drawing tool says its name for a moment
  document.addEventListener('click',e=>{if(e.pointerType!=='touch')return;const b=e.target.closest?.('[data-tip]');if(b){over(b,0);setTimeout(()=>on===b&&hide(),1400)}})}
