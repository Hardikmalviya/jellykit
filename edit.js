// The text editor, its three buttons and code colors. Most tools use these
const ED=(()=>{
  const lang={};
  // A plain textarea with colored text painted behind it, so undo, spell check and phones all behave
  return(host,o)=>{host.classList.add('wr-ed');host.innerHTML=`<pre aria-hidden="true"></pre><textarea id="${o.id||''}" spellcheck="${!!o.spell}" aria-label="${esc(o.label)}" placeholder="${esc(o.ph||'Type or paste here, or drop a file')}"></textarea>`;
    const t=$('textarea',host),p=$('pre',host);t.value=o.value||'';let raf=0;
    const paint=()=>{raf=0;const v=t.value,plain=v.length>(o.max||150000);host.classList.toggle('plain',plain);p.innerHTML=plain?'':(o.hl?o.hl(v):esc(v))+'\n';fit()},fit=()=>{p.style.width=t.clientWidth+'px';p.style.transform=`translateY(${-t.scrollTop}px)`};
    const later=()=>{raf||=requestAnimationFrame(paint)};
    let slow=0;const tell=()=>{const n=t.value.length;if(n<30000)return o.on?.(t.value);clearTimeout(slow);slow=setTimeout(()=>t.isConnected&&o.on?.(t.value),n>300000?450:180)};t.addEventListener('input',()=>{paint();tell()});t.addEventListener('scroll',()=>{fit();o.scroll?.()});new ResizeObserver(fit).observe(t);
    const ins=(s,a=t.selectionStart,b=t.selectionEnd)=>{t.focus();t.setSelectionRange(a,b);if(!document.execCommand(s?'insertText':'delete',false,s)){t.setRangeText(s,a,b,'end');t.dispatchEvent(new Event('input',{bubbles:true}))}};
    paint();
    return{t,p,paint,later,ins,get v(){return t.value},set v(x){t.value=x;t.scrollTop=0;paint();o.on?.(x)},all(x){const y=t.scrollTop;if(x===t.value)return;if(x.length+t.value.length<20000)ins(x,0,t.value.length);if(t.value!==x){t.value=x;t.dispatchEvent(new Event('input',{bubbles:true}))}t.scrollTop=y},
      // Scroll a character position into view
      show(i){const r=document.createRange(),w=document.createTreeWalker(p,4);let n;while((n=w.nextNode())){if(i<=n.data.length){r.setStart(n,Math.min(i,n.data.length));r.collapse(true);const b=r.getBoundingClientRect(),h=t.getBoundingClientRect();if(b.height&&(b.top<h.top+30||b.bottom>h.bottom-30))t.scrollTop+=b.top-h.top-t.clientHeight/3;return}i-=n.data.length}}}}})();
const HL=(s,l)=>{if(!window.hljs||!l||s.length>150000)return esc(s);try{return hljs.highlight(s,{language:l,ignoreIllegals:true}).value}catch{return esc(s)}};
const acts3=(own='')=>`<span>${own}<button class="ib" type="button" data-a="open" aria-label="Open a file" title="Open a file">${ic('upload')}</button><button class="ib" type="button" data-a="paste" aria-label="Paste" title="Paste">${ic('clip')}</button><button class="ib" type="button" data-a="clear" aria-label="Clear" title="Clear">${ic('x')}</button></span>`;
const TAKE_T='text/*,.json,.jsonl,.sql,.xml,.yaml,.yml,.md,.csv,.tsv,.js,.ts,.jsx,.tsx,.svg,.log,.env,.ini,.toml,.conf,.srt,.vtt,.sh,.py,.php';
const readT=async f=>{if(f.size>2e7){toast('That file is too large to open as text');return null}const t=await readF(f);if(/\u0000/.test(t.slice(0,4000))){toast('That is not a text file');return null}return t.replace(/\r\n?/g,'\n')};
const wire3=(h,E,named)=>{$('[data-a=open]',h).onclick=()=>pick(TAKE_T,async f=>{const t=await readT(f);if(t!=null){named?.(f.name);E.all(t)}});$('[data-a=clear]',h).onclick=()=>{named?.('');E.all('')};$('[data-a=paste]',h).onclick=async()=>{try{const t=await navigator.clipboard.readText();named?.('');E.all(t)}catch{E.t.focus();E.t.select();toast('Press '+(/Mac|iP/.test(navigator.platform)?'⌘':'Ctrl ')+'V to paste')}}};
const WD='Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' '),MN='January February March April May June July August September October November December'.split(' '),pad2=x=>String(x).padStart(2,'0');
// The small versions shown in the window on the home page
const MINI=Object.fromEntries(DEMO.map(k=>[k,MOUNT[k]]));
