/* Isolated demo: never reads or writes the storefront's storage or cart. */
(()=>{
 'use strict';
 const M=AdminCatalog,source=M.copy(window.GLUPIKI_DATA),$=s=>document.querySelector(s);
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const money=n=>Number(n).toLocaleString('ru-RU')+' ₽';
 const paths={grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',dog:'M5 8 2 6 3 3l5 2h8l5-2 1 3-3 2v10a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3Z M9 11v1m6-1v1m-4 4h2',hat:'m4 18 8-15 8 15M2 18q10 6 20 0M8 11l8 3',box:'m3 7 9-5 9 5v10l-9 5-9-5Zm0 0 9 5 9-5m-9 5v10M7 5l10 5',card:'M3 4h18v16H3z M15 7v4h3V7Zm-9 7h6m-6 3h4',search:'m21 21-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',plus:'M12 5v14M5 12h14',arrow:'m9 5-7 7 7 7M2 12h19'};
 const icon=name=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]||paths.box}"/></svg>`;
 let model,storageFailed=false;try{model=M.restore(localStorage.getItem(M.key),source)}catch{model=M.seed(source);storageFailed=true}
 let section='overview',filterStatus='all',search='',sort='default',draft=null,snapshot='',previewHat='H1',previewBody='G1-1',pending=false,renderTimer;
 let artProducts=[];
 window.product=id=>artProducts.find(p=>p.id===id);
 function updateArtData(items=model.items){
  const species=[],hats=[];artProducts=[];
  items.forEach(item=>{
   if(item.type==='g'){
    const base=source.species[item.sourceSp],v=M.copy(base.variants[item.sourceCo]);v.file=item.file;v.id=item.id+'@'+item.file;v.crown=[item.crownX*25,item.crownY*25];
    const sp=species.push({...base,variants:[v]})-1;artProducts.push({...item,sp,co:0});
   }else if(item.type==='h'){
    const h=M.copy(source.hats.find(h=>h.id===item.engineId));h.file=item.file;h.id=item.id+'@'+item.file;h.scale=item.hatScale/100;h.anchor=[item.anchorX/100*h.size[0],item.anchorY/100*h.size[1]];hats.push(h);artProducts.push({...item,engineId:h.id});
   }
  });window.GLUPIKI_DATA={species,hats};
 }
 function workingItems(){return draft?[...model.items.filter(p=>p.id!==draft.id),draft]:model.items}
 function filepath(p){const dir=p.type==='g'?'fitting/глюпики/':p.type==='h'?'fitting/шапки/':'assets/photos/';return dir+encodeURIComponent(p.file)}
 function fileLabel(p){return p.type==='g'?'fitting/глюпики/':p.type==='h'?'fitting/шапки/':'assets/photos/'}
 function art(p,hat='',big=false){
  if(p.type==='p')return p.file?`<img src="${escape(filepath(p))}" alt="${escape(p.name)}">`:(big?`<div class="postcard">${icon('card')}</div>`:icon('card'));
  const body=p.type==='set'?p.body:p.id,h=p.type==='set'?p.hat:hat;
  return `<canvas width="600" height="650" data-art-product="${escape(body)}" data-art-hat="${escape(h)}" role="img" aria-label="${escape(p.name)}"></canvas>`;
 }
 const statusLabel=s=>({published:'Опубликован',draft:'Черновик',archived:'В архиве'}[s]);
 const badge=s=>`<span class="badge ${s==='published'?'':s}">${statusLabel(s)}</span>`;
 function notify(text){const n=$('#notification');n.textContent=text;n.classList.add('visible');clearTimeout(renderTimer);renderTimer=setTimeout(()=>n.classList.remove('visible'),3500)}
 function persist(text){
  model.activity.unshift({text,time:Date.now()});model.activity=model.activity.slice(0,20);
  try{localStorage.setItem(M.key,JSON.stringify(model));storageFailed=false;return true}catch{storageFailed=true;notify('Браузер не разрешил сохранение. Правки останутся только до закрытия страницы.');return false}
 }
 function ask(title,text,yes='Подтвердить'){
  return new Promise(resolve=>{const d=$('#confirm-dialog');$('#confirm-title').textContent=title;$('#confirm-text').textContent=text;d.querySelector('[value="confirm"]').textContent=yes;d.addEventListener('close',()=>resolve(d.returnValue==='confirm'),{once:true});d.showModal()});
 }
 function dirty(){return draft&&(!model.items.some(p=>p.id===draft.id)||JSON.stringify(draft)!==snapshot)}
 async function leave(){if(pending)return false;return !dirty()||await ask('Есть несохранённые изменения','Если уйти, изменения в этой карточке не сохранятся.','Уйти без сохранения')}
 function nav(){
  $('#navigation').innerHTML=`<button class="nav-button ${section==='overview'?'active':''}" data-nav="overview">${icon('grid')}Обзор</button><span class="nav-label">Каталог</span>`+
   [['all','Все товары','box'],['g','Глюпики','dog'],['h','Шапочки','hat'],['set','Готовые наборы','box'],['p','Открытки','card']].map(([id,name,i])=>`<button class="nav-button ${section===id?'active':''}" data-nav="${id}">${icon(i)}${name}<span class="count">${model.items.filter(p=>(id==='all'||p.type===id)&&p.status!=='archived').length}</span></button>`).join('');
  $('#navigation').querySelectorAll('[data-nav]').forEach(b=>b.onclick=async()=>{if(!await leave())return;draft=null;section=b.dataset.nav;search='';filterStatus='all';render();window.scrollTo(0,0)});
 }
 function header(title,desc,action=true){return `<header class="page-header"><div><div class="eyebrow">Мастерская / ${section==='overview'?'Обзор':'Каталог'}</div><h1>${title}</h1><p>${desc}</p></div>${action?`<button class="button primary" data-action="add">${icon('plus')}Добавить товар</button>`:''}</header>`}
 function overview(){
  const items=model.items,live=items.filter(p=>p.status==='published').length,drafts=items.filter(p=>p.status==='draft').length,zero=items.filter(p=>p.type!=='set'&&p.status==='published'&&M.stock(p,items)===0).length;
  return header('Всё в мастерской','Товары, сочетания и небольшие дела перед публикацией.')+`<div class="stats"><div class="stat">Всего позиций<strong>${items.filter(p=>p.status!=='archived').length}</strong><small>включая варианты цветов и наборы</small></div><div class="stat">Опубликовано<strong>${live}</strong><small>в тестовом каталоге</small></div><div class="stat">Черновики<strong>${drafts}</strong><small>можно спокойно доработать</small></div><div class="stat">Закончились<strong>${zero}</strong><small>проверь остатки</small></div></div><div class="overview-grid"><section class="panel"><div class="section-title"><h2>Попробуй на настоящих глюпиках</h2>${icon('dog')}</div><p class="muted">Все фигурки и шапочки взяты из текущей сборки сайта.</p><ul class="checklist"><li><span>01</span><div><b>Открой карточку товара</b><small>Измени название, цену или количество.</small></div></li><li><span>02</span><div><b>Проверь посадку шапочки</b><small>Размер и точку крепления можно настроить с предпросмотром.</small></div></li><li><span>03</span><div><b>Собери готовый набор</b><small>Выбери глюпика и шапочку. Цена сложится из двух товаров.</small></div></li></ul><button class="button lilac" style="margin-top:22px" data-nav-main="g">Открыть глюпиков →</button></section><section class="panel"><h2>Последние изменения</h2>${model.activity.length?model.activity.slice(0,5).map(a=>`<div class="activity"><p>${escape(a.text)}</p><small>${new Date(a.time).toLocaleString('ru-RU',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}</small></div>`).join(''):'<div class="empty"><p>Пока всё как было</p><p>Здесь появятся твои сохранённые правки.</p></div>'}</section></div><div class="notice"><b>Это отдельный тестовый каталог.</b><p>У него нет базы данных, регистрации и настоящей публикации. Изменения не попадут в магазин и не затронут корзину. Фотографии связаны с существующими файлами.</p></div>`;
 }
 function selectedItems(){let items=model.items.filter(p=>(section==='all'||p.type===section)&&(filterStatus==='all'?p.status!=='archived':p.status===filterStatus));const q=search.toLocaleLowerCase('ru').trim();if(q)items=items.filter(p=>[p.name,p.colorName,p.id].join(' ').toLocaleLowerCase('ru').includes(q));if(sort==='name')items.sort((a,b)=>a.name.localeCompare(b.name,'ru'));if(sort==='price')items.sort((a,b)=>M.price(a,model.items)-M.price(b,model.items));return items}
 function rows(items){return items.map(p=>`<tr data-edit="${escape(p.id)}"><td><div class="product-cell"><div class="mini-picture ${p.type==='p'&&!p.file?'placeholder':''}">${art(p)}</div><div><strong>${escape(p.name)}</strong><small>${escape(p.type==='g'?p.colorName:M.types[p.type])} · ${escape(p.id)}</small></div></div></td><td>${badge(p.status)}</td><td><b>${money(M.price(p,model.items))}</b></td><td class="${M.stock(p,model.items)===0?'zero':''}">${M.stock(p,model.items)} шт.${p.type==='set'?'<br><small>по составу набора</small>':''}</td><td><button class="row-edit" aria-label="Редактировать ${escape(p.name)}">↗</button></td></tr>`).join('')}
 function table(){const items=selectedItems();return `<div class="table-scroll"><table><thead><tr><th>Товар</th><th>Статус</th><th>Цена</th><th>Наличие</th><th></th></tr></thead><tbody>${rows(items)}</tbody></table>${items.length?'':'<div class="empty"><h2>Ничего не нашлось</h2><p>Попробуй другое название или статус.</p></div>'}</div><div class="table-footer"><span>Найдено позиций: ${items.length}</span><span>Нажми на товар, чтобы открыть редактор</span></div>`}
 function listing(){const title={all:'Все товары',g:'Глюпики',h:'Шапочки',set:'Готовые наборы',p:'Открытки'}[section];return header(title,section==='set'?'Сочетания из существующих товаров. Их остатки связаны с составом.':section==='g'?'Каждый цвет — отдельная позиция со своим фото и остатком.':section==='p'?'Для открыток пока нет фотографий: они сохранены черновиками.':'Фото, цены и наличие — в одном месте.')+`<div class="toolbar"><div class="search">${icon('search')}<input id="search" type="search" value="${escape(search)}" aria-label="Найти товар" placeholder="Найти по названию, цвету или коду"></div><select id="status-filter" aria-label="Фильтр по статусу">${[['all','Все активные'],['published','Опубликованные'],['draft','Черновики'],['archived','Архив']].map(([v,n])=>`<option value="${v}" ${v===filterStatus?'selected':''}>${n}</option>`).join('')}</select><select id="sort" aria-label="Сортировка">${[['default','По порядку'],['name','По названию'],['price','По цене']].map(([v,n])=>`<option value="${v}" ${v===sort?'selected':''}>${n}</option>`).join('')}</select></div><div id="table-area">${table()}</div>`}
 function options(type,selected,none=false){return (none?'<option value="">Без шапочки</option>':'')+model.items.filter(p=>p.type===type&&p.status!=='archived').map(p=>`<option value="${escape(p.id)}" ${p.id===selected?'selected':''}>${escape(p.name+(p.colorName?' · '+p.colorName:''))}</option>`).join('')}
 function field(label,name,value,type='text',extra=''){return `<label class="field"><span>${label}</span><input name="${name}" type="${type}" value="${escape(value)}" ${extra}></label>`}
 function range(label,name,value,min,max,step=1){return `<label class="field"><span class="range-label"><span>${label}</span><output data-output="${name}">${Number(value).toFixed(1)}%</output></span><input name="${name}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`}
 function editor(){const p=draft,isSet=p.type==='set';return `<a class="back" href="#" id="back">${icon('arrow')}Назад к списку</a><header class="page-header editor-header"><div><div class="eyebrow">Каталог / ${M.types[p.type]} / ${escape(p.id)}</div><h1>${model.items.some(x=>x.id===p.id)?'Карточка товара':'Новый товар'}</h1><div class="badge-row"><span id="editor-badge">${badge(p.status)}</span><span id="save-state" class="saved">${dirty()?'Есть несохранённые изменения':'Все изменения сохранены в демо'}</span></div></div><div class="header-actions"><button class="button" id="save-draft">Сохранить черновик</button><button class="button primary" id="publish">Опубликовать в демо</button></div></header><div class="editor-layout"><form class="editor-form" id="editor-form"><section class="panel"><h2>Основное</h2>${field('Название','name',p.name,'text','required maxlength="150"')}${p.type==='g'?`<div class="form-grid">${field('Название цвета','colorName',p.colorName)}${field('Цвет на переключателе','swatch',p.swatch,'color')}</div>`:''}<label class="field"><span>Описание</span><textarea name="description" maxlength="2000">${escape(p.description)}</textarea></label><div class="form-grid">${field('Цена, ₽','price',p.price,'number',`min="0" max="1000000" step="1" required ${isSet&&p.autoPrice?'readonly':''}`)}${isSet?`<div class="field"><span>Доступно наборов</span><input id="set-stock" value="${M.stock(p,workingItems())}" readonly><small>По остаткам фигурки и шапочки.</small></div>`:field('Количество, шт.','stock',p.stock,'number','min="0" max="100000" step="1" required')}</div>${isSet?'<label class="checkbox-line"><input name="autoPrice" type="checkbox" '+(p.autoPrice?'checked':'')+'>Считать цену из товаров в наборе</label>':''}</section>${isSet?`<section class="panel"><h2>Состав набора</h2><label class="field"><span>Глюпик</span><select name="body">${options('g',p.body)}</select></label><label class="field"><span>Шапочка</span><select name="hat">${options('h',p.hat)}</select></label><div class="notice" style="margin-bottom:0">Держатель для фото, коробочка и письмо включены. Отдельный остаток набора не задаётся.</div></section>`:`<section class="panel"><h2>Фотография</h2><p>Используем существующий файл. Загрузка новых файлов появится после подключения хранилища.</p><label class="field"><span>Имя файла</span><input class="file-field" name="file" value="${escape(p.file)}" placeholder="имя-файла.webp" list="asset-options"><datalist id="asset-options">${assetNames(p).map(f=>`<option value="${escape(f)}">`).join('')}</datalist><small class="file-hint">Папка: ${fileLabel(p)}<br>${p.type==='p'?'Можно оставить пустым и сохранить черновик.':'Фон должен быть прозрачным. Размер и посадку проверяй справа.'}</small></label><button class="text-button" type="button" id="restore-file" style="margin-top:13px">Вернуть исходное фото</button></section>${p.type==='g'?`<section class="panel"><h2>Посадка шапочки</h2><p>Где на исходной картинке находится точка крепления. Меняй понемногу и проверяй результат справа.</p>${range('По горизонтали','crownX',p.crownX,0,100,.1)}${range('По вертикали','crownY',p.crownY,0,100,.1)}<button type="button" class="text-button" id="reset-fit" style="margin-top:16px">Вернуть исходную посадку</button></section>`:p.type==='h'?`<section class="panel"><h2>Посадка на глюпике</h2><p>Масштаб шапочки и место, которым она крепится к фигурке.</p>${range('Размер шапочки','hatScale',p.hatScale,20,140,.1)}${range('Крепление по горизонтали','anchorX',p.anchorX,0,100,.1)}${range('Крепление по вертикали','anchorY',p.anchorY,0,100,.1)}<button type="button" class="text-button" id="reset-fit" style="margin-top:16px">Вернуть исходную посадку</button></section>`:''}`}
 <div id="editor-error" class="error" role="alert"></div><div class="editor-footer"><button type="button" class="text-button" id="duplicate">Создать копию</button>${model.items.some(x=>x.id===p.id)?`<button type="button" class="text-button ${p.status==='archived'?'':'danger'}" id="archive">${p.status==='archived'?'Вернуть в черновики':'Убрать в архив'}</button>`:''}</div></form><aside class="preview-column"><div class="preview-heading"><h2>Предпросмотр</h2><span>Тестовая карточка</span></div><div id="preview"></div><div class="preview-controls">${p.type==='g'?`<label class="field"><span>Примерить шапочку</span><select id="preview-hat">${options('h',previewHat,true)}</select></label>`:p.type==='h'?`<label class="field"><span>Проверить на глюпике</span><select id="preview-body">${options('g',previewBody)}</select></label>`:''}${range('Масштаб в карточке','displayScale',p.displayScale,60,120)}<p class="muted" style="font-size:11px;margin-top:12px">Эти настройки пока действуют только в предпросмотре админки.</p></div></aside></div>`}
 function assetNames(p){if(p.type==='g')return [...new Set(source.species.flatMap(s=>s.variants.map(v=>v.file)))];if(p.type==='h')return source.hats.filter(h=>!h.isNone).map(h=>h.file);return ['glupik-in-hand.webp','glupik-photo-holder.webp','glupik-packaging.webp']}
 function sourceControls(){
  if(!['g','h'].includes(draft.type))return;
  const label=document.createElement('label');label.className='field';
  const choices=draft.type==='g'?source.species.flatMap((s,sp)=>s.variants.map((v,co)=>({id:sp+':'+co,name:s.name+' · '+v.colorName}))):source.hats.filter(h=>!h.isNone).map(h=>({id:h.id,name:h.name}));
  const selected=draft.type==='g'?draft.sourceSp+':'+draft.sourceCo:draft.engineId;
  label.innerHTML='<span>Взять изображение и посадку за основу</span><select id="image-source">'+choices.map(c=>`<option value="${escape(c.id)}" ${c.id===selected?'selected':''}>${escape(c.name)}</option>`).join('')+'</select><small>Выбери другую фигурку или шапочку из существующей коллекции. Её файл и точки крепления подставятся вместе.</small>';
  $('[name="file"]').closest('.field').before(label);
  $('#image-source').onchange=e=>{
   if(draft.type==='g'){const [sp,co]=e.target.value.split(':').map(Number),s=source.species[sp],v=s.variants[co];Object.assign(draft,{sourceSp:sp,sourceCo:co,file:v.file,crownX:v.crown[0]/25,crownY:v.crown[1]/25,colorName:v.colorName,swatch:v.swatch});if(!draft.name)draft.name=s.name}
   else{const h=source.hats.find(h=>h.id===e.target.value);Object.assign(draft,{engineId:h.id,file:h.file,hatScale:h.scale*100,anchorX:h.anchor[0]/h.size[0]*100,anchorY:h.anchor[1]/h.size[1]*100});if(!draft.name)draft.name='Шапочка '+h.name.toLowerCase()}
   render();
  };
 }
 function preview(){
  const p=draft,items=workingItems();updateArtData(items);
  const shown=p.type==='h'?items.find(x=>x.id===previewBody):p,hat=p.type==='h'?p.id:p.type==='g'?previewHat:'';
  $('#preview').innerHTML=`<div class="preview-stage" style="background:${p.type==='h'?'#e2edc8':p.type==='set'?'#e1edf0':p.type==='p'?'#f6e2ce':'#eadcf6'}"><div class="art-wrap" style="--preview-scale:${p.displayScale/100}">${shown?art(shown,hat,true):''}</div>${p.type==='p'&&!p.file?'<span class="preview-note">Пока без фотографии</span>':''}</div><div class="preview-copy"><h3>${escape(p.name||'Название товара')}</h3><small>${escape(p.colorName||M.types[p.type])}</small><div class="price">${money(M.price(p,items))}</div><small>${M.stock(p,items)>0?'В наличии: '+M.stock(p,items)+' шт.':'Нет в наличии'}</small><span class="button lilac" aria-hidden="true">В корзину</span></div>`;
  ProductArt.mount($('#preview'));
 }
 function refreshState(){const dirtyNow=dirty();$('#save-state').className=dirtyNow?'unsaved':'saved';$('#save-state').textContent=dirtyNow?'Есть несохранённые изменения':'Все изменения сохранены в демо';if(draft.type==='set'){$('[name="price"]').readOnly=draft.autoPrice;$('[name="price"]').value=M.price(draft,workingItems());$('#set-stock').value=M.stock(draft,workingItems())}}
 function readInput(el){const key=el.name;if(!key)return;if(el.type==='checkbox')draft[key]=el.checked;else if(el.type==='number'||el.type==='range')draft[key]=el.value===''?NaN:Number(el.value);else draft[key]=el.value;const output=document.querySelector(`[data-output="${key}"]`);if(output)output.textContent=Number(draft[key]).toFixed(1)+'%';refreshState();preview()}
 function bindTable(){document.querySelectorAll('[data-edit]').forEach(row=>{row.onclick=()=>open(row.dataset.edit)})}
 function newId(type){return type.toUpperCase()+'-'+(crypto.randomUUID?.()||Date.now().toString(36)).slice(0,8)}
 function open(id){draft=M.copy(model.items.find(p=>p.id===id));snapshot=JSON.stringify(draft);if(draft.type==='g'&&!model.items.some(p=>p.id===previewHat))previewHat='H1';render();window.scrollTo(0,0)}
 function fresh(type){const base=M.copy(model.items.find(p=>p.type===type));base.id=newId(type);base.name='';base.status='draft';if(type!=='set')base.stock=0;draft=base;snapshot=JSON.stringify(draft);render();window.scrollTo(0,0);$('[name="name"]').focus()}
 function add(){if(['g','h','p','set'].includes(section)){fresh(section);return}$('#workspace').innerHTML=header('Что добавим?','Выбери тип позиции. Картинку и остальные параметры настроим в карточке.',false)+`<div class="type-picker">${[['g','dog','Фигурка и её цвет'],['h','hat','Аксессуар для примерочной'],['set','box','Сочетание из двух товаров'],['p','card','Дополнение к заказу']].map(([type,i,text])=>`<button type="button" data-new="${type}">${icon(i)}<strong>${M.types[type]}</strong><small>${text}</small></button>`).join('')}</div>`;document.querySelectorAll('[data-new]').forEach(b=>b.onclick=()=>fresh(b.dataset.new))}
 async function commit(status){
  if(pending)return;const next=M.copy(draft);next.name=next.name.trim();next.status=status;if(next.type==='set'&&next.autoPrice)next.price=M.price(next,workingItems());
  let error=M.validate(next,workingItems());if(!error&&next.type==='p'&&status==='published'&&!next.file)error='Перед публикацией укажи фотографию открытки. Черновик можно сохранить без неё.';
  if(error){$('#editor-error').textContent=error;return}
  pending=true;$('#save-draft').disabled=$('#publish').disabled=true;
  if(next.type!=='set'&&next.file){try{const response=await fetch(filepath(next),{method:'HEAD',cache:'no-store'});if(!response.ok)throw Error('missing')}catch{error='Файл не найден. Проверь имя и папку. В этом демо доступны только уже существующие картинки.'}}
  pending=false;$('#save-draft').disabled=$('#publish').disabled=false;if(error){$('#editor-error').textContent=error;return}
  const at=model.items.findIndex(p=>p.id===next.id);if(at>=0)model.items[at]=next;else model.items.push(next);
  // A set cannot stay published if one of its components is moved to drafts.
  const dependent=model.items.filter(p=>p.type==='set'&&p.status==='published'&&(p.body===next.id||p.hat===next.id));if(status!=='published')dependent.forEach(p=>p.status='draft');
  const stored=persist((status==='published'?'Опубликовано в демо: ':'Сохранён черновик: ')+next.name);draft=M.copy(next);snapshot=JSON.stringify(draft);render();if(stored)notify(status==='published'?'Опубликовано только в демо-каталоге':'Черновик сохранён в этом браузере');
 }
 async function archive(){
  if(draft.status==='archived'){await commit('draft');return}
  const depend=model.items.filter(p=>p.type==='set'&&p.status!=='archived'&&(p.body===draft.id||p.hat===draft.id));
  if(!await ask('Убрать товар в архив?',depend.length?`Товар останется в демо. Связанные наборы (${depend.length}) перейдут в черновики.`:'Товар останется в демо, и его можно будет вернуть из архива.','Убрать в архив'))return;
  await commit('archived');
 }
 function render(){
  updateArtData(workingItems());nav();$('#workspace').innerHTML=draft?editor():section==='overview'?overview():listing();
  if(storageFailed&&!draft){const note=document.createElement('p');note.className='error';note.textContent='Хранилище браузера недоступно: изменения исчезнут после закрытия страницы.';$('#workspace').prepend(note)}
  document.querySelectorAll('[data-action="add"]').forEach(b=>b.onclick=add);
  document.querySelectorAll('[data-nav-main]').forEach(b=>b.onclick=()=>{section=b.dataset.navMain;render()});
  if(draft){
   sourceControls();preview();refreshState();$('#editor-form').onsubmit=e=>{e.preventDefault();commit('draft')};
   $('#editor-form').addEventListener('input',e=>readInput(e.target));$('#editor-form').addEventListener('change',e=>{if(e.target.tagName==='SELECT')readInput(e.target)});
   $('[name="displayScale"]').oninput=e=>readInput(e.target);
   $('#back').onclick=async e=>{e.preventDefault();if(!await leave())return;const type=draft.type;draft=null;section=type;render()};
   $('#save-draft').onclick=()=>commit('draft');$('#publish').onclick=()=>commit('published');
   $('#preview-hat')?.addEventListener('change',e=>{previewHat=e.target.value;preview()});$('#preview-body')?.addEventListener('change',e=>{previewBody=e.target.value;preview()});
   $('#restore-file')?.addEventListener('click',()=>{draft.file=draft.type==='g'?source.species[draft.sourceSp].variants[draft.sourceCo].file:draft.type==='h'?source.hats.find(h=>h.id===draft.engineId).file:'';$('[name="file"]').value=draft.file;refreshState();preview()});
   $('#reset-fit')?.addEventListener('click',()=>{if(draft.type==='g'){const v=source.species[draft.sourceSp].variants[draft.sourceCo];draft.crownX=v.crown[0]/25;draft.crownY=v.crown[1]/25}else{const h=source.hats.find(h=>h.id===draft.engineId);draft.hatScale=h.scale*100;draft.anchorX=h.anchor[0]/h.size[0]*100;draft.anchorY=h.anchor[1]/h.size[1]*100}render()});
   $('#duplicate').onclick=()=>{draft.id=newId(draft.type);draft.name=(draft.name||'Товар')+' — копия';draft.status='draft';snapshot='';render();notify('Копия создана. Сохрани её как отдельный товар.')};$('#archive')?.addEventListener('click',archive);
  }else if(section!=='overview'){
   bindTable();ProductArt.mount($('#workspace'));
   const updateTable=()=>{$('#table-area').innerHTML=table();bindTable();ProductArt.mount($('#table-area'))};
   $('#search').oninput=e=>{search=e.target.value;updateTable()};$('#status-filter').onchange=e=>{filterStatus=e.target.value;updateTable()};$('#sort').onchange=e=>{sort=e.target.value;updateTable()};
  }
  document.querySelectorAll('label.field').forEach(label=>{const select=label.querySelector('select'),caption=label.querySelector('span');if(select&&caption)select.setAttribute('aria-label',caption.textContent)});
 }
 window.addEventListener('beforeunload',event=>{if(dirty()){event.preventDefault();event.returnValue=''}});
 document.addEventListener('DOMContentLoaded',()=>{
  $('#reset-demo').onclick=async()=>{if(pending||!await ask('Вернуть исходный каталог?','Будут удалены только изменения в тестовой админке. Корзина и настройки магазина останутся на месте.','Сбросить демо'))return;model=M.seed(source);draft=null;try{localStorage.removeItem(M.key);storageFailed=false}catch{storageFailed=true}section='overview';render();notify('Исходные товары восстановлены')};render();
 });
})();
