const FOOTPRINTS=[{"2026-taitung.html":["台東"],"2026-asakusa.html":["日本"],"2024-premier12.html":["日本"],"2024-haishan-tide.html":["新竹"],"2024-chubu.html":["日本"],"2024-fukuoka.html":["日本"],"2023-tokyo-summer.html":["日本"],"2023-tokyo.html":["日本"],"2022-south.html":["高雄","台南"],"2021-mini-park.html":["桃園"],"2021-neiwan-lights.html":["新竹"],"travel/2018-czech-austria/index.html":["捷克","奧地利","德國"],"2015-jiufen.html":["基隆","新北"],"2014-fuji.html":["日本"],"2009-taiwan.html":["宜蘭","花蓮","屏東","高雄","嘉義"]},{"桃園":[121.3,24.99,0],"新竹":[120.97,24.8,0],"嘉義":[120.45,23.48,0],"台南":[120.21,22.99,0],"高雄":[120.3,22.63,0],"屏東":[120.55,22.55,0],"基隆":[121.74,25.13,0],"新北":[121.46,25.01,0],"宜蘭":[121.75,24.75,0],"花蓮":[121.6,23.99,0],"台東":[121.15,22.75,0],"德國":[10.5,50.7,1],"捷克":[15.36,49.8,1],"奧地利":[14.2,47.6,1],"日本":[138,36,1]}];
(()=>{
 'use strict';
 const [places,points]=FOOTPRINTS;
 const $=s=>document.querySelector(s),el=(tag,cls,value)=>{
  const e=document.createElement(tag);if(cls)e.className=cls;
  if(value)e.textContent=value;return e;
 };
 const toggle=$('#show-atlas'),panel=$('#map'),years=$('#map-year'),map=$('.map-canvas'),results=$('.map-matches'),picker=$('.year-picker');
 const rows=[...document.querySelectorAll('.library-body article[data-stamp]')].map(a=>{
  const link=a.querySelector('a.card'),url=link.getAttribute('href');
  return {url,year:a.dataset.stamp.slice(0,4),areas:places[url],title:link.querySelector('h3').textContent,thumb:link.querySelector('img')};
 }).filter(r=>r.areas);
 if(!rows.length)return;
 toggle.hidden=false;
 const unknown=rows.some(r=>!r.areas.length);
 const regions=['台灣','海外',...(unknown?['地點待確認']:[])];
 const buttons=regions.map((name,i)=>{
  const b=el('button','',name);b.type='button';$('.map-regions').append(b);
  b.onclick=()=>{area=i;place='';year='';paint()};return b;
 });
 let area=0,place='',year='';
 function paint(save=true){
  const within=rows.filter(r=>area===2?!r.areas.length:r.areas.some(p=>points[p][2]===area));
  const dates=[...new Set(within.map(r=>r.year))].sort().reverse();
  if(!dates.includes(year))year='';
  years.replaceChildren(new Option('全部年份',''),...dates.map(y=>new Option(y+' 年',y)));
  years.value=year;
  const dated=within.filter(r=>!year||r.year===year);
  const active=Object.keys(points).filter(p=>points[p][2]===area&&dated.some(r=>r.areas.includes(p)));
  if(!active.includes(place))place='';
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===area)));
  const selected=dated.filter(r=>!place||r.areas.includes(place));
  map.replaceChildren();map.hidden=area===2;
  panel.classList.toggle('unlocated',area===2);
  $('.map-credit').hidden=area===2;
  map.classList.toggle('abroad',area===1);
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 560 420');svg.setAttribute('aria-hidden','true');map.append(svg);
  const sides=[[],[]];
  for(const name of active){
   const [lon,lat]=points[name], x=area?(lon+45)*560/250:(lon-117.7)*560/6.4,
    y=area?(78-lat)*420/132:(25.8-lat)*420/4.45;
   const left=area?['捷克','奧地利','德國','新加坡'].includes(name):['桃園','新竹','苗栗','台中','彰化','嘉義','台南','高雄','屏東'].includes(name);
   sides[left?0:1].push({name,x,y});
  }
  sides.forEach((items,side)=>{
   items.sort((a,b)=>a.y-b.y);
   const gap=Math.min(78,374/Math.max(1,items.length-1)),mid=items.reduce((v,t)=>v+t.y,0)/Math.max(1,items.length);
   const height=(items.length-1)*gap,top=Math.min(396-height,Math.max(24,mid-height/2));
   items.forEach(({name,x,y},i)=>{
    const cy=top+gap*i,cx=side?451:109;
    const count=dated.filter(r=>r.areas.includes(name)).length;
    const line=document.createElementNS(svg.namespaceURI,'path'),pin=document.createElementNS(svg.namespaceURI,'circle');
    line.setAttribute('d','M'+cx+' '+cy+' L'+x+' '+y);
    pin.setAttribute('cx',x);pin.setAttribute('cy',y);pin.setAttribute('r',place===name?7:5);
    const btn=el('button','map-label',name);
    btn.append(el('span','',String(count)));
    btn.type='button';btn.style.top=cy/4.2+'%';btn.style[side?'right':'left']='1.5%';
    btn.setAttribute('aria-pressed',String(name===place));
    btn.setAttribute('aria-label',name+'，'+count+' 篇');
    const choose=()=>{place=place===name?'':name;paint();[...map.querySelectorAll('button')].find(b=>b.textContent===btn.textContent)?.focus({preventScroll:true})};
    btn.onclick=pin.onclick=choose;
    if(place===name){line.classList.add('chosen');pin.classList.add('chosen')}
    svg.append(line,pin);map.append(btn);
   })
  });
  $('.map-current').textContent=(place||regions[area])+' · '+selected.length+' 篇';
  $('#clear-map').hidden=!place&&!year;
  results.replaceChildren();
  for(const row of selected){
   const a=el('a');a.href=row.url;
   if(row.thumb){const im=el('img');im.loading='lazy';im.src=row.thumb.getAttribute('src');im.alt='';a.append(im)}
   const text=el('span');text.append(el('small','',row.year+'　'+row.areas.join('、')),el('b','',row.title));
   a.append(text,el('i','','→'));results.append(a);
  }
  results.scrollTop=0;
  if(save){
   const params=new URLSearchParams();
   if(area)params.set('area',String(area));if(place)params.set('place',place);if(year)params.set('year',year);
   history.replaceState(null,'','#map'+(params.size?'?'+params:''));
  }
 }
 function restore(){
  const [hash,query]=location.hash.split('?'),show=hash==='#map';
  toggle.setAttribute('aria-expanded',String(show));
  toggle.querySelector('span').textContent=show?'回文章列表':'旅行地圖';
  panel.hidden=!show;$('.library-body').hidden=show;
  if(picker){picker.open=false;picker.hidden=show}
  if(!show)return;
  const p=new URLSearchParams(query);
  area=regions[Number(p.get('area'))]?Number(p.get('area')):0;
  place=p.get('place')||'';year=p.get('year')||'';
  paint(false);
 }
 toggle.onclick=()=>{
  history.pushState(null,'',panel.hidden?'#map':location.pathname+location.search);
  restore();
 };
 $('#clear-map').onclick=()=>{place=year='';paint();years.focus({preventScroll:true})};
 years.onchange=()=>{year=years.value;paint()};
 window.addEventListener('hashchange',restore);
 restore();
})();
