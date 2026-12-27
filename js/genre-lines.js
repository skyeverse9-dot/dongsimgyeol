
(function(){
 const el=document.getElementById('genre');
 if(!el)return;
 const normalize=()=>{
  const t=(el.textContent||'').trim();
  if(t.includes('#현대동양판타지')&&t.includes('#궁정로맨스')&& !t.includes('\n')){
    el.textContent='#현대동양판타지\n#궁정로맨스';
  }
 };
 normalize();
 new MutationObserver(normalize).observe(el,{childList:true,characterData:true,subtree:true});
})();
