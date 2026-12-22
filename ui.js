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
 if(!e.target.closest('input,textarea,[contenteditable]')&&e.key==='/'&&!document.querySelector('dialog[open]')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();startSearch()}
});
const picker=$('.year-picker');
if(picker){
 const summary=$('summary',picker);
 document.addEventListener('click',e=>{if(!picker.contains(e.target)||e.target.closest('.year-links a'))picker.open=false});
 document.addEventListener('keydown',e=>{if(e.key==='Escape' && picker.open){picker.open=false;summary.focus()}});
 picker.addEventListener('focusout',e=>{if(e.relatedTarget&&!picker.contains(e.relatedTarget))picker.open=false});
}
const normalize=x=>x.normalize('NFKC').toLowerCase().replaceAll('臺','台').replaceAll('12強','十二強').replace(/\s/g,'');
const entries=SEARCH_INDEX.map(([title,group,link,image,terms])=>({title,group,link,image,name:normalize(title),tag:normalize(group),text:normalize(terms)}));
const siteRoot=new URL('./',document.currentScript.src);
const absolute=path=>new URL(path,siteRoot).href;
import(absolute('projects/tools.mjs')).then(({tools})=>{
 const feature=$('.spotlights');
 const icons={
  pdf:'M14 3H5v18h14V8l-5-5Zm0 0v6h5m-11 4h8m-8 4h5',
  audio:'M3 10v4m4-9v14m5-16v18m5-14v10m4-7v4',
  inkread:'M12 6C8 3 5 4 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14M5 9l4 1m6 0 4-1'
 };
 if(feature)feature.replaceChildren();
 const usageLabels={online:'線上使用',download:'下載使用'};
 for(const tool of tools){
  const path='projects/#project-'+tool.id;
  const words=[tool.name,tool.category,tool.english,tool.description,'軟體作品','GH Studio',usageLabels[tool.usage],...tool.tags].join(' ');
  entries.push({title:tool.name,group:'軟體作品 · '+tool.category,link:path,image:'',name:normalize(tool.name),tag:normalize(tool.category),text:normalize(words)});
  if(feature && feature.childElementCount<3){
   const item=node('a','tool-sample'),icon=node('span','tile-icon');
   item.href=absolute(path);
   const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),d=document.createElementNS(ns,'path');
   svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
   d.setAttribute('d',icons[tool.id]||'m8 6-6 6 6 6m8-12 6 6-6 6');svg.append(d);icon.append(svg);
   item.append(icon,node('b','',tool.name),node('small','',tool.category),node('p','',tool.description));
   feature.append(item);
  }
 }
 refreshMatches();
}).catch(()=>{ /* Static links remain available when the catalogue cannot load. */ });

function node(tag,cls,text){
 const n=document.createElement(tag);if(cls)n.className=cls;
 if(text)n.textContent=text;
 return n;
}
// Direct navigation results must not be grouped as article chapters.
const shortcuts=[
 ['軟體作品 · GH Studio','projects/'],
].map(([title,link])=>({title,link,group:'網站導覽',name:normalize(title),tag:'',text:'',shortcut:true}));
function grouped(words){
 const books=new Map();
 for(const row of [...shortcuts,...entries]){
  const url=row.shortcut||row.link.startsWith('projects/')?row.link:row.link.split('#')[0];
  if(!books.has(url))books.set(url,{main:row,parts:[]});
  const book=books.get(url);
  if(row.link===url)book.main=row;
  else book.parts.push(row);
 }
 const score=(row,w)=>row.name===w?30:row.name.includes(w)?12:row.tag.includes(w)?5:row.text.includes(w)?2:0;
 const found=[];
 for(const {main,parts} of books.values()){
  const strengths=words.map(w=>Math.max(score(main,w),...parts.map(r=>score(r,w))));
  if(!strengths.every(Boolean))continue;
  const focus=words.filter(w=>!main.name.includes(w)&&!main.tag.includes(w));
  const hits=parts.filter(r=>(focus.length?focus:words).every(w=>score(r,w)));
  found.push({...main,hits,rank:strengths.reduce((a,b)=>a+b,0)});
 }
 return found.sort((a,b)=>b.rank-a.rank);
}
// Match chapter ordinals as numbers, not as digits anywhere in the article.
function chapterQuery(input){
 let day=0,date=null,text=input.normalize('NFKC');
 const digit='零一二三四五六七八九';
 const ordinal=s=>{
  if(/^\d+$/.test(s))return Number(s);
  const [a,b]=s.replaceAll('兩','二').split('十');
  return b===undefined?digit.indexOf(a):(a?digit.indexOf(a):1)*10+(b?digit.indexOf(b):0);
 };
 text=text.replace(/第\s*(0*\d{1,2}|[一二兩三四五六七八九]?十[一二三四五六七八九]?|[一二兩三四五六七八九])\s*[天日]|(?<![A-Za-z0-9])d(?:ay)?\s*0*(\d{1,2})(?![A-Za-z0-9])/i,(raw,zh,en)=>{
  day=ordinal(zh||en);return day>0?' ':raw;
 });
 const calendar=/(?<![\d./年-])(?:(\d{4})[./年-])?(0?[1-9]|1[0-2])[./月-](0?[1-9]|[12]\d|3[01])日?(?!\d)/;
 text=text.replace(calendar,(_,year,month,day)=>{
  date={year:year?Number(year):null,month:Number(month),day:Number(day)};
  return ' ';
 });
 return {day,date,text:text.trim()};
}

// Keep the original label for display, including abbreviated ends such as “– 28”.
function chapterDate(group){
 return group.match(/\d{4}\.\d{2}\.\d{2}(?:\s*[-–—]\s*(?:(?:\d{4}\.)?\d{2}\.)?\d{2})?$/)?.[0]||'';
}
function utcDay(year,month,day){
 const time=Date.UTC(year,month-1,day);
 const date=new Date(time);
 // Reject calendar overflow (e.g. February 30) instead of matching March.
 return date.getUTCMonth()===month-1&&date.getUTCDate()===day?time:NaN;
}
function includesDate(label,query){
 if(!label)return false;
 const [start,end=start]=label.split(/\s*[-–—]\s*/);
 const [year,month,day]=start.split('.').map(Number);
 const parts=end.split('.').map(Number);
 const endMonth=parts.at(-2)??month;
 const endYear=parts.at(-3)??(endMonth<month?year+1:year);
 const first=utcDay(year,month,day);
 const last=utcDay(endYear,endMonth,parts.at(-1));
 // A month/day query can hit either side of a year boundary.
 for(let y=query.year??year;y<=(query.year??endYear);y++){
  const candidate=utcDay(y,query.month,query.day);
  if(first<=candidate&&candidate<=last)return true;
 }
 return false;
}
function datedMatches(query,words){
 const books=new Map(entries.map(row=>[row.link,row])),found=[];
 for(const row of entries){
  const match=row.link.match(/^(.+)#d(?:ay)?(\d+)$/);
  if(!match||query.day&&Number(match[2])!==query.day)continue;
  const date=chapterDate(row.group);
  if(query.date&&!includesDate(date,query.date))continue;
  const book=books.get(match[1]);
  if(!book)continue;
  const rank=w=>book.name.includes(w)?25:row.name.includes(w)?12:
    normalize(date).includes(w)?10:row.tag.includes(w)||book.tag.includes(w)?6:
    row.text.includes(w)||book.text.includes(w)?2:0;
  if(!words.every(rank))continue;
  found.push({...row,group:book.title+' · 第 '+Number(match[2])+' 天'+(date?' · '+date:''),
    image:row.image||book.image,rank:words.reduce((n,w)=>n+rank(w),0)});
 }
 return found.sort((a,b)=>b.rank-a.rank);
}
function results(){
 const chapter=chapterQuery(input.value);

 const words=input.value.normalize('NFKC').replace(/12\s*強/g,'十二強').trim().split(/\s+|(?<=[a-z0-9])(?=\p{Script=Han})|(?<=\p{Script=Han})(?=[a-z0-9])/iu).map(normalize).filter(Boolean);
 const lookup=chapter.day||chapter.date;
 const terms=lookup?chapter.text.toLowerCase().split(/\s+|(?<=[a-z0-9])(?=\p{Script=Han})|(?<=\p{Script=Han})(?=[a-z0-9])/iu).map(normalize).filter(Boolean):words;
 const dated=lookup?datedMatches(chapter,terms):[];
 const matches=dated.length?dated:words.length?grouped(words):[...entries.filter(e=>!e.link.includes('#')&&!e.group.startsWith('軟體作品')).sort((a,b)=>b.group.replace(/^.*?([0-9]{4})/,'$1').localeCompare(a.group.replace(/^.*?([0-9]{4})/,'$1'))).slice(0,3),...entries.filter(e=>e.group.startsWith('軟體作品')).slice(0,2)];
 $('#status').textContent=!words.length?'推薦閱讀與作品':matches.length?'找到 '+matches.length+' 筆結果':'找不到符合的內容，試試「婚禮」、「布拉格」或「音剪」。';
 const fragment=document.createDocumentFragment();
 for(const m of matches){
  const link=node('a','hit'),txt=node('span');
  link.href=absolute(m.link);
  if(m.image){const image=new Image();image.alt='';image.loading='lazy';image.src=absolute(m.image);link.append(image)}
  else{const icon=node('span','symbol',m.shortcut?'→':'〈/〉');link.append(icon);if(/^https?:/.test(m.link)){link.target='_blank';link.rel='noopener noreferrer'}}
  txt.append(node('small','',m.group),node('b','',m.title));
  link.append(txt,$('.bottom a .ic').cloneNode(true));fragment.append(link);
  if(m.hits?.length){
   const parts=node('details','hit-parts');
   parts.append(node('summary','',m.hits.length+(' 個相符段落')));
   for(const h of m.hits){
    const item=node('a'),num=h.link.split('#').pop().replace(/^(day|d|page)/,'');
    const label=h.link.includes('#page')?'第 '+num+' 頁':chapterDate(h.group)||'第 '+num+' 天';
    item.href=absolute(h.link);item.append(node('small','',label),node('span','',h.title));parts.append(item);
   }
   fragment.append(parts);
  }
 }
 $('#results').replaceChildren(fragment);finder.scrollTop=0
 if(restoringSearch && input.value===restoringSearch.term){
   const saved=restoringSearch
   for(const item of $$('#results details')){
     if(saved.expanded.includes(item.previousElementSibling?.href))item.open=true
   }
   const hit=$$('#results a').find(el=>el.href===saved.hit)
   if(hit)hit.focus({preventScroll:true})
   finder.scrollTop=saved.top
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
     if(finder.open&&input.value===saved.term)finder.scrollTop=saved.top
   }))
   if(typeof pending==='undefined'||!pending)restoringSearch=null
 }

}
let restoringSearch=null
function refreshMatches(){
 if(!finder.open)return
 if(!restoringSearch){
   const active=document.activeElement
   restoringSearch={term:input.value,top:finder.scrollTop,hit:active?.href,
     expanded:$$('#results details[open]').map(el=>el.previousElementSibling?.href)}
 }
 results()
}
function returnToResults(){
 const saved=history.state?.journalFind
 if(!saved||saved.url!==location.href||!saved.term||finder.open)return
 const next={...history.state};delete next.journalFind;history.replaceState(next,'',location.href)
 restoringSearch=saved
 input.value=saved.term
 if(typeof loadText==='function')loadText()
 finder.showModal()
 results()
}
window.addEventListener('pageshow',returnToResults)
window.addEventListener('popstate',returnToResults)
function startSearch(){
 restoringSearch=null;
 navigation(false);input.value='';results();finder.showModal();input.focus()
}
$('.find').onclick=startSearch;
$('.searchbar button').onclick=()=>finder.close();
input.addEventListener('input',()=>{restoringSearch=null;results()});
input.addEventListener('keydown',e=>{
 if(e.isComposing||e.keyCode===229)return;
 if(e.key==='Enter')$('#results a')?.click();
 if(e.key==='ArrowDown'){$('#results a')?.focus();e.preventDefault()}
});
finder.addEventListener('click',e=>{
 const hit=e.target.closest('a')
 if(hit){
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||hit.target==='_blank')return
  if(hit.origin===location.origin&&input.value.trim()&&hit.href!==location.href){
    const journalFind={url:location.href,term:input.value,top:finder.scrollTop,hit:hit.href,
      expanded:$$('#results details[open]').map(el=>el.previousElementSibling?.href)}
    history.replaceState({...history.state,journalFind},'',location.href)
  }
  finder.close()
 }
 if(e.target!==finder)return;
 const r=finder.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)finder.close();
});
})();
