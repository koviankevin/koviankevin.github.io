(()=>{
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
