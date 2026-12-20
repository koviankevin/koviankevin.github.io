(() => {
  const viewer=document.getElementById('photo-view')
  if (!viewer || !viewer.showModal) return
  const links=[...document.querySelectorAll('.travel-story .open-shot,.essay .open-shot')]
  const shots=links.filter((link,i)=>links.findIndex(a=>a.href===link.href)===i)
  if(!shots.length)return
  let origin
  const image=viewer.querySelector('img')
  const caption=viewer.querySelector('figcaption')
  const counter=viewer.querySelector('span')
  let current=0
  let leaving=false
  function closePhoto(){
    if(leaving)return
    if(history.state?.journalPhoto){leaving=true;history.back()}
    else viewer.close()
  }
  function restorePhoto(){
    leaving=false
    const saved=history.state?.journalPhoto
    if(saved && saved.url===location.href && shots[saved.index]){
      origin=shots[saved.index]
      show(saved.index)
    }else if(viewer.open){
      const top=history.state?.photoReturn
      viewer.close()
      if(Number.isFinite(top))requestAnimationFrame(()=>requestAnimationFrame(()=>{
        if(!viewer.open&&!history.state?.journalPhoto)window.scrollTo({top,behavior:'instant'})
      }))
    }
  }
  viewer.addEventListener('cancel',e=>{e.preventDefault();closePhoto()})
  window.addEventListener('popstate',restorePhoto)
  window.addEventListener('pageshow',restorePhoto)
  function show(n) {
    current=(n+shots.length)%shots.length
    const shot=shots[current]
    image.alt=shot.querySelector('img').alt
    image.src=shot.href
    caption.textContent=image.alt
    counter.textContent=(current+1)+' / '+shots.length
    const journalPhoto={index:current,url:location.href}
    if (!viewer.open){
      if(!history.state?.journalPhoto){
        history.replaceState({...history.state,photoReturn:window.scrollY},'',location.href)
        history.pushState({...history.state,journalPhoto},'',location.href)
      }
      viewer.showModal()
    }else history.replaceState({...history.state,journalPhoto},'',location.href)
  }
  links.forEach(shot=>{
    shot.setAttribute('aria-haspopup','dialog')
    shot.addEventListener('click',e=>{
      if(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      origin=shot
      show(shots.findIndex(a=>a.href===shot.href))
    })
  })
  viewer.querySelector('.photo-close').onclick=closePhoto
  viewer.querySelector('.photo-next').onclick=()=>show(current+1)
  viewer.querySelector('.photo-prev').onclick=()=>show(current-1)
  viewer.addEventListener('click',e=>{if(e.target===viewer)closePhoto()})
  viewer.addEventListener('keydown',e=>{
    if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
      e.preventDefault()
      show(current+(e.key==='ArrowLeft'?-1:1))
    }
  })
  viewer.addEventListener('close',()=>{if(viewer.open)return;origin?.focus({preventScroll:true});image.removeAttribute('src')})
  let start
  image.addEventListener('touchcancel',()=>{start=null})
  image.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
  image.addEventListener('touchmove',e=>{if(e.touches.length>1)start=null},{passive:true})
  image.addEventListener('touchend',e=>{
    if(!start || window.visualViewport?.scale>1) return
    const x=e.changedTouches[0].clientX-start.clientX
    const y=e.changedTouches[0].clientY-start.clientY
    start=null
    if(Math.abs(x)>50 && Math.abs(x)>1.5*Math.abs(y))show(current+(x<0?1:-1))
  },{passive:true})
})()
