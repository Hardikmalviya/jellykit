// The eight tools that run in this build. Each entry draws itself into an element.
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=(n,style='')=>`<svg class="ic"${style?` style="${style}"`:''} aria-hidden="true"><use href="#i-${n}"/></svg>`;
const kb=b=>b<1000?Math.round(b)+' B':b<1e6?(b/1e3).toFixed(b<1e4?1:0)+' KB':(b/1e6).toFixed(1)+' MB';
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function toast(msg){const box=$('#toasts'),t=document.createElement('div');t.className='toast';t.innerHTML=ic('check')+esc(msg);box.append(t);
  const order=()=>[...box.children].filter(x=>!x.classList.contains('bye')).reverse().forEach((x,i)=>{x.style.setProperty('--n',i);x.style.opacity=i>2?0:1;x.style.zIndex=9-i});order();
  setTimeout(()=>{t.classList.add('bye');order();setTimeout(()=>t.remove(),300)},2200)}
async function copy(text,what='Copied'){try{await navigator.clipboard.writeText(text)}catch{const a=document.createElement('textarea');a.value=text;document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();if(!ok)return toast('Copying is blocked here. Select the text instead')}toast(what)}
const dl=window.claude?.use?claude.use('downloads').catch(()=>null):Promise.resolve(null);
async function save(blob,name){
  if(window.claude?.use){const d=await dl;if(!d)return toast('Downloads are not available in this view');
    // This viewer only saves common file types: other text gets .txt added, anything else goes inside a ZIP.
    if(!/\.(gif|png|jpe?g|webp|mp4|webm|txt|json|md|docx|pptx|epub|csv|ttf|html|svg|pdf|xlsx|zip|ics|mp3|m4a|tiff?|otf|woff2|psd)$/i.test(name)){if(blob.type==='text/plain')name+='.txt';else{const z=await KT.zip([[name,blob]],name+'.zip');blob=z.blob;name=z.name}}
    try{await d.save({filename:name,data:blob});toast('Saved '+name)}catch(e){if(e?.code!=='declined')toast(e?.code==='rate_limited'?'One download at a time. Try again in a moment':'That file could not be saved here')}return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3);toast('Saved '+name)}
const rand=n=>{const a=new Uint32Array(1),lim=Math.floor(2**32/n)*n;do crypto.getRandomValues(a);while(a[0]>=lim);return a[0]%n};
const range=(id,label,min,max,val,suf='')=>`<label class="fl"><span>${label}<output>${val}${suf}</output></span><input class="rg" type="range" id="${id}" aria-label="${esc(label)}" min="${min}" max="${max}" value="${val}" data-suf="${suf}" style="--v:${(val-min)/(max-min)*100}%"></label>`;
const tickRange=r=>{r.style.setProperty('--v',(r.value-r.min)/(r.max-r.min)*100+'%');r.previousElementSibling.querySelector('output').textContent=r.value+r.dataset.suf};
const seg=(name,opts,val)=>`<div class="seg" role="radiogroup" aria-label="${name}">${opts.map(([v,l])=>`<label><input type="radio" name="${name}" value="${v}"${v===val?' checked':''}><span>${l}</span></label>`).join('')}</div>`;
let pending=null,sampleP=null,uid=0;
const sample=()=>sampleP||=(async()=>{const i=new Image();i.src='img/sample.webp';await i.decode();const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d').drawImage(i,0,0);const b=await new Promise(r=>c.toBlob(r,'image/png'));return new File([b],'jelly.png',{type:'image/png'})})();

function imageTool(el,convert){
  const n='f'+ ++uid;let file,bmp,out,url0,url1,job=0;
  el.innerHTML=`<div class="iw"><div class="cmp pre"><img class="b" alt="Result preview"><img class="a" alt="Original"><span class="kn">${ic('swap')}</span><em class="l">Original</em><em class="r">Result</em><input type="range" min="0" max="100" value="50" aria-label="Compare original and result"></div>
  <div class="ctl"><div><p class="big">…</p><p class="was">Loading the sample image</p></div>
  <div class="fl">Format${seg(n,[['image/webp','WebP'],['image/jpeg','JPEG'],...(convert?[['image/png','PNG']]:[])],convert?'image/jpeg':'image/webp')}</div>
  <div class="ql">${range(n+'q','Quality',1,100,convert?90:75,'%')}</div>
  <div class="stack"><button class="btn dark sv" disabled>Download</button><button class="btn ch">Choose an image</button></div></div></div>`;
  const cmp=$('.cmp',el),sl=$('input',cmp),q=$('.rg',el);
  sl.oninput=()=>cmp.style.setProperty('--p',sl.value+'%');sl.onpointerdown=()=>cmp.classList.add('drag');sl.onpointerup=sl.onpointercancel=()=>cmp.classList.remove('drag');
  const run=async()=>{const me=++job,type=$('input[type=radio]:checked',el).value;$('.ql',el).style.display=type==='image/png'?'none':'';
    const c=document.createElement('canvas');c.width=bmp.width;c.height=bmp.height;const x=c.getContext('2d');if(type==='image/jpeg'){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height)}x.drawImage(bmp,0,0);
    const b=await new Promise(r=>c.toBlob(r,type,q.value/100));if(me!==job||!b)return;
    if(b.type!==type){toast('This browser cannot write that format');$$('input[type=radio]',el).forEach(r=>r.checked=r.value==='image/jpeg');return run()}
    out=b;const old=url1;url1=URL.createObjectURL(b);$('.b',cmp).src=url1;if(old)URL.revokeObjectURL(old);
    const d=Math.round((1-b.size/file.size)*100);$('.big',el).textContent=kb(b.size);$('.was',el).textContent=`From ${kb(file.size)}, ${d>=0?d+'% smaller':-d+'% larger'}`;$('.sv',el).disabled=false};
  const load=async f=>{let nb;try{nb=await createImageBitmap(f)}catch{toast('That image format can’t be read here');return}
    file=f;bmp=nb;if(url0)URL.revokeObjectURL(url0);url0=URL.createObjectURL(f);$('.a',cmp).src=url0;cmp.style.aspectRatio=Math.min(2.2,Math.max(1.15,bmp.width/bmp.height));await run();requestAnimationFrame(()=>requestAnimationFrame(()=>cmp.classList.remove('pre')))};
  let t;q.oninput=()=>{tickRange(q);clearTimeout(t);t=setTimeout(run,90)};
  $$('input[type=radio]',el).forEach(r=>r.onchange=run);
  $('.sv',el).onclick=()=>save(out,file.name.replace(/\.\w+$/,'')+'.'+{'image/webp':'webp','image/jpeg':'jpg','image/png':'png'}[out.type]);
  $('.ch',el).onclick=()=>pick('image/*',load);
  if(pending?.type.startsWith('image/')){load(pending);pending=null}else sample().then(f=>{if(!file)load(f)}).catch(()=>{$('.big',el).textContent='Ready';$('.was',el).textContent='Choose an image to start'});
  el.accept=load;
}
function pick(accept,cb){const f=$('#file');f.accept=accept;f.value='';f.onchange=()=>f.files[0]&&cb(f.files[0]);f.click()}

const UNITS={Length:{Meters:1,Kilometers:1e3,Centimeters:.01,Millimeters:.001,Miles:1609.344,Yards:.9144,Feet:.3048,Inches:.0254},Mass:{Kilograms:1,Grams:.001,Pounds:.45359237,Ounces:.028349523125,Tonnes:1e3,Stone:6.35029318},Temperature:{Celsius:0,Fahrenheit:0,Kelvin:0},Data:{Megabytes:1e6,Bytes:1,Kilobytes:1e3,Gigabytes:1e9,Terabytes:1e12,Mebibytes:1048576,Gibibytes:1073741824},Speed:{'Kilometers per hour':1/3.6,'Miles per hour':.44704,'Meters per second':1,Knots:.514444444}};
const toC={Celsius:v=>v,Fahrenheit:v=>(v-32)*5/9,Kelvin:v=>v-273.15},fromC={Celsius:v=>v,Fahrenheit:v=>v*9/5+32,Kelvin:v=>v+273.15};

const MOUNT={
'image-compress':el=>imageTool(el,false),
'image-convert':el=>imageTool(el,true),
'password-generator'(el){
  const sets={A:'ABCDEFGHIJKLMNOPQRSTUVWXYZ',a:'abcdefghijklmnopqrstuvwxyz',n:'0123456789',s:'!@#$%^&*()-_=+[]{};:,.?'},id='p'+ ++uid;let pw='',raf=0;
  el.innerHTML=`<div class="pw" aria-live="polite"></div><div class="pwg"><div>${range(id,'Length',8,64,20)}<p class="mut st" style="margin-top:10px;font-size:14px"></p><div class="row2"><button class="btn dark cp">Copy</button><button class="btn re">${ic('refresh')}New password</button></div></div><div class="sws">${[['A','Uppercase'],['a','Lowercase'],['n','Numbers'],['s','Symbols']].map(([k,l])=>`<label class="sw">${l}<input type="checkbox" value="${k}" checked><i></i></label>`).join('')}</div></div>`;
  const r=$('.rg',el),paint=s=>$('.pw',el).innerHTML='<span>'+[...s].map(c=>/\d/.test(c)?`<s>${c}</s>`:/[a-z]/i.test(c)?c:`<u>${esc(c)}</u>`).join('')+'</span>';
  const make=anim=>{const on=$$('input:checked',el).map(i=>sets[i.value]),all=on.join('');const c=on.map(s=>s[rand(s.length)]);while(c.length<r.value)c.push(all[rand(all.length)]);for(let i=c.length-1;i>0;i--){const j=rand(i+1);[c[i],c[j]]=[c[j],c[i]]}pw=c.join('');
    const bits=Math.round(r.value*Math.log2(all.length));$('.st',el).textContent=`${bits} bits of entropy. ${bits<60?'Weak':bits<90?'Good':'Very strong'}.`;cancelAnimationFrame(raf);
    if(!anim||calm())return paint(pw);const t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/320)*pw.length;paint([...pw].map((ch,i)=>i<k?ch:all[Math.random()*all.length|0]).join(''));if(k<pw.length)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)};
  r.oninput=()=>{tickRange(r);make()};$$('input[type=checkbox]',el).forEach(c=>c.onchange=()=>{if(!$('input:checked',el)){c.checked=true;toast('Keep at least one set on');return}make()});
  $('.re',el).onclick=()=>make(true);$('.cp',el).onclick=()=>copy(pw,'Password copied');make(true)},
'word-counter'(el){
  el.innerHTML=`<textarea aria-label="Your text" placeholder="Type or paste your text">Paste an essay, a caption or a cover letter here. The numbers below update as you type, and nothing you write leaves this page.</textarea><dl class="stats">${['Words','Characters','Without spaces','Sentences','Paragraphs','Reading time'].map(k=>`<div><dt>${k}</dt><dd>0</dd></div>`).join('')}</dl>`;
  const t=$('textarea',el),d=$$('dd',el),run=()=>{const v=t.value,w=(v.match(/\S+/g)||[]).length,s=Math.ceil(w/238*60);[w,[...v].length,[...v.replace(/\s/g,'')].length,(v.match(/[^.!?\s][^.!?]*[.!?]*/g)||[]).length,v.split(/\n\s*\n|\n/).filter(x=>x.trim()).length].forEach((n,i)=>d[i].textContent=n.toLocaleString('en'));d[5].textContent=s<60?s+' sec':Math.round(s/60)+' min'};
  t.oninput=run;run()},
'json-formatter'(el){
  el.innerHTML=`<div class="js"><textarea class="mono" spellcheck="false" aria-label="JSON input">{"tool":"json","local":true,"formats":["pretty","minified"],"limits":{"account":null,"daily":0}}</textarea><pre class="out mono" tabindex="0" aria-label="Formatted JSON"></pre></div><p class="err" role="alert"></p><div class="row2"><button class="btn dark cp">Copy result</button><button class="btn a">Format</button><button class="btn b">Minify</button></div>`;
  const t=$('textarea',el),o=$('.out',el);let ind=2,res='';
  const run=()=>{if(!t.value.trim()){o.textContent=res='';$('.err',el).textContent='';return}try{res=JSON.stringify(JSON.parse(t.value),null,ind);$('.err',el).textContent='';o.style.whiteSpace=ind?'pre':'pre-wrap';o.style.overflowWrap='anywhere';o.innerHTML=esc(res).replace(/(&quot;(?:\\.|(?!&quot;).)*?&quot;)(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g,(m,s,c,b)=>s?`<span class="${c?'k':'s'}">${s}</span>${c||''}`:b?`<span class="b">${m}</span>`:`<span class="n">${m}</span>`)}catch(e){$('.err',el).textContent='Not valid yet: '+e.message}};
  t.oninput=run;$('.a',el).onclick=()=>{ind=2;run()};$('.b',el).onclick=()=>{ind=0;run()};$('.cp',el).onclick=()=>res&&copy(res,'JSON copied');run()},
'color-tools'(el){
  el.innerHTML=`<div class="cw"><label class="sq"><span>Pick a color</span><input type="color" value="#2f6bff" aria-label="Pick a color"></label><div>${['HEX','RGB','HSL','OKLCH'].map((k,i)=>`<div class="crow"><span>${k}</span>${i?'<code class="mono"></code>':'<input class="mono" aria-label="HEX value" spellcheck="false" maxlength="7">'}<button class="ib" aria-label="Copy ${k}">${ic('copy')}</button></div>`).join('')}<p class="mut ct" style="margin-top:14px;font-size:14px"></p></div></div>`;
  const p=$('input[type=color]',el),h=$('.crow input',el),cs=$$('code',el);let v=[];
  const run=x=>{const c=[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),[r,g,b]=c.map(n=>n/255),M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2,D=M-m,s=D?D/(1-Math.abs(2*l-1)):0;let H=D?(M===r?((g-b)/D)%6:M===g?(b-r)/D+2:(r-g)/D+4)*60:0;if(H<0)H+=360;
    const[R,G,B]=[r,g,b].map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4),L_=Math.cbrt(.4122214708*R+.5363325363*G+.0514459929*B),M_=Math.cbrt(.2119034982*R+.6806995451*G+.1073969566*B),S_=Math.cbrt(.0883024619*R+.2817188376*G+.6299787005*B),L=.2104542553*L_+.793617785*M_-.0040720468*S_,A=1.9779984951*L_-2.428592205*M_+.4505937099*S_,Bb=.0259040371*L_+.7827717662*M_-.808675766*S_,C=Math.hypot(A,Bb);let hh=C<.0005?0:Math.atan2(Bb,A)*180/Math.PI;if(hh<0)hh+=360;
    const Y=.2126*R+.7152*G+.0722*B,cw=1.05/(Y+.05),cb=(Y+.05)/.05;v=[x.toUpperCase(),`rgb(${c.join(' ')})`,`hsl(${H.toFixed(0)} ${(s*100).toFixed(0)}% ${(l*100).toFixed(0)}%)`,`oklch(${(L*100).toFixed(1)}% ${C.toFixed(3)} ${hh.toFixed(1)})`];
    if(document.activeElement!==h)h.value=v[0];cs.forEach((e,i)=>e.textContent=v[i+1]);const q=$('.sq',el);q.style.background=x;q.style.color=cb>cw?'#000':'#fff';$('.ct',el).textContent=`Contrast: ${cw.toFixed(2)} on white, ${cb.toFixed(2)} on black.`};
  p.oninput=()=>run(p.value);h.oninput=()=>{const x=h.value.trim().replace(/^#?/,'#');if(/^#[0-9a-f]{6}$/i.test(x)){p.value=x.toLowerCase();run(x)}};h.onblur=()=>h.value=v[0];$$('.crow button',el).forEach((b,i)=>b.onclick=()=>copy(v[i],'Copied '+v[i]));run(p.value)},
'unit-converter'(el){
  const n='u'+ ++uid;el.innerHTML=`<div style="max-width:520px;margin-bottom:20px">${seg(n,Object.keys(UNITS).map(k=>[k,k==='Temperature'?'Temp':k]),'Length')}</div><div class="uw"><div><input class="inp" inputmode="decimal" value="5" aria-label="From value"><select aria-label="From unit"></select></div><button class="ib round" aria-label="Swap units">${ic('swap')}</button><div><input class="inp" readonly aria-label="Result"><select aria-label="To unit"></select></div></div>`;
  const[i,o]=$$('.inp',el),[a,b]=$$('select',el),k=()=>$('input[type=radio]:checked',el).value;
  const run=()=>{const v=parseFloat(i.value.replace(/,/g,'')),U=UNITS[k()];if(isNaN(v))return o.value='';const r=k()==='Temperature'?fromC[b.value](toC[a.value](v)):v*U[a.value]/U[b.value];o.value=+r.toPrecision(8)>=1e15?r.toExponential(4):String(+r.toPrecision(8))};
  const fill=()=>{const u=Object.keys(UNITS[k()]);a.innerHTML=b.innerHTML=u.map(x=>`<option>${x}</option>`).join('');a.value=k()==='Length'?'Kilometers':k()==='Data'?'Gigabytes':u[0];b.value={Length:'Miles',Mass:'Pounds',Temperature:'Fahrenheit',Data:'Megabytes',Speed:'Miles per hour'}[k()];run()};
  $$('input[type=radio]',el).forEach(r=>r.onchange=fill);i.oninput=a.onchange=b.onchange=run;$('.ib',el).onclick=()=>{[a.value,b.value]=[b.value,a.value];run()};fill()},
'hash-generator'(el){
  const A=['SHA-1','SHA-256','SHA-384','SHA-512'];el.innerHTML=`<textarea class="mono" style="min-height:120px" aria-label="Text to hash" spellcheck="false">hello jellykit</textarea><div style="margin-top:12px">${A.map(k=>`<div class="crow"><span style="width:72px">${k}</span><code class="mono"></code><button class="ib" aria-label="Copy ${k}">${ic('copy')}</button></div>`).join('')}</div>`;
  const t=$('textarea',el),c=$$('code',el),run=()=>A.forEach(async(k,i)=>{const v=t.value,h=[...new Uint8Array(await crypto.subtle.digest(k,new TextEncoder().encode(v)))].map(x=>x.toString(16).padStart(2,'0')).join('');if(v===t.value)c[i].textContent=h});
  t.oninput=run;$$('.crow button',el).forEach((b,i)=>b.onclick=()=>copy(c[i].textContent,A[i]+' copied'));run()}
};
