// Decodes HEIC pictures away from the page, so nothing freezes.
importScripts('libheif.js');
const ready=new Promise((r,no)=>{let m;const o={locateFile:f=>f,onRuntimeInitialized:()=>setTimeout(()=>r({m:m||o})),onAbort:()=>no(new Error('The HEIC reader could not load'))};m=libheif(o)});
onmessage=async({data:{id,buf}})=>{try{const L=(await ready).m,D=new L.HeifDecoder(),I=D.decode(new Uint8Array(buf));if(!I||!I.length)throw new Error('none');const out=[];for(const i of I){const w=i.get_width(),h=i.get_height(),d=new Uint8ClampedArray(w*h*4);await new Promise((ok,no)=>i.display({data:d,width:w,height:h},r=>r?ok():no(new Error('decode'))));i.free?.();out.push({w,h,d:d.buffer})}postMessage({id,out},out.map(o=>o.d))}catch(e){postMessage({id,err:String(e?.message||e)})}};
