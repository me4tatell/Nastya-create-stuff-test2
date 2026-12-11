/* These image records can later be supplied by the admin catalogue. No backend required. */
window.HOME_GALLERY = window.HOME_GALLERY || {
 autoplay: false,
 interval: 8000,
 images: [
  {src:'assets/photos/glupik-in-hand.webp',srcset:'assets/photos/glupik-in-hand-700.webp 700w, assets/photos/glupik-in-hand.webp 1200w',width:1200,height:814,alt:'Глюпик в синей шапочке и глюпик-собачка на ладони'},
  {src:'assets/photos/glupik-photo-holder.webp',srcset:'assets/photos/glupik-photo-holder-700.webp 700w, assets/photos/glupik-photo-holder.webp 1200w',width:1200,height:756,alt:'Глюпики: собачка с держателем для фотографии и питомец в синей шапочке'},
  {src:'assets/photos/glupik-packaging.webp',srcset:'assets/photos/glupik-packaging-800.webp 800w, assets/photos/glupik-packaging.webp 1400w',width:1400,height:1035,alt:'Глюпик с шапочкой в своей коробочке, письмо и держатель для фотографии'}
 ]
};
(()=>{
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const key=set=>set.join('|');
 function createRotation(pool,visible,random=Math.random){
  const unique=[...new Map(pool.map(set=>[key(set),set])).values()];
  let shown=visible.slice(),bag=[],lastSlot=-1;
  const shuffle=arr=>{for(let i=arr.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr};
  return {next(){
   const hidden=unique.filter(set=>!shown.some(s=>key(s)===key(set)));
   if(!hidden.length||!shown.length)return null;
   let eligible=bag.filter(set=>hidden.some(s=>key(s)===key(set)));
   if(!eligible.length){bag=shuffle(hidden.slice());eligible=bag.slice()}
   const next=eligible[0];bag=bag.filter(set=>key(set)!==key(next));
   const slots=shown.map((_,i)=>i).filter(i=>shown.length===1||i!==lastSlot);
   const slot=slots[Math.floor(random()*slots.length)];
   return {slot,set:next,commit(){shown[slot]=next;lastSlot=slot}};
  },get visible(){return shown.slice()}};
 }
 function arrow(right){return `<svg viewBox="0 0 40 40" aria-hidden="true" class="pencil-arrow${right?' is-right':''}"><path d="M26 7.5C22 12 16 15 12 20c4.5 4 9 8 14 12.5"/><path class="pencil-echo" d="M27.5 8.5 14 20.5 25 31"/></svg>`}
 function photoMarkup(){
  const images=window.HOME_GALLERY.images;if(!images.length)return '';
  const first=images[0];return `<figure class="hand-photo home-gallery" role="group" aria-roledescription="карусель" aria-label="Фотографии глюпиков"><img class="gallery-image" src="${escape(first.src)}" srcset="${escape(first.srcset||'')}" sizes="(max-width:1100px) 100vw, 46vw" width="${first.width}" height="${first.height}" alt="${escape(first.alt)}" loading="lazy" decoding="async">${images.length>1?`<div class="gallery-controls"><button class="gallery-arrow gallery-prev" type="button" aria-label="Предыдущее фото">${arrow(false)}</button><button class="gallery-arrow gallery-next" type="button" aria-label="Следующее фото">${arrow(true)}</button><div class="gallery-dots" role="group" aria-label="Выбрать фотографию">${images.map((_,i)=>`<button type="button" aria-label="Фото ${i+1} из ${images.length}" aria-pressed="${i===0}" data-slide="${i}"><svg viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(${i*47-12}deg)"><path d="M20.7 10.1c1.6 5.3-1.6 10-7.1 10.5C7.2 21.3 2.4 17.4 3.2 11.6 3.8 6.7 7.1 2.6 12 3.2c4.1.5 7.4 2.3 8.7 6.9Z"/></svg></button>`).join('')}</div></div><span class="sr-only gallery-announcement" aria-live="polite" aria-atomic="true">Фото 1 из ${images.length}</span>`:''}</figure>`;
 }
 let cleanup=()=>{};
 function dispose(){cleanup();cleanup=()=>{}}
 function mount(){
  dispose();const jobs=[];cleanup=()=>jobs.splice(0).forEach(stop=>stop());
  const gallery=document.querySelector('.home-gallery');
  if(gallery){
   const config=window.HOME_GALLERY,images=config.images;let index=0,desired=0,request=0,stopped=false,current=gallery.querySelector('.gallery-image');
   const show=async target=>{
    target=(target+images.length)%images.length;desired=target;const token=++request;if(target===index)return;
    const item=images[target],image=new Image();
    image.className='gallery-image';image.alt=item.alt;image.width=item.width;image.height=item.height;image.decoding='async';image.sizes='(max-width:1100px) 100vw, 46vw';
    image.srcset=item.srcset||'';image.src=item.src;
    try{await image.decode()}catch{return}
    if(stopped||request!==token||!gallery.isConnected)return;
    const old=current;current=image;gallery.insertBefore(image,old.nextSibling);
    index=target;gallery.querySelectorAll('[data-slide]').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    gallery.querySelector('.gallery-announcement').textContent=`Фото ${index+1} из ${images.length}`;
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&image.animate){const a=image.animate([{opacity:0},{opacity:1}],{duration:280,easing:'ease-out'});a.finished.catch(()=>{}).finally(()=>old.remove())}else old.remove();
   };
   const prev=()=>show(desired-1),next=()=>show(desired+1);
   gallery.querySelector('.gallery-prev')?.addEventListener('click',prev);gallery.querySelector('.gallery-next')?.addEventListener('click',next);
   gallery.querySelectorAll('[data-slide]').forEach(button=>button.addEventListener('click',()=>show(+button.dataset.slide)));
   const keyboard=event=>{if(event.key==='ArrowLeft'){event.preventDefault();prev()}if(event.key==='ArrowRight'){event.preventDefault();next()}};
   gallery.addEventListener('keydown',keyboard);
   // Autoplay remains available in code, but is deliberately disabled in HOME_GALLERY.
   const autoplay=config.autoplay&&images.length>1?setInterval(()=>{if(!document.hidden&&!gallery.contains(document.activeElement))next()},config.interval):0;
   jobs.push(()=>{stopped=true;request++;clearInterval(autoplay);gallery.removeEventListener('keydown',keyboard)});
  }
  const grid=document.querySelector('.home-sections .ready-sets');
  if(!grid||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const cards=()=>[...grid.querySelectorAll(':scope > .set-card:not([data-preparing])')];
  const shown=cards().map(card=>card.dataset.readyKey.split('|')),rotation=createRotation(READY_SETS,shown);
  let timer=0,stopped=false,visible=false,prepared=null,currentAnimation=null;
  const schedule=()=>{clearTimeout(timer);if(!stopped)timer=setTimeout(tick,14000+Math.floor(Math.random()*6000))};
  const intersecting=new Set();
  const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting)intersecting.add(e.target);else intersecting.delete(e.target)});visible=intersecting.size>0},{threshold:.2});
  // Observe the card area, not the extra destination panels below it.
  const observed=cards();observed.forEach(card=>observer.observe(card));
  const tick=async()=>{
   if(stopped||!grid.isConnected)return;
   if(document.hidden||!visible||document.body.classList.contains('modal-open')||grid.contains(document.activeElement)||(matchMedia('(hover: hover)').matches&&grid.matches(':hover'))){schedule();return}
   const replacement=rotation.next();if(!replacement){schedule();return}
   const old=cards()[replacement.slot];if(!old){schedule();return}
   const template=document.createElement('template');template.innerHTML=setCard(...replacement.set);prepared=template.content.firstElementChild;
   prepared.dataset.preparing='';prepared.inert=true;prepared.setAttribute('aria-hidden','true');prepared.style.cssText='position:absolute;left:-10000px;top:0;width:'+old.getBoundingClientRect().width+'px;visibility:hidden';grid.append(prepared);
   try{await window.ProductArt.update(prepared.querySelector('canvas'));
    if(stopped||!old.isConnected||!prepared)return;
    if(!prepared.querySelector('canvas').classList.contains('art-ready')){prepared.remove();prepared=null;schedule();return}
    currentAnimation=old.animate([{opacity:1},{opacity:0}],{duration:420,easing:'ease-in',fill:'forwards'});await currentAnimation.finished;
    if(stopped||!old.isConnected||!prepared)return;
    const next=prepared;prepared=null;next.removeAttribute('style');next.removeAttribute('data-preparing');next.inert=false;next.removeAttribute('aria-hidden');old.replaceWith(next);observer.unobserve(old);intersecting.delete(old);observer.observe(next);replacement.commit();
    currentAnimation=next.animate([{opacity:0},{opacity:1}],{duration:520,easing:'ease-out'});await currentAnimation.finished;
   }catch{/* Navigation may cancel an in-progress fade. */}
   finally{prepared?.remove();prepared=null;if(old.isConnected)currentAnimation?.cancel();schedule()}
  };
  jobs.push(()=>{stopped=true;clearTimeout(timer);observer.disconnect();currentAnimation?.cancel();prepared?.remove();prepared=null});schedule();
 }
 window.HomeFeatures={createRotation,photoMarkup,arrow,mount,dispose};
})();
