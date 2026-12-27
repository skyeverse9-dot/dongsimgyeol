
(()=>{
const data=JSON.parse(document.getElementById('dynamic-cover-data').textContent);
const stage=document.getElementById('cover-stage');if(!stage || document.body.dataset.page!=='home')return;
stage.classList.add('dynamic-art-cover');
const canvas=document.createElement('canvas');canvas.id='dynamic-cover-canvas';canvas.setAttribute('aria-label','움직이는 동심결 커버');canvas.setAttribute('role','img');stage.append(canvas);
const ctx=canvas.getContext('2d');const images={};let ready=false,mode='',last=0,elapsed=0;
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
const assets=new Set();for(const st of Object.values(data.states)){for(const key of ['bg','back','dragon','king','front','extra'])if(st[key]?.visible&&data.assets[st[key].asset])assets.add(st[key].asset)}
for(const key of ['꽃잎1.webp','꽃잎2.webp','꽃잎3.webp','꽃1.webp','꽃2.webp'])if(data.assets[key])assets.add(key);
const sprite=[];
function separate(im,cols,rows,type){
  if(!im)return;
  const a=document.createElement('canvas');a.width=im.naturalWidth;a.height=im.naturalHeight;
  const q=a.getContext('2d',{willReadFrequently:true});q.drawImage(im,0,0);
  const pix=q.getImageData(0,0,a.width,a.height).data;
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    let l=Math.round(x*a.width/cols),r=Math.round((x+1)*a.width/cols),
        t=Math.round(y*a.height/rows),b=Math.round((y+1)*a.height/rows),
        xx=r,yy=b,X=l,Y=t,count=0;
    for(let j=t;j<b;j++)for(let i=l;i<r;i++)if(pix[(j*a.width+i)*4+3]>50){
      xx=Math.min(xx,i);X=Math.max(X,i);yy=Math.min(yy,j);Y=Math.max(Y,j);count++;
    }
    if(count<100)continue;
    const c=document.createElement('canvas');c.width=X-xx+1;c.height=Y-yy+1;
    c.getContext('2d').drawImage(im,xx,yy,c.width,c.height,0,0,c.width,c.height);
    sprite.push({c,type});
  }
}
Promise.all([...assets].map(k=>new Promise(resolve=>{
  let im=new Image();im.onload=()=>{images[k]=im;resolve()};im.onerror=resolve;im.src=data.assets[k];
}))).then(()=>{
  for(const [n,c,r,type] of [
    ['꽃잎1.webp',3,4,'petal'],['꽃잎2.webp',4,4,'petal'],['꽃잎3.webp',4,4,'petal'],
    ['꽃1.webp',4,5,'flower'],['꽃2.webp',3,3,'flower']
  ])separate(images[n],c,r,type);
  ready=true;
});

// Seam-free local fabric/hair motion. The whole transparent image is warped in
// one WebGL pass; no pieces are cut out, so there are no separating edges.
const warpCache={};
function makeWarp(im){
  try{
    const cv=document.createElement('canvas');
    const scale=Math.min(1,900/im.naturalWidth);
    cv.width=Math.round(im.naturalWidth*scale);
    cv.height=Math.round(im.naturalHeight*scale);
    const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});
    if(!gl)return null;
    const vs=`attribute vec2 p;varying vec2 uv;void main(){uv=vec2((p.x+1.)*.5,(1.-p.y)*.5);gl_Position=vec4(p,0.,1.);}`;
    const fs=`precision mediump float;
      varying vec2 uv;uniform sampler2D tex;uniform float time;uniform float kind;uniform float amp;
      float blob(vec2 p,vec2 c,vec2 r){vec2 q=(p-c)/r;return exp(-dot(q,q)*2.0);}
      void main(){
        vec2 d=vec2(0.);
        if(kind<0.5){
          // Dragon: braided hair to the right, and outer robe/sleeve.
          float braid=blob(uv,vec2(.825,.515),vec2(.19,.22));
          braid*=smoothstep(.36,.52,uv.y);
          d.x+=braid*sin(time*1.55+uv.y*3.2)*.014*amp;
          d.y+=braid*cos(time*1.55+uv.x*3.0)*.006*amp;
          float sleeve=blob(uv,vec2(.13,.81),vec2(.24,.34))
                      +blob(uv,vec2(.92,.88),vec2(.22,.34));
          d.x+=sleeve*sin(time*1.18+uv.y*3.)*.005*amp;
        }else{
          // King: cape outer edge and tips of fringe; face/epaulettes stay still.
          float cape=blob(uv,vec2(.89,.85),vec2(.26,.36));
          cape*=smoothstep(.55,.76,uv.y);
          d.x+=cape*sin(time*1.25+uv.y*2.7)*.014*amp;
          d.y+=cape*cos(time*1.25+uv.x*2.)*.004*amp;
          float fringe=blob(uv,vec2(.56,.17),vec2(.14,.13));
          d.x+=fringe*sin(time*1.65+uv.y*5.)*.004*amp;
        }
        vec2 sampleUV=uv-d;
        if(sampleUV.x<0.||sampleUV.x>1.||sampleUV.y<0.||sampleUV.y>1.){gl_FragColor=vec4(0.);return;}
        gl_FragColor=texture2D(tex,sampleUV);
      }`;
    function shader(type,src){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;}
    const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,vs));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const loc=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
    gl.uniform1i(gl.getUniformLocation(prog,'tex'),0);
    return {cv,gl,prog,t:gl.getUniformLocation(prog,'time'),k:gl.getUniformLocation(prog,'kind'),a:gl.getUniformLocation(prog,'amp')};
  }catch(e){console.warn('Cover warp fallback:',e);return null;}
}
function animatedCharacter(im,key,t,st){
  if(reduce.matches || !st.fx?.characterMotion)return im;
  const strength=(key==='king'?st.fx.kingMotion:st.fx.dragonMotion)||0;
  if(strength<=0)return im;
  const id=key+'|'+(im.currentSrc||im.src);
  if(!(id in warpCache))warpCache[id]=makeWarp(im);
  const o=warpCache[id];if(!o)return im;
  const gl=o.gl;
  gl.viewport(0,0,o.cv.width,o.cv.height);
  gl.useProgram(o.prog);
  gl.uniform1f(o.t,t);
  gl.uniform1f(o.k,key==='king'?1:0);
  gl.uniform1f(o.a,Math.min(2,Math.max(.6,strength/3)));
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  return o.cv;
}

function layer(c,key,l,w,h,t,st){if(!l?.visible)return;const im=images[l.asset];if(!im)return;let ww,hh;if(key==='bg'){let k=Math.max(w/im.width,h/im.height)*l.s/100;ww=im.width*k;hh=im.height*k}else if(key==='king'||key==='dragon'){hh=h*l.s/100;ww=hh*im.width/im.height}else{ww=w*l.s/100;hh=ww*im.height/im.width}
const ch=key==='king'||key==='dragon',f=st.fx,phase=t*(f.motionSpeed||.8)*.8+(key==='dragon'?1.7:0),strength=ch&&f.characterMotion?(key==='king'?f.kingMotion:f.dragonMotion)||0:0,breath=Math.sin(phase)*strength/100;
c.save();c.translate(w*l.x/100+Math.sin(phase*.7)*strength*w/500,h*l.y/100);if(ch)c.scale(1+breath*.25,1+breath);c.rotate((l.angle||0)*Math.PI/180);c.scale(l.flip?-1:1,1);c.globalAlpha=(l.opacity??100)/100;c.filter=`brightness(${l.bright??100}%) contrast(${l.contrast??100}%) saturate(${l.saturation??100}%)`;c.drawImage(ch?animatedCharacter(im,key,t,st):im,-ww/2,-hh*(ch?1:.5),ww,hh);c.restore()}
function rand(n){let x=Math.sin(n*127.1+78.233)*43758.5453;return x-Math.floor(x)}
function petals(c,w,h,t,st){
  const f=st.fx;if(!f.petals||!sprite.length)return;
  const pool=sprite.filter(sp=>f.flowers||sp.type==='petal');
  if(!pool.length)return;
  for(let i=0;i<Math.min(f.amount||0,80);i++){
    const a=rand(i*7+1),b=rand(i*7+2),z=rand(i*7+3),
          q=rand(i*7+4),r=rand(i*7+5),
          sp=pool[Math.floor(rand(i*7+6)*pool.length)];
    const tt=f.animate?t:0;
    const y=((b+tt*f.speed/1000*(.65+z))%1.18-.09)*h;
    const x=(((a+tt*f.wind/2500+Math.sin(tt*.7+r*20)*.055)%1.16+1.16)%1.16-.08)*w;
    let size=Math.min(w,h)*(.012+z*.032)*(f.size||64)/100;
    if(sp.type==='flower')size*=1.5;
    c.save();c.translate(x,y);c.rotate(r*6.28+tt*(q-.5)*.7);
    c.scale(Math.sin(tt*(.7+q)+i)*.7+.3,1);
    c.globalAlpha=.42+z*.53;
    if(z>.85)c.filter='blur('+Math.max(1,w/700)+'px)';
    c.drawImage(sp.c,-size/2,-size*sp.c.height/sp.c.width/2,size,size*sp.c.height/sp.c.width);
    c.restore();
  }
}
function draw(){let mobile=window.matchMedia('(max-width:700px)').matches;let next=mobile?'mobile':'pc';if(mode!==next){mode=next;let m=data.modes[mode];canvas.width=m.w;canvas.height=m.h;stage.style.setProperty('--cover-ratio',m.w+'/'+m.h);}
let st=data.states[mode],w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);ctx.fillStyle=getComputedStyle(stage).backgroundColor;ctx.fillRect(0,0,w,h);
// The background fills the complete expanded canvas; characters retain their original base-canvas scale.
layer(ctx,'bg',st.bg,w,h,elapsed,st);
const baseH=data.modes[mode].baseH||h, extension=h-baseH;
ctx.save();ctx.translate(0,extension);
for(let key of ['dragon','king'])layer(ctx,key,st[key],w,baseH,elapsed,st);
ctx.restore();
if(st.wash?.amount){ctx.fillStyle=st.wash.color;ctx.globalAlpha=st.wash.amount/100;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1}
petals(ctx,w,h,elapsed,st);
// Editor alpha mask is preserved independently of the 15% homepage background gradient.
let mask=st.mask||{};if(mask.top||mask.bottom){ctx.save();ctx.globalCompositeOperation='destination-in';let g=ctx.createLinearGradient(0,0,0,h),top=Math.max(0,Math.min(.45,(mask.top||0)/100)),bot=Math.max(0,Math.min(.45,(mask.bottom||0)/100));g.addColorStop(0,top? 'rgba(0,0,0,0)':'rgba(0,0,0,1)');if(top)g.addColorStop(top,'rgba(0,0,0,1)');if(bot)g.addColorStop(1-bot,'rgba(0,0,0,1)');g.addColorStop(1,bot?'rgba(0,0,0,0)':'rgba(0,0,0,1)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.restore()}
}
function tick(ts){if(!last)last=ts;let dt=Math.min(.05,(ts-last)/1000);last=ts;if(!reduce.matches)elapsed+=dt;if(ready&&(!reduce.matches||!tick.drawn)){draw();tick.drawn=true}requestAnimationFrame(tick)}requestAnimationFrame(tick);
// Prevent the homepage's existing static cover handler from changing the dynamic stage ratio.
window.addEventListener('resize',()=>{mode='';tick.drawn=false});
})();
