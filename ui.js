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
 ["主題選讀","topics.html"],
 ["日本自由行","topics.html#japan"],
 ["親子旅行","topics.html#family"],
 ["棒球之旅","topics.html#ball"],
 ["台灣小旅行","topics.html#taiwan"],
 ["捷奧蜜月","topics.html#europe"],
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
 let day=0,kind='',date=null,text=input.normalize('NFKC');
 const digit='零一二三四五六七八九';
 const ordinal=s=>{
  if(/^\d+$/.test(s))return Number(s);
  const [a,b]=s.replaceAll('兩','二').split('十');
  return b===undefined?digit.indexOf(a):(a?digit.indexOf(a):1)*10+(b?digit.indexOf(b):0);
 };
 text=text.replace(/第\s*(0*\d{1,2}|[一二兩三四五六七八九]?十[一二三四五六七八九]?|[一二兩三四五六七八九])\s*[天日]|(?<![A-Za-z0-9])d(?:ay)?\s*0*(\d{1,2})(?![A-Za-z0-9])/i,(raw,zh,en)=>{
  day=ordinal(zh||en);if(day>0)kind='day';
  return kind?' ':raw;
 });

 const calendar=/(?<![\d./年-])(?:(\d{4})\s*[./年-]\s*)?(0?[1-9]|1[0-2])\s*[./月-]\s*(0?[1-9]|[12]\d|3[01])(?!\d)(?:\s*日(?!本))?/;
 text=text.replace(calendar,(_,year,month,day)=>{
  date={year:year?Number(year):null,month:Number(month),day:Number(day)};
  return ' ';
 });
 // Full dates win. Treat a year or a calendar month as an interval, never as day 1.
 if(!date){
  const period=/(?<![\d./-])((?:19|20)\d{2})(?:\s*(?:年\s*|[./-]\s*)(1[0-2]|0?[1-9])(?!\d|\s*[./-]\d)\s*月?|\s*年(?!\s*\d)|(?!\s*[年./-]|\d))(?!\d)/;
  text=text.replace(period,(_,year,month)=>{
   date={year:Number(year),month:month?Number(month):null,day:null};
   return ' ';
  });
 }
 return {day,kind,date,text:text.trim()};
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
function dateBounds(label){
 if(!label)return [NaN,NaN];
 const [start,end=start]=label.split(/\s*[-–—]\s*/);
 const [year,month,day]=start.split('.').map(Number);
 const parts=end.split('.').map(Number);
 const endMonth=parts.at(-2)??month;
 const endYear=parts.at(-3)??(endMonth<month?year+1:year);
 const first=utcDay(year,month,day);
 const last=utcDay(endYear,endMonth,parts.at(-1));
 return [first,last];
}
function includesDate(label,query){
 const [first,last]=dateBounds(label);
 if(query.day===null){
  const lo=Date.UTC(query.year,(query.month??1)-1,1);
  const hi=Date.UTC(query.year,query.month??12,1);
  return first<=last&&first<hi&&last>=lo;
 }
 if(!(first<=last))return false;
 const year=new Date(first).getUTCFullYear(),endYear=new Date(last).getUTCFullYear();
 // A month/day query can hit either side of a year boundary.
 for(let y=query.year??year;y<=(query.year??endYear);y++){
  const candidate=utcDay(y,query.month,query.day);
  if(first<=candidate&&candidate<=last)return true;
 }
 return false;
}
// A combined day chapter has a single bookmark. Repeat visits use their own ordinals.
function chapterInfo(link,date,group=''){
 const match=link.match(/#(day|d)(\d+)$/);
 if(!match)return null;
 const start=Number(match[2]),visits=/\d+\s*次出遊/.test(group);
 let end=start;
 if(start&&match[1]==='day'&&!visits){
  const [first,last]=dateBounds(date);
  if(last>first)end+=(last-first)/86400000;
 }
 return {start,end,visits};
}
function matchesChapter(info,query){
 if(!query.kind)return true;
 if(!info)return false;
 if(query.kind==='prologue')return info.start===0;
 if(query.kind==='visit'&&!info.visits)return false;
 return query.day>=info.start&&query.day<=info.end;
}
function chapterLabel({start,end,visits},day){
 if(!start)return '序篇';
 const label=day|| (start===end?start:start+'–'+end);
 return '第 '+label+(visits?' 次':' 天');
}
function datedMatches(query,words){
 const chapterRoots=new Set(entries.filter(r=>/#d(?:ay)?\d+$/.test(r.link)).map(r=>r.link.split('#')[0]));
 const books=new Map(entries.map(row=>[row.link,row])),found=[],spreads=new Map();
 const fits=(row,book,date)=>{
   const rank=w=>book?.name.includes(w)?25:row.name.includes(w)?12:
     normalize(date).includes(w)?10:row.tag.includes(w)||book?.tag.includes(w)?6:
     row.text.includes(w)||book?.text.includes(w)?2:0;
   return words.every(rank)?words.reduce((n,w)=>n+rank(w),0):-1;
 };
 for(const row of entries){
  const match=row.link.match(/^(.+)#d(?:ay)?(\d+)$/);
  const date=chapterDate(row.group);
  if(!match){
   if(!query.date||query.kind)continue;
   const page=row.link.match(/^(.+)#page\d+$/);
   if(page){
    const book=books.get(page[1]);
    if(!book||!includesDate(date,query.date)||fits(row,book,date)<0)continue;
    if(!spreads.has(book.link))spreads.set(book.link,[]);
    spreads.get(book.link).push(row);
   }else if(!row.link.includes('#')&&!chapterRoots.has(row.link)&&/^(旅行遊記|旅行相簿|生活網誌|旅行|生活) · /.test(row.group)){
    const dates=row.eventDays||[date];
    const hit=dates.find(d=>includesDate(d,query.date));
    if(!hit)continue;
    const rank=fits(row,null,hit);
    if(rank>=0)found.push({...row,group:row.eventDays?'生活網誌 · '+hit:row.group,rank});
   }
   continue;
  }
  if(query.date&&!includesDate(date,query.date))continue;
  const book=books.get(match[1]);
  if(!book)continue;
  const info=chapterInfo(row.link,date,book.group);
  if(!matchesChapter(info,query))continue;
  const rank=fits(row,book,date);
  if(rank<0)continue;
  const label=chapterLabel(info,query.day);
  found.push({...row,group:book.title+' · '+label+(date?' · '+date:''),image:row.image||book.image,rank});
 }
 for(const [link,hits] of spreads){
  const parent=found.find(r=>r.link===link);
  if(parent)parent.hits=hits;
  else found.push({...hits[0],hits:hits.slice(1),rank:fits(hits[0],books.get(link),chapterDate(hits[0].group))});
 }
 if(query.date?.day===null){
  // Group only the matching visits. The main link starts on the first matching day.
  const grouped=new Map();
  for(const row of found){
   const base=row.link.split('#')[0];
   if(!grouped.has(base)){
    grouped.set(base,{...row,hits:[...(row.hits||[])]});
   }else{
    const lead=grouped.get(base);
    lead.hits.push(row);lead.rank=Math.max(lead.rank,row.rank);
   }
  }
  return [...grouped.values()].sort((a,b)=>b.rank-a.rank||chapterDate(b.group).localeCompare(chapterDate(a.group)));
 }
 return found.sort((a,b)=>b.rank-a.rank);
}
function results(){
 const chapter=chapterQuery(input.value);

 const words=input.value.normalize('NFKC').replace(/12\s*強/g,'十二強').trim().split(/\s+|(?<=[a-z0-9])(?=\p{Script=Han})|(?<=\p{Script=Han})(?=[a-z0-9])/iu).map(normalize).filter(Boolean);
 const lookup=chapter.kind||chapter.date;
 const terms=lookup?chapter.text.toLowerCase().split(/\s+|(?<=[a-z0-9])(?=\p{Script=Han})|(?<=\p{Script=Han})(?=[a-z0-9])/iu).map(normalize).filter(Boolean):words;
 const dated=lookup?datedMatches(chapter,terms):[];
 const matches=dated.length||chapter.kind==='day'||chapter.date?.day===null?dated:words.length?grouped(words):[...entries.filter(e=>!e.link.includes('#')&&!e.group.startsWith('軟體作品')).sort((a,b)=>b.group.replace(/^.*?([0-9]{4})/,'$1').localeCompare(a.group.replace(/^.*?([0-9]{4})/,'$1'))).slice(0,3),...entries.filter(e=>e.group.startsWith('軟體作品')).slice(0,2)];
 $('#status').textContent=!words.length?'推薦閱讀與作品':matches.length?'找到 '+matches.length+' 筆結果':'找不到符合的內容，試試「婚禮」、「布拉格」或「音剪」。';
 const fragment=document.createDocumentFragment();
 for(const m of matches){
  const link=node('a','hit'),txt=node('span');
  link.href=absolute(m.link);
  if(m.image){const image=new Image();image.alt='';image.loading='lazy';image.onerror=()=>{image.onerror=null;image.src=absolute(m.image)};image.src=absolute(/^(travel|stories)\/.+\.webp$/.test(m.image)?'thumbs/'+m.image:m.image);link.append(image)}
  else{const icon=node('span','symbol',m.shortcut?'→':'〈/〉');link.append(icon);if(/^https?:/.test(m.link)){link.target='_blank';link.rel='noopener noreferrer'}}
  txt.append(node('small','',m.group),node('b','',m.title));
  link.append(txt,$('.bottom a .ic').cloneNode(true));fragment.append(link);
  if(m.hits?.length){
   const parts=node('details','hit-parts');
   parts.append(node('summary','',m.hits.length+(' 個相符段落')));
   for(const h of m.hits){
    const item=node('a'),num=h.link.split('#').pop().replace(/^(day|d|page)/,'');
    const label=h.link.includes('#page')?'第 '+num+' 頁':chapterDate(h.group)||(num==='0'?'序篇':'第 '+num+' 天');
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

;(()=>{
'use strict';
const [home,groups]=["topics.html",{"japan":["日本自由行",[["2014-fuji.html","河口湖的清晨，水裡還有一座富士山"],["2023-tokyo.html","三歲的東京願望，巴斯飯店和海豚跳水"],["2023-tokyo-summer.html","東京快閃 24 小時，去迪士尼找媽媽"],["2024-chubu.html","名古屋進出，七天裡換了好多種車"],["2026-asakusa.html","東京獨旅，送給自己的生日禮物"]]],"family":["親子旅行",[["2021-neiwan-lights.html","內灣，推著車去賞螢"],["2021-mini-park.html","小人國，最喜歡的是接駁小火車"],["2022-south.html","搭高鐵去南部，一家三口的四天三夜"],["2023-tokyo.html","三歲的東京願望，巴斯飯店和海豚跳水"],["2024-chubu.html","名古屋進出，七天裡換了好多種車"],["2024-haishan-tide.html","海山漁港，兩小時的螃蟹"],["2026-taitung.html","台東，等一顆熱氣球慢慢站起來"]]],"ball":["棒球之旅",[["2024-fukuoka.html","福岡一日遊，從巨蛋門口走到外野看台"],["2024-premier12.html","東京巨蛋，從午場看到晚場"]]],"taiwan":["台灣小旅行",[["2009-taiwan.html","騎著機車環島，從北宜到北回歸線"],["2015-jiufen.html","從基隆吃到九份，還是沒吃到記憶裡的肉圓"],["2021-neiwan-lights.html","內灣，推著車去賞螢"],["2021-mini-park.html","小人國，最喜歡的是接駁小火車"],["2022-south.html","搭高鐵去南部，一家三口的四天三夜"],["2024-haishan-tide.html","海山漁港，兩小時的螃蟹"],["2026-taitung.html","台東，等一顆熱氣球慢慢站起來"]]],"europe":["捷奧蜜月",[["travel/2018-czech-austria/index.html","捷克與奧地利，我們的蜜月"]]]}];
const root=new URL('./',document.currentScript.src);
const here=new URL(location.href);
const dest=p=>new URL(p,root);
const norm=u=>u.pathname.replace(/\.html$/,'').replace(/\/index$/,'/');
const index=norm(here)===norm(dest(home));
const token=here.searchParams.get(index?'backTo':'series')||'';
const [id,num]=token.split('.');
const group=Object.hasOwn(groups,id)?groups[id]:null;
const pos=Number(num),entry=group?.[1]?.[pos];
const homeSlot=document.querySelector('.family-home .edit-picks, .digest section[aria-labelledby="latest-title"] .picks');
if(!homeSlot&&!index&&(!entry||!Number.isInteger(pos)||norm(dest(entry[0]))!==norm(here)))return;
const css=document.createElement('link');css.rel='stylesheet';css.href=dest('series.css');document.head.append(css);
const make=(tag,cls,text)=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n};
const prefix='journal:series:v1:'+home+':';
function load(key,fallback=null,tab=false){
 try{return JSON.parse((tab?sessionStorage:localStorage).getItem(prefix+key))??fallback}catch{return fallback}
}
function save(key,value,tab=false){
 try{(tab?sessionStorage:localStorage).setItem(prefix+key,JSON.stringify(value));return true}catch{return false}
}
function target(g,i){
 const u=dest(groups[g][1][i][0]);u.searchParams.set('series',g+'.'+i);return u.href;
}
function known(path){return load('read:'+path,false)===true}
function progress(slug,items){
 const recent=items.findIndex(([path])=>load('last:'+slug)===path);
 const read=items.map(([path])=>known(path));
 const next=read.findIndex((yes,i)=>!yes&&i>=recent);
 return {recent,read,total:read.filter(Boolean).length,i:next<0?read.indexOf(false):next};
}
if(homeSlot){
 const panel=make('aside','series-home','');
 panel.hidden=true;
 panel.setAttribute('aria-label','接著讀主題');
 homeSlot.before(panel);
 function paint(){
  const candidates=Object.entries(groups).map(([slug,[label,items]])=>({
   slug,label,items,when:Number(load('when:'+slug,0)),...progress(slug,items)
  })).filter(g=>g.recent>=0&&g.i>=0).sort((a,b)=>b.when-a.when);
  const next=candidates[0];
  panel.replaceChildren();panel.hidden=!next;
  if(!next)return;
  const {slug,label,items,total,i}=next;
  const open=make('a','series-home-read','');
  open.href=target(slug,i);
  open.onclick=()=>save('offset:'+slug+'.'+i,88,true);
  const meta=make('span','series-home-meta','接著讀 · '+label);
  const count=make('span','series-home-count','已讀 '+total+' / '+items.length);
  const title=make('strong','series-home-title',items[i][1]);
  const step=make('span','series-home-step','第 '+(i+1)+' 篇');
  meta.append(count);title.prepend(step);
  open.append(meta,title);
  const list=make('a','series-home-list','看目錄');
  list.href=dest(home+'#'+slug).href;
  list.setAttribute('aria-label','看「'+label+'」目錄');
  panel.style.setProperty('--spread',100*total/items.length+'%');
  panel.append(open,list);
 }
 paint();addEventListener('pageshow',paint);addEventListener('storage',paint);
 return;
}
if(index){
 const draws=[];
 for(const [slug,[label,items]] of Object.entries(groups)){
  const section=document.getElementById(slug);
  if(!section)continue;
  const cards=[...section.querySelectorAll('.keeps-card,a.card')];
  const status=make('div','series-status','');
  const count=make('span','series-count',''),go=make('a','series-go','');
  const erase=make('button','series-erase','重設進度');
  erase.type='button';erase.setAttribute('aria-label','重設「'+label+'」的閱讀進度');
  erase.onclick=()=>{
   if(!confirm('清除這個瀏覽器裡「'+label+'」的已讀紀錄？共用同一篇的其他主題也會更新。'))return;
   for(const [path]of items)save('read:'+path,false);
   save('last:'+slug,null);drawAll();
  };
  status.append(count,go,erase);
  (section.querySelector('.keeps-grid,.grid')||section.lastElementChild).before(status);
  const badges=cards.map((card,i)=>{
   const badge=make('small','series-badge','已讀');card.append(badge);
   card.href=target(slug,i);
   card.addEventListener('click',()=>save('offset:'+slug+'.'+i,card.getBoundingClientRect().top,true));
   return badge;
  });
  draws.push(()=>{
   const {recent,read,total,i}=progress(slug,items);
   read.forEach((yes,k)=>{
    badges[k].hidden=!yes;cards[k].classList.toggle('series-seen',yes);
   });
   count.textContent='已讀 '+total+' / '+items.length;
   count.style.setProperty('--completion',total/items.length*100+'%');
   erase.hidden=!total&&recent===-1;
   go.href=target(slug,Math.max(i,0));
   go.textContent=i<0?'重讀這一輯':recent<0&&!total?'開始閱讀':'接著讀 · 第 '+(i+1)+' 篇';
   go.onclick=()=>save('offset:'+slug+'.'+Math.max(i,0),88,true);
  });
 }
 function drawAll(){draws.forEach(fn=>fn())}
 drawAll();addEventListener('pageshow',drawAll);addEventListener('storage',drawAll);
 if(group&&entry&&Number.isInteger(pos)){
  const card=document.getElementById(id)?.querySelectorAll('.keeps-card,a.card')[pos];
  const y=load('offset:'+token,88,true);
  here.searchParams.delete('backTo');here.hash=id;
  history.replaceState(history.state,'',here.href);
  const restore=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(!card)return;
   card.focus({preventScroll:true});
   const inset=Math.min(Math.max(Number(y)||88,84),innerHeight*.7);
   window.scrollBy({top:card.getBoundingClientRect().top-inset,behavior:'instant'});
  }));
  if(document.readyState==='complete')restore();else addEventListener('load',restore,{once:true});
 }
 return;
}
const [label,items]=group,slug=entry[0];
const back=dest(home);back.searchParams.set('backTo',token);back.hash=id;
save('last:'+id,slug);save('when:'+id,Date.now());
let read=known(slug),manual=false;
const buttons=[];
function mirror(){
 for(const b of buttons){
   b.textContent=read?'已讀 ✓':'標為已讀';
   b.setAttribute('aria-pressed',String(read));
   b.title=read?'標為未讀':'標為已讀';
 }
}
function setRead(value){
 read=value;
 if(!save('read:'+slug,value))buttons.forEach(b=>b.setAttribute('aria-description','僅本頁可用'));
 mirror();
}
function panel(){
 const nav=make('div','series-nav','');nav.setAttribute('role','navigation');nav.setAttribute('aria-label',label+'主題導覽');
 const a=make('a','series-back','回到'+label);a.href=back.href;
 const order=make('span','series-order',(pos+1)+' / '+items.length);
 const mark=make('button','series-mark','');mark.type='button';buttons.push(mark);
 mark.onclick=()=>{manual=true;setRead(!read)};
 nav.append(a,order,mark);
 const queue=make('div','series-neighbors','');
 for(const n of [pos-1,pos+1]){
  if(!items[n])continue;
  const link=make('a','series-neighbor',n<pos?'上一篇':'下一篇');
  link.href=target(id,n);
  link.append(make('strong','',items[n][1]));
  queue.append(link);
 }
 if(queue.childElementCount)nav.append(queue);
 mirror();return nav;
}
if(/\/index\.html(?:#|$)/.test(slug)){
 // Keep the book's own controls and page anchors intact.
 const modal=make('dialog','series-sheet','');
 modal.setAttribute('aria-label','主題閱讀');
 const close=make('button','series-close','繼續閱讀');
 close.type='button';close.onclick=()=>modal.close();
 modal.append(panel(),close);document.body.append(modal);
 const button=make('button','series-open','主題 '+(pos+1)+' / '+items.length);
 button.type='button';button.setAttribute('aria-haspopup','dialog');button.onclick=()=>modal.showModal();
 const book=document.querySelector('header .book-returns');
 if(book)book.querySelector('a').replaceWith(button);
 else {
  const host=document.querySelector('main');
  const bar=panel();host.prepend(bar);
  host.append(panel());
  for(const link of document.querySelectorAll('a[href="../../index.html"]')){
   link.href=back.href;if(!link.querySelector('svg'))link.textContent='回到'+label;
   link.title='回到'+label;link.setAttribute('aria-label',link.title);
  }
 }
}else{
 const main=document.querySelector('main');
 if(!main)return;
 const top=panel();top.classList.add('series-compact');main.prepend(top);
 const foot=panel();main.append(foot);
 const end=document.querySelector('.story-end,.related-trips,.after')||foot;
 let interacted=false;
 function check(){
   if(!interacted||read||manual||document.hidden||document.querySelector('dialog[open]'))return;
   const rect=end.getBoundingClientRect();
   if(rect.top<innerHeight*.95&&rect.bottom>0)setRead(true);
 }
 for(const ev of ['wheel','touchmove','keydown','pointerdown'])addEventListener(ev,()=>{interacted=true},{passive:true});
 addEventListener('scroll',check,{passive:true});
}
})();
;// Keep the viewer's own history, counter and swipe handlers in charge.
(()=>{
 const image=document.querySelector('#photo-view img,dialog#enlarged .full-frame img,#lightbox img#enlarged,#viewer img#large');
 if(!image)return;
 const viewer=image.closest('dialog');
 const root=new URL('./',document.currentScript?.src||new URL('../../',location.href));
 const layer=document.createElement('div'),preview=new Image(),notice=document.createElement('div'),retry=document.createElement('button');
 layer.className='photo-recovery';
 layer.style.cssText='position:absolute;inset:12% 12% 17%;pointer-events:none;display:grid;place-items:center;z-index:3';
 preview.alt='';preview.setAttribute('aria-hidden','true');
 preview.style.cssText='position:absolute;inset:0;width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain;pointer-events:none';
 notice.setAttribute('role','status');
 notice.style.cssText='position:relative;text-align:center;color:white;background:#142c30ed;border-radius:14px;padding:12px 16px;font:500 16px/1.6 system-ui;pointer-events:auto';
 retry.type='button';retry.textContent='重新載入';
 retry.style.cssText='position:static;display:block;min-height:44px;width:auto;height:auto;transform:none;margin:7px auto 0;padding:8px 16px;border:0;border-radius:24px;font:600 16px/1.4 system-ui;color:#173f3b;background:#fff9ec;cursor:pointer';
 viewer.append(layer);
 let source='',failed=false,delay=0;
 function reset(){
  clearTimeout(delay);source='';failed=false;
  image.style.removeProperty('opacity');
  layer.replaceChildren();preview.removeAttribute('src');
 }
 function update(){
  const raw=image.getAttribute('src');
  if(!viewer.open||!raw||image.complete&&image.naturalWidth){reset();return}
  if(source!==image.src){
   reset();source=image.src;
   image.style.opacity='0';
   if(source.startsWith(root.href)){
    const path=source.slice(root.href.length);
    if(/^(albums|travel|stories)\/.+\.webp$/i.test(path)){
     preview.onload=()=>{if(source&&preview.naturalWidth)layer.prepend(preview)};
     preview.src=new URL('thumbs/'+path,root).href;
    }
   }
  }
  failed=image.complete&&!image.naturalWidth;
  clearTimeout(delay);
  if(failed){
   notice.replaceChildren('照片載入失敗',retry);layer.append(notice);
  }else{
   notice.remove();
   delay=setTimeout(()=>{notice.textContent='照片載入中…';layer.append(notice)},450);
  }
 }
 function again(){
  if(!failed||!viewer.open||!source||source!==image.src)return;
  failed=false;notice.remove();
  image.removeAttribute('src');image.src=source;
 }
 retry.onclick=again;
 window.addEventListener('online',again);
 image.addEventListener('load',update);
 image.addEventListener('error',update);
 const observer=new MutationObserver(update);
 observer.observe(image,{attributes:true,attributeFilter:['src']});
 observer.observe(viewer,{attributes:true,attributeFilter:['open']});
 update();
})();
