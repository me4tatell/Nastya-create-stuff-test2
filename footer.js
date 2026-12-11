(() => {
 const footer=document.querySelector('.site-footer');
 if(!footer)return;
 const art=footer.querySelector('.footer-art');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 footer.querySelectorAll('.footer-icon').forEach((icon,i)=>icon.style.setProperty('--icon-delay',(i*45)+'ms'));
 const reveal=()=>{footer.classList.add('is-revealed');observer?.disconnect()};
 let observer=null;
 if(!('IntersectionObserver' in window)||reduced.matches||!art){reveal();return}
 footer.classList.add('footer-motion-ready');
 observer=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting&&entry.intersectionRatio>=.22))reveal();
 },{threshold:.22,rootMargin:'0px 0px -36px 0px'});
 // Start when the dogs' own area enters the viewport, including on tall mobile footers.
 observer.observe(art);
 // The shared footer plays its entrance once per page load, without flickering during navigation.
 reduced.addEventListener('change',()=>{if(reduced.matches)reveal()});
})();
