(()=>{
'use strict';
const node=document.getElementById('dynamic-cover-data');
const stage=document.getElementById('cover-stage');
if(!node||!stage||document.body.dataset.page!=='home')return;
const data=JSON.parse(node.textContent);
stage.classList.add('dynamic-art-cover');
const canvas=document.createElement('canvas');canvas.id='dynamic-cover-canvas';canvas.setAttribute('aria-hidden','true');stage.append(canvas);
const ctx=canvas.getContext('2d');
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const imagePaths={pc:data.assets[data.states.pc.bg.asset],mobile:data.assets[data.states.mobile.bg.asset]};
const lightPaths={pc:'assets/animated-cover-098.png',mobile:'assets/animated-cover-101.png'};
const darkPaths={pc:'assets/animated-cover-097.png',mobile:'assets/animated-cover-100.webp'};
const sheetSpecs=[['꽃잎1.webp',3,4,'petal'],['꽃잎2.webp',4,4,'petal'],['꽃잎3.webp',4,4,'petal'],['꽃1.webp',4,5,'flower'],['꽃2.webp',3,3,'flower']];
const images={};const sprites=[];
const load=(key,url)=>new Promise(resolve=>{if(!url)return resolve();const im=new Image();im.onload=()=>{images[key]=im;resolve()};im.onerror=()=>{console.warn('Cover asset not loaded:',url);resolve()};im.src=url});
function separate(im,cols,rows,type){
 if(!im)return;
 const tmp=document.createElement('canvas');tmp.width=im.naturalWidth;tmp.height=im.naturalHeight;
 const q=tmp.getContext('2d',{willReadFrequently:true});q.drawImage(im,0,0);
 let pix;try{pix=q.getImageData(0,0,tmp.width,tmp.height).data}catch(e){console.warn('Sprite pixels unavailable',e);return}
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  const l=Math.round(x*tmp.width/cols),r=Math.round((x+1)*tmp.width/cols),t=Math.round(y*tmp.height/rows),b=Math.round((y+1)*tmp.height/rows);
  let xx=r,yy=b,X=l,Y=t,count=0;
  for(let j=t;j<b;j++)for(let i=l;i<r;i++)if(pix[(j*tmp.width+i)*4+3]>50){xx=Math.min(xx,i);X=Math.max(X,i);yy=Math.min(yy,j);Y=Math.max(Y,j);count++}
  if(count<100)continue;
  const c=document.createElement('canvas');c.width=X-xx+1;c.height=Y-yy+1;
  c.getContext('2d').drawImage(im,xx,yy,c.width,c.height,0,0,c.width,c.height);
  sprites.push({c,type});
 }
}
function rand(n){const x=Math.sin(n*127.1+78.233)*43758.5453;return x-Math.floor(x)}
function drawPetals(w,h,t,fx){
 if(!fx.petals||!sprites.length)return;
 const pool=fx.flowers?sprites:sprites.filter(s=>s.type==='petal');if(!pool.length)return;
 for(let i=0;i<Math.min(fx.amount||0,80);i++){
  const a=rand(i*7+1),b=rand(i*7+2),z=rand(i*7+3),q=rand(i*7+4),r=rand(i*7+5),sp=pool[Math.floor(rand(i*7+6)*pool.length)];
  const tt=fx.animate?t:0;
  const y=((b+tt*fx.speed/1000*(.65+z))%1.18-.09)*h;
  const x=(((a+tt*fx.wind/2500+Math.sin(tt*.7+r*20)*.055)%1.16+1.16)%1.16-.08)*w;
  let size=Math.min(w,h)*(.012+z*.032)*(fx.size||64)/100;if(sp.type==='flower')size*=1.5;
  ctx.save();ctx.translate(x,y);ctx.rotate(r*6.28+tt*(q-.5)*.7);ctx.scale(Math.sin(tt*(.7+q)+i)*.7+.3,1);
  ctx.globalAlpha=.42+z*.53;if(z>.85)ctx.filter='blur('+Math.max(1,w/700)+'px)';
  ctx.drawImage(sp.c,-size/2,-size*sp.c.height/sp.c.width/2,size,size*sp.c.height/sp.c.width);ctx.restore();
 }
}
function drawCoverImage(im,w,h){
 if(!im)return;
 // Equivalent to object-fit:cover: preserve image proportions and center-crop.
 const iw=im.naturalWidth,ih=im.naturalHeight,scale=Math.max(w/iw,h/ih);
 const sw=w/scale,sh=h/scale;
 // Mobile: place the 80%-width point of the source image at the cover center.
 const focusX=mode==='mobile'?0.8:0.5;
 const sx=Math.max(0,Math.min(iw-sw,iw*focusX-sw/2));
 ctx.drawImage(im,sx,(ih-sh)/2,sw,sh,0,0,w,h);
}
let mode='',elapsed=0,last=0,ready=false,drawn=false;
function draw(){
 const next=window.matchMedia('(max-width:700px)').matches?'mobile':'pc';
 if(mode!==next){mode=next;const m=data.modes[mode];canvas.width=m.w;canvas.height=m.h;stage.style.setProperty('--cover-ratio',m.w+'/'+m.h);drawn=false}
 const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);
 ctx.fillStyle=getComputedStyle(stage).backgroundColor;ctx.fillRect(0,0,w,h);
 const light=document.documentElement.dataset.theme==='light';
 drawCoverImage(images[(light?'light-':'dark-')+mode]||images['bg-'+mode],w,h);
 drawPetals(w,h,elapsed,data.states[mode].fx);
}
Promise.all([load('bg-pc',imagePaths.pc),load('bg-mobile',imagePaths.mobile),load('light-pc',lightPaths.pc),load('light-mobile',lightPaths.mobile),load('dark-pc',darkPaths.pc),load('dark-mobile',darkPaths.mobile),...sheetSpecs.map(([key])=>load(key,data.assets[key]))]).then(()=>{
 for(const [key,cols,rows,type] of sheetSpecs)separate(images[key],cols,rows,type);
 ready=true;
});
function tick(ts){if(!last)last=ts;const dt=Math.min(.05,(ts-last)/1000);last=ts;if(!reduced.matches)elapsed+=dt;
 if(ready&&(!reduced.matches||!drawn)){draw();drawn=true}requestAnimationFrame(tick)}
window.addEventListener('resize',()=>{mode='';drawn=false});
requestAnimationFrame(tick);
})();
