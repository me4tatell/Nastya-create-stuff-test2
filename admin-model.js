(function(root){
 'use strict';
 const copy=value=>JSON.parse(JSON.stringify(value));
 const key='glupiki-admin-demo-v1';
 const types={g:'Глюпик',h:'Шапочка',set:'Готовый набор',p:'Открытка'};
 function seed(data){
  const items=[];
  data.species.forEach((s,sp)=>s.variants.forEach((v,co)=>items.push({id:`G${sp+1}-${co+1}`,type:'g',name:s.name,colorName:v.colorName,swatch:v.swatch,sourceSp:sp,sourceCo:co,file:v.file,price:1200,stock:5,status:'published',description:'Маленький керамический питомец ручной работы.',displayScale:100,crownX:v.crown[0]/25,crownY:v.crown[1]/25})));
  data.hats.filter(h=>!h.isNone).forEach((h,i)=>items.push({id:`H${i+1}`,type:'h',name:'Шапочка '+h.name.toLowerCase(),engineId:h.id,file:h.file,price:400,stock:8,status:'published',description:'Сменная керамическая шапочка для глюпика.',displayScale:100,hatScale:h.scale*100,anchorX:h.anchor[0]/h.size[0]*100,anchorY:h.anchor[1]/h.size[1]*100}));
  items.push(...[{id:'P1',name:'Открытка с пингвином'},{id:'P2',name:'Открытка с собакой'}].map(p=>({...p,type:'p',price:100,stock:20,status:'draft',description:'Открытка 7 × 5 см. С обратной стороны без линовки.',file:'',displayScale:100})));
  [['G1-1','H1'],['G4-2','H4'],['G6-1','H6'],['G5-1','H3'],['G2-3','H7'],['G3-1','H10']].forEach(([body,hat],i)=>{const p=items.find(p=>p.id===body),h=items.find(p=>p.id===hat);items.push({id:`S${i+1}`,type:'set',name:p.name+' + '+h.name.toLowerCase().replace('шапочка ',''),body,hat,autoPrice:true,price:1600,status:'published',description:'Глюпик и шапочка. Держатель для фото, коробочка и письмо — в комплекте.',displayScale:100})});
  return {version:1,catalogRevision:2,items,activity:[]};
 }
 function price(item,items){if(item.type==='set'&&item.autoPrice)return [item.body,item.hat].reduce((sum,id)=>sum+(items.find(p=>p.id===id)?.price||0),0);return item.price}
 function stock(item,items){if(item.type!=='set')return item.stock;const parts=[item.body,item.hat].map(id=>items.find(p=>p.id===id));return parts.every(Boolean)?Math.min(...parts.map(p=>p.status==='archived'?0:p.stock)):0}
 function validFile(file){return typeof file==='string'&&file.length<240&&!/[\\/:<>?#\u0000-\u001f]/.test(file)&&!file.startsWith('.')&&/\.(webp|png|jpe?g)$/i.test(file)}
 function validate(item,items){
  if(!Object.hasOwn(types,item.type))return 'Выберите тип товара.';
  if(typeof item.name!=='string'||!item.name.trim()||item.name.length>150)return 'Введите название: от 1 до 150 символов.';
  if(!['draft','published','archived'].includes(item.status))return 'Неизвестный статус товара.';
  if(!Number.isSafeInteger(item.price)||item.price<0||item.price>1000000)return 'Цена должна быть целым числом от 0 до 1 000 000 ₽.';
  if(item.type!=='set'&&(!Number.isSafeInteger(item.stock)||item.stock<0||item.stock>100000))return 'Остаток должен быть целым числом от 0 до 100 000.';
  if(item.type==='g'||item.type==='h'){if(!validFile(item.file))return 'Укажите имя существующего PNG, JPG или WebP без пути к папке.'}
  if(item.type==='p'&&item.file&&!validFile(item.file))return 'Укажите имя PNG, JPG или WebP из папки assets/photos.';
  if(item.type==='p'&&item.status==='published'&&!item.file)return 'Перед публикацией укажи фотографию открытки. Черновик можно сохранить без неё.';
  if(item.type==='g'&&(!Number.isFinite(item.crownX)||!Number.isFinite(item.crownY)||item.crownX<0||item.crownX>100||item.crownY<0||item.crownY>100))return 'Точка крепления должна быть внутри изображения.';
  if(item.type==='h'&&(!Number.isFinite(item.hatScale)||item.hatScale<20||item.hatScale>140||![item.anchorX,item.anchorY].every(n=>Number.isFinite(n)&&n>=0&&n<=100)))return 'Проверьте размер и точку крепления шапочки.';
  if(!Number.isFinite(item.displayScale)||item.displayScale<60||item.displayScale>120)return 'Масштаб карточки должен быть от 60 до 120%.';
  if(item.type==='set'){
   const body=items.find(p=>p.id===item.body&&p.type==='g'),hat=items.find(p=>p.id===item.hat&&p.type==='h');
   if(!body||!hat)return 'Выберите глюпика и шапочку для набора.';
   if(item.status==='published'&&(body.status!=='published'||hat.status!=='published'))return 'Чтобы опубликовать набор, сначала опубликуйте оба его товара.';
  }
  return '';
 }
 function restore(raw,data){
  const fallback=seed(data);try{
   const saved=JSON.parse(raw);if(saved?.version!==1||!Array.isArray(saved.items)||!saved.items.length)return fallback;
   if(saved.catalogRevision!==2){
    const removed=new Set(saved.items.filter(p=>p.type==='g'&&p.sourceSp===1&&p.sourceCo===7).map(p=>p.id));
    const remap=id=>removed.has(id)?'G2-7':id==='G2-9'?'G2-8':id;
    saved.items=saved.items.filter(p=>!removed.has(p.id)).map(p=>{
     const next={...p,id:remap(p.id)};
     if(next.type==='g'&&next.sourceSp===1&&next.sourceCo===8)next.sourceCo=7;
     if(next.type==='set')next.body=remap(next.body);
     return next;
    });
   }
   if(new Set(saved.items.map(p=>p.id)).size!==saved.items.length)return fallback;
   if(saved.items.some(p=>typeof p.id!=='string'||validate(p,saved.items)))return fallback;
   for(const p of saved.items){if(p.type==='g'&&!data.species[p.sourceSp]?.variants[p.sourceCo])return fallback;if(p.type==='h'&&!data.hats.some(h=>h.id===p.engineId&&!h.isNone))return fallback}
   return {version:1,catalogRevision:2,items:saved.items,activity:Array.isArray(saved.activity)?saved.activity.filter(a=>typeof a.text==='string'&&Number.isFinite(a.time)).slice(0,20):[]};
  }catch{return fallback}
 }
 root.AdminCatalog={key,types,seed,price,stock,validate,validFile,restore,copy};
})(globalThis);
