(() => {
 const footer=document.querySelector('.site-footer');
 if(!footer)return;
 const end=footer.querySelector('.footer-end');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 footer.querySelectorAll('.footer-icon').forEach((icon,i)=>icon.style.setProperty('--icon-delay',(i*45)+'ms'));
 const reveal=()=>footer.classList.add('is-revealed');
 if(!('IntersectionObserver' in window)||reduced.matches){reveal();return}
 footer.classList.add('footer-motion-ready');
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting))reveal();
 },{threshold:1,rootMargin:'0px 0px 2px 0px'});
 observer.observe(end);
 // The shared footer plays its entrance once per page load, without flickering during navigation.
 reduced.addEventListener('change',()=>{if(reduced.matches)reveal()});
})();
