(()=>{const GLUPIK_CANVAS_SIZE=840,HAT_CANVAS_SIZE=460;const glupikUrl=file=>encodeURI('./fitting/глюпики/'+file),hatUrl=file=>encodeURI('./fitting/шапки/'+file);
  const glupikCache = new Map(); // variant.id -> Promise<{ shadedCanvas, thumbCanvas }>
  const hatCache = new Map();    // hat.id -> Promise<{ shadedCanvas, thumbCanvas }>

  function loadRawImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  // Запекаем глюпика в компактный 840x840 буфер + сразу накладываем легкое нижнее затенение по маске силуэта!
  function getGlupikProcessed(variant) {
    if (glupikCache.has(variant.id)) {
      return glupikCache.get(variant.id);
    }

    const promise = loadRawImage(glupikUrl(variant.file)).then((img) => {
      const S = GLUPIK_CANVAS_SIZE;
      const shadedCanvas = document.createElement('canvas');
      shadedCanvas.width = S;
      shadedCanvas.height = S;
      const ctx = shadedCanvas.getContext('2d');

      // 1. Рисуем саму керамическую фигурку
      ctx.drawImage(img, 0, 0, S, S);

      // 2. Очень деликатное затенение только самой нижней кромки донышка (не заходит высоко на туловище)
      const shadeLayer = document.createElement('canvas');
      shadeLayer.width = S;
      shadeLayer.height = S;
      const sCtx = shadeLayer.getContext('2d');

      const botRatio = variant.base[3] / 2500;
      const startRatio = Math.max(0, botRatio - 0.048);
      const grad = sCtx.createLinearGradient(0, S * startRatio, 0, S * botRatio);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.62, 'rgba(252, 248, 244, 1)');
      grad.addColorStop(1, 'rgba(235, 224, 214, 1)');

      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, S, S);
      // Обрезаем строго по силуэту глюпика
      sCtx.globalCompositeOperation = 'destination-in';
      sCtx.drawImage(shadedCanvas, 0, 0);

      // Умножаем затенение поверх базового изображения и возвращаем исходную альфу
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(shadeLayer, 0, 0);
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(img, 0, 0, S, S);
      ctx.restore();

      // 3. Точный замер реального силуэта (для полного хвоста кита в кружке и точной ширины тени под донышком)
      const pixels = ctx.getImageData(0, 0, S, S).data;
      let minX = S, maxX = 0, minY = S, maxY = 0;
      for (let y = 0; y < S; y++) {
        const rowOff = y * S * 4;
        for (let x = 0; x < S; x++) {
          if (pixels[rowOff + x * 4 + 3] > 20) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX > minX && maxY > minY) {
        const figH = maxY - minY;
        const bandY0 = Math.max(minY, Math.floor(maxY - figH * 0.088));
        let footMinX = S, footMaxX = 0;
        for (let y = bandY0; y <= maxY; y++) {
          const rowOff = y * S * 4;
          for (let x = minX; x <= maxX; x++) {
            if (pixels[rowOff + x * 4 + 3] > 20) {
              if (x < footMinX) footMinX = x;
              if (x > footMaxX) footMaxX = x;
            }
          }
        }
        if (footMaxX > footMinX) {
          const f0 = (footMinX / S) * 2500;
          const f1 = (footMaxX / S) * 2500;
          variant._foot = [f0, f1, (f0 + f1) * 0.5];
        }
      }

      // Чёткая Retina-иконка 144x144 по полному силуэту (хвост кита, уши и щупальца целиком внутри круга!)
      const thumbCanvas = document.createElement('canvas');
      thumbCanvas.width = 144;
      thumbCanvas.height = 144;
      const tCtx = thumbCanvas.getContext('2d');
      const fullW = Math.max(1, maxX - minX);
      const fullH = Math.max(1, maxY - minY);
      const box = Math.max(fullW, fullH) * 1.08;
      const sx = minX - (box - fullW) * 0.5;
      const sy = minY - (box - fullH) * 0.5;
      tCtx.drawImage(shadedCanvas, sx, sy, box, box, 12, 12, 120, 120);

      // Освобождаем ссылку на огромный 2500x2500 Image
      img.src = '';
      return { shadedCanvas, thumbCanvas };
    });

    glupikCache.set(variant.id, promise);
    return promise;
  }

  // Запекаем шапочку в 460x460 буфер с обрезкой подземной части штифта и мягким затенением самого низа по силуэту
  function getHatProcessed(hat) {
    if (hat.isNone) return Promise.resolve(null);
    if (hatCache.has(hat.id)) return hatCache.get(hat.id);

    const promise = loadRawImage(hatUrl(hat.file)).then((img) => {
      const S = HAT_CANVAS_SIZE;
      const shadedCanvas = document.createElement('canvas');
      shadedCanvas.width = S;
      shadedCanvas.height = S;
      const ctx = shadedCanvas.getContext('2d');

      // Если шапка на металлическом штифте — обрезаем нижний кончик штифта, уходящий внутрь макушки
      ctx.save();
      if (hat.isPin && hat.clipBottomPct) {
        const keepH = S * (1 - hat.clipBottomPct / 100);
        ctx.beginPath();
        ctx.rect(0, 0, S, keepH);
        ctx.clip();
      }
      ctx.drawImage(img, 0, 0, S, S);
      ctx.restore();

      // Сохраняем чистую альфа-маску обрезанной шапочки
      const maskCopy = document.createElement('canvas');
      maskCopy.width = S;
      maskCopy.height = S;
      maskCopy.getContext('2d').drawImage(shadedCanvas, 0, 0);

      // Легкое затенение внизу шапочки по её силуэту
      const shadeLayer = document.createElement('canvas');
      shadeLayer.width = S;
      shadeLayer.height = S;
      const sCtx = shadeLayer.getContext('2d');

      const endRatio = hat.shadeBotPct / 100;
      const startRatio = Math.max(0, endRatio - 0.16);
      const grad = sCtx.createLinearGradient(0, S * startRatio, 0, S * endRatio);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.55, 'rgba(232, 220, 210, 1)');
      grad.addColorStop(1, 'rgba(192, 170, 154, 1)');

      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, S, S * (endRatio + 0.02));
      sCtx.globalCompositeOperation = 'destination-in';
      sCtx.drawImage(maskCopy, 0, 0);

      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(shadeLayer, 0, 0);
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(maskCopy, 0, 0);
      ctx.restore();

      // Иконка 110x110 для плитки шапочки (показываем полную шапочку без обрезки штифта)
      const thumbCanvas = document.createElement('canvas');
      thumbCanvas.width = 110;
      thumbCanvas.height = 110;
      const tCtx = thumbCanvas.getContext('2d');
      tCtx.drawImage(img, 0, 0, 110, 110);

      img.src = '';
      return { shadedCanvas, thumbCanvas };
    });

    hatCache.set(hat.id, promise);
    return promise;
  }


function bounds(c){const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;let x0=w,y0=h,x1=0,y1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>16){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}return{x:x0,y:y0,w:Math.max(1,x1-x0+1),h:Math.max(1,y1-y0+1)}}
async function draw(canvas){
 const request=Symbol();canvas.__artRequest=request;
 const p=product(canvas.dataset.artProduct),hatId=canvas.dataset.artHat;if(!p)return;
 let bodyBox=null;
 const out=document.createElement('canvas');out.width=840;out.height=840;const ctx=out.getContext('2d');
 if(p.type==='g'){
  const v=window.GLUPIKI_DATA.species[p.sp].variants[p.co];
  const body=await getGlupikProcessed(v);ctx.drawImage(body.shadedCanvas,0,0);bodyBox=bounds(body.shadedCanvas);
  const hp=product(hatId);
  if(hp){const h=window.GLUPIKI_DATA.hats.find(x=>x.id===hp.engineId);const hat=await getHatProcessed(h);
   const ratio=840/2500;ctx.drawImage(hat.shadedCanvas,(v.crown[0]-h.anchor[0]*h.scale)*ratio,(v.crown[1]-h.anchor[1]*h.scale)*ratio,h.size[0]*h.scale*ratio,h.size[1]*h.scale*ratio);}
 }else if(p.type==='h'){const h=window.GLUPIKI_DATA.hats.find(x=>x.id===p.engineId);const hat=await getHatProcessed(h);ctx.drawImage(hat.shadedCanvas,0,0,840,840);}
 if(!canvas.isConnected||canvas.__artRequest!==request)return;
 const box=bounds(out),dest=canvas.getContext('2d'),mobile=matchMedia('(max-width:800px)').matches;
 let scale=Math.min(canvas.width*.8/box.w,canvas.height*.8/box.h);
 const homeSet=!!canvas.closest('.home-sections .ready-sets');
 const originalScale=scale;
 if(canvas.closest('.catalog-page')||homeSet){
  if(p.type==='g'){
   // Comparable apparent body size; broad species keep their broad silhouette.
   const area=canvas.width*canvas.height*(mobile?.62:.29);
   scale=Math.min(Math.sqrt(area/(bodyBox.w*bodyBox.h)),canvas.width*(mobile?.94:.8)/box.w,canvas.height*(mobile?.84:.8)/box.h);
  }else if(p.type==='h'){
   const fill=mobile?.55:.48;
   scale=Math.min(canvas.width*fill/box.w,canvas.height*fill/box.h);
  }
 }
 // Keep the assembled hat and body together, with more air in home-page cards.
 if(homeSet)scale=Math.min(scale,originalScale)*.85;

 dest.clearRect(0,0,canvas.width,canvas.height);dest.drawImage(out,box.x,box.y,box.w,box.h,(canvas.width-box.w*scale)/2,(canvas.height-box.h*scale)/2,box.w*scale,box.h*scale);
 canvas.classList.add('art-ready');
}
let observer;
function update(canvas){return draw(canvas).catch(()=>{canvas.classList.add('art-failed')})}
matchMedia('(max-width:800px)').addEventListener('change',()=>document.querySelectorAll('.catalog-page canvas.art-ready,.home-sections .ready-sets canvas.art-ready').forEach(update));
window.ProductArt={update,mount(scope=document){
 if(observer)observer.disconnect();
 const canvases=[...scope.querySelectorAll('canvas[data-art-product]')];
 if(!('IntersectionObserver' in window)){canvases.forEach(c=>draw(c).catch(()=>c.classList.add('art-failed')));return}
 observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){observer.unobserve(e.target);draw(e.target).catch(()=>e.target.classList.add('art-failed'));}}),{rootMargin:'350px'});
 canvases.forEach(c=>observer.observe(c));
}};
})();
