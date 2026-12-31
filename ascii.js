// A light dusting of text over the hero picture. Characters take their weight from the picture's
// brightness, appear in slow drifting patches, and gather around the cursor.
function mountAscii(sky){
  const cv=sky.querySelector('canvas'),g=cv.getContext('2d'),img=sky.querySelector('img'),RAMP='.:-=+*x%#@',FX=.5,FY=.56;
  let W=0,H=0,K=1,cw=11,ch=15,cols=0,rows=0,L=null,src=null,raf=0,last=0,time=6,on=false,seen=true,mx=-999,my=-999,tx=-999,ty=-999,heat=0;
  const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
  const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,h=y-j,u=f*f*(3-2*f),v=h*h*(3-2*h);return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v};
  const sampleImg=()=>{if(!src||!cols)return;const c=document.createElement('canvas');c.width=cols;c.height=rows;const x=c.getContext('2d',{willReadFrequently:true}),k=Math.max(W/src.naturalWidth,H/src.naturalHeight),w=W/k,h=H/k;x.drawImage(src,(src.naturalWidth-w)*FX,(src.naturalHeight-h)*FY,w,h,0,0,cols,rows);const d=x.getImageData(0,0,cols,rows).data;L=new Float32Array(cols*rows);for(let i=0;i<L.length;i++){const r=d[i*4],gg=d[i*4+1],b=d[i*4+2],mxx=Math.max(r,gg,b),mn=Math.min(r,gg,b);L[i]=Math.min(1,(mxx-mn)/170*.75+(1-(r*.3+gg*.59+b*.11)/255)*.5)}draw()};
  const size=()=>{const w=sky.offsetWidth,h=sky.offsetHeight;if(!w||(w===W&&h===H))return;W=w;H=h;K=Math.min(devicePixelRatio||1,2);cv.width=W*K;cv.height=H*K;cw=W<700?9:11;ch=W<700?13:15;cols=Math.ceil(W/cw);rows=Math.ceil(H/ch);sampleImg()};
  const draw=()=>{if(!L)return;g.setTransform(K,0,0,K,0,0);g.clearRect(0,0,W,H);g.font=`600 ${ch*.86}px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const r=hash(x,y),n=noise(x*.062+time*.035,y*.105-time*.02)*.68+noise(x*.19-time*.03,y*.27+9)*.32;let a=(n-.50)/.17;a=a<0?0:a>1?1:a;
      if(heat>.01){const dx=(x+.5)*cw-mx,dy=(y+.5)*ch-my,m=Math.exp(-(dx*dx+dy*dy)/15000)*heat;a=Math.min(1,a+m*1.1)}
      if(a<.05||r>.35+a*.75)continue;const l=L[y*cols+x],v=l*l*.75+l*.42+(r-.5)*.2+.06*Math.sin(time*1.4+r*50);g.globalAlpha=a*(.55+.4*Math.min(1,Math.max(0,v)));g.fillText(RAMP[Math.max(0,Math.min(RAMP.length-1,Math.floor(v*RAMP.length)))],(x+.5)*cw,(y+.5)*ch)}
    g.globalAlpha=1};
  const loop=now=>{raf=0;if(!cv.isConnected)return;if(now-last>=62){time+=Math.min(.15,(now-last)/1000);last=now;if(tx>-900){mx+=(tx-mx)*.4;my+=(ty-my)*.4}heat+=((tx>-900?1:0)-heat)*.2;draw()}if(seen&&on)raf=requestAnimationFrame(loop)}; // 16 fps is plenty for text
  const kick=v=>{on=v;if(v&&seen&&!raf&&!calm())raf=requestAnimationFrame(loop)};
  new ResizeObserver(size).observe(sky);new IntersectionObserver(([e])=>{seen=e.isIntersecting;kick(on)}).observe(sky);
  sky.parentNode.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=sky.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(tx<-900){mx=x;my=y}tx=x;ty=y},{passive:true});sky.parentNode.addEventListener('pointerleave',()=>{tx=-999});
  const i=new Image();i.src='img/field-s.webp';i.decode().then(()=>{src=i;sampleImg()}).catch(()=>{});
  size();return{kick};
}
