(()=>{
'use strict';
const $=(s,scope=document)=>scope.querySelector(s),$$=(s,scope=document)=>[...scope.querySelectorAll(s)];
const nav=$('#nav'),menu=$('.burger'),finder=$('#finder'),input=$('input',finder);
function navigation(open){
 nav.classList.toggle('open',open);
 menu.setAttribute('aria-expanded',String(open));
 menu.setAttribute('aria-label',open?'關閉導覽':'開啟導覽');
}
menu.addEventListener('click',()=>navigation(!nav.classList.contains('open')));
nav.addEventListener('click',()=>navigation(false));
document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!e.target.closest('.mast'))navigation(false)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('open')){navigation(false);menu.focus()}
 if(e.key==='/'&&!document.querySelector('dialog[open]')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();startSearch()}
});
const home=$('.hero');
if(home){
 const panels=$$('.slide'),controls=$$('button',home);
 let current=0,t=null;
 function slide(n){
  current=(n+panels.length)%panels.length;
  panels.forEach((p,i)=>{
   p.classList.toggle('active',i===current);
   p.inert=i!==current;
   p.setAttribute('aria-hidden',String(i!==current));
  });
  $('.count span').textContent=String(current+1).padStart(2,'0');
  $('.track>div').style.transform='translateX('+(100*current)+'%)';
  $('#now').textContent=panels[current].getAttribute('aria-label');
 }
 controls.forEach((btn,i)=>btn.onclick=()=>slide(current+(i?1:-1)));
 home.addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();const right=e.key==='ArrowRight';slide(current+(right?1:-1));controls[+right].focus({preventScroll:true})
  }
 });
 home.addEventListener('touchstart',e=>{t=e.touches.length===1?e.touches[0]:null},{passive:true});
 home.addEventListener('touchmove',e=>{if(e.touches.length>1)t=null},{passive:true});
 home.addEventListener('touchend',e=>{
  if(!t||window.visualViewport?.scale>1)return;
  const x=e.changedTouches[0].clientX-t.clientX,y=e.changedTouches[0].clientY-t.clientY;t=null;
  if(Math.abs(x)>58&&Math.abs(x)>1.5*Math.abs(y))slide(current+(x<0?1:-1));
 },{passive:true});
 function highlight(){
  const project=$('#projects').getBoundingClientRect().top<innerHeight*.46||scrollY+innerHeight>=document.documentElement.scrollHeight-5;
  const target=project&&scrollY>200?'index.html#projects':'index.html';
  $$('a',nav).forEach(a=>{if(a.getAttribute('href')===target)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 }
 highlight();window.addEventListener('scroll',highlight,{passive:true});window.addEventListener('resize',highlight)
}
const normalize=x=>x.normalize('NFKC').toLocaleLowerCase().replace(/\s/g,'');
const entries=SEARCH_INDEX.map(([title,group,link,image,terms])=>({title,group,link,image,name:normalize(title),tag:normalize(group),text:normalize(terms)}));
function node(tag,cls,text){
 const n=document.createElement(tag);if(cls)n.className=cls;
 if(text)n.textContent=text;
 return n;
}
function results(){
 const words=input.value.trim().split(/\s+/).map(normalize).filter(Boolean);
 const matches=words.length?entries.map(e=>[e,words.reduce((p,w)=>p+(e.name===w?30:e.name.includes(w)?12:e.tag.includes(w)?5:e.text.includes(w)?1:-Infinity),0)]).filter(pair=>pair[1]>0).sort((a,b)=>b[1]-a[1]).map(pair=>pair[0]):[entries[0],entries[1],entries[2],...entries.slice(-6,-4)];
 $('#status').textContent=!words.length?'推薦閱讀與作品':matches.length?'找到 '+matches.length+' 筆結果':'找不到符合的內容，試試「哈修塔特」、「布拉格」或「音剪」。';
 const fragment=document.createDocumentFragment();
 for(const m of matches){
  const link=node('a','hit'),txt=node('span');
  link.href=m.link;
  if(m.image){const image=new Image();image.alt='';image.loading='lazy';image.src=m.image;link.append(image)}
  else{const icon=node('span','symbol','〈/〉');link.append(icon);link.target='_blank';link.rel='noreferrer'}
  txt.append(node('small','',m.group),node('b','',m.title));
  link.append(txt,$('.bottom a .ic').cloneNode(true));fragment.append(link)
 }
 $('#results').replaceChildren(fragment);finder.scrollTop=0
}
function startSearch(){
 navigation(false);input.value='';results();finder.showModal();input.focus()
}
$('.find').onclick=startSearch;
$('.searchbar button').onclick=()=>finder.close();
input.addEventListener('input',results);
input.addEventListener('keydown',e=>{
 if(e.isComposing||e.keyCode===229)return;
 if(e.key==='Enter')$('#results a')?.click();
 if(e.key==='ArrowDown'){$('#results a')?.focus();e.preventDefault()}
});
finder.addEventListener('click',e=>{
 if(e.target.closest('a'))finder.close();
 if(e.target!==finder)return;
 const r=finder.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)finder.close();
});
})();
