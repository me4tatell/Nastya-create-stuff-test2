const READY_SETS=[['G1-1','H1'],['G4-2','H4'],['G6-1','H6'],['G5-1','H3'],['G2-3','H7'],['G3-1','H10']];
function missingPhoto(caption){return '<div class="photo-placeholder" role="img" aria-label="'+esc(caption)+'"><img src="assets/decor/decor-09.svg" alt="" aria-hidden="true"><span>'+esc(caption)+'</span></div>'}
function artHtml(p,hat='',mini=false){if(!p||p.type==='p')return missingPhoto(p?p.name:'Фотография');return '<div class="'+(mini?'mini-art':'product-art')+'"><canvas width="600" height="700" data-art-product="'+esc(p.id)+'" data-art-hat="'+esc(hat)+'" role="img" aria-label="'+esc(p.name+(hat?' + '+product(hat).name:''))+'">'+esc(p.name)+'</canvas></div>'}
function miniArt(p){return artHtml(p,'',true)}
function stub(p,caption){return p.id?artHtml(p):missingPhoto(caption||'Фотография')}
function setCard(g,h){const p=product(g),q=product(h),ok=available(g)&&available(h);return '<article class="card set-card">'+artHtml(p,h)+'<div class="card-copy"><h3>'+esc(p.name)+'<span class="card-hat">+ '+esc(q.name)+'</span></h3><div class="card-meta"><span class="card-price">'+money(p.price+q.price)+'</span><span class="stock-state">'+(ok?'В наличии':'Нет в наличии')+'</span></div><div class="actions"><button class="primary" onclick="addSet(\''+g+'\',\''+h+'\')" '+(ok?'':'disabled')+'>В корзину</button><button onclick="openFit(\''+g+'\',\''+h+'\')">В примерочную</button></div></div></article>'}
function home(){
 let hero=HERO_MARKUP;
 const parts=state.title.split(':');
 hero=hero.replace('<span class="hello">Знакомьтесь:</span>',parts.length>1?'<span class="hello">'+esc(parts.shift())+':</span>':'');
 hero=hero.replace('<span class="hero-name">Глюпики</span>','<span class="hero-name">'+esc(parts.join(':')||state.title)+'</span>');
 hero=hero.replace('ваши маленькие<br>керамические друзья',esc(state.intro));
 const rest=legacyHome();return hero+'<div class="page-content home-sections">'+rest.slice(rest.indexOf('<section class="section individuality">'))+'</div>';
}
function colorButtons(sp,co,where){return '<div class="swatches" role="group" aria-label="Цвет глюпика">'+DATA.species[sp].variants.map((v,i)=>'<button class="swatch '+(i===co?'active':'')+'" style="--swatch:'+v.swatch+'" aria-label="'+esc(v.colorName)+'" title="'+esc(v.colorName)+'" aria-pressed="'+(i===co)+'" onclick="setCatalogColor('+sp+','+i+',this)"></button>').join('')+'</div><p class="selected-color">'+esc(DATA.species[sp].variants[co].colorName)+'</p>'}
function setCatalogColor(sp,co,button){
 if(catalogColors[sp]===co)return;
 catalogColors[sp]=co;
 const card=button.closest('.card'),p=product('G'+(sp+1)+'-'+(co+1)),canvas=card.querySelector('canvas[data-art-product]');
 card.querySelectorAll('.swatch').forEach((el,i)=>{el.classList.toggle('active',i===co);el.setAttribute('aria-pressed',String(i===co))});
 card.querySelector('.selected-color').textContent=DATA.species[sp].variants[co].colorName;
 card.querySelector('.card-price').textContent=money(p.price);
 card.querySelector('.stock-state').textContent=available(p.id)?'В наличии':'Нет в наличии';
 const add=card.querySelector('.actions button');add.disabled=!available(p.id);
 add.setAttribute('onclick',"newBundle(['"+p.id+"']);render()");
 card.querySelector('.actions button+button').setAttribute('onclick',"openFit('"+p.id+"','')");
 canvas.dataset.artProduct=p.id;canvas.setAttribute('aria-label',p.name);
 window.ProductArt.update(canvas);
}
function catalog(){
 const order=[4,3,0,5,2,1];
 let cards='';
 if(tab==='sets')cards=READY_SETS.map(([g,h])=>setCard(g,h)).join('');
 else if(tab==='g')cards=order.map(sp=>{const co=catalogColors[sp],p=product('G'+(sp+1)+'-'+(co+1));return '<article class="card">'+artHtml(p)+'<div class="card-copy"><h3>'+esc(species[sp])+'</h3><div class="card-meta"><span class="card-price">'+money(p.price)+'</span><span class="stock-state">'+(available(p.id)?'В наличии':'Нет в наличии')+'</span></div><span class="no-hat-label">без шапочки</span>'+colorButtons(sp,co,'catalog')+'<div class="actions"><button class="primary" '+(available(p.id)?'':'disabled')+' onclick="newBundle([\''+p.id+'\']);render()">В корзину</button><button onclick="openFit(\''+p.id+'\',\'\')">В примерочную</button></div></div></article>'}).join('');
 else cards=state.products.filter(p=>p.type===tab).map(p=>'<article class="card">'+artHtml(p)+'<div class="card-copy"><h3>'+esc(p.name)+'</h3><div class="card-meta"><span class="card-price">'+money(p.price)+'</span><span class="stock-state">'+(available(p.id)?'В наличии':'Нет в наличии')+'</span></div><div class="actions"><button class="primary" '+(available(p.id)?'':'disabled')+' onclick="chooseTarget(\''+p.id+'\')">В корзину</button></div></div></article>').join('');
 return '<div class="catalog-page"><h1>Каталог</h1><p class="page-intro">Выбери готовые сочетания или посмотри глюпиков и шапочки отдельно</p><div class="toolbar" role="group" aria-label="Раздел каталога">'+[['sets','Готовые сочетания'],['g','Глюпики'],['h','Шапочки'],['p','Открытки']].map(([id,n])=>'<button class="chip '+(tab===id?'active':'')+'" aria-pressed="'+(tab===id)+'" onclick="tab=\''+id+'\';render()">'+n+'</button>').join('')+'</div>'+(tab==='h'?'<div class="catalog-note"><p>У тебя уже есть глюпик дома? Можешь выбрать ему обновку! Шапочка может сидеть с зазором, например из-за ушек, но держаться будет</p><b>любые три шапочки — 1000 ₽</b></div>':tab==='p'?'<p>Открытка маленькая — 7х5 см. С обратной стороны без линовки, пустая.</p>':'')+'<div class="grid catalog-grid '+(tab==='h'?'hat-catalog':'')+'">'+cards+'</div></div>';
}
function fitting(){return '<iframe id="fitting-frame" class="fitting-frame" src="fitting/index.html" title="Примерочная глюпиков" onload="syncFitFrame()"></iframe>'}
function cart(){return legacyCart()}
function cycleColor(direction){fit.co=(fit.co+direction+DATA.species[fit.sp].variants.length)%DATA.species[fit.sp].variants.length;fit.target=null;render()}
function fitFeedback(text){sendFit({type:'fit:feedback',text})}
function sendFit(data){const frame=document.getElementById('fitting-frame');if(frame&&frame.contentWindow)frame.contentWindow.postMessage(data,location.protocol==='file:'?'*':location.origin)}
function syncFitFrame(){
 const g=fitGlup(),h=product(fit.hat),target=fitTarget();
 if(!g)return;
 const disabled=target?(!h||!available(h.id)):(!available(g.id)||(h&&!available(h.id)));
 sendFit({type:'fit:state',look:{sp:fit.sp,co:fit.co,hatEngineId:h?h.engineId:'none'},target:target?state.bundles.indexOf(target)+1:null,price:target?(h?h.price:0):g.price+(h?h.price:0),glupPrice:g.price,hatPrice:h?h.price:0,glupName:g.name,hatName:h?h.name:'',disabled:!!disabled,hasHat:!!h,bundleCount:state.bundles.length});
}
function acceptLook(look){
 if(!look||!Number.isInteger(look.sp)||!DATA.species[look.sp]||!Number.isInteger(look.co)||!DATA.species[look.sp].variants[look.co])return false;
 const h=state.products.find(p=>p.type==='h'&&p.engineId===look.hatEngineId);
 if(look.hatEngineId!=='none'&&!h)return false;
 if(fit.sp!==look.sp||fit.co!==look.co)fit.target=null;
 fit.sp=look.sp;fit.co=look.co;fit.hat=h?h.id:'';return true;
}
window.addEventListener('message',event=>{
 const frame=document.getElementById('fitting-frame');
 if(!frame||event.source!==frame.contentWindow)return;
 if(location.protocol!=='file:'&&event.origin!==location.origin)return;
 const msg=event.data;if(!msg||typeof msg.type!=='string')return;
 if(msg.type==='fit:ready')syncFitFrame();
 if(msg.type==='fit:height'&&Number.isFinite(msg.height))frame.style.height=Math.max(500,Math.min(8000,Math.ceil(msg.height)))+'px';
 if(msg.type==='fit:look'&&acceptLook(msg.look))syncFitFrame();
 if(msg.type==='fit:add'&&acceptLook(msg.look))addFitting();
 if(msg.type==='fit:new'&&acceptLook(msg.look))startNewFitSet();
 if(msg.type==='fit:cart')go('cart');
});
let modalReturnFocus=null;
function showModal(body){
 modalReturnFocus=document.activeElement;
 const modal=$('#modal');modal.hidden=false;
 modal.innerHTML='<div class="modalbody" role="dialog" aria-modal="true" tabindex="-1"><div class="modal-close"><button aria-label="Закрыть окно" onclick="closeModal()">×</button></div>'+body+'</div>';
 document.body.classList.add('modal-open');
 const close=modal.querySelector('button');if(close)close.focus();
 if(window.ProductArt)window.ProductArt.mount(modal);
}
function closeModal(){const modal=$('#modal');modal.hidden=true;document.body.classList.remove('modal-open');if(modalReturnFocus&&modalReturnFocus.isConnected)modalReturnFocus.focus();modalReturnFocus=null}
document.addEventListener('keydown',e=>{
 if(e.key!=='Tab'||$('#modal').hidden)return;
 const list=[...$('#modal').querySelectorAll('button:not(:disabled),a[href],input,select,textarea,[tabindex="0"]')];
 if(!list.length)return;
 if(e.shiftKey&&document.activeElement===list[0]){e.preventDefault();list[list.length-1].focus()}
 else if(!e.shiftKey&&document.activeElement===list[list.length-1]){e.preventDefault();list[0].focus()}
});
function postcardPicker(bid){showModal('<h2>Выберите открытку</h2><div class="postcard-picker">'+state.products.filter(p=>p.type==='p').map(p=>'<button class="postcard-choice" aria-label="'+esc(p.name)+'" '+(available(p.id)?'':'disabled')+' onclick="attach(\''+p.id+'\','+bid+')">'+missingPhoto(p.name)+'<span>'+esc(p.name)+'</span></button>').join('')+'</div>')}
function render(){
 const route=location.hash.slice(1)||'home',routes={home,catalog,fit:fitting,cart,info,about:aboutSection,admin};
 if(route==='fit'&&document.getElementById('fitting-frame')){save();syncFitFrame();return}
 let page=(routes[route]||home)();if(route==='about')page=page.replace('<h2>А почему «глюпики»?</h2>','<h1>А почему «глюпики»?</h1>');
 $('#app').innerHTML=route==='home'?banner()+page:'<div class="page-content '+(route==='fit'?'fit-page-content':'')+'">'+banner()+page+'</div>';
 document.body.dataset.route=route;
 document.querySelectorAll('.navigation a,.footer-links a').forEach(a=>{const current=a.getAttribute('href')==='#'+route;a.classList.toggle('current',current);a.classList.toggle('is-current',current);if(current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 save();if(window.ProductArt)window.ProductArt.mount();
}
const menuButton=document.querySelector('.menu-toggle'),menu=document.querySelector('.navigation');
function setMenu(open){menuButton.setAttribute('aria-expanded',String(open));menu.classList.toggle('is-open',open)}
menuButton.addEventListener('click',()=>setMenu(menuButton.getAttribute('aria-expanded')!=='true'));
document.addEventListener('click',event=>{if(!event.target.closest('.site-header'))setMenu(false)});
menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
document.addEventListener('keydown',event=>{if(event.key==='Escape')setMenu(false)});
window.addEventListener('message',event=>{
 const frame=document.getElementById('hero-characters');
 if(!frame||event.source!==frame.contentWindow||event.data?.type!=='hero:ready')return;
 if(location.protocol!=='file:'&&event.origin!==location.origin)return;
 const chips=[...document.querySelectorAll('.hero-chip')];
 if(chips.some(chip=>chip.classList.contains('is-revealed')))return;
 for(let i=chips.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[chips[i],chips[j]]=[chips[j],chips[i]];}
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 chips.forEach((chip,i)=>{
  const text=chip.textContent;
  const delay=reduced?0:Math.floor(i/2)*120+(i%2)*35;
  chip.setAttribute('aria-label',text);
  const letters=document.createElement('span');letters.className='chip-copy';letters.setAttribute('aria-hidden','true');
  const reserve=document.createElement('span');reserve.className='chip-copy-reserve';reserve.textContent=text;
  const typed=document.createElement('span');typed.className='chip-copy-text';
  letters.append(reserve,typed);
  const characters=Array.from(text);
  if(reduced)typed.textContent=text;
  else {
   const started=performance.now()+delay;
   const tick=()=>{
    if(!chip.isConnected)return;
    const elapsed=performance.now()-started;
    typed.textContent=characters.slice(0,Math.max(0,Math.floor(elapsed/14)+1)).join('');
    if(elapsed< characters.length*14)requestAnimationFrame(tick);
    else typed.textContent=text;
   };
   requestAnimationFrame(tick);
  }
  chip.replaceChildren(letters);chip.style.transitionDelay=delay+'ms';chip.classList.add('is-revealed');
 });
});
if(!window.__SHOP_TEST__)render();
