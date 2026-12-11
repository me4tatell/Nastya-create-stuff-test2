/* ==========================================================================
   ПРИМЕРОЧНАЯ ГЛЮПИКОВ — Рабочий прототип (v2)
   - Карандашная графика, плоские свотчи, без эмодзи
   - Двухбуферный Retina Canvas композитинг (все 4 слоя теней без фризов и просадок памяти)
   - Мягкие плавные переходы без рывков
   - Зацикленное листание цветов строго внутри выбранного глюпика
   ========================================================================== */

(() => {
  const BASE_GLUPIK_PRICE = 1200;
  const GLUPIK_CANVAS_SIZE = 840; // 2x Retina буфер для сцены (вместо тяжелых 2500x2500 в DOM)
  const HAT_CANVAS_SIZE = 460;

  // Все 26 глюпиков с точными координатами макушки и основания (в системе 2500x2500)
  const SPECIES = [
    {
      id: 'dog',
      name: 'Собакен',
      accusative: 'собакена',
      speciesScale: 1,
      variants: [
        {
          id: 'dog-brown',
          colorName: 'коричневый',
          swatch: '#A65B46',
          file: 'IMG_20261125_233101362 copy.webp',
          crown: [1283, 1103],
          base: [845, 1647, 1246, 2224],
          standCx: 1246,
        },
        {
          id: 'dog-orange',
          colorName: 'рыжий',
          swatch: '#F08536',
          file: 'IMG_20261125_230233815 copy.webp',
          crown: [1160, 928],
          base: [756, 1498, 1127, 1919],
          standCx: 1127,
        },
        {
          id: 'dog-yellow',
          colorName: 'жёлтый',
          swatch: '#F4D03F',
          file: 'IMG_20261125_230223730 copy.webp',
          crown: [1087, 833],
          base: [713, 1513, 1113, 1895],
          standCx: 1113,
        },
        {
          id: 'dog-black',
          colorName: 'чёрно-белый',
          swatch: '#383634',
          file: 'IMG_20261125_230309009 copy.webp',
          crown: [1042, 808],
          base: [647, 1468, 1057, 1929],
          standCx: 1057,
        },
        {
          id: 'dog-lilac',
          colorName: 'лавандовый',
          swatch: '#ABA0B8',
          file: 'IMG_20261125_230324899 copy.webp',
          crown: [1038, 778],
          base: [658, 1432, 1045, 1903],
          standCx: 1045,
        },
        {
          id: 'dog-pink',
          colorName: 'розовый',
          swatch: '#F49795',
          file: 'IMG_20261125_230346409 copy.webp',
          crown: [1099, 965],
          base: [703, 1461, 1082, 1943],
          standCx: 1082,
        },
      ],
    },
    {
      id: 'penguin',
      name: 'Пингвин',
      accusative: 'пингвина',
      speciesScale: 1,
      variants: [
        {
          id: 'peng-orange',
          colorName: 'мандариновый',
          swatch: '#F48A38',
          file: 'IMG_20261125_230114820 copy.webp',
          crown: [1165, 867],
          base: [846, 1511, 1178, 1873],
          standCx: 1178,
        },
        {
          id: 'peng-honey',
          colorName: 'медовый',
          swatch: '#F2AE3D',
          file: 'IMG_20261125_225846979 copy.webp',
          crown: [1070, 873],
          base: [695, 1491, 1093, 1858],
          standCx: 1093,
        },
        {
          id: 'peng-blue',
          colorName: 'голубой',
          swatch: '#57B0DF',
          file: 'IMG_20261125_225936000 copy.webp',
          crown: [1081, 819],
          base: [736, 1480, 1108, 1829],
          standCx: 1108,
        },
        {
          id: 'peng-berry',
          colorName: 'малиновый',
          swatch: '#E55362',
          file: 'IMG_20261125_230052034 copy.webp',
          crown: [1202, 895],
          base: [809, 1525, 1167, 1887],
          standCx: 1167,
        },
        {
          id: 'peng-coral',
          colorName: 'коралловый',
          swatch: '#F2918C',
          file: 'IMG_20261125_230000828 copy.webp',
          crown: [1152, 914],
          base: [755, 1515, 1135, 1836],
          standCx: 1135,
        },
        {
          id: 'peng-pink',
          colorName: 'нежно-розовый',
          swatch: '#F3BCBE',
          file: 'IMG_20261125_230021566 copy.webp',
          crown: [1215, 909],
          base: [848, 1554, 1201, 1850],
          standCx: 1201,
        },
        {
          id: 'peng-lilac',
          colorName: 'лавандовый',
          swatch: '#AEA1BC',
          file: 'IMG_20261125_225946181 copy.webp',
          crown: [1077, 869],
          base: [733, 1478, 1105, 1833],
          standCx: 1105,
        },
        {
          id: 'peng-plum',
          colorName: 'ежевичный',
          swatch: '#62566C',
          file: 'IMG_20261125_225921915 copy.webp',
          crown: [1169, 883],
          base: [684, 1457, 1070, 1862],
          standCx: 1070,
        },
      ],
    },
    {
      id: 'octopus',
      name: 'Осьминог',
      accusative: 'осьминога',
      speciesScale: 0.9,
      variants: [
        {
          id: 'oct-mint',
          colorName: 'мятный',
          swatch: '#95BEB4',
          file: 'IMG_20261125_224932171 copy.webp',
          crown: [1224, 858],
          base: [460, 2020, 1238, 1939],
          standCx: 1238,
        },
        {
          id: 'oct-blue',
          colorName: 'голубой',
          swatch: '#67B8E3',
          file: 'IMG_20261125_225743221 copy.webp',
          crown: [1151, 920],
          base: [420, 1960, 1184, 1940],
          standCx: 1184,
        },
        {
          id: 'oct-lilac',
          colorName: 'лавандовый',
          swatch: '#B7ABC6',
          file: 'IMG_20261125_225646619 copy.webp',
          crown: [1245, 800],
          base: [430, 1950, 1194, 1888],
          standCx: 1194,
        },
        {
          id: 'oct-pink',
          colorName: 'персиковый',
          swatch: '#F5A09C',
          file: 'IMG_20261125_225759717 copy.webp',
          crown: [1152, 843],
          base: [430, 1900, 1148, 1855],
          standCx: 1148,
        },
      ],
    },
    {
      id: 'whale',
      name: 'Кит',
      accusative: 'кита',
      speciesScale: 0.95,
      variants: [
        {
          id: 'whale-mint',
          colorName: 'мятный',
          swatch: '#A1C7BF',
          file: 'IMG_20261125_225308991 copy.webp',
          crown: [1337, 1076],
          base: [908, 1687, 1297, 1926],
          standCx: 1115,
        },
        {
          id: 'whale-blue',
          colorName: 'голубой',
          swatch: '#66B7E4',
          file: 'IMG_20261125_225340172 copy.webp',
          crown: [1310, 1057],
          base: [882, 1652, 1267, 1886],
          standCx: 1100,
        },
        {
          id: 'whale-sand',
          colorName: 'песочный',
          swatch: '#DFD3B3',
          file: 'IMG_20261125_225424593 copy.webp',
          crown: [1412, 1026],
          base: [889, 1728, 1308, 1861],
          standCx: 1130,
        },
        {
          id: 'whale-pink',
          colorName: 'розовый',
          swatch: '#F4B7BA',
          file: 'IMG_20261125_225442576 copy.webp',
          crown: [1392, 1018],
          base: [886, 1713, 1299, 1850],
          standCx: 1115,
        },
      ],
    },
    {
      id: 'cat',
      name: 'Кот',
      accusative: 'кота',
      speciesScale: 1,
      variants: [
        {
          id: 'cat-brown',
          colorName: 'коричневый',
          swatch: '#A66D53',
          file: 'IMG_20261125_230416986 copy.webp',
          crown: [1096, 956],
          base: [725, 1462, 1093, 1939],
          standCx: 1093,
        },
        {
          id: 'cat-orange',
          colorName: 'рыжий',
          swatch: '#F2843E',
          file: 'IMG_20261125_230403324 copy.webp',
          crown: [1059, 978],
          base: [683, 1421, 1052, 1911],
          standCx: 1052,
        },
        {
          id: 'cat-blue',
          colorName: 'голубой',
          swatch: '#76BED6',
          file: 'IMG_20261125_230425345 copy.webp',
          crown: [1047, 948],
          base: [692, 1378, 1035, 1927],
          standCx: 1035,
        },
      ],
    },
    {
      id: 'frog',
      name: 'Лягуха',
      accusative: 'лягуху',
      speciesScale: 1,
      variants: [
        {
          id: 'frog-green',
          colorName: 'зелёный',
          swatch: '#73B95C',
          file: 'IMG_20261125_230133019 copy.webp',
          crown: [1157, 965],
          base: [778, 1579, 1178, 1857],
          standCx: 1178,
        },
      ],
    },
  ];

  // Все 12 шапочек + опция без шапочки
  const HATS = [
    { id: 'none', name: 'Без шапочки', isNone: true },
    {
      id: 'tomato',
      name: 'Помидорка',
      file: 'IMG_20261125_230620977.webp',
      size: [907, 907],
      anchor: [490, 718],
      scale: 0.72,
      shadeBotPct: 79.7,
      headShadowRx: 0.104,
      headShadowRy: 0.048,
    },
    {
      id: 'duck',
      name: 'Уточка',
      file: 'IMG_20261125_230601491.webp',
      size: [872, 872],
      anchor: [447, 725],
      scale: 0.72,
      shadeBotPct: 83.8,
      headShadowRx: 0.094,
      headShadowRy: 0.046,
    },
    {
      id: 'cap',
      name: 'Кепка жёлтая',
      file: 'IMG_20261125_230535910.webp',
      size: [973, 973],
      anchor: [565, 698],
      scale: 0.72,
      shadeBotPct: 72.5,
      headShadowRx: 0.114,
      headShadowRy: 0.050,
    },
    {
      id: 'cone',
      name: 'Дорожный конус',
      file: 'IMG_20261125_230711299.webp',
      size: [1001, 1001],
      anchor: [518, 842],
      scale: 0.76,
      shadeBotPct: 84.9,
      headShadowRx: 0.098,
      headShadowRy: 0.046,
    },
    {
      id: 'pumpkin',
      name: 'Тыковка',
      file: 'IMG_20261125_230741941.webp',
      size: [898, 898],
      anchor: [430, 722],
      scale: 0.71,
      shadeBotPct: 81.2,
      headShadowRx: 0.106,
      headShadowRy: 0.048,
    },
    {
      id: 'santa-red',
      name: 'Колпачок красный',
      file: 'IMG_20261125_230902684.webp',
      size: [600, 600],
      anchor: [285, 468],
      scale: 0.94,
      shadeBotPct: 78.8,
      headShadowRx: 0.102,
      headShadowRy: 0.047,
    },
    {
      id: 'santa-mint',
      name: 'Колпачок мятный',
      file: 'IMG_20261125_230752296.webp',
      size: [748, 748],
      anchor: [371, 606],
      scale: 0.78,
      shadeBotPct: 81.8,
      headShadowRx: 0.102,
      headShadowRy: 0.047,
    },
    {
      id: 'santa-orange',
      name: 'Колпачок оранжевый',
      file: 'IMG_20261125_231029582.webp',
      size: [756, 756],
      anchor: [381, 571],
      scale: 0.81,
      shadeBotPct: 76.3,
      headShadowRx: 0.102,
      headShadowRy: 0.047,
    },
    {
      id: 'santa-yellow',
      name: 'Колпачок жёлтый',
      file: 'IMG_20261125_230838991.webp',
      size: [714, 714],
      anchor: [352, 536],
      scale: 0.88,
      shadeBotPct: 75.9,
      headShadowRx: 0.098,
      headShadowRy: 0.046,
    },
    {
      id: 'heart-pin',
      name: 'Сердечко',
      file: 'IMG_20261125_230826813.webp',
      size: [1398, 1398],
      anchor: [664, 1035],
      scale: 0.64,
      shadeBotPct: 57.0,
      isPin: true,
      clipBottomPct: 25.8,
      headShadowRx: 0.056,
      headShadowRy: 0.028,
    },
    {
      id: 'plumbob-red',
      name: 'Кристалл красный',
      file: 'IMG_20261125_230726393.webp',
      size: [1355, 1355],
      anchor: [659, 1043],
      scale: 0.66,
      shadeBotPct: 59.8,
      isPin: true,
      clipBottomPct: 22.8,
      headShadowRx: 0.052,
      headShadowRy: 0.026,
    },
    {
      id: 'plumbob-lime',
      name: 'Кристалл лаймовый',
      file: 'IMG_20261125_231017141.webp',
      size: [1106, 1106],
      anchor: [517, 951],
      scale: 0.72,
      shadeBotPct: 74.6,
      isPin: true,
      clipBottomPct: 13.8,
      headShadowRx: 0.052,
      headShadowRy: 0.026,
    },
  ];

  const glupikUrl = (file) => encodeURI(`./глюпики/${file}`);
  const hatUrl = (file) => encodeURI(`./шапки/${file}`);

  const state = {
    speciesIdx: 0,
    variantBySpecies: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    activeHatId: 'tomato',
    bundleHatIds: ['tomato'],
    cart: [],
  };

  // Ссылки на DOM
  const els = {
    doodleBg: document.getElementById('doodleBg'),
    stageViewport: document.getElementById('stageViewport'),
    stagePedestal: document.getElementById('stagePedestal'),
    pedestalTop: document.getElementById('pedestalTop'),
    actorRig: document.getElementById('actorRig'),
    groundShadowGroup: document.getElementById('groundShadowGroup'),
    glupikWhirlFx: document.getElementById('glupikWhirlFx'),
    hatMagicFx: document.getElementById('hatMagicFx'),
    nudgeCalmFx: document.getElementById('nudgeCalmFx'),
    glupikSlots: [
      document.getElementById('glupikSlotA'),
      document.getElementById('glupikSlotB'),
    ],
    hatSlots: [
      document.getElementById('hatSlotA'),
      document.getElementById('hatSlotB'),
    ],
    speciesGrid: document.getElementById('speciesGrid'),
    colorSwatches: document.getElementById('colorSwatches'),
    selectedColorLabel: document.getElementById('selectedColorLabel'),
    hatsGrid: document.getElementById('hatsGrid'),
    selectedHatLabel: document.getElementById('selectedHatLabel'),
    bundleStatus: document.getElementById('bundleStatus'),
    wardrobeTray: document.getElementById('wardrobeTray'),
    wardrobeCount: document.getElementById('wardrobeCount'),
    wardrobeChips: document.getElementById('wardrobeChips'),
    priceOld: document.getElementById('priceOld'),
    priceCurrent: document.getElementById('priceCurrent'),
    discountPill: document.getElementById('discountPill'),
    priceBreakdown: document.getElementById('priceBreakdown'),
    btnAddToCart: document.getElementById('btnAddToCart'),
    ctaKurlyk: document.getElementById('ctaKurlyk'),
    btnCartSubtext: document.getElementById('btnCartSubtext'),
    btnRandom: document.getElementById('btnRandom'),
    diceIcon: document.getElementById('diceIcon'),
    prevHatBtn: document.getElementById('prevHatBtn'),
    nextHatBtn: document.getElementById('nextHatBtn'),
    prevGlupikBtn: document.getElementById('prevGlupikBtn'),
    nextGlupikBtn: document.getElementById('nextGlupikBtn'),
    toastContainer: document.getElementById('toastContainer'),
  };

  let activeGlupikSlotIdx = 0;
  let activeHatSlotIdx = 0;
  let lastGlupikPos = { x: 0, y: 0, size: 400 };
  let lastHatPos = { x: 0, y: 0, w: 120, h: 120, visible: false };

  // Геттеры
  const currentSpecies = () => SPECIES[state.speciesIdx];
  const currentVariantIdx = () => state.variantBySpecies[state.speciesIdx] || 0;
  const currentVariant = () => currentSpecies().variants[currentVariantIdx()];
  const getHatById = (id) => HATS.find((h) => h.id === id) || HATS[0];
  const currentHat = () => getHatById(state.activeHatId);

  function calcHatsPricing(count) {
    const triplets = Math.floor(count / 3);
    const rem = count % 3;
    const finalHatsPrice = triplets * 1000 + rem * 400;
    const rawHatsPrice = count * 400;
    return {
      hatsPrice: finalHatsPrice,
      rawHatsPrice,
      discount: rawHatsPrice - finalHatsPrice,
      total: BASE_GLUPIK_PRICE + finalHatsPrice,
      rawTotal: BASE_GLUPIK_PRICE + rawHatsPrice,
    };
  }

  function formatRub(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  }

  function pluralHats(n, accusative = false) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return accusative ? 'шапочку' : 'шапочка';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'шапочки';
    return 'шапочек';
  }

  // Генерация двойной неровной карандашной SVG-рамки (при выборе дает живой эффект ручной обводки фиолетовым карандашом)
  function makePencilSvg(className, seed = 0) {
    const o1 = ((seed * 7) % 9) * 0.14;
    const o2 = ((seed * 13) % 9) * 0.14;
    return `<svg class="${className}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path class="pencil-primary" d="M ${1.4 + o1},${1.8 + o2} C 34,${0.8 + o2} 67,${2.6 - o1} ${98.5 - o1},${1.5 + o2} C ${99.2 - o2},34 ${97.8 + o1},67 ${98.5 - o1},${98.3 - o2} C 66,${99.2 - o1} 33,${97.5 + o2} ${1.6 + o2},${98.4 - o1} C ${0.8 + o1},66 ${2.3 - o2},34 ${1.4 + o1},${1.8 + o2} Z" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="pencil-sketch" d="M ${0.9 + o2},${2.6 - o1} C 36,${2.1 - o2} 64,${0.9 + o1} ${99.0 - o2},${2.4 - o1} C ${98.1 + o1},37 ${99.3 - o2},64 ${97.8 + o1},${97.6 + o2} C 64,${98.1 + o2} 36,${99.2 - o1} ${0.9 + o1},${97.7 + o2} C ${2.1 - o1},64 ${0.8 + o2},36 ${1.9 - o2},${1.2 + o1}" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }

  /* ========================================================================
     1. КЭШ ПРЕД-ОБРАБОТАННЫХ RETINA CANVAS СПРАЙТОВ (БЕЗ 2500x2500 В ПАМЯТИ)
     ======================================================================== */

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

  // Деликатная полупрозрачная контактная тень строго под самым ободком шапочки на макушке (не сползает на лоб и тело)
  const scratchHeadCanvas = document.createElement('canvas');
  scratchHeadCanvas.width = GLUPIK_CANVAS_SIZE;
  scratchHeadCanvas.height = GLUPIK_CANVAS_SIZE;

  function drawHeadShadowOnSlot(headCanvas, shadedGlupikCanvas, variant, hat) {
    const S = GLUPIK_CANVAS_SIZE;
    const ctx = headCanvas.getContext('2d');
    ctx.clearRect(0, 0, S, S);

    // Без шапочки или для шапочек на палочке (штифте) затенение на макушке не нужно
    if (!hat || hat.isNone || hat.isPin) {
      headCanvas.style.opacity = '0';
      return;
    }

    // Вычисляем точную линию нижнего края самой шапочки в координатах 840x840 буфера глюпика
    const rimYInHat = hat.size[1] * ((hat.shadeBotPct || 80) / 100);
    const rimOffsetY2500 = (rimYInHat - hat.anchor[1]) * hat.scale;
    const rimOffsetX2500 = (hat.size[0] * 0.5 - hat.anchor[0]) * hat.scale * 0.45;

    const cx = ((variant.crown[0] + rimOffsetX2500) / 2500) * S;
    const cy = ((variant.crown[1] + rimOffsetY2500) / 2500) * S + S * 0.0068;
    const rx = S * hat.headShadowRx * 0.92;
    const ry = S * 0.023;

    const sCtx = scratchHeadCanvas.getContext('2d');
    sCtx.clearRect(0, 0, S, S);
    sCtx.save();
    sCtx.translate(cx, cy);
    sCtx.scale(1, ry / rx);
    const radGrad = sCtx.createRadialGradient(0, 0, 0, 0, 0, rx);
    radGrad.addColorStop(0, 'rgba(34, 17, 6, 0.44)');
    radGrad.addColorStop(0.48, 'rgba(38, 19, 8, 0.36)');
    radGrad.addColorStop(0.76, 'rgba(46, 24, 10, 0.16)');
    radGrad.addColorStop(1, 'rgba(54, 28, 12, 0)');
    sCtx.fillStyle = radGrad;
    sCtx.beginPath();
    sCtx.arc(0, 0, rx, 0, Math.PI * 2);
    sCtx.fill();
    sCtx.restore();

    // Обрезаем тень СТРОГО по силуэту самого глюпика (ни одного пикселя в воздухе)
    sCtx.globalCompositeOperation = 'destination-in';
    sCtx.drawImage(shadedGlupikCanvas, 0, 0);
    sCtx.globalCompositeOperation = 'source-over';

    ctx.drawImage(scratchHeadCanvas, 0, 0);
    headCanvas.style.opacity = '1';
  }

  /* ========================================================================
     2. РАСЧЕТ ГЕОМЕТРИИ НА ЦИЛИНДРЕ И ВЫРАЗИТЕЛЬНАЯ ХОРЕОГРАФИЯ АНИМАЦИЙ
     ======================================================================== */

  function computeLayout(species, variant, hat) {
    const vw = els.stageViewport.clientWidth || 460;
    const vh = els.stageViewport.clientHeight || 468;

    const isCompact = vw < 390;
    const baseScale = isCompact ? 0.142 : 0.165;
    const glupikScale = baseScale * (species.speciesScale || 1);
    const glupikSize = 2500 * glupikScale;

    const stageCenterX = vw * 0.5;
    // Плоскость цилиндра: персонаж стоит в мягком центре верхней крышки, чтобы тень плавно растворялась без обрыва
    const stageGroundY = vh - 98;

    const [baseX0, baseX1, baseCx, botY] = variant.base;
    // Для ширины тени под донышком используем реальную ширину нижней части силуэта фигурки (чтобы тень не была узким пятном)
    const foot = variant._foot || [baseX0, baseX1, baseCx];
    const [crownX, crownY] = variant.crown;

    const glupikLeft = stageCenterX - variant.standCx * glupikScale;
    const glupikTop = stageGroundY - botY * glupikScale;

    // Точка опоры (стопы) в процентах для естественного наклона и приземления
    const gOriginX = (variant.standCx / 2500) * 100;
    const gOriginY = (botY / 2500) * 100;

    // Координаты тени внутри верхней плоскости цилиндра (#pedestalTop)
    const pedW = (els.pedestalTop && els.pedestalTop.offsetWidth) || vw * 0.65;
    const pedH = (els.pedestalTop && els.pedestalTop.offsetHeight) || 48;
    const pedLeftInStage = (vw - pedW) * 0.5;
    const pedTopInStage = vh - 78 - pedH;

    const shadowCx = glupikLeft + foot[2] * glupikScale - pedLeftInStage;
    const shadowCy = stageGroundY - pedTopInStage - 1;
    // Для осьминога с широкими щупальцами берем чуть компактнее коэффициент, для остальных — полную ширину основания
    const footFactor = species.id === 'octopus' ? 0.94 : 1.07;
    const shadowW = Math.max(115, (foot[1] - foot[0]) * glupikScale * footFactor);

    let hatBox = null;
    if (hat && !hat.isNone) {
      const hatScale = glupikScale * hat.scale;
      const hatW = hat.size[0] * hatScale;
      const hatH = hat.size[1] * hatScale;
      const crownStageX = glupikLeft + crownX * glupikScale;
      const crownStageY = glupikTop + crownY * glupikScale;
      hatBox = {
        left: crownStageX - hat.anchor[0] * hatScale,
        top: crownStageY - hat.anchor[1] * hatScale,
        w: hatW,
        h: hatH,
        originX: (hat.anchor[0] / hat.size[0]) * 100,
        originY: (hat.anchor[1] / hat.size[1]) * 100,
      };
    }

    return {
      glupikLeft,
      glupikTop,
      glupikSize,
      gOriginX,
      gOriginY,
      shadowCx,
      shadowCy,
      shadowW,
      hatBox,
    };
  }

  function pulsePedestalAndShadow(intensity = 1, delay = 160) {
    const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
    if (els.stagePedestal) {
      els.stagePedestal.getAnimations().forEach((a) => a.cancel());
      els.stagePedestal.animate(
        [
          { transform: 'translate3d(-50%, 0, 0) scaleY(1)' },
          { transform: `translate3d(-50%, ${(2.2 * intensity).toFixed(1)}px, 0) scaleY(${(1 - 0.012 * intensity).toFixed(4)})`, offset: 0.42 },
          { transform: 'translate3d(-50%, -0.5px, 0) scaleY(1.004)', offset: 0.76 },
          { transform: 'translate3d(-50%, 0, 0) scaleY(1)' },
        ],
        { duration: 480, delay, easing: EASE }
      );
    }

    if (els.groundShadowGroup) {
      els.groundShadowGroup.getAnimations().forEach((a) => a.cancel());
      els.groundShadowGroup.animate(
        [
          { transform: 'translate3d(-50%, -50%, 0) scale(1)' },
          { transform: `translate3d(-50%, -50%, 0) scale(${(1 - 0.16 * intensity).toFixed(3)})`, offset: 0.28 },
          { transform: `translate3d(-50%, -50%, 0) scale(${(1 + 0.07 * intensity).toFixed(3)})`, offset: 0.62 },
          { transform: 'translate3d(-50%, -50%, 0) scale(1)' },
        ],
        { duration: 580, easing: EASE }
      );
    }
  }

  const fxTimers = new WeakMap();

  // Универсальный запуск CSS-спрайта эффекта на сцене (вихрь глюпика / жёлтая магия шапочки / мягкая аура касания)
  function triggerStageFx(spriteEl, cx, cy, activeClass, durationMs = 700, direction = 1) {
    if (!spriteEl) return;
    const prevTimer = fxTimers.get(spriteEl);
    if (prevTimer) clearTimeout(prevTimer);

    spriteEl.style.left = `${cx.toFixed(1)}px`;
    spriteEl.style.top = `${cy.toFixed(1)}px`;
    spriteEl.style.setProperty('--whirl-flip', direction >= 0 ? '1' : '-1');

    spriteEl.classList.remove(activeClass);
    void spriteEl.offsetWidth;
    spriteEl.classList.add(activeClass);

    const timer = setTimeout(() => {
      spriteEl.classList.remove(activeClass);
    }, durationMs);
    fxTimers.set(spriteEl, timer);
  }

  // Interrupted transitions must leave the selected sprite fully visible.
  // Clear completion handlers too: an obsolete exit must not hide a reused slot.
  function cancelSlotAnimations(slot) {
    slot.getAnimations().forEach((animation) => {
      animation.onfinish = null;
      animation.cancel();
    });
  }

  function settleVisibleSlot(slot) {
    cancelSlotAnimations(slot);
    slot.style.opacity = '1';
    slot.style.transform = 'translate3d(0, 0, 0) rotateY(0deg) rotate(0deg) scale(1, 1)';
  }


  // UI controls track the visible hat and body; original scene geometry stays unchanged.
  function positionStageNavigation(layout, variant) {
    const hatNav = document.querySelector('.stage-nav--hat');
    const bodyNav = document.querySelector('.stage-nav--glupik');
    const height = els.stageViewport.clientHeight || 468;
    const hatY = layout.hatBox ? layout.hatBox.top + layout.hatBox.h * .5 : layout.glupikTop + layout.glupikSize * variant.crown[1] / 2500 - 20;
    if (hatNav) hatNav.style.top = Math.max(30, Math.min(height - 100, hatY)) + 'px';
    if (bodyNav) bodyNav.style.top = Math.max(110, Math.min(height - 60, layout.glupikTop + layout.glupikSize * (variant.crown[1] + variant.base[3]) / 5000)) + 'px';
  }

  let renderToken = 0;

  // Главная функция обновления сцены:
  // - смена глюпика/цвета: вихревой 3D-разворот + мультяшный SVG-торнадо
  // - смена шапочки: жёлтая магия с разлётом векторных искр во все стороны
  async function transitionStage(mode = 'instant', direction = 1) {
    const myToken = ++renderToken;
    const sp = currentSpecies();
    const variant = currentVariant();
    const hat = currentHat();

    const [gData, hData] = await Promise.all([
      getGlupikProcessed(variant),
      getHatProcessed(hat),
    ]);

    if (myToken !== renderToken) return;

    const layout = computeLayout(sp, variant, hat);
    positionStageNavigation(layout, variant);

    // Обновляем теплую тень на овальной поверхности цилиндра
    if (els.pedestalTop) {
      els.pedestalTop.style.setProperty('--shadow-cx', `${layout.shadowCx.toFixed(1)}px`);
      els.pedestalTop.style.setProperty('--shadow-cy', `${layout.shadowCy.toFixed(1)}px`);
      els.pedestalTop.style.setProperty('--shadow-w', `${layout.shadowW.toFixed(1)}px`);
    }

    const dir = direction >= 0 ? 1 : -1;
    const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
    const EASE_IN = 'cubic-bezier(0.42, 0, 0.85, 0.55)';

    // Координаты центров эффектов на сцене
    const glupikScale = layout.glupikSize / 2500;
    const stageCenterX = (els.stageViewport.clientWidth || 465) * 0.5;
    const bodyCenterY = layout.glupikTop + (variant.crown[1] + (variant.base[3] - variant.crown[1]) * 0.44) * glupikScale;
    const crownStageX = layout.glupikLeft + variant.crown[0] * glupikScale;
    const crownStageY = layout.glupikTop + variant.crown[1] * glupikScale;

    // --- А) МГНОВЕННАЯ ОТРИСОВКА (старт или ресайз окна) ---
    if (mode === 'instant') {
      const gSlot = els.glupikSlots[activeGlupikSlotIdx];
      const gOther = els.glupikSlots[1 - activeGlupikSlotIdx];
      cancelSlotAnimations(gOther);
      gOther.classList.remove('is-current');
      gOther.style.opacity = '0';

      settleVisibleSlot(gSlot);
      gSlot.style.setProperty('--glupik-size', `${layout.glupikSize.toFixed(1)}px`);
      gSlot.style.left = `${layout.glupikLeft.toFixed(1)}px`;
      gSlot.style.top = `${layout.glupikTop.toFixed(1)}px`;
      gSlot.style.transformOrigin = `${layout.gOriginX.toFixed(1)}% ${layout.gOriginY.toFixed(1)}%`;
      gSlot.style.transform = 'translate3d(0, 0, 0) rotateY(0deg) rotate(0deg) scale(1, 1)';
      gSlot.style.opacity = '1';
      gSlot.classList.add('is-current');

      const gCtx = gSlot.querySelector('.glupik-canvas').getContext('2d');
      gCtx.clearRect(0, 0, GLUPIK_CANVAS_SIZE, GLUPIK_CANVAS_SIZE);
      gCtx.drawImage(gData.shadedCanvas, 0, 0);
      drawHeadShadowOnSlot(gSlot.querySelector('.head-shadow-canvas'), gData.shadedCanvas, variant, hat);

      lastGlupikPos = { x: layout.glupikLeft, y: layout.glupikTop, size: layout.glupikSize };

      const hSlot = els.hatSlots[activeHatSlotIdx];
      const hOther = els.hatSlots[1 - activeHatSlotIdx];
      cancelSlotAnimations(hOther);
      hOther.classList.remove('is-current');
      hOther.style.opacity = '0';

      settleVisibleSlot(hSlot);
      if (layout.hatBox && hData) {
        const hCtx = hSlot.querySelector('.hat-canvas').getContext('2d');
        hCtx.clearRect(0, 0, HAT_CANVAS_SIZE, HAT_CANVAS_SIZE);
        hCtx.drawImage(hData.shadedCanvas, 0, 0);

        hSlot.style.setProperty('--hat-w', `${layout.hatBox.w.toFixed(1)}px`);
        hSlot.style.setProperty('--hat-h', `${layout.hatBox.h.toFixed(1)}px`);
        hSlot.style.left = `${layout.hatBox.left.toFixed(1)}px`;
        hSlot.style.top = `${layout.hatBox.top.toFixed(1)}px`;
        hSlot.style.transformOrigin = `${layout.hatBox.originX.toFixed(1)}% ${layout.hatBox.originY.toFixed(1)}%`;
        hSlot.style.transform = 'translate3d(0, 0, 0) rotateY(0deg) rotate(0deg) scale(1, 1)';
        hSlot.style.opacity = '1';
        hSlot.classList.add('is-current');
        lastHatPos = { x: layout.hatBox.left, y: layout.hatBox.top, w: layout.hatBox.w, h: layout.hatBox.h, visible: true };
      } else {
        hSlot.classList.remove('is-current');
        hSlot.style.opacity = '0';
        lastHatPos.visible = false;
      }
      return;
    }

    // --- Б) СМЕНА ШАПОЧКИ: жёлтая магия с векторными искрами во все стороны ---
    if (mode === 'hat') {
      const gSlot = els.glupikSlots[activeGlupikSlotIdx];
      const headShadowCanvas = gSlot.querySelector('.head-shadow-canvas');
      drawHeadShadowOnSlot(headShadowCanvas, gData.shadedCanvas, variant, hat);

      const magicX = layout.hatBox
        ? layout.hatBox.left + layout.hatBox.w * 0.5
        : lastHatPos.visible
        ? lastHatPos.x + lastHatPos.w * 0.5
        : crownStageX;
      const magicY = layout.hatBox
        ? layout.hatBox.top + layout.hatBox.h * 0.54
        : lastHatPos.visible
        ? lastHatPos.y + lastHatPos.h * 0.54
        : crownStageY - 22;

      triggerStageFx(els.hatMagicFx, magicX, magicY, 'is-casting', 700, 1);

      const prevHatSlot = els.hatSlots[activeHatSlotIdx];
      const nextHatSlotIdx = 1 - activeHatSlotIdx;
      const nextHatSlot = els.hatSlots[nextHatSlotIdx];

      // Предыдущая шапочка магически растворяется во вспышке искр (без вращения торнадо)
      if (lastHatPos.visible) {
        prevHatSlot.classList.remove('is-current');
        cancelSlotAnimations(prevHatSlot);
        const outAnim = prevHatSlot.animate(
          [
            { transform: 'translate3d(0, 0, 0) scale(1, 1)', opacity: 1 },
            { transform: 'translate3d(0, -10px, 0) scale(0.46, 0.46)', opacity: 0 },
          ],
          { duration: 200, easing: EASE_OUT, fill: 'forwards' }
        );
        outAnim.onfinish = () => {
          prevHatSlot.style.opacity = '0';
        };
      }

      if (layout.hatBox && hData) {
        activeHatSlotIdx = nextHatSlotIdx;
        const hCtx = nextHatSlot.querySelector('.hat-canvas').getContext('2d');
        hCtx.clearRect(0, 0, HAT_CANVAS_SIZE, HAT_CANVAS_SIZE);
        hCtx.drawImage(hData.shadedCanvas, 0, 0);

        nextHatSlot.style.setProperty('--hat-w', `${layout.hatBox.w.toFixed(1)}px`);
        nextHatSlot.style.setProperty('--hat-h', `${layout.hatBox.h.toFixed(1)}px`);
        nextHatSlot.style.left = `${layout.hatBox.left.toFixed(1)}px`;
        nextHatSlot.style.top = `${layout.hatBox.top.toFixed(1)}px`;
        nextHatSlot.style.transformOrigin = `50% ${layout.hatBox.originY.toFixed(1)}%`;
        nextHatSlot.classList.add('is-current');
        settleVisibleSlot(nextHatSlot);

        // Новая шапочка материализуется прямо из золотых искр с мягким упругим появлением
        const inAnim = nextHatSlot.animate(
          [
            { transform: 'translate3d(0, -12px, 0) scale(0.38, 0.38)', opacity: 0 },
            { transform: 'translate3d(0, 2px, 0) scale(1.08, 0.94)', opacity: 1, offset: 0.56 },
            { transform: 'translate3d(0, -1.5px, 0) scale(0.985, 1.02)', opacity: 1, offset: 0.80 },
            { transform: 'translate3d(0, 0, 0) scale(1, 1)', opacity: 1 },
          ],
          { duration: 480, delay: 45, easing: EASE_OUT, fill: 'forwards' }
        );
        inAnim.onfinish = () => {
          nextHatSlot.style.transform = 'translate3d(0, 0, 0) rotateY(0deg) rotate(0deg) scale(1, 1)';
          nextHatSlot.style.opacity = '1';
        };

        // Глюпик мягко пружинит по вертикали (без вращения) при появлении шапочки
        settleVisibleSlot(gSlot);
        gSlot.animate(
          [
            { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
            { transform: 'translate3d(0, 0, 0) scale(1.018, 0.982)', offset: 0.48 },
            { transform: 'translate3d(0, 0, 0) scale(0.996, 1.006)', offset: 0.78 },
            { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
          ],
          { duration: 440, delay: 80, easing: EASE_OUT }
        );

        pulsePedestalAndShadow(0.35, 110);
        lastHatPos = { x: layout.hatBox.left, y: layout.hatBox.top, w: layout.hatBox.w, h: layout.hatBox.h, visible: true };
      } else {
        settleVisibleSlot(gSlot);
        gSlot.animate(
          [
            { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
            { transform: 'translate3d(0, 0, 0) scale(0.99, 1.015)', offset: 0.45 },
            { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
          ],
          { duration: 420, easing: EASE_OUT }
        );
        lastHatPos.visible = false;
      }
      return;
    }

    // --- В) СМЕНА ГЕРОЯ ИЛИ ЦВЕТА: оставляем вихревой разворот как есть ---
    const isSpeciesChange = mode === 'species';
    triggerStageFx(els.glupikWhirlFx, stageCenterX, bodyCenterY, 'is-whirling', 700, dir);

    const prevGSlot = els.glupikSlots[activeGlupikSlotIdx];
    const nextGSlotIdx = 1 - activeGlupikSlotIdx;
    const nextGSlot = els.glupikSlots[nextGSlotIdx];
    activeGlupikSlotIdx = nextGSlotIdx;

    const nextGCtx = nextGSlot.querySelector('.glupik-canvas').getContext('2d');
    nextGCtx.clearRect(0, 0, GLUPIK_CANVAS_SIZE, GLUPIK_CANVAS_SIZE);
    nextGCtx.drawImage(gData.shadedCanvas, 0, 0);
    drawHeadShadowOnSlot(nextGSlot.querySelector('.head-shadow-canvas'), gData.shadedCanvas, variant, hat);

    nextGSlot.style.setProperty('--glupik-size', `${layout.glupikSize.toFixed(1)}px`);
    nextGSlot.style.left = `${layout.glupikLeft.toFixed(1)}px`;
    nextGSlot.style.top = `${layout.glupikTop.toFixed(1)}px`;
    nextGSlot.style.transformOrigin = `${layout.gOriginX.toFixed(1)}% ${layout.gOriginY.toFixed(1)}%`;
    nextGSlot.classList.add('is-current');
    prevGSlot.classList.remove('is-current');

    cancelSlotAnimations(prevGSlot);
    settleVisibleSlot(nextGSlot);

    // Старый герой стремительно закручивается вокруг своей вертикальной оси внутрь торнадо
    const gOut = prevGSlot.animate(
      [
        { transform: 'translate3d(0, 0, 0) rotateY(0deg) rotate(0deg) scale(1, 1)', opacity: 1 },
        { transform: `translate3d(0, -10px, 0) rotateY(${(95 * dir).toFixed(0)}deg) rotate(${(-3.5 * dir).toFixed(1)}deg) scale(0.92, 1.05)`, opacity: 0.78, offset: 0.52 },
        { transform: `translate3d(0, -18px, 0) rotateY(${(195 * dir).toFixed(0)}deg) rotate(${(-6 * dir).toFixed(1)}deg) scale(0.74, 1.08)`, opacity: 0 },
      ],
      { duration: 290, easing: EASE_IN, fill: 'forwards' }
    );
    gOut.onfinish = () => {
      prevGSlot.style.opacity = '0';
    };

    // Новый герой эффектно раскручивается из центра вихря с упругим приземлением на цилиндр
    const inDur = isSpeciesChange ? 560 : 510;
    const gIn = nextGSlot.animate(
      [
        { transform: `translate3d(0, -20px, 0) rotateY(${(-215 * dir).toFixed(0)}deg) rotate(${(6 * dir).toFixed(1)}deg) scale(0.76, 1.08)`, opacity: 0 },
        { transform: `translate3d(0, -8px, 0) rotateY(${(-70 * dir).toFixed(0)}deg) rotate(${(2 * dir).toFixed(1)}deg) scale(0.96, 1.04)`, opacity: 1, offset: 0.42 },
        { transform: `translate3d(0, 0, 0) rotateY(${(16 * dir).toFixed(0)}deg) rotate(${(-1.6 * dir).toFixed(1)}deg) scale(1.042, 0.958)`, opacity: 1, offset: 0.74 },
        { transform: `translate3d(0, -1.5px, 0) rotateY(${(-4 * dir).toFixed(0)}deg) rotate(0.4deg) scale(0.992, 1.010)`, opacity: 1, offset: 0.89 },
        { transform: 'translate3d(0, 0, 0) rotateY(0deg) rotate(0deg) scale(1, 1)', opacity: 1 },
      ],
      { duration: inDur, delay: 95, easing: EASE_OUT, fill: 'forwards' }
    );
    gIn.onfinish = () => {
      nextGSlot.style.transform = 'translate3d(0, 0, 0) rotateY(0deg) rotate(0deg) scale(1, 1)';
      nextGSlot.style.opacity = '1';
    };

    pulsePedestalAndShadow(isSpeciesChange ? 1.0 : 0.78, 190);
    lastGlupikPos = { x: layout.glupikLeft, y: layout.glupikTop, size: layout.glupikSize };

    // Шапочка совершает вихревой пируэт вместе с героем и мягко садится на макушку
    const hSlot = els.hatSlots[activeHatSlotIdx];
    if (layout.hatBox && hData) {
      const hCtx = hSlot.querySelector('.hat-canvas').getContext('2d');
      hCtx.clearRect(0, 0, HAT_CANVAS_SIZE, HAT_CANVAS_SIZE);
      hCtx.drawImage(hData.shadedCanvas, 0, 0);

      const prevX = lastHatPos.visible ? lastHatPos.x : layout.hatBox.left;
      const prevY = lastHatPos.visible ? lastHatPos.y : layout.hatBox.top - 24;
      const dx = prevX - layout.hatBox.left;
      const dy = prevY - layout.hatBox.top;

      hSlot.style.setProperty('--hat-w', `${layout.hatBox.w.toFixed(1)}px`);
      hSlot.style.setProperty('--hat-h', `${layout.hatBox.h.toFixed(1)}px`);
      hSlot.style.left = `${layout.hatBox.left.toFixed(1)}px`;
      hSlot.style.top = `${layout.hatBox.top.toFixed(1)}px`;
      hSlot.style.transformOrigin = `50% ${layout.hatBox.originY.toFixed(1)}%`;
      hSlot.classList.add('is-current');
      settleVisibleSlot(hSlot);

      const liftY = Math.min(dy, 0) - (isSpeciesChange ? 32 : 22);

      const hMove = hSlot.animate(
        [
          { transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotateY(0deg) rotate(0deg) scale(1, 1)`, opacity: lastHatPos.visible ? 1 : 0 },
          { transform: `translate3d(${(dx * 0.35).toFixed(1)}px, ${liftY.toFixed(1)}px, 0) rotateY(${(-180 * dir).toFixed(0)}deg) rotate(${(-7 * dir).toFixed(1)}deg) scale(0.88, 1.06)`, opacity: 0.92, offset: 0.38 },
          { transform: `translate3d(0, 2.5px, 0) rotateY(${(16 * dir).toFixed(0)}deg) rotate(${(2 * dir).toFixed(1)}deg) scale(1.038, 0.962)`, opacity: 1, offset: 0.76 },
          { transform: 'translate3d(0, 0, 0) rotateY(0deg) rotate(0deg) scale(1, 1)', opacity: 1 },
        ],
        { duration: inDur + 120, easing: EASE_OUT, fill: 'forwards' }
      );
      hMove.onfinish = () => {
        hSlot.style.transform = 'translate3d(0, 0, 0) rotateY(0deg) rotate(0deg) scale(1, 1)';
        hSlot.style.opacity = '1';
      };

      lastHatPos = { x: layout.hatBox.left, y: layout.hatBox.top, w: layout.hatBox.w, h: layout.hatBox.h, visible: true };
    } else {
      hSlot.classList.remove('is-current');
      hSlot.style.opacity = '0';
      lastHatPos.visible = false;
    }
  }

  // Спокойная, прозрачная реакция при касании самого глюпика: мягкое растяжение и сжатие по вертикали без вращения
  function animateGentleNudge() {
    const gSlot = els.glupikSlots[activeGlupikSlotIdx];
    const hSlot = els.hatSlots[activeHatSlotIdx];
    const EASE = 'cubic-bezier(0.25, 1, 0.35, 1)';

    const stageCenterX = (els.stageViewport.clientWidth || 465) * 0.5;
    const bodyCenterY = lastGlupikPos.y + lastGlupikPos.size * 0.62;
    triggerStageFx(els.nudgeCalmFx, stageCenterX, bodyCenterY, 'is-rippling', 580, 1);

    settleVisibleSlot(gSlot);
    gSlot.animate(
      [
        { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
        { transform: 'translate3d(0, 0, 0) scale(0.974, 1.042)', offset: 0.30 },
        { transform: 'translate3d(0, 0, 0) scale(1.026, 0.974)', offset: 0.64 },
        { transform: 'translate3d(0, 0, 0) scale(0.996, 1.006)', offset: 0.85 },
        { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
      ],
      { duration: 560, easing: EASE }
    );

    if (lastHatPos.visible) {
      settleVisibleSlot(hSlot);
      hSlot.animate(
        [
          { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
          { transform: 'translate3d(0, -6.5px, 0) scale(0.985, 1.022)', offset: 0.30 },
          { transform: 'translate3d(0, 3.5px, 0) scale(1.018, 0.984)', offset: 0.64 },
          { transform: 'translate3d(0, -0.8px, 0) scale(1, 1)', offset: 0.85 },
          { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
        ],
        { duration: 560, easing: EASE }
      );
    }

    pulsePedestalAndShadow(0.32, 160);
  }

  /* ========================================================================
     3. ПОСТРОЕНИЕ UI БЕЗ ПЕРЕСОЗДАНИЯ DOM НА КЛИКАХ
     ======================================================================== */

  const speciesCardEls = [];
  const hatTileEls = new Map();
  let renderedSwatchSpeciesIdx = -1;
  let swatchBtnEls = [];

  function initSpeciesGridOnce() {
    els.speciesGrid.innerHTML = '';
    SPECIES.forEach((sp, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'species-card';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-label', sp.name);

      btn.innerHTML = `
        <span class="sp-paint" aria-hidden="true">
          <span class="sp-smoke sp-smoke-one"></span>
          <span class="sp-smoke sp-smoke-two"></span>
          <span class="sp-smoke sp-smoke-three"></span>
        </span>
        <span class="sp-border" aria-hidden="true"></span>
        <span class="species-title">${sp.name}</span>
        <span class="species-badge" aria-hidden="true">
          <canvas width="144" height="144"></canvas>
        </span>
      `;

      btn.addEventListener('click', () => {
        if (state.speciesIdx === idx) {
          animateGentleNudge();
          return;
        }
        const dir = idx > state.speciesIdx ? 1 : -1;
        state.speciesIdx = idx;
        syncControlsUI();
        transitionStage('species', dir);
      });

      els.speciesGrid.appendChild(btn);
      speciesCardEls.push(btn);

      // Загружаем миниатюру
      updateSpeciesCardThumb(idx);
    });
  }

  function updateSpeciesCardThumb(sIdx) {
    const sp = SPECIES[sIdx];
    const activeVar = sp.variants[state.variantBySpecies[sIdx] || 0];
    const canvas = speciesCardEls[sIdx].querySelector('canvas');
    getGlupikProcessed(activeVar).then(({ thumbCanvas }) => {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, 144, 144);
      ctx.drawImage(thumbCanvas, 0, 0);
    });
  }

  function initHatsGridOnce() {
    els.hatsGrid.innerHTML = '';
    HATS.forEach((hat) => {
      const tile = document.createElement('div');
      tile.className = 'hat-tile';
      tile.setAttribute('role', 'button');
      tile.setAttribute('tabindex', '0');
      tile.setAttribute('data-title', hat.name);
      tile.setAttribute('aria-label', hat.name);

      if (hat.isNone) {
        tile.innerHTML = `
          <svg class="none-hat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <circle cx="12" cy="12" r="9"></circle>
            <line x1="5.7" y1="5.7" x2="18.3" y2="18.3"></line>
          </svg>
        `;
      } else {
        tile.innerHTML = `
          <canvas class="hat-tile-canvas" width="110" height="110"></canvas>

        `;
        const c = tile.querySelector('canvas');
        getHatProcessed(hat).then((res) => {
          if (!res) return;
          const ctx = c.getContext('2d');
          ctx.clearRect(0, 0, 110, 110);
          ctx.drawImage(res.thumbCanvas, 0, 0);
        });
      }

      tile.addEventListener('click', (e) => {
        if (e.target.closest('.hat-bundle-toggle')) return;

        if (hat.isNone) {
          if (state.activeHatId === 'none' && state.bundleHatIds.length === 0) {
            animateGentleNudge();
            return;
          }
          state.activeHatId = 'none';
          state.bundleHatIds = [];
          syncControlsUI();
          transitionStage('hat');
          return;
        }

        if (state.activeHatId === hat.id) {
          animateGentleNudge();
          return;
        }

        state.activeHatId = hat.id;
        if (state.bundleHatIds.length <= 1) {
          state.bundleHatIds = [hat.id];
        } else if (!state.bundleHatIds.includes(hat.id)) {
          state.bundleHatIds.push(hat.id);
        }
        syncControlsUI();
        transitionStage('hat');
      });

      tile.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          tile.click();
        }
      });

      const toggleBtn = tile.querySelector('.hat-bundle-toggle');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const pos = state.bundleHatIds.indexOf(hat.id);
          const prevActive = state.activeHatId;
          if (pos >= 0) {
            state.bundleHatIds.splice(pos, 1);
            if (state.activeHatId === hat.id) {
              state.activeHatId = state.bundleHatIds[state.bundleHatIds.length - 1] || 'none';
            }
          } else {
            state.bundleHatIds.push(hat.id);
            state.activeHatId = hat.id;
          }
          syncControlsUI();
          if (state.activeHatId !== prevActive) {
            transitionStage('hat');
          }
        });
      }

      els.hatsGrid.appendChild(tile);
      hatTileEls.set(hat.id, tile);
    });
  }

  function originalSyncControlsUI() {
    // 1. Активная карточка вида
    speciesCardEls.forEach((btn, idx) => {
      const active = idx === state.speciesIdx;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', active ? 'true' : 'false');
    });

    // 2. Плоские кружочки цвета (перестраиваем список только если сменился вид)
    const sp = currentSpecies();
    const vIdx = currentVariantIdx();

    if (renderedSwatchSpeciesIdx !== state.speciesIdx) {
      renderedSwatchSpeciesIdx = state.speciesIdx;
      els.colorSwatches.innerHTML = '';
      swatchBtnEls = [];

      sp.variants.forEach((v, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'swatch-btn';
        btn.style.setProperty('--swatch-bg', v.swatch);
        btn.title = `${sp.name} — ${v.colorName}`;
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-label', v.colorName);

        btn.addEventListener('click', () => {
          const cur = currentVariantIdx();
          if (idx === cur) {
            animateGentleNudge();
            return;
          }
          const dir = idx > cur ? 1 : -1;
          state.variantBySpecies[state.speciesIdx] = idx;
          updateSpeciesCardThumb(state.speciesIdx);
          syncControlsUI();
          transitionStage('color', dir);
        });

        els.colorSwatches.appendChild(btn);
        swatchBtnEls.push(btn);
      });

      if (sp.variants.length === 1) {
        const note = document.createElement('span');
        note.className = 'single-color-note';
        note.textContent = 'единственный фирменный оттенок';
        els.colorSwatches.appendChild(note);
      }
    }

    swatchBtnEls.forEach((btn, idx) => {
      const active = idx === vIdx;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', active ? 'true' : 'false');
    });
    els.selectedColorLabel.textContent = currentVariant().colorName;

    // Видимость нижних стрелок на сцене (если цвет только 1 — слегка приглушаем)
    const singleColor = sp.variants.length <= 1;
    els.prevGlupikBtn.style.opacity = singleColor ? '0.28' : '1';
    els.nextGlupikBtn.style.opacity = singleColor ? '0.28' : '1';

    // 3. Состояние плиток шапочек (без пересоздания DOM)
    HATS.forEach((hat) => {
      const tile = hatTileEls.get(hat.id);
      if (!tile) return;
      const isWearing = state.activeHatId === hat.id;
      const isInBundle = !hat.isNone && state.bundleHatIds.includes(hat.id);
      tile.classList.toggle('is-wearing', isWearing);
      tile.classList.toggle('is-in-bundle', isInBundle);

      const toggleBtn = tile.querySelector('.hat-bundle-toggle');
      if (toggleBtn) {
        toggleBtn.textContent = isInBundle ? '✓' : '+';
        toggleBtn.title = isInBundle ? 'Убрать из набора' : 'Добавить ещё шапочку в набор (3 за 1 000 ₽)';
      }
    });

    const count = state.bundleHatIds.length;
    if (count === 0) {
      els.selectedHatLabel.textContent = 'без шапочки';
    } else if (count === 1) {
      els.selectedHatLabel.textContent = currentHat().name;
    } else {
      els.selectedHatLabel.textContent = `${currentHat().name} (+ ещё ${count - 1})`;
    }

    // 4. Акция «3 за 1 000 ₽», полоска гардероба и итоговая стоимость
    const pricing = calcHatsPricing(count);
    els.bundleStatus.classList.remove('is-promo-near', 'is-promo-hit');

    if (count === 0) {
      els.bundleStatus.textContent = 'Можно заказать глюпика без шапочки или выбрать любую сверху';
    } else if (count % 3 === 2) {
      els.bundleStatus.classList.add('is-promo-near');
      els.bundleStatus.textContent = 'Третья шапочка обойдётся всего в +200 ₽ по акции «3 за 1 000 ₽»';
    } else if (pricing.discount > 0) {
      els.bundleStatus.classList.add('is-promo-hit');
      els.bundleStatus.textContent = `Акция «3 за 1 000 ₽» применена — скидка ${formatRub(pricing.discount)}`;
    } else {
      els.bundleStatus.textContent = 'Нажми «+» в углу других шапочек, чтобы собрать комплект 3 за 1 000 ₽';
    }

    if (count > 1) {
      els.wardrobeTray.hidden = false;
      els.wardrobeCount.textContent = String(count);
      els.wardrobeChips.innerHTML = '';
      state.bundleHatIds.forEach((hId) => {
        const h = getHatById(hId);
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'wardrobe-chip' + (state.activeHatId === hId ? ' is-active' : '');
        chip.innerHTML = `
          <span>${h.name}</span>
          <span class="chip-remove" data-remove="${hId}" title="Убрать">×</span>
        `;
        chip.addEventListener('click', (e) => {
          if (e.target.closest('[data-remove]')) {
            e.stopPropagation();
            const prevActive = state.activeHatId;
            state.bundleHatIds = state.bundleHatIds.filter((id) => id !== hId);
            if (state.activeHatId === hId) {
              state.activeHatId = state.bundleHatIds[state.bundleHatIds.length - 1] || 'none';
            }
            syncControlsUI();
            if (state.activeHatId !== prevActive) transitionStage('hat');
            return;
          }
          if (state.activeHatId !== hId) {
            state.activeHatId = hId;
            syncControlsUI();
            transitionStage('hat');
          }
        });
        els.wardrobeChips.appendChild(chip);
      });
    } else {
      els.wardrobeTray.hidden = true;
    }

    els.priceCurrent.textContent = formatRub(pricing.total);
    if (pricing.discount > 0) {
      els.priceOld.hidden = false;
      els.priceOld.textContent = formatRub(pricing.rawTotal);
      els.discountPill.hidden = false;
      els.discountPill.textContent = `скидка ${formatRub(pricing.discount)}`;
    } else {
      els.priceOld.hidden = true;
      els.discountPill.hidden = true;
    }

    if (count === 0) {
      els.priceBreakdown.textContent = `Глюпик ${formatRub(BASE_GLUPIK_PRICE)} · без шапочки`;
    } else if (count === 1) {
      els.priceBreakdown.textContent = `Глюпик ${formatRub(BASE_GLUPIK_PRICE)} + шапочка ${formatRub(pricing.hatsPrice)}`;
    } else {
      els.priceBreakdown.textContent = `Глюпик ${formatRub(BASE_GLUPIK_PRICE)} + ${count} ${pluralHats(count)} (${formatRub(pricing.hatsPrice)})`;
    }

    const spAcc = sp.accusative;
    if (count === 0) {
      els.btnCartSubtext.textContent = `${spAcc} (${currentVariant().colorName}) · без шапочки`;
    } else if (count === 1) {
      els.btnCartSubtext.textContent = `${spAcc} + шапочку «${currentHat().name}»`;
    } else {
      els.btnCartSubtext.textContent = `${spAcc} + ${count} ${pluralHats(count, true)}`;
    }
  }

  /* ========================================================================
     4. НАВИГАЦИЯ СТРЕЛКАМИ (ЗАЦИКЛЕННАЯ СТРОГО В РАМКАХ ОДНОГО ГЛЮПИКА)
     ======================================================================== */

  function stepHat(delta) {
    const curIdx = HATS.findIndex((h) => h.id === state.activeHatId);
    const nextIdx = (curIdx + delta + HATS.length) % HATS.length;
    const nextHat = HATS[nextIdx];
    state.activeHatId = nextHat.id;

    if (nextHat.isNone) {
      state.bundleHatIds = [];
    } else if (state.bundleHatIds.length <= 1) {
      state.bundleHatIds = [nextHat.id];
    } else if (!state.bundleHatIds.includes(nextHat.id)) {
      state.bundleHatIds[state.bundleHatIds.length - 1] = nextHat.id;
    }

    syncControlsUI();
    transitionStage('hat', delta);
  }

  // Строгая зацикленность только по цветам выбранного героя!
  function stepGlupikColor(delta) {
    const variants = currentSpecies().variants;
    if (variants.length <= 1) {
      animateGentleNudge();
      return;
    }
    const cur = currentVariantIdx();
    const next = (cur + delta + variants.length) % variants.length;
    state.variantBySpecies[state.speciesIdx] = next;
    updateSpeciesCardThumb(state.speciesIdx);
    syncControlsUI();
    transitionStage('color', delta);
  }

  function triggerRandomLook() {
    els.diceIcon.animate(
      [{ transform: 'rotate(0deg)' }, { transform: 'rotate(180deg)' }],
      { duration: 360, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );

    let nextSpecies = Math.floor(Math.random() * SPECIES.length);
    if (nextSpecies === state.speciesIdx) {
      nextSpecies = (nextSpecies + 1) % SPECIES.length;
    }
    const variants = SPECIES[nextSpecies].variants;
    const nextVar = Math.floor(Math.random() * variants.length);

    const realHats = HATS.filter((h) => !h.isNone);
    let nextHat = realHats[Math.floor(Math.random() * realHats.length)];
    if (nextHat.id === state.activeHatId) {
      nextHat = realHats[(realHats.indexOf(nextHat) + 1) % realHats.length];
    }

    const dir = nextSpecies > state.speciesIdx ? 1 : -1;
    state.speciesIdx = nextSpecies;
    state.variantBySpecies[nextSpecies] = nextVar;
    state.activeHatId = nextHat.id;
    state.bundleHatIds = [nextHat.id];

    updateSpeciesCardThumb(nextSpecies);
    syncControlsUI();
    transitionStage('species', dir);
  }

  /* ========================================================================
     5. ФОНОВЫЕ ДУДЛЫ (КРУПНЕЕ, ЧАЩЕ, С ЖИВОЙ АНИМАЦИЕЙ) И КНОПКА КОРЗИНЫ
     ======================================================================== */

  function initDoodleBackground() {
    const svgShapes = [
      `<svg width="44" height="44" viewBox="0 0 36 36" fill="none"><path d="M18 11c0-4 6-4 6 0 4 0 4 6 0 6 4 0 4 6 0 6 0 4-6 4-6 0 0 4-6 4-6 0-4 0-4-6 0-6-4 0-4-6 0-6 0-4 6-4 6 0Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      `<svg width="38" height="38" viewBox="0 0 30 30" fill="none"><path d="M15 4l2.9 6.8 7.3.6-5.5 4.8 1.7 7.1-6.4-3.8-6.4 3.8 1.7-7.1-5.5-4.8 7.3-.6L15 4Z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>`,
      `<svg width="36" height="36" viewBox="0 0 28 28" fill="currentColor"><circle cx="9" cy="17" r="2.4"/><circle cx="18" cy="19" r="2.4"/><circle cx="14" cy="9" r="2.4"/></svg>`,
      `<svg width="46" height="30" viewBox="0 0 34 22" fill="none"><path d="M3 14c4-8 9-8 13 0s9 8 14-2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
      `<svg width="36" height="36" viewBox="0 0 28 28" fill="none"><path d="M14 5c6 0 9 3.5 9 9s-4 9-9.5 9S5 19.5 5 14 8.5 5 14 5Z" stroke="currentColor" stroke-width="2"/></svg>`,
      `<svg width="38" height="30" viewBox="0 0 28 22" fill="none"><path d="M5 7c3 8 15 8 18 0" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
      `<svg width="38" height="38" viewBox="0 0 32 32" fill="none"><path d="M16 4l2.4 8.2L26.6 16l-8.2 3.8L16 28l-2.4-8.2L5.4 16l8.2-3.8L16 4Z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>`,
      `<svg width="40" height="40" viewBox="0 0 34 34" fill="none"><path d="M18 17c0-2.5 3.5-2.5 3.5 0 0 3.5-5.5 3.5-5.5-1 0-5 7.5-5 7.5 1 0 6.5-10 6.5-10-1 0-7.5 11.5-8 13-2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`,
    ];

    const palette = ['#cfb9a6', '#bcd0b8', '#d4bac1', '#c3b9d4', '#d5c79e'];
    const spots = [
      [2, 5], [10, 14], [2, 27], [13, 38], [3, 52], [11, 66], [2, 81], [9, 93],
      [22, 4], [33, 8], [45, 4], [55, 9], [66, 4], [78, 8], [89, 4], [96, 12],
      [48, 24], [49, 46], [48, 68], [47, 86],
      [95, 25], [92, 39], [96, 53], [93, 67], [96, 81], [91, 94],
      [21, 91], [31, 95], [42, 92], [58, 95], [69, 92], [81, 95],
      [18, 19], [85, 16],
    ];

    const frag = document.createDocumentFragment();
    spots.forEach(([x, y], idx) => {
      const el = document.createElement('div');
      el.className = 'doodle-item';
      el.style.left = `${x}%`;
      el.style.top = `${y}%`;
      el.style.color = palette[idx % palette.length];
      const baseRot = (idx * 37) % 60 - 30;
      const scale = (0.94 + (idx % 4) * 0.08).toFixed(2);
      el.style.transform = `rotate(${baseRot}deg) scale(${scale})`;

      const dur = (6.4 + (idx % 5) * 1.15).toFixed(2);
      const delay = (-((idx * 1.37) % 7.5)).toFixed(2);
      const dx = ((idx % 2 === 0 ? 1 : -1) * (3 + (idx % 3) * 1.8)).toFixed(1);
      const spin = ((idx % 2 === 0 ? 1 : -1) * (5 + (idx % 4) * 2)).toFixed(1);

      el.innerHTML = `<span class="doodle-float" style="--doodle-dur:${dur}s; --doodle-delay:${delay}s; --doodle-dx:${dx}px; --doodle-spin:${spin}deg;">${svgShapes[idx % svgShapes.length]}</span>`;
      frag.appendChild(el);
    });
    els.doodleBg.appendChild(frag);
  }

  let kurlykTimer = 0;

  function addToCart() {
    const sp = currentSpecies();
    const v = currentVariant();
    const hats = state.bundleHatIds.map((id) => getHatById(id));
    const pricing = calcHatsPricing(hats.length);
    const previewHat = currentHat().isNone ? null : currentHat();

    sendToParent('fit:add', {look: exportLook()});

    animateGentleNudge();

    // Показываем реплику «Курлык!» шрифтом заголовка рядом с выглядывающим пингвином
    clearTimeout(kurlykTimer);
    els.btnAddToCart.classList.add('is-speaking');
    if (els.ctaKurlyk) {
      els.ctaKurlyk.classList.remove('is-popping');
      void els.ctaKurlyk.offsetWidth;
      els.ctaKurlyk.classList.add('is-popping');
    }
    kurlykTimer = setTimeout(() => {
      els.btnAddToCart.classList.remove('is-speaking');
      if (els.ctaKurlyk) els.ctaKurlyk.classList.remove('is-popping');
    }, 1580);
  }

  /* ========================================================================
     6. ПЛАВНАЯ ПОШТУЧНАЯ ФОНОВАЯ ПОДГРУЗКА (БЕЗ ФРИЗОВ ГЛАВНОГО ПОТОКА)
     ======================================================================== */

  function scheduleGentleWarmup() {
    const queue = [];
    // Сначала цвета текущего героя
    SPECIES[0].variants.slice(1).forEach((v) => queue.push(() => getGlupikProcessed(v)));
    // Затем остальные цвета остальных героев по одному с паузами
    SPECIES.slice(1).forEach((sp) => {
      sp.variants.slice(1).forEach((v) => queue.push(() => getGlupikProcessed(v)));
    });

    let i = 0;
    function nextStep() {
      if (i >= queue.length) return;
      queue[i++]().finally(() => {
        setTimeout(nextStep, 90);
      });
    }
    setTimeout(nextStep, 500);
  }

  function bindEvents() {
    els.prevHatBtn.addEventListener('click', () => stepHat(-1));
    els.nextHatBtn.addEventListener('click', () => stepHat(1));
    els.prevGlupikBtn.addEventListener('click', () => stepGlupikColor(-1));
    els.nextGlupikBtn.addEventListener('click', () => stepGlupikColor(1));
    els.btnRandom.addEventListener('click', triggerRandomLook);
    els.btnAddToCart.addEventListener('click', addToCart);

    els.glupikSlots.forEach((slot) => {
      slot.addEventListener('click', animateGentleNudge);
    });

    // Свайпы пальцем на мобильных
    let touchStartX = null;
    let touchStartY = null;
    els.stageViewport.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    els.stageViewport.addEventListener('touchend', (e) => {
      if (touchStartX === null) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        const rect = els.stageViewport.getBoundingClientRect();
        const relY = (touchStartY - rect.top) / rect.height;
        if (relY < 0.36) {
          stepHat(dx < 0 ? 1 : -1);
        } else {
          stepGlupikColor(dx < 0 ? 1 : -1);
        }
      }
      touchStartX = null;
      touchStartY = null;
    }, { passive: true });

    // Клавиатурные стрелки
    window.addEventListener('keydown', (e) => {
      if (e.target.matches('input, textarea, select')) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepGlupikColor(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepGlupikColor(1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        stepHat(-1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        stepHat(1);
      }
    });

    let resizeRaf = 0;
    window.addEventListener('resize', () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => transitionStage('instant'));
    });
  }


  // Bridge to the shop: the original canvas animations stay in this document.
  let parentStatus=null, applyingParent=false, feedbackTimer=0, bridgeReady=false;
  function exportLook(){return {sp:state.speciesIdx,co:currentVariantIdx(),hatEngineId:state.activeHatId};}
  function sendToParent(type,extra={}){if(window.parent!==window)window.parent.postMessage({type,...extra},location.protocol==='file:'?'*':location.origin);}
  function applyParentStatus(){
    if(!parentStatus)return;
    const s=parentStatus;
    els.priceCurrent.textContent=formatRub(s.setTotal);
    els.priceCurrent.classList.remove('is-prompt');
    els.priceOld.hidden=true;els.discountPill.hidden=true;
    document.getElementById('purchaseTitle').textContent=s.target?'Набор '+s.target:'Твой набор';
    document.getElementById('purchaseSelection').textContent=s.target?(s.hasHat?s.hatName+' · к глюпику «'+s.glupName+'»':s.glupName+' уже в корзине'):(s.glupName+(s.hasHat?' + '+s.hatName:' · без шапочки'));
    els.priceBreakdown.textContent=s.target?(s.hasHat?'Только шапочка, без второго глюпика':'Глюпика повторно добавлять не нужно'):(s.hasHat?'Глюпик '+formatRub(s.glupPrice)+' + шапочка '+formatRub(s.hatPrice):'Глюпик '+formatRub(s.glupPrice)+' · без шапочки');
    const context=document.getElementById('context');context.hidden=!s.target;context.textContent='Уже добавлено в корзину';
    document.getElementById('totalLabel').textContent='Итого за набор';
    const selection=document.getElementById('selection');selection.replaceChildren();
    function item(label,name,price){const row=document.createElement('div');row.className='summary-row';const text=document.createElement('span');text.className='item-name';text.append(label+' · ');const strong=document.createElement('strong');strong.textContent=name;text.append(strong);const dots=document.createElement('span');dots.className='item-dots';dots.setAttribute('aria-hidden','true');const amount=document.createElement('span');amount.className='item-price';amount.textContent=price;row.append(text,dots,amount);selection.append(row)}
    for(const entry of s.items){
      const label=entry.type==='g'?'Глюпик':entry.type==='h'?'Шапочка':'Открытка';
      const name=entry.type==='g'?entry.name.replace(' · ', ', '):entry.name.replace(/^(Шапочка|открытка) /i,'');
      item(label,name,formatRub(entry.price));
    }
    const addition=document.getElementById('additionPreview');addition.hidden=!s.target;
    addition.textContent=s.hasHat?'Добавится: '+s.hatName+' · '+formatRub(s.hatPrice):'Выбери шапочку, чтобы добавить её к этому набору.';
    document.querySelector('.explanation').textContent=s.hasHat?'Добавится ещё одна такая же фигурка с выбранной шапочкой.':'Добавится ещё одна такая же фигурка без шапочки.';
    els.btnAddToCart.querySelector('.btn-main-text').textContent=s.target?'Добавить шапочку':'Добавить в корзину';
    els.btnCartSubtext.textContent=s.target?'эту шапочку к набору':s.hasHat?'глюпика + шапочку':'глюпика без шапочки';
    els.btnAddToCart.disabled=s.disabled;
    els.bundleStatus.textContent='';
    els.wardrobeTray.hidden=true;
  }
  function syncControlsUI(){
    originalSyncControlsUI();
    applyParentStatus();
    if(!applyingParent&&bridgeReady)sendToParent('fit:look',{look:exportLook()});
  }
  window.addEventListener('message',event=>{
    if(event.source!==window.parent)return;
    if(location.protocol!=='file:'&&event.origin!==location.origin)return;
    const msg=event.data;if(!msg)return;
    if(msg.type==='fit:state'){
      parentStatus=msg;bridgeReady=true;
      const look=msg.look;
      if(!look||!SPECIES[look.sp]||!SPECIES[look.sp].variants[look.co]||!HATS.some(h=>h.id===look.hatEngineId))return;
      const changed=state.speciesIdx!==look.sp||(state.variantBySpecies[look.sp]||0)!==look.co||state.activeHatId!==look.hatEngineId;
      if(changed){
        applyingParent=true;
        state.speciesIdx=look.sp;state.variantBySpecies[look.sp]=look.co;state.activeHatId=look.hatEngineId;
        state.bundleHatIds=look.hatEngineId==='none'?[]:[look.hatEngineId];
        syncControlsUI();transitionStage('instant');applyingParent=false;
      }
      applyParentStatus();
    }
    if(msg.type==='fit:feedback'){
      const el=document.getElementById('fit-feedback');
      clearTimeout(feedbackTimer);el.textContent=msg.text;
      feedbackTimer=setTimeout(()=>{el.textContent=''},2600);
    }
  });
  document.getElementById('btnNewSet').addEventListener('click',()=>sendToParent('fit:new',{look:exportLook()}));
  document.getElementById('btnViewCart').addEventListener('click',()=>sendToParent('fit:cart'));
  let heightFrame=0;
  function reportHeight(){
    cancelAnimationFrame(heightFrame);
    heightFrame=requestAnimationFrame(()=>sendToParent('fit:height',{height:Math.ceil(document.querySelector('.page-shell').getBoundingClientRect().height)+12}));
  }
  new ResizeObserver(reportHeight).observe(document.querySelector('.page-shell'));
  document.fonts.ready.then(reportHeight);
  window.addEventListener('load',()=>{sendToParent('fit:ready');reportHeight()});
  sendToParent('fit:ready');reportHeight();

  // Инициализация
  // Move the existing node, preserving the dice animation and its event handlers.
  const stageActions=document.querySelector('.stage-footer');
  const stageActionsHome=stageActions.parentNode;
  const mobileFitting=window.matchMedia('(max-width:800px)');
  function placeStageActions(){
    if(mobileFitting.matches){
      document.querySelector('.controls-column').insertBefore(stageActions,document.querySelector('.summary-card'));
    }else if(stageActions.parentNode!==stageActionsHome){
      stageActionsHome.append(stageActions);
    }
    reportHeight();
  }
  mobileFitting.addEventListener('change',placeStageActions);
  placeStageActions();
  initDoodleBackground();
  initSpeciesGridOnce();
  initHatsGridOnce();
  bindEvents();
  syncControlsUI();
  transitionStage('instant');
  scheduleGentleWarmup();
})();
