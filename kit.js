// One small form engine behind most tools: declare fields and a function, it draws the page and keeps the result live.
const DEMO=Object.keys(LIVE);
const KT=(()=>{
  const A=(l,d='',o)=>({t:'area',l,d,...o}),N=(l,d,s='',o)=>({t:'num',l,d,s,...o}),L=(l,d='',o)=>({t:'line',l,d,...o}),S=(l,c,d)=>({t:'sel',l,c,d}),B=(l,d=false)=>({t:'chk',l,d}),D=(l,d,ty='date')=>({t:'date',l,d,ty}),R=(l,a,b,d,s='')=>({t:'rng',l,a,b,d,s}),C=(l,d)=>({t:'col',l,d}),F=(l,accept='',o)=>({t:'file',l,accept,...o});
  const n=(v,p=6)=>typeof v==='number'?(isFinite(v)?(Math.abs(v)>=1e15||(v&&Math.abs(v)<1e-6)?v.toExponential(5):v.toLocaleString('en',{maximumFractionDigits:p})):'Not defined'):String(v),m=v=>isFinite(v)?v.toLocaleString('en',{minimumFractionDigits:2,maximumFractionDigits:2}):'Not defined';
  const libs={},lib=s=>libs[s]||=new Promise((ok,no)=>{const e=document.createElement('script');e.src='lib/'+s+'.js';e.onload=ok;e.onerror=()=>{delete libs[s];no(new Error('This tool could not load. Check your connection and try again'))};document.head.append(e)});
  const hint=t=>Object.assign(new Error(t),{hint:true});
  const many=(accept,cb)=>{const f=document.createElement('input');f.type='file';f.accept=accept;f.multiple=true;f.onchange=()=>f.files.length&&cb([...f.files]);f.click()};
  function K(slug,desc,fields,run,opt={}){
    if(!BY[slug]){console.warn('unknown tool',slug);return}
    LIVE[slug]=desc;MOUNT[slug]=el=>{
      const id='k'+ ++uid,files={},text=fields.some(f=>f.t==='area');let url,res,job=0,timer;
      const ctl=(f,i)=>{const k=`${id}-${i}`;
        if(f.t==='area')return`<label class="kf ka" for="${k}"><span>${f.l}</span><textarea id="${k}" class="${f.prose?'':'mono'}" spellcheck="false">${esc(f.d)}</textarea></label>`;
        if(f.t==='sel')return`<label class="kf" for="${k}"><span>${f.l}</span><select id="${k}">${f.c.map(x=>{const[v,l]=Array.isArray(x)?x:[x,x];return`<option value="${esc(v)}"${v===f.d?' selected':''}>${esc(l)}</option>`}).join('')}</select></label>`;
        if(f.t==='chk')return`<label class="sw kc">${f.l}<input id="${k}" type="checkbox"${f.d?' checked':''}><i></i></label>`;
        if(f.t==='rng')return range(k,f.l,f.a,f.b,f.d,f.s);
        if(f.t==='col')return`<label class="kf" for="${k}"><span>${f.l}</span><input class="inp kcol" type="color" id="${k}" value="${f.d}"></label>`;
        if(f.t==='file')return`<div class="kf"><span>${f.l}</span><button class="btn kfile" type="button" id="${k}">${ic('upload')}<b>${f.multi?'Choose files':'Choose a file'}</b></button></div>`;
        return`<label class="kf" for="${k}"><span>${f.l}${f.s?`<em>${f.s}</em>`:''}</span><input class="inp" id="${k}" ${f.t==='num'?'type="number" step="any" inputmode="decimal"':f.t==='date'?`type="${f.ty}"`:'type="text" spellcheck="false" autocomplete="off"'} value="${esc(f.d)}"></label>`};
      const small=fields.map((f,i)=>f.t==='area'?'':ctl(f,i)).join(''),big=fields.map((f,i)=>f.t==='area'?ctl(f,i):'').join('');
      el.innerHTML=`<div class="kt${text?' kx':''}${fields.length?'':' k1'}">${text?(small?`<div class="kopts">${small}</div>`:'')+`<div class="kin">${big}</div>`:fields.length?`<div class="kfs">${small}</div>`:''}<div class="kres"><div class="kout" aria-live="polite"></div><p class="err" role="alert"></p><div class="row2">${opt.btn?`<button class="btn dark kgo" type="button">${opt.btn}</button>`:''}<button class="btn${opt.btn?'':' dark'} kcp" type="button" hidden>Copy</button><button class="btn kdl" type="button" hidden>Download</button></div></div></div>`;
      const out=$('.kout',el),err=$('.err',el),cp=$('.kcp',el),dn=$('.kdl',el),in_=i=>document.getElementById(`${id}-${i}`);
      const val=(f,i)=>{const e=in_(i);if(f.t==='num')return e.value===''?NaN:+e.value;if(f.t==='rng')return +e.value;if(f.t==='chk')return e.checked;if(f.t==='file')return files[i];return e.value};
      const show=r=>{res=r;cp.hidden=dn.hidden=true;if(url){URL.revokeObjectURL(url);url=null}
        if(r==null||r===''){out.innerHTML='<p class="kh">The result shows here.</p>';return}
        if(typeof r==='string'){out.innerHTML='<pre class="out mono" tabindex="0"></pre>';const p=out.firstChild;p.textContent=r;if(opt.wrap!==false)p.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere';cp.hidden=false;dn.hidden=false;return}
        if(Array.isArray(r)){out.innerHTML=(r.big===false?'':`<div class="kbig"><span>${esc(r[0][0])}</span><b>${esc(r[0][1])}</b></div>`)+`<div>${r.slice(r.big===false?0:1).map(([a,b])=>`<div class="crow krow"><span>${esc(a)}</span><code>${esc(b)}</code><button class="ib" type="button" aria-label="Copy ${esc(a)}">${ic('copy')}</button></div>`).join('')}</div>`;$$('.krow button',out).forEach(b=>b.onclick=()=>copy(b.previousElementSibling.textContent));return}
        if(r.blob){url=URL.createObjectURL(r.blob);out.innerHTML=`${r.html||(r.blob.type.startsWith('image/')?`<div class="kimg"><img src="${url}" alt="Result"></div>`:'')}<p class="kinfo"><b>${esc(r.name)}</b><span>${kb(r.blob.size)}${r.info?', '+esc(r.info):''}</span></p>`;dn.hidden=false;dn.classList.toggle('dark',!opt.btn);return}
        out.innerHTML=r.html;cp.hidden=!r.copy;if(r.after)r.after(out)};
      const go=async()=>{const me=++job;try{const r=await run(...fields.map(val));if(me!==job||!el.isConnected)return;err.textContent='';show(r)}catch(e){if(me!==job||!el.isConnected)return;if(e.hint){err.textContent='';show(null);$('.kh',out).textContent=e.message}else{err.textContent=e.message||String(e)}}};
      const soon=()=>{clearTimeout(timer);timer=setTimeout(go,opt.wait??60)};
      fields.forEach((f,i)=>{const e=in_(i);if(f.t==='file'){const put=x=>{files[i]=x;$('b',e).textContent=f.multi?(x.length===1?x[0].name:x.length+' files'):x.name;opt.manual||go()};
          e.onclick=()=>f.multi?many(f.accept,put):pick(f.accept,put);
          if(!el.kdrop){el.kdrop=true;el.accept=x=>put(f.multi?[x]:x);el.takes=f.accept}
          if(f.sample)sample().then(x=>{if(!files[i]){files[i]=f.multi?[x,x]:x;$('b',e).textContent=f.multi?'Choose images':'Choose an image';go()}}).catch(()=>{});
          if(pending&&(!f.accept||f.accept.split(',').some(a=>pending.type.startsWith(a.replace('*',''))||pending.name.toLowerCase().endsWith(a)))){put(f.multi?[pending]:pending);pending=null}
        }else{e.oninput=()=>{if(f.t==='rng')tickRange(e);if(!opt.manual)soon()}}});
      if(opt.btn)$('.kgo',el).onclick=go;
      cp.onclick=()=>copy(typeof res==='string'?res:res.copy);dn.onclick=()=>res.blob?save(res.blob,res.name):save(new Blob([res],{type:'text/plain'}),slug+'.'+(opt.ext||'txt'));
      if(opt.manual)show(null);else go();
    }}
  // A searchable reference table
  const T=(slug,desc,heads,rows)=>K(slug,desc,[L('Search','')],s=>{const k=s.toLowerCase(),r=rows.filter(x=>x.join(' ').toLowerCase().includes(k));if(!r.length)throw hint('Nothing matches that search.');return{html:`<div class="kscroll"><table class="ktab"><thead><tr>${heads.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${r.map(x=>`<tr>${x.map((c,i)=>i?`<td>${esc(c)}</td>`:`<td><code>${esc(c)}</code></td>`).join('')}</tr>`).join('')}</tbody></table></div>`}});
  const table=(h,rows)=>`<div class="kscroll"><table class="ktab"><thead><tr>${h.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  return{A,N,L,S,B,D,R,C,F,K,T,n,m,lib,hint,table};
})();
