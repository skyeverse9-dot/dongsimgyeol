
(function(){
"use strict";
const $=id=>document.getElementById(id);
// On split pages, return to the actual homepage so its animated cover initializes.
if(document.body.dataset.page!=='home')$('home-link').setAttribute('href','index.html#home');

const cfg=JSON.parse($('guide-data').textContent);
const fonts={gowun:'"Gowun Batang","Noto Serif TC","AppleMyungjo","Noto Serif CJK KR","Batang",serif',nanum:'"Nanum Myeongjo","Noto Serif TC","AppleMyungjo","Noto Serif CJK KR","Batang",serif',song:'"Song Myung","Noto Serif TC","AppleMyungjo","Noto Serif CJK KR","Batang",serif',hahmlet:'"Hahmlet","Noto Serif TC","AppleMyungjo","Noto Serif CJK KR","Batang",serif',original:'"Noto Serif CJK KR","Noto Serif KR","AppleMyungjo","Batang",serif'};
function applyAppearance(){document.documentElement.style.setProperty('--serif',fonts[cfg.font]||fonts.gowun);setCoverRatio();$('cover-stage').style.setProperty('--cover-fit',cfg.coverFit||'cover');$('cover-stage').style.setProperty('--cover-position',(cfg.coverPosition??35)+'% center')}

const groups=[
{title:'스토리 소개',items:[['world','세계관','landmark','01 / WORLD'],['characters','등장 인물','users','02 / CHARACTERS'],['palace','공간과 행사','map','03 / PLACES & EVENTS']]},
{title:'플레이 가이드',items:[['persona','대화 프로필','user','01 / PERSONAS'],['royal','주변 인물','contact','02 / NPCs'],['growth','스탯','chart','03 / STATS'],['endings','엔딩 도감','end','04 / ENDINGS'],['album','사진첩','images','05 / GALLERY'],['commands','단축어','command','06 / COMMANDS']]}];
const all=[...groups.flatMap(g=>g.items),['faq','FAQ','help']];
let idx=0,replaceImages=false,touchStart=null;
function profileCardIcon(name){
 const paths={
 crown:'<path d="m2 7 4.5 4L12 4l5.5 7L22 7l-2 12H4L2 7Z"/><path d="M4 22h16"/>',
 swords:'<path d="m14.5 17.5 3-3L6 3 3 6l11.5 11.5Z"/><path d="m13 19 6 3 3-3-3-6"/><path d="m3 21 7-7"/><path d="m17 3 4 4-8 8"/>',
 ghost:'<path d="M4 20V11a8 8 0 0 1 16 0v9l-4-2-4 2-4-2-4 2Z"/><path d="M9 11h.01M15 11h.01"/>',
 heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
 'hand-heart':'<path d="M12 10c-2.5-3.8-7-1.8-6 1.5 1 2.4 6 5.6 6 5.6s5-3.2 6-5.6c1-3.3-3.5-5.3-6-1.5Z"/><path d="M2 18c3-1.5 5.5-.5 8 1h4c2.5-1.5 5-2.5 8-1.5"/><path d="M2 22h20"/>',
 eye:'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z"/><path d="M12 8c-2 2-2 6 0 8 2-2 2-6 0-8Z"/>',
 coffee:'<path d="M4 8h14v6a7 7 0 0 1-14 0V8Z"/><path d="M18 9h2a3 3 0 0 1 0 6h-2"/><path d="M3 21h17"/><path d="M9 3v3M14 3v3"/>',
 scroll:'<path d="M6 3h12v15H7a3 3 0 0 0-3 3V6a3 3 0 0 1 3-3Z"/><path d="M7 18h12v3H7a2 2 0 0 1 0-3Z"/><path d="M9 8h6M9 12h6"/>'
 };
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||paths.heart)+'</svg>';
}
function icon(n,cls=''){return '<svg class="icon '+cls+'" aria-hidden="true"><use href="#i-'+n+'"/></svg>'}
function safeLink(s){s=String(s||'').trim();if(!s)return '';if(/^(https?:\/\/)/i.test(s))return s;if(!/^[a-z][a-z0-9+.-]*:/i.test(s)&&!s.startsWith('//')&&!s.startsWith('\\'))return s;return ''}
function linkFor(k){return k==='prologue' ? (safeLink(cfg.links[k])||'comic.html') : ({growth:'stat',royal:'npc'}[k]||k)+'.html#'+k}
function updateTheme(){const d=document.documentElement.dataset.theme==='dark';$('theme-icon').setAttribute('href',d?'#i-sun':'#i-moon');$('theme-btn').setAttribute('aria-label',d?'라이트 모드 전환':'다크 모드 전환');$('theme-label').textContent=d?'다크 모드':'라이트 모드';$('theme-btn').title=$('theme-btn').getAttribute('aria-label')}
// Restore the visitor's choice; default remains dark.
let savedTheme='dark';
try { savedTheme=localStorage.getItem('dongsimgyeol-theme')==='light'?'light':'dark'; } catch(e) {}
document.documentElement.dataset.theme=savedTheme;
$('theme-btn').addEventListener('click',()=>{
 const next=document.documentElement.dataset.theme==='dark'?'light':'dark';
 document.documentElement.dataset.theme=next;
 try { localStorage.setItem('dongsimgyeol-theme',next); } catch(e) {}
 updateTheme();
});
function renderHome(){
 document.title=(cfg.title||'작품 가이드')+' — 가이드북';
 setInlineText($('genre'),cfg.genre);$('genre').hidden=!cfg.genre.trim();
 setInlineText($('title'),cfg.title||'작품 제목');setInlineText($('subtitle'),cfg.subtitle);$('subtitle').hidden=!cfg.subtitle.trim();
 $('story-link').href=linkFor('prologue');$('menus').replaceChildren();
 const descriptions={world:'기본 세계관과 배경 설정들',characters:'이야기의 중심에 선 인물들',palace:'궁궐 안내와 월별 행사',persona:'제작자 추천 페르소나',royal:'궁궐 내의 다른 인물들',growth:'성장과 관계의 변화',endings:'엔딩 공략과 수집 방법 안내',album:'캐릭터별 표정 이미지',commands:'제작자 단축어 안내'};
 groups.forEach((group,gi)=>{
  const section=document.createElement('section');section.className='menu-section '+(gi?'guide-section':'world-section');
  const head=document.createElement('div');head.className='home-section-heading';
  const title=document.createElement('h2');title.className='section-title';title.textContent=group.title;
  const sub=document.createElement('p');sub.className='home-section-caption';sub.textContent=gi?'플레이 중 궁금한 게 생겼을 때':'플레이 전 읽으면 좋은 것들';
  head.append(title,sub);section.append(head);
  const grid=document.createElement('div');grid.className=gi?'home-guide-track':'home-world-grid';
  group.items.forEach(([id,label,symbol,eyebrow],i)=>{
   const a=document.createElement('a');a.className='home-tile home-tile-'+id+(gi?' guide-tile':' world-tile');a.href=linkFor(id);
   const art=document.createElement('span');art.className='home-tile-art';art.setAttribute('aria-hidden','true');art.innerHTML=icon(symbol);
   const body=document.createElement('span');body.className='home-tile-body';
   const name=document.createElement('strong');name.textContent=label;
   const desc=document.createElement('small');desc.textContent=descriptions[id]||'';
   const kicker=document.createElement('span');kicker.className='home-tile-kicker';kicker.textContent=eyebrow;
   body.append(kicker,name,desc);
   if(id==='world'){const tag=document.createElement('em');tag.className='home-tile-tag';tag.textContent='먼저 읽기';body.prepend(tag)}
   a.append(art,body);a.insertAdjacentHTML('beforeend',icon('right','home-tile-arrow'));for(const corner of ['tl','tr','br','bl']){const ornament=document.createElement('span');ornament.className='home-card-corner home-card-corner-'+corner;ornament.setAttribute('aria-hidden','true');a.append(ornament)}grid.append(a);
  });
  if(gi){
   const viewport=document.createElement('div');viewport.className='home-guide-viewport';
   viewport.append(grid);
   const makeArrow=(direction)=>{const b=document.createElement('button');b.type='button';b.className='home-guide-nav home-guide-nav-'+direction;b.setAttribute('aria-label',direction==='prev'?'이전 카드 보기':'다음 카드 보기');b.innerHTML=direction==='prev'?'&#10094;':'&#10095;';b.hidden=true;b.addEventListener('click',()=>{const tile=grid.querySelector('.guide-tile');const step=tile?tile.getBoundingClientRect().width+parseFloat(getComputedStyle(grid).gap||0):grid.clientWidth*.8;grid.scrollBy({left:(direction==='prev'?-1:1)*step,behavior:'smooth'})});viewport.append(b);return b};
   const prev=makeArrow('prev'),next=makeArrow('next');
   const update=()=>{const max=grid.scrollWidth-grid.clientWidth;prev.hidden=max<2||grid.scrollLeft<=2;next.hidden=max<2||grid.scrollLeft>=max-2;viewport.classList.toggle('can-prev',!prev.hidden);viewport.classList.toggle('can-next',!next.hidden)};
   grid.addEventListener('scroll',update,{passive:true});
   if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(update);ro.observe(grid);Array.from(grid.children).forEach(el=>ro.observe(el))}else window.addEventListener('resize',update);
   section.append(viewport);requestAnimationFrame(update);
  }else section.append(grid);
  $('menus').append(section);
 });
 renderCover();applyAppearance();$('footer').hidden=!cfg.editable||editorIsOpen();
}
function renderCover(){const n=cfg.covers.length;idx=n?Math.max(0,Math.min(idx,n-1)):0;const im=$('cover-img');$('cover').classList.toggle('has-cover',!!n);im.hidden=!n;$('empty-cover').hidden=!!n;if(n){im.src=cfg.covers[idx].src;im.alt=cfg.covers[idx].alt||'작품 커버 이미지 '+(idx+1)}else{im.removeAttribute('src');$('cover-stage').style.setProperty('--cover-ratio','4/3')}$('cover-prev').hidden=$('cover-next').hidden=$('cover-dots').hidden=n<2;$('cover-dots').replaceChildren();if(n>1)for(let i=0;i<n;i++){const b=document.createElement('button');b.type='button';b.className='dot';b.setAttribute('aria-label',(i+1)+'번째 이미지');b.setAttribute('aria-current',String(i===idx));b.onclick=()=>{idx=i;renderCover()};$('cover-dots').append(b)}setCoverRatio()}
function setCoverRatio(){let r=cfg.coverRatio||'4/5';if(r==='original'){const c=cfg.covers[0];r=c&&c.width&&c.height?c.width+'/'+c.height:idx===0&&$('cover-img').naturalWidth?$('cover-img').naturalWidth+'/'+$('cover-img').naturalHeight:'4/5'}const [w,h]=r.split('/').map(Number);if(!$('cover-stage').classList.contains('dynamic-art-cover'))$('cover-stage').style.setProperty('--cover-ratio',r);$('cover').style.setProperty('--cover-max',Math.min(680,720*w/h)+'px')}
$('cover-img').onload=setCoverRatio;
function step(d){if(cfg.covers.length<2)return;idx=(idx+d+cfg.covers.length)%cfg.covers.length;renderCover()}
$('cover-prev').onclick=()=>step(-1);$('cover-next').onclick=()=>step(1);
$('cover-stage').addEventListener('touchstart',e=>{touchStart={x:e.changedTouches[0].clientX,y:e.changedTouches[0].clientY}},{passive:true});
$('cover-stage').addEventListener('touchend',e=>{if(!touchStart)return;const x=e.changedTouches[0].clientX-touchStart.x,y=e.changedTouches[0].clientY-touchStart.y;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.4)step(x<0?1:-1);touchStart=null},{passive:true});
/* World guide, editable content and artwork */
const world=cfg.world;
const diagramFields={parentHeir:'전대 적통 · 제목',parentHeirSub:'전대 적통 · 보조 문구',parentKing:'현 국왕 · 제목',parentKingSub:'현 국왕 · 보조 문구',parentUnion:'윗세대 연결',birth:'혈통 계승선',succession:'왕위 계승선',heir:'현 적통 · 제목',heirSub:'현 적통 · 보조 문구',chosen:'택군 · 제목',chosenSub:'택군 · 보조 문구',choice:'현세대 선택',marriage:'현세대 혼인'};
const artSlots=[['country','대한민국 · 배경 삽화'],['dragon','청룡'],['bird','주작'],['tiger','백호'],['tortoise','현무'],['life','궁중 생활'],['school','한성학교']].concat(world.palace.places.map(p=>['palace-'+p.key,p.name]));
function setInlineText(n,value){
 const text=String(value??'');n.replaceChildren();const svg=n.namespaceURI==='http://www.w3.org/2000/svg';const re=/(\*\*\*([^*\n]+)\*\*\*|\*\*([^*\n]+)\*\*|\*([^*\n]+)\*)/g;let last=0;
 for(const m of text.matchAll(re)){if(m.index>last)n.append(document.createTextNode(text.slice(last,m.index)));const bold=m[2]!==undefined||m[3]!==undefined,italic=m[2]!==undefined||m[4]!==undefined;const span=svg?document.createElementNS(n.namespaceURI,'tspan'):document.createElement(bold?'strong':'em');span.textContent=m[2]??m[3]??m[4];if(bold)span.style.fontWeight='700';if(italic)span.style.fontStyle='italic';n.append(span);last=m.index+m[0].length}
 if(last<text.length)n.append(document.createTextNode(text.slice(last)));
}
function motionAllowed(){return !matchMedia('(prefers-reduced-motion: reduce)').matches&&typeof Element.prototype.animate==='function'}
function motion(node,frames,options){if(!motionAllowed()||!node.isConnected)return null;return node.animate(frames,options)}
function heightReveal(node,open,finish,from=null){
 const previous=node._heightMotion,initial=from??node.getBoundingClientRect().height;
 if(previous)previous.cancel();node._heightMotion=null;node.style.height='';node.style.overflow='';
 const target=open?node.getBoundingClientRect().height:0;
 if(!motionAllowed()||!node.isConnected||Math.abs(initial-target)<1){finish();return}
 node.style.overflow='hidden';const anim=node.animate([{height:initial+'px',opacity:open&&initial<1?0:1},{height:target+'px',opacity:open?1:0}],{duration:270,easing:'cubic-bezier(.22,.75,.22,1)',fill:'both'});node._heightMotion=anim;
 anim.finished.then(()=>{if(node._heightMotion!==anim)return;node._heightMotion=null;node.style.overflow='';anim.cancel();finish()}).catch(()=>{});
}
function el(tag,cls='',value=null){const n=document.createElement(tag);if(cls)n.className=cls;if(value!==null){if(tag==='option'||tag==='textarea'||tag==='input')n.textContent=String(value);else setInlineText(n,value)}return n}
function appendP(parent,text,cls=''){if(text)parent.append(el('p',cls,text))}
function heading(parent,text){parent.append(el('h3','world-sub',text))}
function art(parent,key,label){const a=world.images[key];if(!a&&!cfg.editable)return;const f=el('figure','world-figure');if(a){const img=el('img');img.src=a.src;img.alt=label;img.loading='lazy';f.append(img)}else{const ph=el('div','world-placeholder');ph.innerHTML=icon('images');ph.append(el('span','',label+' 삽화'));f.append(ph)}parent.append(f)}
function timeline(parent,items){const ol=el('ol','world-timeline');for(const [a,b] of items){const li=el('li');li.append(el('strong','',a),el('span','',b));ol.append(li)}parent.append(ol)}
function rows(parent,items){const dl=el('dl','world-rows');for(const [a,b] of items){const row=el('div','world-row');row.append(el('dt','',a),el('dd','',b));dl.append(row)}parent.append(dl)}
function worldSection(parent,key){const section=el('section','world-section');section.id='world-sec-'+key;section.append(el('h2','world-title',world.sections[key]));parent.append(section);return section}
function roleCard(key,data){const a=el('article','role-card '+(key==='heir'?'role-heir':'role-chosen'));const header=el('header');header.append(el('h3','',data.title),el('small','',data.hanja));a.append(header);appendP(a,data.definition);const dl=el('dl');for(const [k,v] of data.rows)dl.append(el('dt','',k),el('dd','',v));a.append(dl);return a}
function diagram(parent){const fig=el('div','world-diagram');fig.id='world-diagram-preview';
 fig.innerHTML=`<svg viewBox="0 0 340 282" role="img" aria-label="왕실의 계승 체계" xmlns="http://www.w3.org/2000/svg">
 <rect x="12" y="15" width="127" height="60" class="d-heir"/><rect x="201" y="15" width="127" height="60" class="d-king"/>
 <path d="M139 45H201 M170 45V92H75.5V165" class="d-link"/>
 <path d="M264.5 75V165 M260 159L264.5 165L269 159" class="d-succession"/>
 <rect x="29" y="112" width="93" height="23" class="d-label-bg"/><rect x="218" y="112" width="93" height="23" class="d-label-bg"/>
 <rect x="12" y="165" width="127" height="68" class="d-heir"/><rect x="201" y="165" width="127" height="68" class="d-king"/>
 <path d="M139 199H201 M195 195L201 199L195 203 M75.5 233V251H264.5V233" class="d-link"/>
 <g><text x="75.5" y="42" class="d-blue d-main" data-d="parentHeir" data-max="115"/><text x="75.5" y="60" class="d-muted d-small" data-d="parentHeirSub" data-max="115"/>
 <text x="264.5" y="42" class="d-red d-main" data-d="parentKing" data-max="115"/><text x="264.5" y="60" class="d-muted d-small" data-d="parentKingSub" data-max="115"/>
 <text x="170" y="35" class="d-muted d-small" data-d="parentUnion" data-max="57"/>
 <text x="75.5" y="127" class="d-blue d-label" data-d="birth" data-max="86"/><text x="264.5" y="127" class="d-red d-label" data-d="succession" data-max="86"/>
 <text x="75.5" y="193" class="d-blue d-main" data-d="heir" data-max="115"/><text x="75.5" y="213" class="d-muted d-label" data-d="heirSub" data-max="115"/>
 <text x="264.5" y="193" class="d-red d-main" data-d="chosen" data-max="115"/><text x="264.5" y="213" class="d-muted d-label" data-d="chosenSub" data-max="115"/>
 <text x="170" y="189" class="d-muted d-label" data-d="choice" data-max="57"/><text x="170" y="268" class="d-muted d-label" data-d="marriage" data-max="220"/></g></svg>`;
 for(const t of fig.querySelectorAll('[data-d]'))setInlineText(t,world.system.diagram[t.dataset.d]||'');
 parent.append(fig);
 const fit=()=>{if(!fig.isConnected)return;for(const t of fig.querySelectorAll('[data-d]')){t.removeAttribute('textLength');t.removeAttribute('lengthAdjust');const max=Number(t.dataset.max);try{if(t.getComputedTextLength()>max){t.setAttribute('textLength',max);t.setAttribute('lengthAdjust','spacingAndGlyphs')}}catch{}}};
 requestAnimationFrame(fit);if(document.fonts)document.fonts.ready.then(fit);
}
/* Any guide page can use createSectionNav(parent, [{id,label}], label)
   then activateSectionNav(nav) after rendering the matching sections. */
let sectionNavCleanup=null;
function clearSectionNav(remove=true){if(sectionNavCleanup){sectionNavCleanup();sectionNavCleanup=null}if(remove){const host=$('section-nav-host');host.replaceChildren();host.hidden=true;host.classList.remove('world-scroll-nav','is-revealed');host.inert=false;host.removeAttribute('aria-hidden')}}
function createSectionNav(parent,items,label='페이지 목차'){
 const nav=el('nav','section-nav');nav.setAttribute('aria-label',label);
 nav.style.setProperty('--nav-count',items.length);
 for(const item of items){const b=el('button','',item.label);b.type='button';b.dataset.target=item.id;b.setAttribute('aria-controls',item.id);nav.append(b)}
 const host=$('section-nav-host');if(host){const scrollReveal=['배경 설정 목차','성장과 스탯 목차'].includes(label);host.classList.toggle('world-scroll-nav',scrollReveal);host.classList.remove('is-revealed');host.inert=scrollReveal;if(host.inert)host.setAttribute('aria-hidden','true');else host.removeAttribute('aria-hidden');host.replaceChildren(nav);host.hidden=false}else parent.append(nav);return nav;
}
function activateSectionNav(nav){
 clearSectionNav(false);
 const links=[...nav.querySelectorAll('button[data-target]')].map(button=>({button,section:document.getElementById(button.dataset.target)})).filter(x=>x.section);
 if(!links.length)return;
 let frame=0,active=-1;const host=$('section-nav-host'),worldNav=host.classList.contains('world-scroll-nav');
 function mark(i){if(i===active)return;active=i;links.forEach(({button},n)=>{if(n===i)button.setAttribute('aria-current','location');else button.removeAttribute('aria-current')})}
 function fit(){const margin=nav.getBoundingClientRect().height+18;for(const {section} of links){section.classList.add('guide-section-anchor');section.style.scrollMarginTop=margin+'px'}}
 function update(){frame=0;if(!nav.isConnected)return;if(worldNav){const visible=window.scrollY>64;host.classList.toggle('is-revealed',visible);host.inert=!visible;if(visible)host.removeAttribute('aria-hidden');else host.setAttribute('aria-hidden','true')}const limit=(worldNav?nav.getBoundingClientRect().height:nav.getBoundingClientRect().bottom)+20;let i=0;links.forEach(({section},n)=>{if(section.getBoundingClientRect().top<=limit)i=n});if(window.scrollY>0&&Math.ceil(window.scrollY+window.innerHeight)>=document.documentElement.scrollHeight-3)i=links.length-1;mark(i)}
 function schedule(){if(!frame)frame=requestAnimationFrame(update)}
 function resize(){fit();schedule()}
 for(const [i,{button,section}] of links.entries())button.onclick=()=>{mark(i);section.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})};
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',resize,{passive:true});
 sectionNavCleanup=()=>{window.removeEventListener('scroll',schedule);window.removeEventListener('resize',resize);if(frame)cancelAnimationFrame(frame)};
 fit();update();if(document.fonts)document.fonts.ready.then(()=>{if(nav.isConnected)resize()});
}
function renderWorld(parent){parent.replaceChildren();const guide=el('article','world-guide');parent.append(guide);
 const index=createSectionNav(guide,['country','myth','system','life'].map(key=>({id:'world-sec-'+key,label:world.sections[key]})),'배경 설정 목차');
 const c=worldSection(guide,'country');art(c,'country','대한민국');appendP(c,world.country.intro);
 const facts=el('div','world-facts');for(const [a,b] of world.country.facts){const f=el('div','world-fact');f.append(el('small','',a),el('strong','',b));facts.append(f)}c.append(facts);appendP(c,world.country.note,'muted');heading(c,'왕실 연혁');timeline(c,world.country.history);
 const m=worldSection(guide,'myth');appendP(m,world.myth.intro);const gods=el('div','gods-grid');for(const g of world.myth.gods){const card=el('div','god-card god-'+g.key);if(world.images[g.key])art(card,g.key,g.name);card.append(el('div','god-name',g.name+' '+g.hanja),el('p','god-domain',g.domain));gods.append(card)}m.append(gods);appendP(m,world.myth.note);
 const s=worldSection(guide,'system');appendP(s,world.system.intro);heading(s,world.system.diagramTitle);diagram(s);s.append(el('blockquote','world-copy',world.system.copy));const roles=el('div','role-grid');roles.append(roleCard('heir',world.system.heir),roleCard('chosen',world.system.chosen));s.append(roles);heading(s,'책봉에서 즉위까지');timeline(s,world.system.process);
 const l=worldSection(guide,'life');art(l,'life','궁중 생활');appendP(l,world.life.intro);
 heading(l,'교육');appendP(l,world.life.educationNote);const edu=el('div','role-grid');for(let i=0;i<world.life.education.length;i++){const [a,b,c]=world.life.education[i];const card=el('div','education-card '+(i===0?'role-heir':'role-chosen'));card.append(el('h4','',a),el('p','',b),el('small','',c));edu.append(card)}l.append(edu);
 heading(l,'일과');rows(l,world.life.schedule);heading(l,'생활');rows(l,world.life.rules);activateSectionNav(index);
}
const palaceData=world.palace;
let palaceTab='royal',palacePlace=0,palaceReign='before';
function renderPalace(parent){
 parent.replaceChildren();
 const guide=el('article','world-guide palace-guide');guide.dataset.tab=palaceTab;parent.append(guide);
 const tabs=el('nav','palace-tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','공간과 행사 선택');guide.append(tabs);
 function changeTab(key){if(key===palaceTab)return;const sticky=getComputedStyle(tabs).position==='sticky';palaceTab=key;renderPalace(parent);document.getElementById('palace-tab-'+key)?.focus({preventScroll:true});if(sticky)window.scrollTo({top:0,behavior:'instant'});if(editorIsOpen())openWorldEditor()}
 for(const [key,name,sub,ico] of [['royal','왕실','궁궐 및 왕실 행사','landmark'],['school','학교','한성학교 및 학사일정','book']]){
  const b=el('button','palace-tab');b.type='button';b.id='palace-tab-'+key;b.setAttribute('role','tab');b.setAttribute('aria-selected',String(palaceTab===key));b.setAttribute('aria-controls','palace-panel');b.tabIndex=palaceTab===key?0:-1;b.innerHTML=icon(ico);b.append(el('strong','',name),el('small','',sub));b.onclick=()=>changeTab(key);b.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();changeTab(e.key==='Home'?'royal':e.key==='End'?'school':key==='royal'?'school':'royal')}};tabs.append(b)
 }
 const panel=el('div','palace-panel');panel.id='palace-panel';panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby','palace-tab-'+palaceTab);guide.append(panel);
 function section(title){const sec=el('section','palace-section');if(title)sec.append(el('h2','palace-heading',title));panel.append(sec);return sec}
 function calendar(sec,events){const grid=el('div','palace-calendar');events.forEach((value,i)=>{const month=el('div','palace-month'),title=el('div','palace-month-title');title.append(el('b','',i+1),el('span','','월'));const list=el('div','palace-month-events'+(value?'':' is-empty'));for(const event of String(value||'—').split(/\n+/).filter(Boolean))list.append(el('span','palace-month-event',event));month.append(title,list);grid.append(month)});sec.append(grid)}
 if(palaceTab==='school'){
  const school=section();school.classList.add('palace-school');const title=el('h2','palace-school-name',world.life.schoolTitle);title.append(el('span','',world.life.schoolHanja));school.append(title);art(school,'school',world.life.schoolTitle);appendP(school,world.life.school,'palace-description');calendar(section(palaceData.schoolTitle),palaceData.schoolEvents);return
 }
 const spaces=section('궁궐 안내');appendP(spaces,palaceData.intro,'palace-note');
 const choices=el('div','palace-places');choices.setAttribute('role','tablist');choices.setAttribute('aria-label','궁궐 선택');spaces.append(choices);
 const placeDetail=el('div','palace-place-detail');placeDetail.id='palace-place-detail';placeDetail.setAttribute('role','tabpanel');
 function updatePlace(){const p=palaceData.places[palacePlace];placeDetail.replaceChildren();placeDetail.setAttribute('aria-labelledby','palace-place-'+palacePlace);art(placeDetail,'palace-'+p.key,p.name);const copy=el('div','palace-place-copy'),title=el('h3','',p.name);title.append(el('span','',p.hanja));copy.append(title);appendP(copy,p.role,'palace-role');appendP(copy,p.intro,'palace-description');placeDetail.append(copy);[...choices.children].forEach((b,i)=>{b.setAttribute('aria-selected',String(i===palacePlace));b.tabIndex=i===palacePlace?0:-1})}
 palaceData.places.forEach((p,i)=>{const b=el('button','palace-place');b.type='button';b.id='palace-place-'+i;b.setAttribute('role','tab');b.setAttribute('aria-controls','palace-place-detail');b.append(el('span','hanja',p.hanja),el('strong','',p.name));b.onclick=()=>{palacePlace=i;updatePlace()};b.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();palacePlace=e.key==='Home'?0:e.key==='End'?palaceData.places.length-1:(i+(e.key==='ArrowLeft'?-1:1)+palaceData.places.length)%palaceData.places.length;updatePlace();choices.children[palacePlace].focus()}};choices.append(b)});spaces.append(placeDetail);updatePlace();
 const quarters=section(palaceData.quartersTitle);const switcher=el('div','palace-switch');switcher.setAttribute('role','tablist');switcher.setAttribute('aria-label','즉위 시점 선택');quarters.append(switcher);const quarterGrid=el('div','palace-quarters');quarterGrid.id='palace-quarter-grid';quarterGrid.setAttribute('role','tabpanel');
 function updateQuarters(){const rows=palaceData[palaceReign];quarterGrid.replaceChildren();quarterGrid.style.setProperty('--quarter-count',rows.length);quarterGrid.setAttribute('aria-labelledby','palace-period-'+palaceReign);for(const [place,person] of rows){const card=el('div','palace-quarter');card.append(el('strong','',place),el('span','',person));quarterGrid.append(card)}[...switcher.children].forEach(b=>{b.setAttribute('aria-selected',String(b.dataset.reign===palaceReign));b.tabIndex=b.dataset.reign===palaceReign?0:-1})}
 for(const [key,label] of [['before',palaceData.beforeLabel],['after',palaceData.afterLabel]]){const b=el('button','',label);b.type='button';b.id='palace-period-'+key;b.dataset.reign=key;b.setAttribute('role','tab');b.setAttribute('aria-controls','palace-quarter-grid');b.onclick=()=>{palaceReign=key;updateQuarters()};b.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();palaceReign=e.key==='Home'?'before':e.key==='End'?'after':key==='before'?'after':'before';updateQuarters();document.getElementById('palace-period-'+palaceReign)?.focus()}};switcher.append(b)}quarters.append(quarterGrid);updateQuarters();const quartersNote=el('div','palace-note');for(const line of String(palaceData.quartersNote||'').split('\n').filter(Boolean))appendP(quartersNote,line);quarters.append(quartersNote);
 const events=section(palaceData.royalTitle);calendar(events,palaceData.royalEvents);const extra=el('div','palace-extra-grid');for(const [title,desc] of [[palaceData.lunarTitle,palaceData.lunarEvents],[palaceData.irregularTitle,palaceData.irregularEvents]]){const item=el('div','palace-extra');item.append(el('h4','',title));appendP(item,desc);extra.append(item)}events.append(extra);appendP(events,palaceData.dateNote,'palace-note');
}

function refreshWorld(){const key=location.hash;if(key==='#world')renderWorld($('page-content'));else if(key==='#palace')renderPalace($('page-content'))}
function openWorldEditor(){const container=$('world-edit-fields');container.replaceChildren();
 const activeTarget=document.querySelector('.section-nav [aria-current="location"]')?.dataset.target||'world-sec-country';
 function section(title,open=false,target=''){const d=el('details');d.open=open||target===activeTarget;const summary=el('summary','',title);d.append(summary);container.append(d);if(target)summary.onclick=()=>{if(!d.open)requestAnimationFrame(()=>document.getElementById(target)?.scrollIntoView({block:'start',behavior:'instant'}))};return d}
 function field(host,title,obj,key,multi=false){const label=el('label','field',title);const i=el(multi?'textarea':'input');if(!multi)i.type='text';i.value=obj[key]??'';i.oninput=()=>{obj[key]=i.value;refreshWorld()};label.append(i);host.append(label)}
 function tableFields(host,items,columns){items.forEach((row,i)=>{const f=el('div','setting-grid');for(let j=0;j<row.length;j++)field(f,(i+1)+' · '+(columns[j]||'내용'),row,j,j>0);host.append(f)})}
 const isPalace=location.hash==='#palace';
 if(!isPalace){
 const d=section('계승 도식 문구',false,'world-diagram-preview');const grid=el('div','setting-grid');for(const [key,label] of Object.entries(diagramFields))field(grid,label,world.system.diagram,key);d.append(grid);field(d,'도식 제목',world.system,'diagramTitle');
 const c=section('대한민국',false,'world-sec-country');field(c,'섹션 제목',world.sections,'country');field(c,'설명',world.country,'intro',true);field(c,'배경 안내',world.country,'note',true);tableFields(c,world.country.facts,['항목','내용']);tableFields(c,world.country.history,['시기','연혁']);
 const m=section('신화와 왕실',false,'world-sec-myth');field(m,'섹션 제목',world.sections,'myth');field(m,'설명',world.myth,'intro',true);field(m,'신화적 질서 안내',world.myth,'note',true);for(const g of world.myth.gods){field(m,g.name+' · 이름',g,'name');field(m,'한자',g,'hanja');field(m,'관장 영역',g,'domain')}
 const s=section('적통제와 택군제',false,'world-sec-system');field(s,'섹션 제목',world.sections,'system');field(s,'제도 설명',world.system,'intro',true);field(s,'한 줄 카피',world.system,'copy',true);for(const data of [world.system.heir,world.system.chosen]){field(s,'신분명',data,'title');field(s,'한자',data,'hanja');field(s,'정의',data,'definition',true);tableFields(s,data.rows,['항목','내용'])}tableFields(s,world.system.process,['절차','설명']);
 const l=section('궁중 생활',false,'world-sec-life');field(l,'섹션 제목',world.sections,'life');field(l,'설명',world.life,'intro',true);field(l,'교육 개요',world.life,'educationNote',true);tableFields(l,world.life.education,['신분','교육 과목','지도']);tableFields(l,world.life.schedule,['신분','일과']);tableFields(l,world.life.rules,['항목','내용']);
 }else{
 const places=section('궁궐 안내',palaceTab==='royal');field(places,'소개',palaceData,'intro',true);for(const p of palaceData.places){const group=el('details');group.open=p===palaceData.places[palacePlace];group.append(el('summary','',p.name));field(group,'이름',p,'name');field(group,'한자',p,'hanja');field(group,'역할',p,'role');field(group,'소개',p,'intro',true);places.append(group)}
 const quarters=section('왕실의 처소');field(quarters,'제목',palaceData,'quartersTitle');field(quarters,'즉위 전 탭 이름',palaceData,'beforeLabel');tableFields(quarters,palaceData.before,['처소','인물']);field(quarters,'즉위 후 탭 이름',palaceData,'afterLabel');tableFields(quarters,palaceData.after,['처소','인물']);field(quarters,'생활 관례',palaceData,'quartersNote',true);
 const royalEvents=section('왕실 연중행사');field(royalEvents,'제목',palaceData,'royalTitle');palaceData.royalEvents.forEach((_,i)=>field(royalEvents,(i+1)+'월',palaceData.royalEvents,i,true));field(royalEvents,'음력 명절 제목',palaceData,'lunarTitle');field(royalEvents,'음력 명절',palaceData,'lunarEvents',true);field(royalEvents,'비정례 행사 제목',palaceData,'irregularTitle');field(royalEvents,'비정례 행사',palaceData,'irregularEvents',true);field(royalEvents,'날짜 안내',palaceData,'dateNote',true);
 const school=section('한성학교',palaceTab==='school');field(school,'학교명',world.life,'schoolTitle');field(school,'학교 한자',world.life,'schoolHanja');field(school,'학교 소개',world.life,'school',true);
 const schoolEvents=section('연간 학사일정',palaceTab==='school');field(schoolEvents,'제목',palaceData,'schoolTitle');palaceData.schoolEvents.forEach((_,i)=>field(schoolEvents,(i+1)+'월',palaceData.schoolEvents,i,true));
 }
 const images=section('삽화 추가 · 교체');for(const [key,label] of artSlots.filter(([key])=>isPalace?(key==='school'||key.startsWith('palace-')):(!key.startsWith('palace-')&&key!=='school'))){const r=el('div','image-setting');const preview=el('img');preview.alt='';const name=el('span','',label);const input=el('input');input.type='file';input.accept='image/png,image/jpeg,image/webp,image/gif';input.hidden=true;const add=el('button','btn','추가·교체');add.type='button';add.onclick=()=>input.click();const del=el('button','btn','삭제');del.type='button';function show(){const a=world.images[key];preview.hidden=!a;if(a)preview.src=a.src;else preview.removeAttribute('src');del.disabled=!a}del.onclick=()=>{delete world.images[key];show();refreshWorld()};input.onchange=async()=>{if(!input.files.length)return;try{world.images[key]=await readImage(input.files[0]);show();refreshWorld();$('world-edit-status').textContent='삽화가 반영되었습니다.'}catch{$('world-edit-status').textContent='이미지를 열 수 없습니다.'}input.value=''};r.append(preview,name,add,del,input);images.append(r);show()}
 $('world-edit-status').textContent='';showEditorPanel($('world-editor-dialog'));
}
$('world-edit-close').onclick=$('world-edit-done').onclick=()=>closeEditorPanels();
$('world-export-edit').onclick=()=>{exportHtml(false);$('world-edit-status').textContent='편집용 HTML 저장 요청을 완료했습니다.'};
$('world-export-public').onclick=()=>{exportHtml(true);$('world-edit-status').textContent='공개용 HTML 저장 요청을 완료했습니다.'};


/* Characters: desktop portrait selector, compact mobile tabs and spoiler records. */
const characters=cfg.characters;
let selectedCharacter='taegyeom';
const spoilerIndex={taegyeom:0,dragon:0};
function characterArt(data,label,extra=''){
 const figure=el('div','character-art '+extra);
 if(data?.src){const img=el('img');img.src=data.src;img.alt=label;figure.append(img)}
 else{figure.classList.add('empty');const ph=el('div','character-placeholder');ph.innerHTML=icon('images');if(cfg.editable)ph.append(el('span','',label));figure.append(ph)}
 return figure;
}
function renderCharacters(parent,keepOpen=false){
 const active=keepOpen?(parent.querySelector('.character-shared')?.dataset.active||''):'';
 parent.replaceChildren();
 const c=characters[selectedCharacter];const guide=el('article','character-guide');
 guide.style.setProperty('--character-accent',selectedCharacter==='dragon'?'var(--jade)':'var(--red)');
 const tabs=el('div','character-tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','메인 캐릭터 선택');
 for(const [key,item] of Object.entries(characters)){
  const b=el('button','character-tab');b.type='button';b.dataset.key=key;b.id='character-tab-'+key;b.setAttribute('role','tab');b.setAttribute('aria-selected',String(key===selectedCharacter));b.setAttribute('aria-controls','character-detail');b.tabIndex=key===selectedCharacter?0:-1;
  b.setAttribute('aria-label',item.name);b.title=item.name;
  const cap=el('span','character-tab-caption');cap.innerHTML=icon(key==='dragon'?'cloud-emblem':'oyat-emblem','character-emblem');b.append(characterArt(item.portrait,item.name+' 초상'),cap);
  b.onclick=()=>{if(selectedCharacter===key)return;const compact=getComputedStyle(tabs).position==='sticky';selectedCharacter=key;renderCharacters(parent);document.getElementById('character-tab-'+key)?.focus({preventScroll:true});if(compact)window.scrollTo({top:0,behavior:'instant'});if(editorIsOpen())openCharacterEditor()};
  b.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const keys=Object.keys(characters);const next=e.key==='Home'?keys[0]:e.key==='End'?keys.at(-1):keys[(keys.indexOf(key)+(e.key==='ArrowRight'?1:-1)+keys.length)%keys.length];document.getElementById('character-tab-'+next)?.click()}};
  tabs.append(b);
 }
 guide.append(tabs);
 const detail=el('section','character-detail');detail.id='character-detail';detail.setAttribute('role','tabpanel');detail.setAttribute('aria-labelledby','character-tab-'+selectedCharacter);
 detail.append(characterArt(c.portrait,c.name+' 초상','character-portrait-mobile'));
 const head=el('header','character-head'),name=el('h2','character-name',c.name);if(c.hanja)name.append(el('span','character-hanja',c.hanja));head.append(name);const tags=el('div','character-tags');
 for(const tag of c.tags.split(/[·,\n]+/).map(v=>v.trim()).filter(Boolean))tags.append(el('span','character-tag',tag));head.append(tags);detail.append(head);
 if(c.quote)detail.append(el('blockquote','character-quote',c.quote));
 if(c.intro)detail.append(el('p','character-intro',c.intro));
  const facts=el('dl','character-facts');
  for(const [label,value] of c.facts){
   const subRows=label==='명칭'?c.names:label==='성격'?[['타입',c.typology],...(c.personality||[])]:label==='신격'?c.divinity:label==='취향'?c.preferences:null;
   const rows=(subRows||[]).filter(x=>x[1]||cfg.editable);
   if(!value&&!rows.length&&!cfg.editable)continue;
   const row=el('div','character-fact'),dd=el('dd','',value||(!rows.length&&cfg.editable?'—':''));
   if(rows.length){
    const traits=el('div','character-personality');
    for(const [title,desc] of rows){
     const item=el('div','character-trait');
     item.append(el('strong','',title),el('span','',desc||'—'));traits.append(item);
    }
    dd.append(traits);
   }
   row.append(el('dt','',label),dd);facts.append(row);
  }
  detail.append(facts);
  if(c.cards?.length){
   const cards=el('div','character-story-cards');
   const symbols=selectedCharacter==='taegyeom'?['crown','swords','ghost','heart']:['hand-heart','eye','coffee','scroll'];
   for(const [i,[title,body]] of c.cards.entries()){
    const card=el('article','character-story-card'),heading=el('h3','character-story-title');
    const symbol=el('span','character-story-symbol');symbol.innerHTML=profileCardIcon(symbols[i]);
    heading.append(symbol,el('span','',title));card.append(heading,el('p','character-story-body',body));cards.append(card);
   }
   detail.append(cards);
  }
 const dis=el('div','character-disclosures');
 const shared=el('div','character-shared');shared.id='character-shared-'+selectedCharacter;
 const button=el('button','character-access');button.type='button';button.id='character-access-spoiler';button.setAttribute('aria-controls',shared.id);
 const copy=el('span','access-copy'),heading=el('span','access-heading');heading.innerHTML=icon('lock');heading.append(el('span','character-disclosure-title',c.spoilerTitle));copy.append(heading);button.append(copy);dis.append(button);
 const panel=el('section','character-shared-panel character-guide-panel');panel.setAttribute('aria-labelledby',button.id);shared.append(panel);
 function setActive(on,animate=false){
 const start=shared.hidden?0:shared.getBoundingClientRect().height;
 shared.dataset.active=on?'spoiler':'';button.setAttribute('aria-expanded',String(Boolean(on)));panel.setAttribute('aria-hidden',String(!on));panel.inert=!on;
 if(!animate){shared.hidden=!on;return}
 shared.hidden=false;shared.classList.toggle('is-closing',!on);
 heightReveal(shared,on,()=>{shared.hidden=!on;shared.classList.remove('is-closing')},start);
 }
 button.onclick=()=>setActive(button.getAttribute('aria-expanded')!=='true',true);
 if(c.guide)panel.append(el('p','character-spoiler-guide',c.guide));if(c.spoiler)panel.append(el('p','character-spoiler-guide',c.spoiler));
 const personKey=selectedCharacter, isTae=personKey==='taegyeom';
 const viewer=el('div','character-stage-viewer');viewer.setAttribute('role','region');viewer.setAttribute('aria-label','단계별 스포일러');
 const stageFrame=el('div','character-stage-frame');stageFrame.dataset.person=personKey;stageFrame.setAttribute('aria-live','polite');
 const nav=el('nav','character-stage-nav');nav.setAttribute('aria-label','단계 선택');
 const dots=el('div','character-stage-dots'),markers=[];
 c.records.forEach((r,i)=>{const dot=el('button','character-stage-dot');dot.type='button';dot.setAttribute('aria-label',r.title);dot.onclick=()=>showStage(i);dots.append(dot);markers.push(dot)});
 function showStage(i){
  i=Math.max(0,Math.min(c.records.length-1,i));if(!c.records.length)return;const old=spoilerIndex[personKey],changed=stageFrame.childElementCount>0&&i!==old;spoilerIndex[personKey]=i;
  const record=c.records[i],portrait=c.stages[isTae?i:Math.min(i,1)];
  const art=characterArt(portrait?.image,(portrait?.title||record.title)+' 초상','character-stage-portrait');
  const info=el('div','character-stage-info');
  const caption=isTae?record.age:record.hair;
  if(caption)info.append(el('p','character-stage-caption',caption));
  const title=el('h3','character-stage-name',record.title);
  if(record.symbol)title.append(el('span','character-stage-symbol',record.symbol));
  info.append(title);
  if(record.text)info.append(el('p','character-stage-description',record.text));
  const section=(label,value,divider=false)=>{
    if(!value)return;
    const block=el('section','character-stage-section'+(divider?' character-stage-section--divider':''));
    if(label)block.append(el('h4','',label));
    block.append(el('p','',value));info.append(block);
  };
  if(isTae){
    section('',record.description,true);
    section('예정된 사건',record.events,true);
  }else{
    section('연정의 상태',record.emotion,true);
    section('태도와 행동',record.behavior);
  }
  stageFrame.replaceChildren(art,info);if(changed){stageFrame.getAnimations?.().forEach(x=>x.cancel());motion(stageFrame,[{opacity:0,transform:'translateX('+((i>old?1:-1)*13)+'px)'},{opacity:1,transform:'translateX(0)'}],{duration:240,easing:'ease-out'})}
  markers.forEach((dot,n)=>dot.setAttribute('aria-current',String(n===i)));
 }

 viewer.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showStage(spoilerIndex[personKey]+(e.key==='ArrowRight'?1:-1))}});
 let swipe=null;stageFrame.addEventListener('touchstart',e=>{swipe={x:e.changedTouches[0].clientX,y:e.changedTouches[0].clientY}},{passive:true});
 stageFrame.addEventListener('touchend',e=>{if(!swipe)return;const dx=e.changedTouches[0].clientX-swipe.x,dy=e.changedTouches[0].clientY-swipe.y;swipe=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)showStage(spoilerIndex[personKey]+(dx<0?1:-1))},{passive:true});
 stageFrame.addEventListener('touchcancel',()=>{swipe=null},{passive:true});
 nav.append(dots);viewer.append(stageFrame,nav);panel.append(viewer);showStage(spoilerIndex[personKey]);
 dis.append(shared);setActive(active==='spoiler');detail.append(dis);guide.append(detail);parent.append(guide);

}
function openCharacterEditor(){
 const panel=$('character-editor-dialog'),host=$('character-edit-fields');host.replaceChildren();
 const choice=el('label','field','편집할 인물');const sel=el('select');for(const [k,c] of Object.entries(characters)){const o=el('option','',c.name);o.value=k;sel.append(o)}sel.value=selectedCharacter;choice.append(sel);host.append(choice);sel.onchange=()=>{selectedCharacter=sel.value;renderCharacters($('page-content'));openCharacterEditor()};
 const c=characters[selectedCharacter];
 const refresh=()=>renderCharacters($('page-content'),true);
 function section(title,expanded=false){const d=el('details');d.open=expanded;d.append(el('summary','',title));host.append(d);return d}
 function field(parent,label,obj,key,multi=false){const l=el('label','field',label),i=el(multi?'textarea':'input');if(!multi)i.type='text';i.value=obj[key]??'';i.oninput=()=>{obj[key]=i.value;refresh()};l.append(i);parent.append(l)}
 function imageField(parent,label,obj,key){const row=el('div','character-editor-image'),preview=el('img'),name=el('span','',label),buttons=el('div'),file=el('input');file.type='file';file.accept='image/png,image/jpeg,image/webp,image/gif';file.hidden=true;const add=el('button','btn','교체'),del=el('button','btn','삭제');add.type=del.type='button';buttons.append(add,del,file);
  function show(){const a=obj[key];preview.hidden=!a;if(a)preview.src=a.src;else preview.removeAttribute('src');del.disabled=!a}
  add.onclick=()=>file.click();del.onclick=()=>{delete obj[key];show();refresh()};file.onchange=async()=>{if(!file.files.length)return;try{obj[key]=await readImage(file.files[0]);show();refresh();$('character-edit-status').textContent='이미지가 반영되었습니다.'}catch{$('character-edit-status').textContent='이미지를 열 수 없습니다.'}file.value=''};row.append(preview,name,buttons);parent.append(row);show()
 }
 const a=section('대표 초상과 소개',true);imageField(a,'대표 초상',c,'portrait');field(a,'이름',c,'name');field(a,'이름 한자',c,'hanja');field(a,'신분 키워드 (·로 구분)',c,'tags');field(a,'대표 대사',c,'quote',true);field(a,'소개문',c,'intro',true);
 const f=section('기본 프로필');for(const row of c.facts){if(row[0]==='명칭'&&c.names){for(const trait of c.names)field(f,'명칭 · '+trait[0],trait,1,true)}else if(row[0]==='신격'&&c.divinity){for(const trait of c.divinity)field(f,trait[0],trait,1,true)}else if(row[0]==='취향'&&c.preferences){for(const trait of c.preferences)field(f,'취향 · '+trait[0],trait,1,true)}else if(row[0]==='성격'&&c.personality){field(f,'성격 · 타입',c,'typology');for(const trait of c.personality)field(f,trait[0],trait,1,true)}else{field(f,row[0],row,1,true);if(row[0]==='성격')field(f,'성격 · 타입',c,'typology')}}
 const cardEditor=section('인물 이야기 카드');
 for(const card of c.cards||[]){field(cardEditor,'카드 제목',card,0);field(cardEditor,'카드 본문',card,1,true)}
 const sp=section(c.spoilerTitle);sp.ontoggle=()=>{if(sp.open){const b=$('character-access-spoiler');if(b&&b.getAttribute('aria-expanded')!=='true')b.click()}};field(sp,'버튼 제목',c,'spoilerTitle');field(sp,'가이드 문구',c,'guide',true);for(const stage of c.stages){field(sp,'이미지 캡션',stage,'title');imageField(sp,stage.title+' 초상',stage,'image')}
 field(sp,'공통 설명 (선택)',c,'spoiler',true);for(const stage of c.records){field(sp,'한자 표식',stage,'symbol');field(sp,'단계명',stage,'title');field(sp,selectedCharacter==='taegyeom'?'단계별 특징':'단계별 서사 설명',stage,'text',true);if(selectedCharacter==='taegyeom')field(sp,'예정된 사건 (한 줄에 한 사건)',stage,'events',true)}
 $('character-edit-status').textContent='';showEditorPanel(panel);
}
$('character-edit-close').onclick=$('character-edit-done').onclick=()=>closeEditorPanels();
$('character-export-edit').onclick=()=>{exportHtml(false);$('character-edit-status').textContent='편집용 HTML 저장 요청을 완료했습니다.'};
$('character-export-public').onclick=()=>{exportHtml(true);$('character-edit-status').textContent='공개용 HTML 저장 요청을 완료했습니다.'};


/* Persona presets and free-setting instructions. */
const personaData=cfg.persona;
let selectedPersona=0;
function renderPersona(parent){
 parent.replaceChildren();
 const guide=el('article','persona-guide'),frame=el('div','persona-frame'),art=el('div','persona-art');
 frame.append(art);guide.append(frame);
 const options=[...personaData.presets.map((item,index)=>({item,index})),{item:personaData.free,index:'free'}];
 const toIndex=key=>options.findIndex(o=>o.index===key);
 const nav=el('nav','persona-nav');nav.setAttribute('aria-label','페르소나 선택');
 const pnav=el('div','persona-preset-nav');const markers=[];
 const counter=el('span','persona-counter','1 / '+options.length);counter.setAttribute('aria-live','polite');counter.setAttribute('aria-atomic','true');
 let currentSlide=null,detail=null;
 function makeSlide(data){
  const slide=el('div','persona-slide');if(data.image?.src){const im=el('img');im.src=data.image.src;im.alt=data.title+' 일러스트';im.draggable=false;slide.append(im)}
  else{slide.classList.add('is-blank');slide.append(el('span','persona-blank-symbol',data.symbol||'自'))}
  return slide;
 }
 function rows(items){const dl=el('dl','persona-rows');for(const [label,value] of items){if(!value&&!cfg.editable)continue;const row=el('div','persona-row');row.append(el('dt','',label),el('dd','',value||'—'));dl.append(row)}return dl}
 function makeDetail(data,isFree){
  const detail=el('article','persona-detail');if(data.keyword)detail.append(el('p','persona-keyword',data.keyword));const name=el('h2','persona-name',data.title);if(data.hanja)name.append(el('span','persona-hanja',data.hanja));detail.append(name);if(data.question){detail.append(el('div','persona-profile-divider'),el('h3','persona-question',data.question))}if(data.intro)detail.append(el('p','persona-intro',data.intro));
  if(isFree){const fixed=el('section','persona-fixed');fixed.append(el('h3','persona-config-title',data.fixedTitle),el('p','persona-fixed-identity',data.fixedIdentity),el('p','persona-fixed-details',data.fixedDetails));if(data.fixedNote)fixed.append(el('p','persona-fixed-note',data.fixedNote));detail.append(fixed);for(const [title,items,kind] of [[data.requiredTitle,data.required,'required'],[data.optionalTitle,data.optional,'free']]){const block=el('section','persona-config-block');block.dataset.kind=kind;block.append(el('h3','persona-config-title',title),rows(items));detail.append(block)}}
  return detail;
 }
 function update(dir=0){
  const data=selectedPersona==='free'?personaData.free:personaData.presets[selectedPersona],incoming=makeSlide(data),old=currentSlide;
  // Remove any abandoned outgoing slide on rapid consecutive clicks.
  for(const slide of [...art.children]){slide.getAnimations?.().forEach(anim=>anim.cancel());if(slide!==old)slide.remove()}
  currentSlide=incoming;
  if(old&&dir&&motionAllowed()){
   old.setAttribute('aria-hidden','true');art.append(incoming);
   const duration=350,easing='cubic-bezier(.23,.75,.22,1)';
   const outMotion=motion(old,[{transform:'translateX(0)'},{transform:'translateX('+(-dir*100)+'%)'}],{duration,easing,fill:'forwards'});
   const inMotion=motion(incoming,[{transform:'translateX('+(dir*100)+'%)'},{transform:'translateX(0)'}],{duration,easing});
   if(outMotion)outMotion.finished.then(()=>old.remove()).catch(()=>{});else old.remove();
  }else{art.replaceChildren(incoming)}
  markers.forEach(({button,index})=>button.setAttribute('aria-current',String(index===selectedPersona)));
  counter.textContent=(toIndex(selectedPersona)+1)+' / '+options.length;
  const nextDetail=makeDetail(data,selectedPersona==='free');if(detail)detail.replaceWith(nextDetail);else guide.append(nextDetail);detail=nextDetail;
  if(dir)motion(detail,[{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:280,easing:'ease-out'});
 }
 function select(index,focusId,dir=0){
  if(selectedPersona===index)return;
  if(!dir)dir=Math.sign(toIndex(index)-toIndex(selectedPersona));
  selectedPersona=index;update(dir);if(focusId)document.getElementById(focusId)?.focus({preventScroll:true});if(editorIsOpen())openPersonaEditor();
 }
 function step(dir,focusId){const n=options.length,next=options[(toIndex(selectedPersona)+dir+n)%n];select(next.index,focusId,dir)}
 function arrow(cls,id,ico,dir,label){const b=el('button',cls);b.id=id;b.type='button';b.setAttribute('aria-label',label);b.innerHTML=icon(ico);b.onclick=()=>step(dir,id);return b}

 for(const {item,index} of options){const button=el('button','persona-marker');button.type='button';button.id='persona-marker-'+index;button.title=index==='free'?'자유 설정':item.title;button.setAttribute('aria-label',button.title);button.onclick=()=>select(index,button.id);
  button.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const n=options.length,dir=e.key==='ArrowRight'?1:-1,k=e.key==='Home'?0:e.key==='End'?n-1:(toIndex(index)+dir+n)%n;const next=options[k];select(next.index,'persona-marker-'+next.index,e.key==='Home'||e.key==='End'?0:dir)}};
  markers.push({button,index});pnav.append(button);
 }
 const prev=el('button','persona-prev persona-side-arrow','〈'),next=el('button','persona-next persona-side-arrow','〉');
 prev.type=next.type='button';prev.setAttribute('aria-label','이전 프로필');next.setAttribute('aria-label','다음 프로필');
 prev.onclick=()=>step(-1);next.onclick=()=>step(1);
 pnav.replaceChildren(counter);nav.append(prev,next,pnav);frame.append(nav);
 let swipe=null;
 art.addEventListener('touchstart',e=>{swipe={x:e.changedTouches[0].clientX,y:e.changedTouches[0].clientY}},{passive:true});
 art.addEventListener('touchend',e=>{if(!swipe)return;const x=e.changedTouches[0].clientX-swipe.x,y=e.changedTouches[0].clientY-swipe.y;swipe=null;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.4)step(x<0?1:-1)},{passive:true});
 art.addEventListener('touchcancel',()=>{swipe=null},{passive:true});
 parent.append(guide);update();
}

function openPersonaEditor(){
 const panel=$('persona-editor-dialog'),host=$('persona-edit-fields');host.replaceChildren();
 const lab=el('label','field','편집할 페르소나'),sel=el('select');
 personaData.presets.forEach((p,i)=>{const o=el('option','',(i+1)+' · '+p.title);o.value=String(i);sel.append(o)});const free=el('option','','자유 설정 · '+personaData.free.title);free.value='free';sel.append(free);sel.value=String(selectedPersona);lab.append(sel);host.append(lab);
 sel.onchange=()=>{selectedPersona=sel.value==='free'?'free':Number(sel.value);renderPersona($('page-content'));openPersonaEditor()};
 const isFree=selectedPersona==='free',data=isFree?personaData.free:personaData.presets[selectedPersona];const refresh=()=>renderPersona($('page-content'));
 function field(parent,label,obj,key,multi=false){const l=el('label','field',label),i=el(multi?'textarea':'input');if(!multi)i.type='text';i.value=obj[key]??'';i.oninput=()=>{obj[key]=i.value;refresh()};l.append(i);parent.append(l)}
 function section(title){const d=el('details');d.open=true;d.append(el('summary','',title));host.append(d);return d}
 const a=section('일러스트와 소개');
 const row=el('div','character-editor-image'),preview=el('img'),name=el('span','','1216 × 832 권장'),buttons=el('div'),file=el('input');file.type='file';file.accept='image/png,image/jpeg,image/webp,image/gif';file.hidden=true;const add=el('button','btn','교체'),del=el('button','btn','삭제');add.type=del.type='button';buttons.append(add,del,file);
 function show(){preview.hidden=!data.image;if(data.image)preview.src=data.image.src;else preview.removeAttribute('src');del.disabled=!data.image}
 add.onclick=()=>file.click();del.onclick=()=>{delete data.image;show();refresh()};file.onchange=async()=>{if(!file.files.length)return;try{data.image=await readImage(file.files[0]);show();refresh();$('persona-edit-status').textContent='일러스트가 반영되었습니다.'}catch{$('persona-edit-status').textContent='이미지를 열 수 없습니다.'}file.value=''};row.append(preview,name,buttons);a.append(row);show();
 field(a,'이름',data,'title');field(a,'한자 이름',data,'hanja');field(a,'관계 키워드',data,'keyword');field(a,'핵심 질문',data,'question');field(a,'서사 소개',data,'intro',true);field(a,'이미지 미등록 시 한자 표식',data,'symbol');
 function table(parent,items){items.forEach((pair,i)=>{field(parent,(i+1)+' · 항목명',pair,0);field(parent,(i+1)+' · 설명',pair,1,true)})}
 if(isFree){const fixed=section('고정 설정');field(fixed,'구분 제목',data,'fixedTitle');field(fixed,'신분',data,'fixedIdentity');field(fixed,'성씨 및 성별',data,'fixedDetails');field(fixed,'안내 문구',data,'fixedNote',true);const required=section('필수 설정');field(required,'구분 제목',data,'requiredTitle');table(required,data.required);const optional=section('자유 설정');field(optional,'구분 제목',data,'optionalTitle');table(optional,data.optional)}

 $('persona-edit-status').textContent='';showEditorPanel(panel);
}
$('persona-edit-close').onclick=$('persona-edit-done').onclick=()=>closeEditorPanels();
$('persona-export-edit').onclick=()=>{exportHtml(false);$('persona-edit-status').textContent='편집용 HTML 저장 요청을 완료했습니다.'};
$('persona-export-public').onclick=()=>{exportHtml(true);$('persona-edit-status').textContent='공개용 HTML 저장 요청을 완료했습니다.'};


/* Royal household and palace staff. */
const royal=cfg.royal;
function renderRoyal(parent){
 parent.replaceChildren();const guide=el('article','royal-guide');
 for(const group of royal.groups){
  const sec=el('section','royal-group');sec.append(el('h2','royal-group-title',group.title));const list=el('div','royal-list');
  for(const person of group.people){
   const card=el('article','royal-card');card.id='royal-person-'+person.key;
   const art=el('div','royal-art');
   if(person.image?.src){const im=el('img');im.src=person.image.src;im.alt=person.name+' 초상';im.loading='lazy';art.append(im)}
   else{art.classList.add('is-empty');art.innerHTML=icon('images')}
   const bio=el('div','royal-bio');if(person.role)bio.append(el('div','royal-role',person.role));
   const heading=el('div','royal-name-line');heading.append(el('h3','royal-name',person.name));if(person.birth)heading.append(el('span','royal-birth',person.birth));bio.append(heading);
   const tags=el('div','royal-tags');for(const tag of (person.tags||'').split(/[·,\n]+/).map(x=>x.trim()).filter(Boolean))tags.append(el('span','royal-tag',tag));if(tags.childElementCount)bio.append(tags);
   if(person.intro)bio.append(el('p','royal-intro',person.intro));card.append(art,bio);list.append(card);
  }
  sec.append(list);guide.append(sec);
 }
 parent.append(guide);
}
function openRoyalEditor(){
 const panel=$('royal-editor-dialog'),host=$('royal-edit-fields');host.replaceChildren();
 const refresh=()=>renderRoyal($('page-content'));
 function field(parent,label,obj,key,multi=false){const l=el('label','field',label),i=el(multi?'textarea':'input');if(!multi)i.type='text';i.value=obj[key]??'';i.oninput=()=>{obj[key]=i.value;refresh()};l.append(i);parent.append(l)}
 function imageField(parent,person){
  const row=el('div','character-editor-image'),preview=el('img'),name=el('span','','인물 초상'),buttons=el('div'),file=el('input');file.type='file';file.accept='image/png,image/jpeg,image/webp,image/gif';file.hidden=true;
  const add=el('button','btn','교체'),del=el('button','btn','삭제');add.type=del.type='button';buttons.append(add,del,file);
  function show(){preview.hidden=!person.image;if(person.image)preview.src=person.image.src;else preview.removeAttribute('src');del.disabled=!person.image}
  add.onclick=()=>file.click();del.onclick=()=>{delete person.image;show();refresh()};file.onchange=async()=>{if(!file.files.length)return;try{person.image=await readImage(file.files[0]);show();refresh();$('royal-edit-status').textContent='이미지가 반영되었습니다.'}catch{$('royal-edit-status').textContent='이미지를 열 수 없습니다.'}file.value=''};
  row.append(preview,name,buttons);parent.append(row);show();
 }
 for(const group of royal.groups){
  field(host,'그룹명',group,'title');
  for(const person of group.people){
   const d=el('details');const summary=el('summary','',person.name);d.append(summary);host.append(d);imageField(d,person);
   field(d,'이름',person,'name');field(d,'출생년도',person,'birth');field(d,'직책',person,'role');field(d,'관계 키워드 (·로 구분)',person,'tags');field(d,'인물 소개',person,'intro',true);
   d.ontoggle=()=>{if(d.open)document.getElementById('royal-person-'+person.key)?.scrollIntoView({block:'start',behavior:'instant'})};
  }
 }
 $('royal-edit-status').textContent='';showEditorPanel(panel);
}
$('royal-edit-close').onclick=$('royal-edit-done').onclick=()=>closeEditorPanels();
$('royal-export-edit').onclick=()=>{exportHtml(false);$('royal-edit-status').textContent='편집용 HTML 저장 요청을 완료했습니다.'};
$('royal-export-public').onclick=()=>{exportHtml(true);$('royal-edit-status').textContent='공개용 HTML 저장 요청을 완료했습니다.'};


/* Growth and stat reference. */
const growthData=cfg.growth, growthSelection={};
function renderGrowth(parent){
 parent.replaceChildren();const guide=el('article','growth-guide');parent.append(guide);
 const index=createSectionNav(guide,[{id:'growth-age',label:growthData.age.title},...growthData.stats.map(s=>({id:'growth-'+s.key,label:s.title}))],'성장과 스탯 목차');
 if(growthData.intro)guide.append(el('p','growth-intro',growthData.intro));
 const age=el('section','growth-section');age.id='growth-age';age.append(el('h2','growth-heading',growthData.age.title));if(growthData.age.intro)age.append(el('p','growth-age-intro',growthData.age.intro));
 const ages=el('div','growth-age-grid');for(const item of growthData.age.stages){const card=el('div','growth-age-card');card.append(el('span','growth-age-symbol',item.symbol),el('span','growth-age-name',item.name),el('span','growth-age-range',item.range));ages.append(card)}age.append(ages);guide.append(age);
 for(const stat of growthData.stats){
  const section=el('section','growth-section');section.id='growth-'+stat.key;const heading=el('header','growth-stat-header');heading.append(el('h2','growth-heading',stat.title));if(stat.question)heading.append(el('p','growth-question',stat.question));section.append(heading);
  const love=stat.key==='love',scale=el('div','stat-scale'+(love?' is-love':''));section.append(scale);
  const bounds=stat.bounds,span=bounds[3]-bounds[0];const grid=el('div','stat-stage-grid');grid.style.setProperty('--stat-cols',bounds.slice(1).map((n,i)=>((n-bounds[i])/span*100)+'%').join(' '));grid.setAttribute('role','group');grid.setAttribute('aria-label',stat.title+' 단계 선택');
  const desc=el('p','stat-state-description');desc.id='stat-desc-'+stat.key;desc.setAttribute('aria-live','polite');const descText=el('span','stat-state-copy');desc.append(descText);const buttons=[];
  function activate(i){const changed=growthSelection[stat.key]!==i;growthSelection[stat.key]=i;buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));setInlineText(descText,stat.states[i].text);if(changed){descText.getAnimations?.().forEach(x=>x.cancel());motion(descText,[{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'ease-out'})}}
  stat.states.forEach((state,i)=>{const b=el('button','stat-stage');b.type='button';b.setAttribute('aria-controls',desc.id);b.append(el('span','stat-stage-name',state.name),el('span','stat-bar'));b.onclick=()=>activate(i);buttons.push(b);grid.append(b)});
  const ticks=el('div','stat-ticks');for(const value of bounds){const t=el('span','stat-tick',String(value).replace('-','−'));t.style.left=((value-bounds[0])/span*100)+'%';ticks.append(t)}
  scale.append(grid,ticks,desc);activate(growthSelection[stat.key]??(love?0:1));
  const conditions=el('div','stat-conditions');
  for(const [kind,title,text,sign] of [['down','하락 조건',stat.down,'↓'],['up','상승 조건',stat.up,'↑']]){
   const card=el('div','stat-condition '+kind),head=el('div','stat-condition-title',sign+' '+title);card.append(head,el('p','',text));conditions.append(card);
  }
  scale.append(conditions);if(love&&growthData.note)section.append(el('p','growth-note',growthData.note));guide.append(section);
 }
 activateSectionNav(index);
}
function openGrowthEditor(){
 const panel=$('growth-editor-dialog'),host=$('growth-edit-fields');host.replaceChildren();const refresh=()=>renderGrowth($('page-content'));
 function field(parent,label,obj,key,multi=false){const l=el('label','field',label),i=el(multi?'textarea':'input');if(!multi)i.type='text';i.value=obj[key]??'';i.oninput=()=>{obj[key]=i.value;refresh()};l.append(i);parent.append(l)}
 function section(title,target,opened=false){const d=el('details');d.open=opened;d.append(el('summary','',title));host.append(d);if(target)d.ontoggle=()=>{if(d.open)document.getElementById(target)?.scrollIntoView({block:'start',behavior:'instant'})};return d}
 field(host,'페이지 안내문',growthData,'intro',true);
 const age=section('나이','growth-age');field(age,'제목',growthData.age,'title');field(age,'설명',growthData.age,'intro',true);
 growthData.age.stages.forEach((a,i)=>{field(age,(i+1)+' · 한자',a,'symbol');field(age,(i+1)+' · 단계',a,'name');field(age,(i+1)+' · 연령',a,'range')});
 for(const stat of growthData.stats){
  const d=section(stat.title,'growth-'+stat.key);field(d,'스탯명',stat,'title');field(d,'핵심 질문',stat,'question');
  const l=el('label','field','경계값 4개 (쉼표로 구분)');const i=el('input');i.type='text';i.value=stat.bounds.join(', ');i.onchange=()=>{const v=i.value.split(',').map(x=>Number(x.trim().replace('−','-')));if(v.length===4&&v.every(Number.isFinite)&&v.every((n,j)=>j===0||n>v[j-1])){stat.bounds=v;refresh();$('growth-edit-status').textContent='경계값이 반영되었습니다.'}else{i.value=stat.bounds.join(', ');$('growth-edit-status').textContent='숫자 4개를 작은 값부터 순서대로 입력하세요.'}};l.append(i);d.append(l);
  for(const [j,state] of stat.states.entries()){field(d,(j+1)+' · 단계명',state,'name');field(d,(j+1)+' · 행동 변화',state,'text',true)}
  field(d,'하락 조건',stat,'down',true);field(d,'상승 조건',stat,'up',true);
  if(stat.key==='love')field(d,'연정 안내',growthData,'note',true);
 }
 $('growth-edit-status').textContent='';showEditorPanel(panel);
}
$('growth-edit-close').onclick=$('growth-edit-done').onclick=()=>closeEditorPanels();
$('growth-export-edit').onclick=()=>{exportHtml(false);$('growth-edit-status').textContent='편집용 HTML 저장 요청을 완료했습니다.'};
$('growth-export-public').onclick=()=>{exportHtml(true);$('growth-edit-status').textContent='공개용 HTML 저장 요청을 완료했습니다.'};


/* Ending reference gallery. Images are opt-in; conditions stay visible. */
let endingCollectionGuideOpen=false;
const endingsData=cfg.endings;delete endingsData.backImage;const endingRevealed=new Set(),endingGrades={N:'#8d8171',R:'#577e98',SR:'#8d719f',SSR:'#a18a5d'};
let endingIndex=0,endingSuppressUntil=0;
function renderEndings(parent){
 const cards=endingsData.cards,n=cards.length,active=cards[endingIndex],previous=parent.querySelector('.ending-condition-disclosure');const keepConditions=previous?.dataset.key===String(active.key)&&previous.querySelector('button')?.getAttribute('aria-expanded')==='true';parent.replaceChildren();const guide=el('article','ending-guide');parent.append(guide);
 const nav=el('nav','ending-grade-nav');nav.setAttribute('aria-label','엔딩 등급 이동');
 function select(i,focus=null){endingIndex=(i+n)%n;renderEndings(parent);if(focus)document.getElementById(focus)?.focus({preventScroll:true});if(editorIsOpen())openEndingsEditor()}
 for(const grade of ['N','R','SR','SSR']){
  const b=el('button','ending-grade-tab',grade);b.type='button';b.id='ending-grade-'+grade;b.style.setProperty('--grade-color',endingGrades[grade]);b.setAttribute('aria-current',String(active.grade===grade));const first=cards.findIndex(c=>c.grade===grade);b.disabled=first<0;b.onclick=()=>select(first,b.id);nav.append(b)
 }
 guide.append(nav);
 const flow=el('div','ending-flow');flow.setAttribute('role','group');flow.setAttribute('aria-label','엔딩 카드');
 for(const offset of [-3,-2,-1,0,1,2,3]){
  const i=(endingIndex+offset+n)%n,c=cards[i],center=offset===0,revealed=endingRevealed.has(c.key);
  const b=el('button','ending-card'+(revealed?' revealed':''));b.type='button';b.id='ending-card'+offset;b.dataset.offset=offset;if(Math.abs(offset)===3){b.tabIndex=-1;b.setAttribute('aria-hidden','true')}b.style.setProperty('--grade-color',endingGrades[c.grade]||endingGrades.N);
  b.setAttribute('aria-label',center?(revealed?'열린 엔딩 이미지: ':'이미지 보기: ')+c.name:'엔딩 이동: '+c.name);
  if(center)b.setAttribute('aria-pressed',String(revealed));
  const front=el('div','ending-face ending-front'),back=el('div','ending-face ending-back');front.hidden=!center;back.hidden=center;front.setAttribute('aria-hidden',String(!center));back.setAttribute('aria-hidden','true');
  if(c.image?.src){const im=el('img');im.src=c.image.src;im.draggable=false;im.alt=center&&revealed?c.name+' 엔딩 이미지':'';front.append(im)}else{const ph=el('div','ending-image-placeholder');ph.innerHTML=icon('images');front.append(ph)}
  if(!revealed){const over=el('div','ending-card-overlay');over.innerHTML=icon('images');over.append(el('span','','이미지 보기'));front.append(over)}
  const backFrame=el('div','frame');backFrame.setAttribute('aria-hidden','true');for(const position of ['tl','tr','bl','br'])backFrame.append(el('span','corner '+position));back.append(backFrame);
  b.append(front,back);b._endingFront=front;b._endingBack=back;
  b.onclick=()=>{if(Date.now()<endingSuppressUntil||animating)return;if(!center){if(Math.abs(offset)===1)animateStep(offset);else select(i);return}if(endingRevealed.has(c.key))return;endingRevealed.add(c.key);renderEndings(parent);document.getElementById('ending-card0')?.focus({preventScroll:true})};
  b.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();animateStep(e.key==='ArrowRight'?1:-1,'ending-card0')}};
  flow.append(b);
 }

 let gesture=null,progress=0,animating=false;
 const flowCards=[...flow.children];
 const compact=()=>matchMedia('(max-width:600px)').matches||guide.clientWidth<=540;
 function geometry(slot){
  const shifts=compact()?[0,.38,1.10,1.70,2.25]:[0,.49,1.12,1.75,2.38];
  const scales=compact()?[1,.59,.54,.44,.36]:[1,.68,.58,.48,.40];
  const drops=compact()?[0,.04,.09,.15,.20]:[0,.045,.10,.15,.20];
  const angles=compact()?[0,4,9,13,18]:[0,6,11,17,22];
  const a=Math.min(Math.abs(slot),4),sign=Math.sign(slot);return [sign*shifts[a],scales[a],drops[a],sign*angles[a]];
 }
 function paint(p){
  progress=p;const direction=Math.sign(p),amount=Math.abs(p),edge=1;
  for(const card of flowCards){
   const offset=Number(card.dataset.offset),[x1,s1,y1,a1]=geometry(offset),[x2,s2,y2,a2]=geometry(offset+direction);
   card.style.setProperty('--motion-x','calc(var(--card-w) * '+(x1+(x2-x1)*amount)+')');
   card.style.setProperty('--motion-scale',String(s1+(s2-s1)*amount));
   card.style.setProperty('--motion-y','calc(var(--card-w) * '+(y1+(y2-y1)*amount)+')');
   card.style.setProperty('--motion-angle',(a1+(a2-a1)*amount)+'deg');
   const frontVisible=offset+(amount>=.5?direction:0)===0;card._endingFront.hidden=!frontVisible;card._endingBack.hidden=frontVisible;card._endingFront.setAttribute('aria-hidden',String(!frontVisible));
   card.style.zIndex=String(10-Math.round(Math.abs(offset+p)*3));
   // At most 5 cards (3 on mobile) are visible, even during a swipe.
   const before=Math.abs(offset)<=edge,after=Math.abs(offset+direction)<=edge;
   const opacity=before&&after?1:before?Math.max(0,1-amount*2):after?Math.max(0,amount*2-1):0;
   card.style.opacity=String(opacity);
  }
 }
 function resetMotion(){
  flow.classList.remove('is-moving');
  for(const card of flowCards){card.style.removeProperty('--motion-x');card.style.removeProperty('--motion-scale');card.style.removeProperty('--motion-y');card.style.removeProperty('--motion-angle');card.style.zIndex='';card.style.opacity='';const center=Number(card.dataset.offset)===0;card._endingFront.hidden=!center;card._endingBack.hidden=center;card._endingFront.setAttribute('aria-hidden',String(!center))}
  progress=0;animating=false;
 }
 function finish(target,focusId=null){
  if(animating)return;animating=true;paint(progress);flow.classList.add('is-moving');
  const complete=()=>{if(target)select(endingIndex-target,focusId);else resetMotion()};
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){complete();return}
  const from=progress,duration=240,start=performance.now();
  function frame(now){if(!flow.isConnected)return;const t=Math.min(1,(now-start)/duration),ease=1-Math.pow(1-t,3);paint(from+(target-from)*ease);if(t<1)requestAnimationFrame(frame);else complete()}
  requestAnimationFrame(frame);
 }
 function animateStep(dir,focusId=null){if(animating)return;gesture=null;endingSuppressUntil=Date.now()+290;finish(-Math.sign(dir),focusId)}
 function startDrag(id,x,y,type){
  if(animating||gesture)return;gesture={id,x,y,type,dragging:false,time:performance.now()};
 }
 function moveDrag(x,y,event){
  if(!gesture||animating)return false;
  const dx=x-gesture.x,dy=y-gesture.y;
  if(!gesture.dragging){
   if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){gesture=null;return false}
   if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy)*1.2)return false;
   gesture.dragging=true;paint(0);flow.classList.add('is-moving');
   if(gesture.type==='pointer'){try{flow.setPointerCapture(gesture.id)}catch{}}
  }
  if(event.cancelable)event.preventDefault();
  const w=flow.querySelector('[data-offset="0"]').offsetWidth,step=w*(compact() ? .38 : .49);
  paint(Math.max(-1,Math.min(1,dx/step)));return true;
 }
 function endDrag(x,y,cancel=false){
  if(!gesture)return;const g=gesture;gesture=null;
  const dx=x-g.x,dy=y-g.y,elapsed=performance.now()-g.time;
  const swipe=Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy)*1.2;
  if(!g.dragging&&!swipe)return;
  endingSuppressUntil=Date.now()+400;
  if(g.type==='pointer'){try{if(flow.hasPointerCapture(g.id))flow.releasePointerCapture(g.id)}catch{}}
  const target=cancel?0:(Math.abs(progress)>.22||(swipe&&(elapsed<350||!g.dragging)))?Math.sign(dx||progress):0;
  if(g.dragging||target)finish(target);
 }
 // Mouse / pen pointer events; touch has separate native listeners for Safari and mobile previews.
 flow.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||!e.isPrimary||e.button!==0)return;startDrag(e.pointerId,e.clientX,e.clientY,'pointer')});
 flow.addEventListener('pointermove',e=>{if(gesture?.type==='pointer'&&gesture.id===e.pointerId)moveDrag(e.clientX,e.clientY,e)});
 flow.addEventListener('pointerup',e=>{if(gesture?.type==='pointer'&&gesture.id===e.pointerId)endDrag(e.clientX,e.clientY)});
 flow.addEventListener('pointercancel',e=>{if(gesture?.type==='pointer'&&gesture.id===e.pointerId)endDrag(e.clientX,e.clientY,true)});
 flow.addEventListener('pointerleave',e=>{if(gesture?.type==='pointer'&&!gesture.dragging)gesture=null});
 flow.addEventListener('lostpointercapture',e=>{if(gesture?.type==='pointer'&&gesture.id===e.pointerId)endDrag(e.clientX,e.clientY,true)});
 flow.addEventListener('touchstart',e=>{if(e.touches.length!==1)return;const t=e.changedTouches[0];startDrag(t.identifier,t.clientX,t.clientY,'touch')},{passive:true});
 function activeTouch(e){return gesture?.type==='touch'?[...e.changedTouches].find(t=>t.identifier===gesture.id):null}
 flow.addEventListener('touchmove',e=>{const t=activeTouch(e);if(t)moveDrag(t.clientX,t.clientY,e)},{passive:false});
 flow.addEventListener('touchend',e=>{const t=activeTouch(e);if(!t)return;const g=gesture;if(g.dragging||(Math.abs(t.clientX-g.x)>30&&Math.abs(t.clientX-g.x)>Math.abs(t.clientY-g.y)*1.2)){if(e.cancelable)e.preventDefault()}endDrag(t.clientX,t.clientY)},{passive:false});
 flow.addEventListener('touchcancel',e=>{const t=activeTouch(e);if(t)endDrag(t.clientX,t.clientY,true)},{passive:true});
 guide.append(flow);
 const controls=el('div','ending-flow-controls');
 for(const [dir,ico,label] of [[-1,'left','이전 엔딩'],[0,'',''],[1,'right','다음 엔딩']]){if(!dir){controls.append(el('span','ending-counter',(endingIndex+1)+' / '+n));continue}const b=el('button','ending-step');b.type='button';b.id=dir<0?'ending-prev':'ending-next';b.setAttribute('aria-label',label);b.innerHTML=icon(ico);b.onclick=()=>animateStep(dir,b.id);controls.append(b)}
 guide.append(controls);if(endingsData.hint)guide.append(el('p','ending-guide-note',endingsData.hint));
 const details=el('section','ending-details'),head=el('header','ending-name-row'),rank=el('span','ending-rank',active.grade);rank.style.setProperty('--grade-color',endingGrades[active.grade]||endingGrades.N);const endingName=el('h2','ending-name',active.name);head.append(rank,endingName);if(active.hanja)head.append(el('span','ending-hanja',active.hanja));details.append(head);
 if(active.intro)details.append(el('p','ending-intro',active.intro));
 const items=active.conditions.filter(c=>c.label||c.state||c.range),extra=String(active.narrative||'').trim();
 const disclosure=el('div','ending-condition-disclosure');disclosure.dataset.key=String(active.key);
 const toggle=el('button','ending-condition-toggle');toggle.type='button';toggle.setAttribute('aria-controls','ending-condition-body');
 const body=el('div','ending-condition-body');body.id='ending-condition-body';
 const label=endingsData.conditionsTitle||'달성 조건';
 function setConditions(open,animate=false){const start=body.hidden?0:body.getBoundingClientRect().height;toggle.setAttribute('aria-expanded',String(open));toggle.innerHTML=icon(open?'unlock':'lock');toggle.append(el('span','',label+(open?' 숨기기':' 보기')));body.inert=!open;body.setAttribute('aria-hidden',String(!open));
 if(!animate){body.hidden=!open;return}
 body.hidden=false;heightReveal(body,open,()=>{body.hidden=!open},start)
 }
 toggle.onclick=()=>setConditions(toggle.getAttribute('aria-expanded')!=='true',true);
 if(items.length){const grid=el('div','ending-condition-grid');grid.style.setProperty('--ending-condition-count',items.length);
  for(const row of items){const box=el('div','ending-condition');const death=['고인','유혼'].includes(active.name)||['ending-3','ending-10'].includes(active.key);const romance=['연정','연심','연모','동심','무심'].some(word=>[row.label,row.state].includes(word));box.dataset.tone=death?'death':romance?'love':['소원','귀속','원망','회피','낮은 상태'].includes(row.state)?'negative':['친밀','자율','긍정','사명','높은 상태'].includes(row.state)?'positive':'neutral';if(row.label)box.append(el('span','ending-condition-label',row.label));if(row.state)box.append(el('span','ending-condition-state',row.state));if(row.range)box.append(el('span','ending-condition-range',row.range));grid.append(box)}body.append(grid)}
 if(extra){const note=el('div','ending-extra-condition');note.append(el('span','ending-extra-plus','+'),el('p','',extra));body.append(note)}
 if(!items.length&&!extra)body.append(el('p','ending-condition-empty','별도 조건 없음'));
 disclosure.append(toggle,body);setConditions(Boolean(keepConditions));details.append(disclosure);guide.append(details);
 const collection=el('section','ending-collection');
 const collectionToggle=el('button','ending-collection-toggle');collectionToggle.type='button';collectionToggle.setAttribute('aria-controls','ending-collection-body');
 const collectionIcon=el('span','ending-collection-icon');collectionIcon.innerHTML=icon('book');
 const collectionCopy=el('span','ending-collection-heading');collectionCopy.append(el('strong','','엔딩 수집 안내'),el('small','','분기 채팅방을 활용한 4단계 수집 방법'));
 const collectionArrow=el('span','ending-collection-chevron');collectionArrow.innerHTML=icon('down');
 collectionToggle.append(collectionIcon,collectionCopy,collectionArrow);
 const collectionBody=el('div','ending-collection-body');collectionBody.id='ending-collection-body';
 const steps=[
  {title:'엔딩 도달',description:'플레이 중 엔딩에 도달합니다.',images:['ending-guide-01.webp']},
  {title:'분기 채팅방 생성',description:'엔딩 도달 직전 보냈던 RP 응답에서 메뉴를 열고 새로운 분기 채팅방을 생성합니다.',images:['ending-guide-02-1.webp','ending-guide-02-2.webp']},
  {title:'RP 재생성',description:'분기 채팅방에서 같은 응답으로 RP를 재생성합니다.',note:'높은 확률로 같은 엔딩이 나오지만, RP 내용에 따라 엔딩이 뜨지 않거나 다른 엔딩이 나올 수 있습니다. 이 경우 답변을 재생성하거나 새로운 분기 채팅방을 열어주세요.',images:['ending-guide-03.webp']},
  {title:'엔딩 수집 및 플레이 계속하기',description:'분기 채팅방에서 ‘엔딩보기’를 선택해 엔딩을 수집하고, 메인 채팅방에서는 플레이를 이어가면 됩니다.',images:['ending-guide-04-1.webp','ending-guide-04-2.webp']}
 ];
 steps.forEach((step,i)=>{const article=el('article','ending-collection-step');const header=el('div','ending-collection-step-heading');header.append(el('span','ending-collection-number','STEP '+String(i+1).padStart(2,'0')),el('h3','',step.title));article.append(header,el('p','ending-collection-description',step.description));if(step.note){const note=el('p','ending-collection-note');note.append(el('span','ending-collection-info','ⓘ '),document.createTextNode(step.note));article.append(note)}const images=el('div','ending-collection-images');step.images.forEach((file,j)=>{const img=el('img','ending-collection-image');img.src='assets/'+file;img.alt='엔딩 수집 방법 '+(i+1)+'단계 화면'+(step.images.length>1?' '+(j+1):'');img.loading='lazy';img.decoding='async';images.append(img)});article.append(images);collectionBody.append(article)});
 function setCollection(open,animate=false){endingCollectionGuideOpen=open;collectionToggle.setAttribute('aria-expanded',String(open));collectionArrow.innerHTML=icon(open?'up':'down');collectionBody.inert=!open;collectionBody.setAttribute('aria-hidden',String(!open));if(!animate){collectionBody.hidden=!open;return}const start=collectionBody.hidden?0:collectionBody.getBoundingClientRect().height;collectionBody.hidden=false;heightReveal(collectionBody,open,()=>{collectionBody.hidden=!open},start)}
 collectionToggle.onclick=()=>setCollection(!endingCollectionGuideOpen,true);
 collection.append(collectionToggle,collectionBody);setCollection(endingCollectionGuideOpen);guide.append(collection);
}
function openEndingsEditor(){
 const panel=$('endings-editor-dialog'),host=$('endings-edit-fields');host.replaceChildren();const data=endingsData.cards[endingIndex],refresh=()=>renderEndings($('page-content'));
 function field(parent,label,obj,key,multi=false){const l=el('label','field',label),i=el(multi?'textarea':'input');if(!multi)i.type='text';i.value=obj[key]??'';i.oninput=()=>{obj[key]=i.value;refresh()};l.append(i);parent.append(l)}
 function section(title,opened=true){const d=el('details');d.open=opened;d.append(el('summary','',title));host.append(d);return d}
 const pick=el('label','field','편집할 엔딩'),select=el('select');endingsData.cards.forEach((c,i)=>{const o=el('option','',c.grade+' · '+c.name);o.value=i;select.append(o)});select.value=endingIndex;pick.append(select);host.append(pick);select.onchange=()=>{endingIndex=Number(select.value);refresh();openEndingsEditor()};
 const a=section('카드 이미지와 이름');const row=el('div','character-editor-image'),preview=el('img'),name=el('span','','엔딩 카드'),buttons=el('div'),file=el('input');file.type='file';file.accept='image/png,image/jpeg,image/webp,image/gif';file.hidden=true;const add=el('button','btn','교체'),del=el('button','btn','삭제');add.type=del.type='button';buttons.append(add,del,file);
 function show(){preview.hidden=!data.image;if(data.image)preview.src=data.image.src;else preview.removeAttribute('src');del.disabled=!data.image}
 add.onclick=()=>file.click();del.onclick=()=>{delete data.image;endingRevealed.delete(data.key);show();refresh()};file.onchange=async()=>{if(!file.files.length)return;try{data.image=await readImage(file.files[0]);endingRevealed.delete(data.key);show();refresh();$('endings-edit-status').textContent='카드 이미지가 반영되었습니다.'}catch{$('endings-edit-status').textContent='이미지를 열 수 없습니다.'}file.value=''};row.append(preview,name,buttons);a.append(row);show();
 const rank=el('label','field','등급'),rsel=el('select');for(const g of Object.keys(endingGrades)){const opt=el('option','',g);opt.value=g;rsel.append(opt)}rsel.value=data.grade;rsel.onchange=()=>{data.grade=rsel.value;refresh()};rank.append(rsel);a.append(rank);field(a,'이름',data,'name');field(a,'이름 한자',data,'hanja');field(a,'엔딩 소개 (선택)',data,'intro',true);
 const cond=section('달성 조건');data.conditions.forEach((c,i)=>{field(cond,(i+1)+' · 스탯명',c,'label');field(cond,(i+1)+' · 상태명',c,'state');field(cond,(i+1)+' · 수치 설명',c,'range')});field(cond,'추가 조건 (선택)',data,'narrative',true);
 const common=section('공통 문구',false);field(common,'조건 열람 버튼 제목',endingsData,'conditionsTitle');field(common,'이미지 열람 안내',endingsData,'hint');
 $('endings-edit-status').textContent='';showEditorPanel(panel);
}
$('endings-edit-close').onclick=$('endings-edit-done').onclick=()=>closeEditorPanels();
$('endings-export-edit').onclick=()=>{exportHtml(false);$('endings-edit-status').textContent='편집용 HTML 저장 요청을 완료했습니다.'};
$('endings-export-public').onclick=()=>{exportHtml(true);$('endings-edit-status').textContent='공개용 HTML 저장 요청을 완료했습니다.'};

function editorIsOpen(){return document.body.classList.contains('editing')}

/* Character photo album: age / hair color tabs, original-ratio viewer and batch import. */
const albumData=cfg.album;
const albumPeople=[['taegyeom','신태겸'],['dragon','청룡']];
const albumStages={taegyeom:[['child','아동기'],['teen','소년기'],['adult','성년기']],dragon:[['before','흑발'],['after','백발']]};
const albumSelected={taegyeom:'child',dragon:'before'};
let albumPerson='taegyeom';
function albumName(item){const name=String(item.name||'').replace(/\.[^.]+$/,'');const sep=name.indexOf('_');return sep>=0?name.slice(sep+1):name}
function albumImage(item,lazy=true){
 const frame=el('div','album-image'+(!item.src?' is-placeholder':''));
 if(item.src){const im=el('img');im.src=item.src;im.alt=albumName(item);im.draggable=false;if(lazy)im.loading='lazy';frame.append(im)}else{frame.innerHTML=icon('images')}
 return frame
}
function renderAlbum(parent){
 parent.replaceChildren();const guide=el('article','album-guide');guide.dataset.person=albumPerson;parent.append(guide);
 const nav=el('div','album-nav'),people=el('div','album-people'),cats=el('div','album-categories');nav.append(people,cats);guide.append(nav);
 people.setAttribute('role','tablist');people.setAttribute('aria-label','앨범 선택');cats.setAttribute('role','tablist');cats.setAttribute('aria-label',albumPerson==='taegyeom'?'성장 단계':'머리색');cats.style.setProperty('--stage-cols',albumStages[albumPerson].length);
 function swap(person,stage,focus){albumPerson=person;albumSelected[person]=stage;renderAlbum(parent);document.getElementById(focus)?.focus({preventScroll:true});if(editorIsOpen())openAlbumEditor()}
 for(const [key,label] of albumPeople){const b=el('button','album-person',label);b.type='button';b.id='album-person-'+key;b.dataset.person=key;b.setAttribute('role','tab');b.setAttribute('aria-selected',String(key===albumPerson));b.setAttribute('aria-controls','album-grid');b.tabIndex=key===albumPerson?0:-1;b.onclick=()=>{if(key!==albumPerson)swap(key,albumSelected[key],b.id)};people.append(b)}
 function tabKeys(e,buttons){if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const i=buttons.indexOf(e.target);if(i<0)return;const index=e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(e.key==='ArrowLeft'?-1:1)+buttons.length)%buttons.length;buttons[index].click()}
 people.onkeydown=e=>tabKeys(e,[...people.children]);
 for(const [key,label] of albumStages[albumPerson]){const b=el('button','album-category',label);b.type='button';b.id='album-category-'+key;b.setAttribute('role','tab');b.setAttribute('aria-selected',String(key===albumSelected[albumPerson]));b.setAttribute('aria-controls','album-grid');b.tabIndex=key===albumSelected[albumPerson]?0:-1;b.onclick=()=>{if(key!==albumSelected[albumPerson])swap(albumPerson,key,b.id)};cats.append(b)}
 cats.onkeydown=e=>tabKeys(e,[...cats.children]);
 const selected=albumSelected[albumPerson],items=albumData[albumPerson][selected],grid=el('div','album-grid');grid.id='album-grid';grid.setAttribute('role','tabpanel');grid.setAttribute('aria-labelledby','album-category-'+selected);grid.style.setProperty('--album-cols',4);guide.append(grid);
 if(!items.length){grid.style.setProperty('--album-cols',1);grid.append(el('p','album-empty','아직 등록된 사진이 없습니다.'));return}
 items.forEach((item,i)=>{const b=el('button','album-thumb');b.type='button';b.title=albumName(item);b.setAttribute('aria-label',albumName(item)+' 확대');b.append(albumImage(item),el('span','album-caption',albumName(item)));b.onclick=()=>openAlbumViewer(guide,items,i,b);grid.append(b)});
}
function openAlbumViewer(host,items,start,trigger){
 let active=start;const dlg=el('dialog','album-lightbox');dlg.setAttribute('aria-label','사진 확대 보기');const head=el('div','album-lightbox-head'),label=el('strong'),close=el('button');close.type='button';close.setAttribute('aria-label','닫기');close.innerHTML=icon('close');close.onclick=()=>dlg.close();head.append(label,close);
 const stage=el('div','album-lightbox-stage'),controls=el('div','album-lightbox-controls'),prev=el('button'),next=el('button'),counter=el('span');for(const [b,ico,aria,d] of [[prev,'left','이전 사진',-1],[next,'right','다음 사진',1]]){b.type='button';b.setAttribute('aria-label',aria);b.innerHTML=icon(ico);b.disabled=items.length<=1;b.onclick=()=>step(d)}controls.append(prev,counter,next);dlg.append(head,stage,controls);host.append(dlg);
 function show(){const item=items[active];label.textContent=albumName(item);counter.textContent=(active+1)+' / '+items.length;stage.replaceChildren();if(item.src){const image=el('img');image.src=item.src;image.alt=albumName(item);image.draggable=false;stage.append(image)}else stage.append(albumImage(item,false))}
 function step(d){active=(active+d+items.length)%items.length;show()}
 dlg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}});
 let touch=null;stage.addEventListener('touchstart',e=>{if(e.touches.length===1){const t=e.changedTouches[0];touch={id:t.identifier,x:t.clientX,y:t.clientY}}},{passive:true});
 stage.addEventListener('touchend',e=>{if(!touch)return;const t=[...e.changedTouches].find(t=>t.identifier===touch.id);if(!t)return;const dx=t.clientX-touch.x,dy=t.clientY-touch.y;touch=null;if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.2)step(dx<0?1:-1)},{passive:true});stage.addEventListener('touchcancel',()=>touch=null,{passive:true});
 dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});
 dlg.addEventListener('close',()=>{dlg.remove();if(trigger.isConnected)trigger.focus({preventScroll:true})},{once:true});show();dlg.showModal();close.focus({preventScroll:true})
}
function openAlbumEditor(){
 const host=$('album-edit-fields');host.replaceChildren();
 const hint=el('p','help','앨범과 성장 단계 또는 머리색을 선택한 뒤 여러 이미지를 한꺼번에 추가할 수 있습니다. 첫 추가 시 해당 목록의 예시 사진이 자동으로 제거됩니다.');host.append(hint);
 function pick(label,options,value,change){const field=el('label','field',label),select=el('select');for(const [key,name] of options){const o=el('option','',name);o.value=key;select.append(o)}select.value=value;select.onchange=()=>change(select.value);field.append(select);host.append(field)}
 function refresh(){if(location.hash==='#album')renderAlbum($('page-content'))}
 pick('앨범',albumPeople,albumPerson,value=>{albumPerson=value;refresh();openAlbumEditor()});
 const person=albumPerson,stage=albumSelected[person],items=albumData[person][stage];
 pick(person==='taegyeom'?'성장 단계':'머리색',albumStages[person],stage,value=>{albumSelected[person]=value;refresh();openAlbumEditor()});
 const actions=el('div','album-editor-actions'),file=el('input');file.type='file';file.accept='image/webp,image/png,image/jpeg,image/gif,.webp';file.multiple=true;file.hidden=true;
 const add=el('button','btn primary','여러 이미지 추가'),replace=el('button','btn','현재 목록 전체 교체');add.type=replace.type='button';let replacing=false;
 add.onclick=()=>{replacing=false;file.click()};replace.onclick=()=>{replacing=true;file.click()};actions.append(add,replace,file);host.append(actions);
 const count=el('p','help');host.append(count);
 const list=el('div','album-editor-list');host.append(list);
 function showRows(){list.replaceChildren();const scoped=items;count.textContent=albumStages[person].find(s=>s[0]===stage)[1]+' · '+scoped.length+'장';scoped.forEach(item=>{const row=el('div','album-editor-row'),name=el('span','cover-name',albumName(item));name.title=item.name;const del=el('button','btn','삭제');del.type='button';del.onclick=()=>{const i=items.indexOf(item);if(i>=0)items.splice(i,1);showRows();refresh()};row.append(albumImage(item),name,del);list.append(row)})}
 showRows();
 file.onchange=async()=>{const files=[...file.files];if(!files.length)return;const mode=replacing;file.value='';add.disabled=replace.disabled=true;$('album-edit-status').textContent=files.length+'장 불러오는 중…';const imported=[];let failed=0;
  for(const f of files){try{const image=await readImage(f);const item={name:f.name,src:image.src,width:image.width,height:image.height};item.stage=stage;imported.push(item)}catch{failed++}}
  if(imported.length){for(let i=items.length-1;i>=0;i--)if(mode||items[i].placeholder)items.splice(i,1);items.push(...imported)}
  add.disabled=replace.disabled=false;showRows();refresh();if(albumPerson===person&&albumSelected[person]===stage){if(!host.contains(list))openAlbumEditor();$('album-edit-status').textContent=imported.length+'장 반영'+(failed?' · '+failed+'장 실패':'')+' · HTML을 저장하세요.'}
 };
 $('album-edit-status').textContent='';showEditorPanel($('album-editor-dialog'))
}
$('album-edit-close').onclick=$('album-edit-done').onclick=()=>closeEditorPanels();
$('album-export-edit').onclick=()=>{exportHtml(false);$('album-edit-status').textContent='편집용 HTML 저장 요청을 완료했습니다.'};
$('album-export-public').onclick=()=>{exportHtml(true);$('album-edit-status').textContent='공개용 HTML 저장 요청을 완료했습니다.'};


/* Creator commands: in-game order, simple editable reference table. */
const commandsData=cfg.commands;
function renderCommands(parent){
 parent.replaceChildren();const guide=el('article','command-guide'),table=el('table','command-table'),thead=el('thead'),header=el('tr'),body=el('tbody');guide.append(table);parent.append(guide);
 for(const label of ['단축어','기능']){const th=el('th','',label);th.scope='col';header.append(th)}thead.append(header);table.append(thead,body);
 for(const item of commandsData){if(!item.names.trim()&&!item.desc.trim())continue;const row=el('tr'),nameCell=el('td'),names=el('div','command-names');for(const name of item.names.split('\n').map(v=>v.trim()).filter(Boolean))names.append(el('span','',name));nameCell.append(names);row.append(nameCell,el('td','',item.desc));body.append(row)}
}
function openCommandsEditor(){
 const host=$('commands-edit-fields');host.replaceChildren();host.append(el('p','help','표에 표시할 이름과 설명을 수정할 수 있습니다. 여러 단축어를 한 행에 표시하려면 줄바꿈으로 구분하세요.'));
 function refresh(){if(location.hash==='#commands')renderCommands($('page-content'))}
 function show(){host.querySelector('.command-editor-list')?.remove();const list=el('div','command-editor-list');commandsData.forEach((item,index)=>{const row=el('div','command-editor-row');function field(label,key){const f=el('label','field',label),input=el('textarea');input.rows=key==='names'&&item.names.includes('\n')?4:1;input.value=item[key];input.oninput=()=>{item[key]=input.value;refresh()};f.append(input);row.append(f)}field('단축어', 'names');field('기능','desc');const actions=el('div','album-editor-actions');for(const [label,dir] of [['위로',-1],['아래로',1]]){const b=el('button','btn',label);b.type='button';b.disabled=index+dir<0||index+dir>=commandsData.length;b.onclick=()=>{[commandsData[index],commandsData[index+dir]]=[commandsData[index+dir],commandsData[index]];show();refresh()};actions.append(b)}const del=el('button','btn','삭제');del.type='button';del.onclick=()=>{commandsData.splice(index,1);show();refresh()};actions.append(del);row.append(actions);list.append(row)});host.append(list)}
 const add=el('button','btn','단축어 추가');add.type='button';add.onclick=()=>{commandsData.push({names:'/',desc:''});show();refresh()};host.append(add);show();$('commands-edit-status').textContent='';showEditorPanel($('commands-editor-dialog'))
}
$('commands-edit-close').onclick=$('commands-edit-done').onclick=()=>closeEditorPanels();
$('commands-export-edit').onclick=()=>{exportHtml(false);$('commands-edit-status').textContent='편집용 HTML 저장 요청을 완료했습니다.'};
$('commands-export-public').onclick=()=>{exportHtml(true);$('commands-edit-status').textContent='공개용 HTML 저장 요청을 완료했습니다.'};


/* FAQ: editable accordion, initially collapsed. */
const faqData=cfg.faq;
function renderFaq(parent,preserve=false){
 const opened=preserve?[...parent.querySelectorAll('.faq-item[open]')].map(d=>Number(d.dataset.index)):[];
 parent.replaceChildren();const guide=el('article','faq-guide');parent.append(guide);
 faqData.forEach((item,i)=>{if(!item.q.trim()&&!item.a.trim())return;const d=el('details','faq-item');d.dataset.index=i;d.open=opened.includes(i);const summary=el('summary');summary.append(el('span','faq-q-mark','Q.'),el('span','',item.q),el('span','faq-chevron'));const answer=el('div','faq-answer');answer.append(el('p','',item.a));d.append(summary,answer);guide.append(d);
  let wanted=d.open;summary.addEventListener('click',e=>{e.preventDefault();const initial=d.open?answer.getBoundingClientRect().height:0;wanted=!wanted;d.open=true;
   heightReveal(answer,wanted,()=>{d.open=wanted},initial);
  })})
}
function openFaqEditor(){
 const host=$('faq-edit-fields');host.replaceChildren();const helper=el('p','help','질문과 답변을 추가하거나 순서를 변경할 수 있습니다.');host.append(helper);
 function refresh(){if(location.hash==='#faq')renderFaq($('page-content'),true)}
 const add=el('button','btn','질문 추가');add.type='button';add.onclick=()=>{faqData.push({q:'',a:''});show();refresh()};host.append(add);
 function show(){host.querySelector('.faq-editor-list')?.remove();const list=el('div','faq-editor-list');
 faqData.forEach((item,i)=>{const row=el('div','faq-editor-row');for(const [label,key] of [['질문','q'],['답변','a']]){const field=el('label','field',label),input=el(key==='q'?'input':'textarea');if(key==='q')input.type='text';else input.rows=3;input.value=item[key];input.oninput=()=>{item[key]=input.value;refresh()};field.append(input);row.append(field)}
 const actions=el('div','album-editor-actions');for(const [label,dir] of [['위로',-1],['아래로',1]]){const button=el('button','btn',label);button.type='button';button.disabled=i+dir<0||i+dir>=faqData.length;button.onclick=()=>{[faqData[i],faqData[i+dir]]=[faqData[i+dir],faqData[i]];show();refresh()};actions.append(button)}
 const del=el('button','btn','삭제');del.type='button';del.onclick=()=>{faqData.splice(i,1);show();refresh()};actions.append(del);row.append(actions);list.append(row)});host.append(list)}
 show();$('faq-edit-status').textContent='';showEditorPanel($('faq-editor-dialog'))
}
$('faq-edit-close').onclick=$('faq-edit-done').onclick=()=>closeEditorPanels();
$('faq-export-edit').onclick=()=>{exportHtml(false);$('faq-edit-status').textContent='편집용 HTML 저장 요청을 완료했습니다.'};
$('faq-export-public').onclick=()=>{exportHtml(true);$('faq-edit-status').textContent='공개용 HTML 저장 요청을 완료했습니다.'};

function showEditorPanel(panel){if(!cfg.editable)return;for(const id of ['editor','world-editor-dialog','character-editor-dialog','persona-editor-dialog','royal-editor-dialog','growth-editor-dialog','endings-editor-dialog','album-editor-dialog','commands-editor-dialog','faq-editor-dialog'])$(id).hidden=$(id)!==panel;document.body.classList.add('editing');$('footer').hidden=true;requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')))}
function closeEditorPanels(){for(const id of ['editor','world-editor-dialog','character-editor-dialog','persona-editor-dialog','royal-editor-dialog','growth-editor-dialog','endings-editor-dialog','album-editor-dialog','commands-editor-dialog','faq-editor-dialog'])$(id).hidden=true;document.body.classList.remove('editing');$('footer').hidden=!cfg.editable;requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')))}
function currentEditor(){const key=location.hash.slice(1);return key==='faq'?openFaqEditor():key==='commands'?openCommandsEditor():key==='album'?openAlbumEditor():key==='endings'?openEndingsEditor():key==='growth'?openGrowthEditor():key==='royal'?openRoyalEditor():key==='persona'?openPersonaEditor():key==='characters'?openCharacterEditor():key==='world'||key==='palace'?openWorldEditor():openEditor()}
/* Allow the touch feedback to finish before the viewer opens. */
(function(){
 const link=$('story-link');let timer=0,navTimer=0,pending=false;
 function press(){if(!pending){clearTimeout(timer);link.classList.add('pressed')}}
 function release(){if(!pending){clearTimeout(timer);timer=setTimeout(()=>link.classList.remove('pressed'),550)}}
 link.addEventListener('pointerdown',e=>{if(e.button===0)press()});
 link.addEventListener('pointerup',release);
 link.addEventListener('pointercancel',release);
 link.addEventListener('touchstart',press,{passive:true});
 link.addEventListener('touchend',release,{passive:true});
 link.addEventListener('touchcancel',release,{passive:true});
 link.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||link.target==='_blank')return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  e.preventDefault();if(pending)return;press();pending=true;clearTimeout(timer);
  const destination=link.href;
  navTimer=setTimeout(()=>{pending=false;link.classList.remove('pressed');location.href=destination},550);
 });
 window.addEventListener('pageshow',()=>{clearTimeout(timer);clearTimeout(navTimer);pending=false;link.classList.remove('pressed')});
})();

const detailHeadingMeta = {
  world:['01 / WORLD','기본 세계관과 배경 설정들'],
  characters:['02 / CHARACTERS','이야기의 중심에 선 인물들'],
  palace:['03 / PLACES & EVENTS','궁궐 안내와 월별 행사'],
  persona:['01 / PERSONAS','제작자 추천 페르소나'],
  royal:['02 / NPCs','궁궐 내의 다른 인물들'],
  growth:['03 / STATS','성장과 관계의 변화'],
  endings:['04 / ENDINGS','엔딩 공략과 수집 방법 안내'],
  album:['05 / GALLERY','캐릭터별 표정 이미지'],
  commands:['06 / COMMANDS','제작자 단축어 안내']
};
function updateDetailHeading(key){
 const title=$('page-title-text'); if(!title)return;
 const heading=title.closest('.page-title'); if(!heading)return;
 const parent=heading.parentElement;
 parent.querySelectorAll(':scope > .detail-heading-eyebrow, :scope > .detail-heading-subtitle, :scope > .detail-heading-dots').forEach(el=>el.remove());
 const data=detailHeadingMeta[key];if(!data)return;
 const eyebrow=document.createElement('div');eyebrow.className='detail-heading-eyebrow';eyebrow.textContent=data[0];
 const subtitle=document.createElement('div');subtitle.className='detail-heading-subtitle';subtitle.textContent=data[1];
 const dots=document.createElement('div');dots.className='detail-heading-dots';dots.setAttribute('aria-hidden','true');
 for(let i=0;i<3;i++)dots.append(document.createElement('i'));
 heading.before(eyebrow);heading.after(subtitle,dots);
}
function route(){const wasEditing=editorIsOpen();clearSectionNav();const key=location.hash.slice(1)||'home';if(key==='prologue'){const target=linkFor('prologue');if(target!=='#prologue'){location.href=target;return}}const item=all.find(a=>a[0]===key);const isHome=!item;$('home').hidden=!isHome;$('subpage').hidden=isHome;$('home-link').hidden=isHome;if(!isHome){$('page-title-text').textContent=item[1];updateDetailHeading(key);const c=$('page-content');c.replaceChildren();if(key==='world'){renderWorld(c)}else if(key==='palace'){renderPalace(c)}else if(key==='characters'){renderCharacters(c)}else if(key==='persona'){renderPersona(c)}else if(key==='royal'){renderRoyal(c)}else if(key==='growth'){renderGrowth(c)}else if(key==='endings'){renderEndings(c)}else if(key==='album'){renderAlbum(c)}else if(key==='commands'){renderCommands(c)}else if(key==='faq'){renderFaq(c)}else{const p=document.createElement('p');p.className='page-text';p.textContent='이 페이지는 준비 중입니다.';c.append(p)}}$('edit-toggle').textContent=key==='faq'?'FAQ 편집':key==='commands'?'단축어 편집':key==='album'?'사진첩 편집':key==='endings'?'엔딩 도감 편집':key==='growth'?'성장과 스탯 편집':key==='royal'?'인물록 편집':key==='persona'?'페르소나 편집':key==='characters'?'인물 편집':key==='palace'?'공간과 행사 편집':key==='world'?'배경 설정 편집':'제작 설정';window.scrollTo({top:0,behavior:'instant'});if(wasEditing&&cfg.editable)currentEditor()}
window.addEventListener('hashchange',route);
const dlg=$('editor');
function openEditor(){$('edit-genre').value=cfg.genre;$('edit-title').value=cfg.title;$('edit-subtitle').value=cfg.subtitle;$('edit-prologue').value=cfg.links.prologue||'comic.html';$('edit-font').value=cfg.font||'gowun';$('edit-ratio').value=cfg.coverRatio||'4/5';$('edit-fit').value=cfg.coverFit||'cover';$('edit-position').value=cfg.coverPosition??35;$('position-value').textContent=$('edit-position').value+'%';$('edit-links').replaceChildren();for(const [id,label] of all){const l=document.createElement('label');l.className='field';l.textContent=label;const input=document.createElement('input');input.type='text';input.value=cfg.links[id]||'';input.placeholder=({growth:'stat',royal:'npc'}[id]||id)+'.html';input.addEventListener('input',()=>{cfg.links[id]=input.value;renderHome()});l.append(input);$('edit-links').append(l)}renderEditImages();showEditorPanel(dlg)}
$('edit-toggle').onclick=currentEditor;$('edit-close').onclick=$('edit-done').onclick=()=>closeEditorPanels();
for(const [id,k] of [['edit-genre','genre'],['edit-title','title'],['edit-subtitle','subtitle']])$(id).addEventListener('input',()=>{cfg[k]=$(id).value;renderHome()});
$('edit-prologue').addEventListener('input',()=>{cfg.links.prologue=$('edit-prologue').value;renderHome()});
for(const [id,k] of [['edit-font','font'],['edit-ratio','coverRatio'],['edit-fit','coverFit']])$(id).addEventListener('change',()=>{cfg[k]=$(id).value;applyAppearance()});
$('edit-position').addEventListener('input',()=>{cfg.coverPosition=Number($('edit-position').value);$('position-value').textContent=cfg.coverPosition+'%';applyAppearance()});
function renderEditImages(){const list=$('cover-list');list.replaceChildren();cfg.covers.forEach((cover,i)=>{const row=document.createElement('div');row.className='cover-row';const im=document.createElement('img');im.src=cover.src;im.alt='';const name=document.createElement('span');name.className='cover-name';name.textContent=(i===0?'메인 · ':'')+(cover.alt||'이미지 '+(i+1));row.append(im,name);for(const [label,d] of [['↑',-1],['↓',1],['삭제',0]]){const b=document.createElement('button');b.className='btn';b.type='button';b.textContent=label;b.setAttribute('aria-label',d===0?'이미지 삭제':d===-1?'위로 이동':'아래로 이동');b.disabled=d===-1&&i===0||d===1&&i===cfg.covers.length-1;b.onclick=()=>{if(d===0)cfg.covers.splice(i,1);else [cfg.covers[i],cfg.covers[i+d]]=[cfg.covers[i+d],cfg.covers[i]];idx=0;renderEditImages();renderCover()};row.append(b)}list.append(row)})}
$('cover-add').onclick=()=>{replaceImages=false;$('cover-files').click()};$('cover-replace').onclick=()=>{replaceImages=true;$('cover-files').click()};
/* Lossless image sanitization: keep pixel/animation data, color and orientation only. */
function sanitizeImageBytes(input){
 const a=input instanceof Uint8Array?input:new Uint8Array(input);
 const bad=()=>{throw new Error('지원하지 않거나 손상된 이미지입니다. PNG, WebP, JPG, GIF 파일을 사용하세요.')};
 const v=new DataView(a.buffer,a.byteOffset,a.byteLength), u16=(p,le=false)=>v.getUint16(p,le),u32=(p,le=false)=>v.getUint32(p,le);
 const ascii=(b,p,n)=>String.fromCharCode(...b.subarray(p,p+n));
 const chars=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
 const join=parts=>{const out=new Uint8Array(parts.reduce((n,b)=>n+b.length,0));let p=0;for(const b of parts){out.set(b,p);p+=b.length}return out};
 const integer=(x,le=false)=>{const b=new Uint8Array(4);new DataView(b.buffer).setUint32(0,x,le);return b};
 function orientation(data){
  let offset=ascii(data,0,6)==='Exif\0\0'?6:0;
  if(data.length<offset+8)return 1;
  let d=new DataView(data.buffer,data.byteOffset+offset,data.length-offset);
  let order=d.getUint16(0),le=order===0x4949;if(!le&&order!==0x4d4d)return 1;
  if(d.getUint16(2,le)!==42)return 1;
  let p=d.getUint32(4,le);if(p+2>d.byteLength)return 1;
  const n=d.getUint16(p,le);p+=2;
  for(let i=0;i<n&&p+12<=d.byteLength;i++,p+=12){
   if(d.getUint16(p,le)===0x112&&d.getUint16(p+2,le)===3&&d.getUint32(p+4,le)===1){
    let x=d.getUint16(p+8,le);return x>=1&&x<=8?x:1;
   }
  }return 1;
 }
 function tiff(o){return Uint8Array.of(0x49,0x49,42,0,8,0,0,0,1,0,0x12,1,3,0,1,0,0,0,o,0,0,0,0,0,0,0)}
 function crc(b){let c=0xffffffff;for(const x of b){c^=x;for(let j=0;j<8;j++)c=(c>>>1)^(0xedb88320&-(c&1))}return (c^0xffffffff)>>>0}
 function pngChunk(k,b){const body=join([chars(k),b]);return join([integer(b.length),body,integer(crc(body))])}
 function riffChunk(k,b){return join([chars(k),integer(b.length,true),b,...(b.length&1?[Uint8Array.of(0)]:[])])}
 // PNG (including APNG): only keep defined rendering/animation chunks; discard text, EXIF,
 // private chunks, C2PA and trailing content. Reconstruct just an orientation tag if needed.
 if(a.length>=8&&a[0]===137&&ascii(a,1,3)==='PNG'&&a[4]===13&&a[5]===10&&a[6]===26&&a[7]===10){
  const keep=new Set(['IHDR','PLTE','IDAT','IEND','tRNS','gAMA','cHRM','sRGB','iCCP','sBIT','acTL','fcTL','fdAT','cICP','mDCv','cLLi']);
  const parts=[a.subarray(0,8)];let end=false;
  for(let p=8;p+12<=a.length;){
   let size=u32(p),k=ascii(a,p+4,4),next=p+12+size;if(next>a.length)bad();
   if(k==='eXIf'){let o=orientation(a.subarray(p+8,p+8+size));if(o!==1)parts.push(pngChunk('eXIf',tiff(o)))}
   else if(keep.has(k))parts.push(a.subarray(p,next));
   else if(k.charCodeAt(0)>=65&&k.charCodeAt(0)<=90)bad(); // unknown critical chunk
   p=next;if(k==='IEND'){end=true;break}
  }if(!end)bad();return {mime:'image/png',bytes:join(parts)};
 }
 // WebP: preserve VP8/VP8L, transparency, ICC profile and animation exactly.
 if(a.length>=12&&ascii(a,0,4)==='RIFF'&&ascii(a,8,4)==='WEBP'){
  let lim=u32(4,true)+8;if(lim>a.length||lim<12)bad();
  const keep=new Set(['VP8 ','VP8L','VP8X','ALPH','ANIM','ANMF','ICCP']);
  let parts=[],header=null,exif=null,hasImage=false,p=12;
  for(;p+8<=lim;){
   const k=ascii(a,p,4),size=u32(p+4,true),next=p+8+size+(size&1);if(next>lim)bad();
   let data=a.subarray(p+8,p+8+size);
   if(k==='VP8X'){if(size!==10)bad();header=data.slice();header[0]&=~0x0c;parts.push({header:true})}
   else if(k==='EXIF'){let o=orientation(data);if(o!==1)exif=riffChunk('EXIF',tiff(o))}
   else if(keep.has(k)){
    if(k==='ANMF'){
     if(data.length<16)bad();let frame=[data.subarray(0,16)],q=16;
     const dv=new DataView(data.buffer,data.byteOffset,data.length);
     while(q+8<=data.length){let fk=ascii(data,q,4),fs=dv.getUint32(q+4,true),fn=q+8+fs+(fs&1);if(fn>data.length)bad();
      if(['ALPH','VP8 ','VP8L'].includes(fk))frame.push(data.subarray(q,fn));q=fn}
     if(q!==data.length)bad();parts.push(riffChunk('ANMF',join(frame)));hasImage=true;
    }else{parts.push(a.subarray(p,next));if(k==='VP8 '||k==='VP8L')hasImage=true}
   }p=next;
  }if(p!==lim||!hasImage)bad();
  if(exif){if(!header)bad();header[0]|=0x08;parts.push(exif)}
  parts=parts.map(x=>x.header?riffChunk('VP8X',header):x);
  let body=join([chars('WEBP'),...parts]);return {mime:'image/webp',bytes:join([chars('RIFF'),integer(body.length,true),body])};
 }
 // JPEG: remove APP metadata and comments even between progressive scans, keep ICC and
 // Adobe color interpretation, a minimal JFIF marker, and only orientation when necessary.
 if(a.length>=4&&a[0]===0xff&&a[1]===0xd8){
  const parts=[a.subarray(0,2)];let p=2,end=false;
  function segment(k,b){let l=b.length+2;return join([Uint8Array.of(255,k,l>>8,l&255),b])}
  while(p<a.length){
   let start=p;if(a[p++]!==255)bad();while(p<a.length&&a[p]===255)p++;if(p>=a.length)bad();let k=a[p++];
   if(k===0xd9){parts.push(Uint8Array.of(255,217));end=true;break}
   if(k===0x01||k>=0xd0&&k<=0xd7){parts.push(a.subarray(start,p));continue}
   if(p+2>a.length)bad();let len=u16(p),next=p+len;if(len<2||next>a.length)bad();
   const b=a.subarray(p+2,next),app=k>=0xe0&&k<=0xef;
   if(k===0xe1&&ascii(b,0,6)==='Exif\0\0'){let o=orientation(b);if(o!==1)parts.push(segment(k,join([chars('Exif\0\0'),tiff(o)])))}
   else if(k===0xe0&&ascii(b,0,5)==='JFIF\0'){parts.push(segment(k,Uint8Array.of(74,70,73,70,0,1,1,0,0,1,0,1,0,0)))}
   else if(k===0xe2&&ascii(b,0,12)==='ICC_PROFILE\0')parts.push(a.subarray(start,next))
   else if(k===0xee&&ascii(b,0,5)==='Adobe'&&b.length>=12)parts.push(segment(k,b.subarray(0,12)))
   else if(!app&&k!==0xfe)parts.push(a.subarray(start,next));
   p=next;
   if(k===0xda){let scan=p;while(p<a.length){if(a[p]!==255){p++;continue}
     let q=p+1;while(q<a.length&&a[q]===255)q++;if(q>=a.length)bad();
     let marker=a[q];if(marker===0||marker>=0xd0&&marker<=0xd7){p=q+1;continue}break
    }parts.push(a.subarray(scan,p))}
  }if(!end)bad();return {mime:'image/jpeg',bytes:join(parts)};
 }
 // GIF: keep image, timing, transparency and loop data; remove comments/other app data.
 if(a.length>=13&&['GIF87a','GIF89a'].includes(ascii(a,0,6))){
  let p=13+(a[10]&128?3*(1<<((a[10]&7)+1)):0);if(p>a.length)bad();
  let parts=[a.subarray(0,p)],end=false;
  function blocks(q){while(q<a.length){let n=a[q++];if(n===0)return q;q+=n;if(q>a.length)bad()}bad()}
  while(p<a.length){let start=p,k=a[p++];
   if(k===0x3b){parts.push(a.subarray(start,p));end=true;break}
   if(k===0x2c){if(p+9>a.length)bad();let packed=a[p+8];p+=9;if(packed&128)p+=3*(1<<((packed&7)+1));if(p>=a.length)bad();p=blocks(p+1);parts.push(a.subarray(start,p))}
   else if(k===0x21){if(p>=a.length)bad();let lab=a[p++],id=lab===0xff&&a[p]===11?ascii(a,p+1,11):'';p=blocks(p);
    if(lab===0xf9||lab===0x01||['NETSCAPE2.0','ANIMEXTS1.0'].includes(id))parts.push(a.subarray(start,p))
   }else bad()
  }if(!end)bad();return {mime:'image/gif',bytes:join(parts)};
 }
 bad();
}

// NovelAI can store generation data in the least significant bits of image pixels.
function removeStealthPixels(data,w,h){
 const matches=[];
 for(const alpha of [true,false]) for(const column of [true,false]){
  const stride=alpha?1:3,limit=w*h*stride;
  if(limit<152)continue;
  const index=k=>{const p=Math.floor(k/stride),x=column?Math.floor(p/h):p%w,y=column?p%h:Math.floor(p/w);return 4*(y*w+x)+(alpha?3:k%3)};
  let sig='';
  for(let k=0;k<120;k+=8){let byte=0;for(let j=0;j<8;j++)byte=byte*2+(data[index(k+j)]&1);sig+=String.fromCharCode(byte);}
  if(!(alpha?['stealth_pnginfo','stealth_pngcomp']:['stealth_rgbinfo','stealth_rgbcomp']).includes(sig))continue;
  matches.push({alpha,index,limit});
 }
 if(!matches.length)return false;
 for(const m of matches){
  if(m.alpha){
   // Fully erase the carrier, including malformed or trailing payloads.
   let nearlyOpaque=true;
   for(let i=3;i<data.length;i+=4)if(data[i]<254){nearlyOpaque=false;break;}
   for(let i=3;i<data.length;i+=4)data[i]=nearlyOpaque?255:(data[i]===0?0:data[i]|1);
  }else for(let i=0;i<data.length;i+=4)for(let j=0;j<3;j++)data[i+j]&=254;
 }
 return true;
}
function imageMayBeAnimated(clean){
 const a=clean.bytes;
 if(clean.mime==='image/gif')return true;
 if(clean.mime==='image/webp'){
  for(let p=12;p+8<=a.length;){const tag=String.fromCharCode(...a.subarray(p,p+4));const n=new DataView(a.buffer,a.byteOffset+p+4,4).getUint32(0,true);if(tag==='ANIM'||tag==='ANMF')return true;p+=8+n+(n&1);}
 }
 if(clean.mime==='image/png'){
  for(let p=8;p+12<=a.length;){const n=new DataView(a.buffer,a.byteOffset+p,4).getUint32(0);if(String.fromCharCode(...a.subarray(p+4,p+8))==='acTL')return true;p+=12+n;}
 }
 return false;
}
async function sanitizeStealthImage(clean){
 const url=URL.createObjectURL(new Blob([clean.bytes],{type:clean.mime}));
 const canvas=document.createElement('canvas');
 try{
  const im=await new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(new Error('이미지를 읽을 수 없습니다.'));i.src=url;});
  canvas.width=im.naturalWidth;canvas.height=im.naturalHeight;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if(!ctx)throw new Error('이미지 메타데이터 검사에 실패했습니다.');
  ctx.drawImage(im,0,0);
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
  if(!removeStealthPixels(pixels.data,canvas.width,canvas.height))return clean;
  if(imageMayBeAnimated(clean))throw new Error('숨은 메타데이터가 있는 애니메이션 이미지는 지원하지 않습니다.');
  ctx.putImageData(pixels,0,0);
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('이미지 정리에 실패했습니다.')),'image/png'));
  return sanitizeImageBytes(new Uint8Array(await blob.arrayBuffer()));
 }finally{URL.revokeObjectURL(url);canvas.width=canvas.height=0;}
}

async function readImage(file){
 const clean=await sanitizeStealthImage(sanitizeImageBytes(new Uint8Array(await file.arrayBuffer())));
 const safe=new Blob([clean.bytes],{type:clean.mime});
 const src=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(safe)});
 const dim=await new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok([im.naturalWidth,im.naturalHeight]);im.onerror=no;im.src=src});
 return {src,alt:file.name,width:dim[0],height:dim[1]};
}
$('cover-files').onchange=async()=>{const files=[...$('cover-files').files];if(!files.length)return;$('status').textContent='이미지 불러오는 중…';try{const arr=await Promise.all(files.map(readImage));cfg.covers=replaceImages?arr:[...cfg.covers,...arr];idx=0;renderEditImages();renderCover();$('status').textContent=arr.length+'장 반영 완료. HTML을 저장하세요.'}catch{$('status').textContent='이미지를 열 수 없습니다. 파일 형식을 확인하세요.'}$('cover-files').value=''};
function exportPage(){
 const key=document.body.dataset.page||'home';
 const pageKey=key==='palace'?'world':key;
 const homeKeys=['title','genre','subtitle','covers','links','font','themePlacement','coverRatio','coverFit','coverPosition'];
 const data=pageKey==='home'?Object.fromEntries(homeKeys.map(k=>[k,cfg[k]])):{[pageKey]:cfg[pageKey]};
 const js='window.DONGSHIM_PATCHES=window.DONGSHIM_PATCHES||{};\nwindow.DONGSHIM_PATCHES['+JSON.stringify(pageKey)+']='+JSON.stringify(data).replace(/</g,'\\u003c')+';\n';
 const u=URL.createObjectURL(new Blob([js],{type:'text/javascript;charset=utf-8'}));
 const a=document.createElement('a');a.href=u;a.download=pageKey+'.js';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);
 $('status').textContent='수정 내용 저장: '+pageKey+'.js 파일을 data/overrides/ 폴더에 교체하세요.';
}
function exportHtml(publicCopy){exportPage()}
$('export-edit').onclick=()=>exportHtml(false);$('export-public').onclick=()=>exportHtml(true);
updateTheme();renderHome();route();
})();
