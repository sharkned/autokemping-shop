/*
 * 3D-конфигуратор Автокемпинг.
 * Логика комплекта (цены, корзина, заявка) работает и без 3D;
 * сцена на Three.js подключается динамически — если WebGL недоступен,
 * показывается заглушка, а панель конфигурации продолжает работать.
 *
 * Чтобы добавить новый вариант снаряжения:
 *   1) добавьте товар в каталог (админка) и его slug в ConstructorController;
 *   2) добавьте radio/checkbox с data-opt и data-id/data-price/data-name в constructor.html;
 *   3) при желании нарисуйте для него модель в buildTent/buildAwning/... ниже.
 */

const CAR_LABELS = { suv: 'Кроссовер', offroad: 'Внедорожник', wagon: 'Универсал' };
const COLOR_LABELS = { graphite: 'Графит', pearl: 'Жемчужный', forest: 'Лесной', sand: 'Песчаный', ember: 'Терракота' };
const EQUIP_KEYS = ['tent', 'awning', 'kitchen', 'platform', 'power', 'fridge'];
const DEFAULTS = { car: 'suv', color: 'graphite', rails: true, tent: 'skycamp', awning: 'shadow', kitchen: false, platform: false, power: false, fridge: false };

const stageEl = document.querySelector('[data-constructor-stage]');
const canvasEl = document.getElementById('constructorCanvas');
const loadingEl = document.getElementById('constructorLoading');
const fallbackEl = document.getElementById('constructorFallback');
const stageCarName = document.getElementById('stageCarName');
const notesEl = document.getElementById('constructorNotes');
const kitEl = document.getElementById('cfgKit');
const countEl = document.getElementById('cfgCount');
const totalEl = document.getElementById('cfgTotal');
const savingsEl = document.getElementById('cfgSavings');
const savingsValueEl = document.getElementById('cfgSavingsValue');
const addBtn = document.getElementById('cfgAddToCart');
const quoteLink = document.getElementById('cfgQuoteLink');
const cartNote = document.getElementById('cfgCartNote');

const crossbars = {
  id: stageEl.dataset.crossbarsId || '',
  price: Number(stageEl.dataset.crossbarsPrice) || 0,
  oldPrice: Number(stageEl.dataset.crossbarsOldPrice) || 0,
  name: stageEl.dataset.crossbarsName || 'Поперечины',
  url: stageEl.dataset.crossbarsUrl || ''
};

const money = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
const rub = (value) => money.format(Number(value) || 0) + ' ₽';
/* Цены на витрине — «от N ₽»: точную стоимость менеджер подтверждает при заказе.
   Поставьте false, чтобы вернуть точные цены, зачёркнутые старые цены и «Выгоду». */
const PRICE_FROM = true;
const rubFrom = (value) => (PRICE_FROM ? 'от ' : '') + rub(value);
const plural = (n, one, few, many) => {
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b > 1 && b < 5) return few;
  if (b === 1) return one;
  return many;
};

/* ---------- Состояние ---------- */
const state = { ...DEFAULTS };

function readStateFromDom() {
  document.querySelectorAll('[data-opt]').forEach((input) => {
    const key = input.dataset.opt;
    if (input.type === 'radio') {
      if (input.checked) state[key] = input.value;
    } else {
      state[key] = input.checked;
    }
  });
}

function optionInput(key, value) {
  if (key === 'rails') return document.querySelector('[data-opt="rails"]');
  return document.querySelector(`[data-opt="${key}"][value="${value}"]`);
}

function productOf(input) {
  if (!input || !input.dataset.id) return null;
  return {
    key: input.dataset.opt,
    value: input.value,
    id: Number(input.dataset.id),
    name: input.dataset.name || '',
    url: input.dataset.url || '',
    price: Number(input.dataset.price) || 0,
    oldPrice: Number(input.dataset.oldPrice) || 0
  };
}

/* Комплект: выбранное снаряжение + автоматические поперечины при необходимости. */
function computeKit() {
  const items = [];
  let crossbarsNeeded = false;
  EQUIP_KEYS.forEach((key) => {
    const raw = state[key];
    if (!raw || raw === 'none') return;
    /* У чекбоксов состояние — boolean, а value в разметке равно имени опции */
    const value = raw === true ? key : raw;
    const input = optionInput(key, value);
    const product = productOf(input);
    if (product) items.push(product);
  });
  if (!state.rails && !state.platform && (state.tent !== 'none' || state.awning !== 'none') && crossbars.id) {
    crossbarsNeeded = true;
    items.push({
      key: 'crossbars', value: 'auto', id: Number(crossbars.id), name: crossbars.name, url: crossbars.url,
      price: crossbars.price, oldPrice: crossbars.oldPrice, auto: true
    });
  }
  const total = items.reduce((sum, item) => sum + item.price, 0);
  const oldTotal = items.reduce((sum, item) => sum + (item.oldPrice > item.price ? item.oldPrice : item.price), 0);
  return { items, total, oldTotal, savings: oldTotal - total, crossbarsNeeded };
}

function kitAsText(kit) {
  const parts = kit.items.map((item) => item.name + (item.auto ? ' (автоматически)' : ''));
  return 'Комплект из 3D-конфигуратора: ' + CAR_LABELS[state.car] + ', цвет ' + COLOR_LABELS[state.color] +
    (parts.length ? '; ' + parts.join('; ') : '; без снаряжения') + '. Итого: ' + rubFrom(kit.total) + '.';
}

/* ---------- Отрисовка панели ---------- */
function renderKit(kit) {
  kitEl.innerHTML = '';
  if (!kit.items.length) {
    const empty = document.createElement('li');
    empty.className = 'cfg-kit-empty';
    empty.textContent = 'Комплект пока пуст — выберите снаряжение выше.';
    kitEl.appendChild(empty);
  }
  kit.items.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'cfg-kit-item';

    const name = document.createElement('span');
    name.className = 'cfg-kit-name';
    name.textContent = item.name;
    if (item.auto) {
      const note = document.createElement('em');
      note.textContent = 'нужны для крепления без рейлингов';
      name.appendChild(note);
    }
    li.appendChild(name);

    const price = document.createElement('span');
    price.className = 'cfg-kit-price';
    if (!PRICE_FROM && item.oldPrice > item.price) {
      const old = document.createElement('s');
      old.textContent = rub(item.oldPrice);
      price.appendChild(old);
    }
    const value = document.createElement('span');
    value.textContent = rubFrom(item.price);
    price.appendChild(value);
    li.appendChild(price);

    if (!item.auto) {
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'cfg-kit-remove';
      remove.title = 'Убрать из комплекта';
      remove.setAttribute('aria-label', 'Убрать «' + item.name + '» из комплекта');
      remove.textContent = '×';
      remove.addEventListener('click', () => {
        const input = optionInput(item.key, item.value);
        if (!input) return;
        if (input.type === 'radio') {
          const none = optionInput(item.key, 'none');
          if (none) none.checked = true;
        } else {
          input.checked = false;
        }
        onStateChange();
      });
      li.appendChild(remove);
    }
    kitEl.appendChild(li);
  });

  countEl.textContent = kit.items.length + ' ' + plural(kit.items.length, 'позиция', 'позиции', 'позиций');
  totalEl.textContent = rubFrom(kit.total);
  if (!PRICE_FROM && kit.savings > 0) {
    savingsEl.hidden = false;
    savingsValueEl.textContent = rub(kit.savings);
  } else {
    savingsEl.hidden = true;
  }

  /* Подсказки о совместимости */
  notesEl.innerHTML = '';
  const notes = [];
  if (kit.crossbarsNeeded) {
    notes.push(['warn', 'Рейлинги отключены, поэтому в комплект автоматически добавлены поперечины «' + crossbars.name + '» — палатка и маркиза крепятся к ним.']);
  }
  if (state.platform && state.tent !== 'none') {
    notes.push(['ok', 'Палатка устанавливается на платформу Trail 160 — платформа берёт нагрузку на себя, рейлинги для неё не нужны.']);
  }
  if (state.tent !== 'none' && state.awning !== 'none' && !kit.crossbarsNeeded) {
    notes.push(['ok', 'Палатка и маркиза совместимы: маркиза крепится сбоку, палатка занимает центр крыши.']);
  }
  if (state.fridge && !state.power) {
    notes.push(['', 'Автохолодильник работает от бортовой сети 12 В. Для долгой стоянки можно добавить портативную станцию.']);
  }
  notes.forEach(([kind, text]) => {
    const div = document.createElement('div');
    div.className = 'cfg-note' + (kind ? ' cfg-note--' + kind : '');
    div.textContent = text;
    notesEl.appendChild(div);
  });

  /* Ссылка на заявку с описанием комплекта */
  const base = quoteLink.dataset.base || quoteLink.getAttribute('href').split('?')[0];
  quoteLink.dataset.base = base;
  if (kit.items.length) {
    quoteLink.href = base + '?product=' + kit.items[0].id + '&comment=' + encodeURIComponent(kitAsText(kit));
  } else {
    quoteLink.href = base;
  }
  if (stageCarName) stageCarName.textContent = CAR_LABELS[state.car] + ' · ' + COLOR_LABELS[state.color];
}

function onStateChange() {
  readStateFromDom();
  const kit = computeKit();
  renderKit(kit);
  if (cartNote) cartNote.hidden = true;
  if (typeof applySceneState === 'function') applySceneState(kit);
}

/* ---------- Корзина ---------- */
function csrfHeaders() {
  const meta = document.querySelector('meta[name="csrf"]');
  const headerMeta = document.querySelector('meta[name="csrf-header"]');
  const headerName = (headerMeta && headerMeta.content) || 'X-XSRF-TOKEN';
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
  const token = (match && decodeURIComponent(match[1])) || (meta && meta.content) || '';
  const headers = {};
  if (token) {
    headers[headerName] = token;
    headers['X-XSRF-TOKEN'] = token;
  }
  return headers;
}

function updateCartCounter(units) {
  const counter = document.querySelector('[data-cart-count]');
  if (!counter) return;
  counter.textContent = String(units);
  counter.classList.remove('is-bump');
  void counter.offsetWidth;
  counter.classList.add('is-bump');
}

function toast(message, type) {
  if (typeof window.shopToast === 'function') {
    window.shopToast(message, type || 'success');
    return;
  }
  if (cartNote) {
    cartNote.hidden = false;
    cartNote.textContent = message;
  }
}

async function addKitToCart() {
  const kit = computeKit();
  if (!kit.items.length) {
    toast('Сначала выберите хотя бы одну позицию комплекта.', 'error');
    return;
  }
  if (addBtn.disabled) return;
  const original = addBtn.textContent;
  addBtn.disabled = true;
  addBtn.textContent = 'Добавляем…';
  let added = 0;
  let units = 0;
  try {
    const headers = Object.assign({ 'Content-Type': 'application/json', 'Accept': 'application/json' }, csrfHeaders());
    for (const item of kit.items) {
      const response = await fetch('/api/cart/items', {
        method: 'POST',
        credentials: 'same-origin',
        headers,
        body: JSON.stringify({ productId: item.id, quantity: 1 })
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const dto = await response.json();
      units = dto.units != null ? dto.units : units;
      added += 1;
    }
    updateCartCounter(units);
    toast('Комплект добавлен в корзину: ' + added + ' ' + plural(added, 'позиция', 'позиции', 'позиций') + '.', 'success');
    if (cartNote) {
      cartNote.hidden = false;
      cartNote.innerHTML = '';
      cartNote.append('Комплект в корзине. ');
      const link = document.createElement('a');
      link.href = '/cart';
      link.textContent = 'Перейти в корзину →';
      cartNote.appendChild(link);
    }
  } catch (error) {
    if (added > 0) updateCartCounter(units);
    toast(added > 0
      ? 'Удалось добавить только часть комплекта (' + added + '). Проверьте корзину и наличие товаров.'
      : 'Не получилось добавить комплект. Попробуйте ещё раз или напишите нам.', 'error');
  } finally {
    addBtn.disabled = false;
    addBtn.textContent = original;
  }
}

/* ---------- Сброс конфигурации ---------- */
function resetConfig() {
  document.querySelectorAll('[data-opt]').forEach((input) => {
    const key = input.dataset.opt;
    if (input.type === 'radio') {
      input.checked = input.value === DEFAULTS[key];
    } else {
      input.checked = Boolean(DEFAULTS[key]);
    }
  });
  onStateChange();
}

/* ---------- Слушатели ---------- */
document.querySelectorAll('[data-opt]').forEach((input) => {
  input.addEventListener('change', onStateChange);
});
const resetBtn = document.querySelector('[data-config-reset]');
if (resetBtn) resetBtn.addEventListener('click', resetConfig);
if (addBtn) addBtn.addEventListener('click', addKitToCart);

readStateFromDom();
renderKit(computeKit());

/* ============================================================
   3D-сцена (Three.js)
   ============================================================ */
let THREE = null;
let renderer = null;
let scene = null;
let camera = null;
let carGroup = null;
let currentCarType = null;
let currentSpec = null;
let turntable = null;
let sceneReady = false;
/* Оптимизация рендера: рисуем только когда сцена видна и что-то меняется */
let stageVisible = true;
let needsDraw = true;
let lastDrawAt = 0;

const paint = { material: null, current: null, target: null };
const equip = {
  skycamp: null, lite: null, shadow: null, quick: null, kitchen: null,
  platform: null, power: null, fridge: null, rails: null, crossbars: null
};
/* Текущие и целевые значения анимаций (0..1) */
const anim = { skyOpen: 0, liteOpen: 0, shadowDeploy: 0, quickDeploy: 0, kitchenSlide: 0, platformShow: 0, powerShow: 0, fridgeShow: 0, railsShow: 0, crossbarsShow: 0 };
const targets = { ...anim };
const sceneState = { ...DEFAULTS };

const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Параметры кузова ---------- */
const CAR_SPECS = {
  suv: {
    L: 2.32, width: 1.9, bottomY: 0.27, wheelR: 0.385, archR: 0.48, frontAxle: 1.44, rearAxle: -1.40,
    hoodY: 1.04, beltY: 1.09, hoodBackX: 1.05, cowlX: 0.98, roofFrontX: 0.32, roofRearX: -1.72,
    roofY: 1.70, rearGlassBaseX: -2.20, cabinHalf: 0.88, roofHalfFactor: 0.80
  },
  offroad: {
    L: 2.42, width: 1.98, bottomY: 0.37, wheelR: 0.45, archR: 0.56, frontAxle: 1.50, rearAxle: -1.46,
    hoodY: 1.17, beltY: 1.21, hoodBackX: 1.08, cowlX: 1.0, roofFrontX: 0.62, roofRearX: -1.88,
    roofY: 1.92, rearGlassBaseX: -2.28, cabinHalf: 0.94, roofHalfFactor: 0.88, spare: true
  },
  wagon: {
    L: 2.38, width: 1.84, bottomY: 0.21, wheelR: 0.345, archR: 0.43, frontAxle: 1.46, rearAxle: -1.42,
    hoodY: 0.92, beltY: 0.99, hoodBackX: 0.92, cowlX: 0.86, roofFrontX: 0.12, roofRearX: -1.50,
    roofY: 1.50, rearGlassBaseX: -2.28, cabinHalf: 0.85, roofHalfFactor: 0.80
  }
};

const PAINTS = {
  graphite: { color: 0x2f3438, metalness: 0.65, roughness: 0.3 },
  pearl: { color: 0xe4e2da, metalness: 0.2, roughness: 0.28 },
  forest: { color: 0x1f3d2e, metalness: 0.5, roughness: 0.32 },
  sand: { color: 0xb49c74, metalness: 0.45, roughness: 0.34 },
  ember: { color: 0x9a3a22, metalness: 0.5, roughness: 0.3 }
};

/* ---------- Материалы ---------- */
const M = {};
function initMaterials() {
  M.glass = new THREE.MeshPhysicalMaterial({ color: 0x0c1512, metalness: 0.35, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.4, side: THREE.DoubleSide });
  M.dark = new THREE.MeshStandardMaterial({ color: 0x1b1f1e, roughness: 0.72, metalness: 0.15 });
  M.plastic = new THREE.MeshStandardMaterial({ color: 0x232827, roughness: 0.86, metalness: 0.05 });
  M.rubber = new THREE.MeshStandardMaterial({ color: 0x121413, roughness: 0.94, metalness: 0.0 });
  M.alloy = new THREE.MeshStandardMaterial({ color: 0xb9bfc0, roughness: 0.28, metalness: 0.92 });
  M.chrome = new THREE.MeshStandardMaterial({ color: 0xd7dcdc, roughness: 0.14, metalness: 1.0, envMapIntensity: 1.3 });
  M.headlight = new THREE.MeshStandardMaterial({ color: 0xfff6e2, emissive: 0xffe6b8, emissiveIntensity: 1.5, roughness: 0.2, metalness: 0.1 });
  M.taillight = new THREE.MeshStandardMaterial({ color: 0x8c1c12, emissive: 0xd92a14, emissiveIntensity: 1.3, roughness: 0.3 });
  M.ember = new THREE.MeshStandardMaterial({ color: 0xc9663a, roughness: 0.5, metalness: 0.2 });
  M.canvas = new THREE.MeshStandardMaterial({ color: 0x5c6247, roughness: 0.92, metalness: 0.0, side: THREE.DoubleSide });
  M.canvasDark = new THREE.MeshStandardMaterial({ color: 0x39402f, roughness: 0.9, metalness: 0.0, side: THREE.DoubleSide });
  M.shell = new THREE.MeshStandardMaterial({ color: 0x2c322e, roughness: 0.55, metalness: 0.35 });
  M.shellLight = new THREE.MeshStandardMaterial({ color: 0xb9b3a2, roughness: 0.6, metalness: 0.1 });
  M.wood = new THREE.MeshStandardMaterial({ color: 0xa9855a, roughness: 0.8, metalness: 0.0 });
  M.glow = new THREE.MeshStandardMaterial({ color: 0xffc27a, emissive: 0xffa24a, emissiveIntensity: 1.1, roughness: 0.6, side: THREE.DoubleSide });
  M.white = new THREE.MeshStandardMaterial({ color: 0xe9ebe6, roughness: 0.5, metalness: 0.1 });
  M.green = new THREE.MeshStandardMaterial({ color: 0x3e6b4c, roughness: 0.55, metalness: 0.15 });
  M.tarp = new THREE.MeshStandardMaterial({ color: 0x6a6f5a, roughness: 0.9, metalness: 0.0, side: THREE.DoubleSide });
  M.crossbar = new THREE.MeshStandardMaterial({ color: 0x262b2a, roughness: 0.5, metalness: 0.5 });
}

/* ---------- Окружение (процедурная equirect-карта для отражений) ---------- */
function buildEnvironment() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d');
  const sky = ctx.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, '#1c2a25');
  sky.addColorStop(0.38, '#5d7a6c');
  sky.addColorStop(0.5, '#c9d6c6');
  sky.addColorStop(0.56, '#6f7a6c');
  sky.addColorStop(1, '#141b18');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1024, 512);
  /* Тёплое солнце у горизонта */
  let g = ctx.createRadialGradient(760, 190, 4, 760, 190, 190);
  g.addColorStop(0, 'rgba(255,244,220,1)');
  g.addColorStop(0.12, 'rgba(255,214,160,.85)');
  g.addColorStop(1, 'rgba(255,180,110,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);
  /* Тёплый отсвет сбоку */
  g = ctx.createRadialGradient(180, 230, 10, 180, 230, 240);
  g.addColorStop(0, 'rgba(230,120,64,.55)');
  g.addColorStop(1, 'rgba(230,120,64,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(tex).texture;
  tex.dispose();
  pmrem.dispose();
  return env;
}

/* ---------- Сцена, камера, свет, подиум ---------- */
function initScene() {
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (error) {
    showFallback();
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x10281f, 16, 34);
  scene.environment = buildEnvironment();
  scene.environmentIntensity = 0.85;

  camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);

  const hemi = new THREE.HemisphereLight(0xd7e8dc, 0x1a2a22, 0.55);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xfff0dd, 2.6);
  key.position.set(6.5, 9, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -6; key.shadow.camera.right = 6;
  key.shadow.camera.top = 6; key.shadow.camera.bottom = -6;
  key.shadow.camera.near = 1; key.shadow.camera.far = 26;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  scene.add(key);

  const rim = new THREE.DirectionalLight(0xff8a4c, 1.5);
  rim.position.set(-7, 4.5, -5);
  scene.add(rim);

  const fill = new THREE.DirectionalLight(0x9fc9b6, 0.55);
  fill.position.set(-4, 3.5, 7);
  scene.add(fill);

  initMaterials();
  initTurntable();
  initControls();
  initSceneState();
  sceneReady = true;
  rebuildCar();
  applySceneState(computeKit());
  if (loadingEl) loadingEl.classList.add('is-hidden');
  resizeScene();
  if (window.ResizeObserver) new ResizeObserver(resizeScene).observe(stageEl);
  window.addEventListener('resize', resizeScene);
  if (window.IntersectionObserver) {
    new IntersectionObserver((entries) => {
      const visible = entries[0].isIntersecting;
      if (visible && !stageVisible) needsDraw = true;
      stageVisible = visible;
    }, { threshold: 0.01 }).observe(stageEl);
  }
  renderer.setAnimationLoop(renderFrame);
}

function showFallback() {
  if (fallbackEl) fallbackEl.hidden = false;
  if (loadingEl) loadingEl.classList.add('is-hidden');
  if (stageEl) stageEl.classList.add('is-fallback');
}

function initTurntable() {
  const group = new THREE.Group();
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(4.6, 4.75, 0.1, 72),
    new THREE.MeshStandardMaterial({ color: 0x15231d, roughness: 0.82, metalness: 0.2 })
  );
  disc.position.y = -0.05;
  disc.receiveShadow = true;
  group.add(disc);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(4.62, 0.018, 8, 96),
    new THREE.MeshStandardMaterial({ color: 0xc9663a, emissive: 0xc9663a, emissiveIntensity: 1.1, roughness: 0.4 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.005;
  group.add(ring);

  const inner = new THREE.Mesh(
    new THREE.RingGeometry(4.15, 4.17, 96),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.09, side: THREE.DoubleSide })
  );
  inner.rotation.x = -Math.PI / 2;
  inner.position.y = 0.004;
  group.add(inner);

  /* Мягкая контактная тень под машиной */
  const shadowTex = makeBlobShadowTexture();
  const blob = new THREE.Mesh(
    new THREE.PlaneGeometry(6.6, 3.6),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.62, depthWrite: false })
  );
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = 0.006;
  group.add(blob);

  turntable = group;
  scene.add(group);
}

function makeBlobShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 20, 128, 128, 124);
  g.addColorStop(0, 'rgba(0,0,0,.72)');
  g.addColorStop(0.55, 'rgba(0,0,0,.42)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

/* ---------- Сборка автомобиля ---------- */
function disposeGroup(group) {
  group.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
  });
}

function rebuildCar() {
  if (!sceneReady) return;
  if (carGroup) {
    scene.remove(carGroup);
    disposeGroup(carGroup);
  }
  const type = sceneState.car;
  currentCarType = type;
  currentSpec = CAR_SPECS[type] || CAR_SPECS.suv;
  carGroup = buildCar(currentSpec, type);
  scene.add(carGroup);
  /* Краска */
  const preset = PAINTS[sceneState.color] || PAINTS.graphite;
  paint.material.metalness = preset.metalness;
  paint.material.roughness = preset.roughness;
  if (!paint.current) {
    paint.current = new THREE.Color(preset.color);
    paint.material.color.copy(paint.current);
  }
  paint.target = new THREE.Color(preset.color);
  equip.rails = carGroup.getObjectByName('rails') || null;
  equip.crossbars = carGroup.getObjectByName('crossbars') || null;
  equip.skycamp = carGroup.getObjectByName('skycamp') || null;
  equip.lite = carGroup.getObjectByName('lite') || null;
  equip.shadow = carGroup.getObjectByName('shadow') || null;
  equip.quick = carGroup.getObjectByName('quick') || null;
  equip.platform = carGroup.getObjectByName('platform') || null;
  equip.kitchen = carGroup.getObjectByName('kitchen') || null;
  equip.power = carGroup.getObjectByName('power') || null;
  equip.fridge = carGroup.getObjectByName('fridge') || null;
  if (reduceMotion) {
    Object.keys(anim).forEach((k) => { anim[k] = targets[k]; });
  }
  updateEquipmentTransforms();
}

function halfAt(sp, y) {
  const base = sp.cabinHalf - 0.01;
  const k = Math.min(1, Math.max(0, (y - sp.beltY) / (sp.roofY - sp.beltY)));
  return base * (1 - (1 - sp.roofHalfFactor) * k);
}

function buildBodyShape(sp) {
  const pts = [];
  const t = Math.asin((sp.wheelR - sp.bottomY) / sp.archR);
  const dx = Math.cos(t) * sp.archR;
  const arch = (cx) => {
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI + t - (Math.PI + 2 * t) * (i / 24);
      pts.push([cx + Math.cos(a) * sp.archR, sp.wheelR + Math.sin(a) * sp.archR]);
    }
  };
  pts.push([-sp.L + 0.08, sp.bottomY + 0.02], [sp.rearAxle - dx, sp.bottomY]);
  arch(sp.rearAxle);
  pts.push([sp.frontAxle - dx, sp.bottomY]);
  arch(sp.frontAxle);
  pts.push(
    [sp.L - 0.10, sp.bottomY], [sp.L - 0.02, sp.bottomY + 0.12], [sp.L, sp.bottomY + 0.3],
    [sp.L, sp.hoodY - 0.16], [sp.L - 0.06, sp.hoodY - 0.03], [sp.L - 0.22, sp.hoodY],
    [sp.hoodBackX, sp.hoodY], [sp.cowlX, sp.beltY], [sp.roofRearX + 0.15, sp.beltY + 0.02],
    [-sp.L + 0.14, sp.beltY + 0.02], [-sp.L + 0.03, sp.beltY - 0.08], [-sp.L, sp.beltY - 0.3],
    [-sp.L, sp.bottomY + 0.28], [-sp.L + 0.06, sp.bottomY + 0.04]
  );
  const shape = new THREE.Shape();
  pts.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
  shape.closePath();
  return shape;
}

function buildGreenhouseShape(sp) {
  const g = new THREE.Shape();
  g.moveTo(sp.cowlX - 0.02, sp.beltY - 0.03);
  g.lineTo(sp.roofFrontX + 0.10, sp.roofY - 0.05);
  g.quadraticCurveTo(sp.roofFrontX + 0.02, sp.roofY, sp.roofFrontX - 0.10, sp.roofY);
  g.lineTo(sp.roofRearX + 0.10, sp.roofY);
  g.quadraticCurveTo(sp.roofRearX - 0.01, sp.roofY, sp.roofRearX - 0.06, sp.roofY - 0.07);
  g.lineTo(sp.rearGlassBaseX, sp.beltY - 0.03);
  g.closePath();
  return g;
}

/* Полигон бокового стекла с наклоном (tumblehome) */
function sideGlass(points, sp, side) {
  const verts = [];
  points.forEach(([x, y]) => verts.push(x, y, side * (halfAt(sp, y) + 0.012)));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setIndex(points.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, M.glass);
}

/* Четырёхугольное стекло на наклонной плоскости (лобовое/заднее) */
function slopedGlass(x0, y0, x1, y1, sp, half0, half1, normalSign) {
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (dy / len) * normalSign, ny = (-dx / len) * normalSign;
  const off = 0.014;
  const a = [x0 + nx * off, y0 + ny * off, -half0], b = [x0 + nx * off, y0 + ny * off, half0];
  const c = [x1 + nx * off, y1 + ny * off, half1], d = [x1 + nx * off, y1 + ny * off, -half1];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...d], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, M.glass);
}

function box(w, h, d, material, x, y, z, opts) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = !(opts && opts.noCast);
  mesh.receiveShadow = true;
  return mesh;
}

function buildCar(sp, type) {
  const group = new THREE.Group();
  const half = sp.width / 2;

  /* Кузов */
  paint.material = new THREE.MeshPhysicalMaterial({
    color: PAINTS[sceneState.color] ? PAINTS[sceneState.color].color : 0x2f3438,
    metalness: 0.55, roughness: 0.32, clearcoat: 1.0, clearcoatRoughness: 0.08, envMapIntensity: 1.15
  });
  const depth = sp.width - 0.12;
  const bodyGeo = new THREE.ExtrudeGeometry(buildBodyShape(sp), {
    depth, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3, curveSegments: 8
  });
  bodyGeo.translate(0, 0, -depth / 2);
  const body = new THREE.Mesh(bodyGeo, paint.material);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  /* Кабина (с наклоном крыши внутрь) */
  const cabinDepth = sp.cabinHalf * 2 - 0.1;
  const cabinGeo = new THREE.ExtrudeGeometry(buildGreenhouseShape(sp), {
    depth: cabinDepth, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2
  });
  cabinGeo.translate(0, 0, -cabinDepth / 2);
  const pos = cabinGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const k = Math.min(1, Math.max(0, (y - sp.beltY) / (sp.roofY - sp.beltY)));
    const factor = 1 - (1 - sp.roofHalfFactor) * k;
    pos.setZ(i, pos.getZ(i) * factor);
  }
  pos.needsUpdate = true;
  cabinGeo.computeVertexNormals();
  const cabin = new THREE.Mesh(cabinGeo, paint.material);
  cabin.castShadow = true;
  cabin.receiveShadow = true;
  group.add(cabin);

  /* Стёкла */
  const beltLow = sp.beltY + 0.07;
  const roofHigh = sp.roofY - 0.11;
  const bPillar = 0.16;
  [-1, 1].forEach((side) => {
    group.add(sideGlass([
      [bPillar + 0.04, beltLow], [sp.cowlX - 0.17, beltLow], [sp.roofFrontX + 0.13, roofHigh], [bPillar + 0.04, roofHigh]
    ], sp, side));
    group.add(sideGlass([
      [bPillar - 0.03, beltLow], [sp.rearGlassBaseX + 0.22, beltLow], [sp.roofRearX + 0.07, roofHigh], [bPillar - 0.03, roofHigh]
    ], sp, side));
  });
  const wBase = halfAt(sp, sp.beltY) - 0.08;
  const wTop = halfAt(sp, sp.roofY) - 0.10;
  group.add(slopedGlass(sp.cowlX - 0.05, sp.beltY + 0.03, sp.roofFrontX + 0.04, sp.roofY - 0.05, sp, wBase, wTop, 1));
  group.add(slopedGlass(sp.rearGlassBaseX + 0.03, sp.beltY + 0.03, sp.roofRearX - 0.03, sp.roofY - 0.05, sp, halfAt(sp, sp.beltY) - 0.11, halfAt(sp, sp.roofY) - 0.12, -1));

  /* Хромированная линия окон и ручки дверей */
  const beltLen = sp.cowlX - (-sp.L + 0.2);
  const beltX = (sp.cowlX + (-sp.L + 0.2)) / 2;
  [-1, 1].forEach((side) => {
    group.add(box(beltLen, 0.022, 0.03, M.chrome, beltX, sp.beltY + 0.015, side * (half - 0.035), { noCast: true }));
    [0.46, -0.44].forEach((hx) => {
      group.add(box(0.17, 0.028, 0.03, M.chrome, hx, sp.beltY - 0.13, side * (half + 0.004)));
    });
  });

  /* Зеркала */
  [-1, 1].forEach((side) => {
    group.add(box(0.2, 0.11, 0.16, paint.material, sp.cowlX - 0.3, sp.beltY + 0.11, side * (half + 0.09)));
  });

  /* Порог и накладки арок */
  group.add(box(sp.L * 2 - 0.75, 0.1, sp.width + 0.015, M.plastic, 0, sp.bottomY + 0.07, 0));
  const t = Math.asin((sp.wheelR - sp.bottomY) / sp.archR);
  [sp.frontAxle, sp.rearAxle].forEach((ax) => {
    [-1, 1].forEach((side) => {
      const trim = new THREE.Mesh(new THREE.TorusGeometry(sp.archR + 0.025, 0.045, 8, 30, Math.PI + 2 * t), M.plastic);
      trim.position.set(ax, sp.wheelR, side * (half - 0.035));
      trim.rotation.z = -t;
      trim.castShadow = true;
      group.add(trim);
    });
  });

  /* Колёса */
  const wheelZ = half - 0.1;
  [[sp.frontAxle, 1], [sp.frontAxle, -1], [sp.rearAxle, 1], [sp.rearAxle, -1]].forEach(([ax, side]) => {
    const wheel = buildWheel(sp.wheelR, 0.27);
    wheel.position.set(ax, sp.wheelR, side * wheelZ);
    if (side < 0) wheel.rotation.y = Math.PI;
    group.add(wheel);
  });

  /* Передняя часть: решётка, фары, бампер */
  const grilleY = sp.hoodY - 0.3;
  group.add(box(0.06, 0.26, 0.92, M.dark, sp.L + 0.002, grilleY, 0));
  for (let i = -1; i <= 1; i++) {
    group.add(box(0.065, 0.022, 0.86, M.chrome, sp.L + 0.008, grilleY + i * 0.075, 0, { noCast: true }));
  }
  [-1, 1].forEach((side) => {
    group.add(box(0.07, 0.14, 0.34, M.headlight, sp.L - 0.02, grilleY + 0.02, side * (half - 0.26)));
    group.add(box(0.07, 0.12, 0.16, M.headlight, sp.L - 0.05, grilleY - 0.15, side * (half - 0.14)));
    group.add(box(0.06, 0.22, 0.28, M.taillight, -sp.L + 0.01, sp.beltY - 0.3, side * (half - 0.2)));
  });
  group.add(box(0.2, 0.22, sp.width - 0.1, M.plastic, sp.L - 0.04, sp.bottomY + 0.22, 0));
  group.add(box(0.06, 0.09, 0.72, M.alloy, sp.L + 0.055, sp.bottomY + 0.15, 0));
  group.add(box(0.2, 0.22, sp.width - 0.1, M.plastic, -sp.L + 0.04, sp.bottomY + 0.24, 0));
  group.add(box(0.06, 0.09, 0.72, M.alloy, -sp.L - 0.055, sp.bottomY + 0.17, 0));

  /* Запаска на двери у внедорожника */
  if (sp.spare) {
    const spare = buildWheel(sp.wheelR * 0.92, 0.24, true);
    spare.rotation.y = Math.PI / 2;
    spare.position.set(-sp.L - 0.12, sp.beltY - 0.12, 0.05);
    group.add(spare);
  }

  /* Оборудование на крыше (пересобирается вместе с кузовом) */
  const roof = {
    top: sp.roofY,
    half: sp.roofY ? halfAt(sp, sp.roofY) : 0.72,
    front: sp.roofFrontX,
    rear: sp.roofRearX,
    beltY: sp.beltY
  };
  group.add(buildRails(roof));
  group.add(buildCrossbars(roof));
  group.add(buildPlatform(roof));
  group.add(buildTentSky(roof, sp));
  group.add(buildTentLite(roof, sp));
  group.add(buildAwningShadow(roof, sp));
  group.add(buildAwningQuick(roof, sp));

  /* Наземное снаряжение (в тех же координатах, что и машина) */
  group.add(buildKitchen(sp));
  group.add(buildPower());
  group.add(buildFridge());

  return group;
}

function buildWheel(r, width, noSpokes) {
  const wheel = new THREE.Group();
  const profile = [
    new THREE.Vector2(r * 0.62, -width / 2), new THREE.Vector2(r * 0.9, -width / 2),
    new THREE.Vector2(r, -width * 0.34), new THREE.Vector2(r, width * 0.34),
    new THREE.Vector2(r * 0.9, width / 2), new THREE.Vector2(r * 0.62, width / 2)
  ];
  const tireGeo = new THREE.LatheGeometry(profile, 36);
  tireGeo.rotateX(Math.PI / 2);
  const tire = new THREE.Mesh(tireGeo, M.rubber);
  tire.castShadow = true;
  wheel.add(tire);

  /* Тёмный диск и ступица */
  const backGeo = new THREE.CylinderGeometry(r * 0.62, r * 0.62, width * 0.5, 28);
  backGeo.rotateX(Math.PI / 2);
  const back = new THREE.Mesh(backGeo, M.dark);
  wheel.add(back);

  if (!noSpokes) {
    const rimGeo = new THREE.TorusGeometry(r * 0.58, r * 0.055, 8, 28);
    const rim = new THREE.Mesh(rimGeo, M.alloy);
    rim.position.z = width * 0.3;
    wheel.add(rim);
    for (let i = 0; i < 5; i++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(r * 0.1, r * 1.12, width * 0.16), M.alloy);
      spoke.position.z = width * 0.27;
      spoke.rotation.z = (i / 5) * Math.PI * 2;
      wheel.add(spoke);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.2, r * 0.22, width * 0.3, 20), M.alloy);
    hub.rotation.x = Math.PI / 2;
    hub.position.z = width * 0.28;
    wheel.add(hub);
  } else {
    const cover = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.6, r * 0.6, width * 0.52, 24), M.dark);
    cover.rotation.x = Math.PI / 2;
    wheel.add(cover);
  }
  return wheel;
}

/* ============================================================
   Снаряжение: каждая функция возвращает Group с именем,
   который используется в rebuildCar/updateEquipmentTransforms.
   ============================================================ */

function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
function smooth(t) { return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

/* Рейлинги на крыше */
function buildRails(roof) {
  const group = new THREE.Group();
  group.name = 'rails';
  const inner = new THREE.Group();
  inner.position.y = roof.top;
  const len = Math.max(0.6, roof.front - roof.rear - 0.28);
  const cx = (roof.front + roof.rear) / 2 + 0.02;
  const z = roof.half * 0.8;
  [-1, 1].forEach((side) => {
    inner.add(box(len, 0.045, 0.05, M.crossbar, cx, 0.065, side * z));
    [cx - len / 2 + 0.1, cx + len / 2 - 0.1].forEach((fx) => {
      inner.add(box(0.1, 0.045, 0.07, M.plastic, fx, 0.025, side * z));
    });
  });
  group.add(inner);
  group.userData.inner = inner;
  return group;
}

/* Поперечины (автоматически, если нет рейлингов) */
function buildCrossbars(roof) {
  const group = new THREE.Group();
  group.name = 'crossbars';
  const inner = new THREE.Group();
  inner.position.y = roof.top;
  const z = roof.half * 0.82;
  const span = (roof.half + 0.09) * 2;
  [roof.front - 0.22, roof.rear + 0.46].forEach((bx) => {
    inner.add(box(0.075, 0.045, span, M.crossbar, bx, 0.1, 0));
    [-1, 1].forEach((side) => {
      inner.add(box(0.09, 0.055, 0.05, M.alloy, bx, 0.1, side * (roof.half + 0.075)));
      inner.add(box(0.085, 0.09, 0.065, M.plastic, bx, 0.05, side * z));
    });
  });
  group.add(inner);
  group.userData.inner = inner;
  return group;
}

/* Багажник-платформа Trail 160 */
function buildPlatform(roof) {
  const group = new THREE.Group();
  group.name = 'platform';
  const inner = new THREE.Group();
  inner.position.y = roof.top;
  const len = Math.max(0.9, roof.front - roof.rear - 0.24);
  const cx = (roof.front + roof.rear) / 2;
  const w = 1.3;
  /* Ножки на штатные точки */
  [[-1, -1], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 1]].forEach(([ix, iz]) => {
    inner.add(box(0.075, 0.11, 0.075, M.crossbar, cx + ix * (len / 2 - 0.14), 0.055, iz * (w / 2 - 0.1)));
  });
  /* Дека */
  inner.add(box(len, 0.04, w, M.dark, cx, 0.14, 0));
  /* Периметр и ламели */
  const railY = 0.185;
  [-1, 1].forEach((side) => {
    inner.add(box(len, 0.045, 0.045, M.crossbar, cx, railY, side * (w / 2 - 0.02)));
    inner.add(box(0.045, 0.045, w, M.crossbar, cx + side * (len / 2 - 0.02), railY, 0));
  });
  for (let i = -2; i <= 2; i++) {
    inner.add(box(0.05, 0.025, w - 0.12, M.crossbar, cx + i * (len / 5.4), 0.172, 0));
  }
  group.add(inner);
  group.userData.inner = inner;
  return group;
}

/* Палатка SkyCamp 2.0 — жёсткий клин с подъёмной крышкой */
function buildTentSky(roof, sp) {
  const group = new THREE.Group();
  group.name = 'skycamp';
  const inner = new THREE.Group();
  /* Основание */
  inner.add(box(2.0, 0.14, 1.34, M.shell, 0, 0.07, 0));
  inner.add(box(2.02, 0.025, 1.36, M.ember, 0, 0.035, 0));

  /* Крышка на шарнире спереди */
  const lid = new THREE.Group();
  lid.position.set(0.97, 0.14, 0);
  const lidMesh = box(2.0, 0.11, 1.34, M.shellLight, -1.0, 0.055, 0);
  lid.add(lidMesh);
  lid.add(box(1.98, 0.03, 0.5, M.dark, -1.0, 0.12, 0));
  inner.add(lid);

  /* Боковины-тент (обновляются при анимации) */
  const fabrics = [];
  [-1, 1].forEach((side) => {
    const geo = new THREE.BufferGeometry();
    const z = side * 0.652;
    geo.setAttribute('position', new THREE.Float32BufferAttribute([0.97, 0.14, z, -1.0, 0.14, z, -1.0, 0.14, z, 0.97, 0.2, z], 3));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, M.canvasDark);
    mesh.castShadow = true;
    inner.add(mesh);
    fabrics.push(mesh);
  });

  /* Тёплое свечение входа сзади */
  const glowGeo = new THREE.BufferGeometry();
  glowGeo.setAttribute('position', new THREE.Float32BufferAttribute([-1.0, 0.14, -0.6, -1.0, 0.14, 0.6, -1.0, 0.14, 0.6, -1.0, 0.14, -0.6], 3));
  glowGeo.setIndex([0, 1, 2, 0, 2, 3]);
  const glow = new THREE.Mesh(glowGeo, M.glow);
  inner.add(glow);

  group.add(inner);

  /* Лестница (длина подстраивается под высоту установки) */
  const ladder = buildLadder();
  ladder.position.set(-0.9, 0.06, 0);
  group.add(ladder);

  group.userData = { inner, lid, fabrics, glow, ladder };
  return group;
}

/* Палатка Lite Nomad 140 — мягкая палатка-ракушка */
function buildTentLite(roof, sp) {
  const group = new THREE.Group();
  group.name = 'lite';
  const inner = new THREE.Group();
  inner.add(box(1.9, 0.1, 1.24, M.shell, 0, 0.05, 0));
  inner.add(box(1.92, 0.02, 1.26, M.ember, 0, 0.025, 0));

  const hw = 0.6, xF = 0.95, xR = -0.95, yB = 0.1, yT = 1.08;
  const pos = [
    xF, yB, hw, xR, yB, hw, xR, yT, hw,              /* левый борт */
    xF, yB, -hw, xR, yB, -hw, xR, yT, -hw,           /* правый борт */
    xF, yB, hw, xF, yB, -hw, xR, yT, -hw, xR, yT, hw,/* скат */
    xR, yB, -hw, xR, yB, hw, xR, yT, hw, xR, yT, -hw/* задняя стенка */
  ];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex([0, 1, 2, 3, 5, 4, 6, 7, 8, 6, 8, 9, 10, 11, 12, 10, 12, 13]);
  geo.computeVertexNormals();
  const canvas = new THREE.Mesh(geo, M.canvas);
  canvas.castShadow = true;
  inner.add(canvas);

  /* Задняя стенка — тёплый вход */
  const glowGeo = new THREE.BufferGeometry();
  glowGeo.setAttribute('position', new THREE.Float32BufferAttribute([xR - 0.006, yB, -hw + 0.05, xR - 0.006, yB, hw - 0.05, xR - 0.006, yT - 0.06, hw - 0.05, xR - 0.006, yT - 0.06, -hw + 0.05], 3));
  glowGeo.setIndex([0, 1, 2, 0, 2, 3]);
  inner.add(new THREE.Mesh(glowGeo, M.glow));
  /* Козырёк над входом */
  inner.add(box(0.34, 0.02, 1.16, M.canvasDark, xR - 0.14, yT + 0.02, 0));

  group.add(inner);
  const ladder = buildLadder();
  ladder.position.set(-0.93, 0.06, 0);
  group.add(ladder);
  group.userData = { inner, ladder };
  return group;
}

function buildLadder() {
  const ladder = new THREE.Group();
  const railGeo = new THREE.BoxGeometry(0.035, 1, 0.035);
  [-1, 1].forEach((side) => {
    const rail = new THREE.Mesh(railGeo, M.alloy);
    rail.position.set(0, -0.5, side * 0.2);
    rail.castShadow = true;
    ladder.add(rail);
  });
  for (let i = 0; i < 5; i++) {
    const rung = box(0.03, 0.03, 0.4, M.alloy, 0, -0.12 - i * 0.19, 0);
    ladder.add(rung);
  }
  return ladder;
}

/* Маркиза 270° Shadow Wing: боковой тент + сектор на корму */
function buildAwningShadow(roof, sp) {
  const group = new THREE.Group();
  group.name = 'shadow';
  const z0 = roof.half + 0.06;
  const y0 = roof.top + 0.02;
  /* Кассета вдоль крыши */
  const casLen = Math.max(1.4, roof.front - roof.rear - 0.1);
  const casX = (roof.front + roof.rear) / 2;
  group.add(box(casLen, 0.12, 0.13, M.dark, casX, y0, z0));
  group.add(box(casLen + 0.02, 0.025, 0.135, M.ember, casX, y0 + 0.05, z0));

  const canopyY = roof.top - 0.045;
  const drop = 0.24;
  const reach = 1.9;

  /* Боковая часть: тянется вдоль борта от заднего угла до передней части крыши */
  const cornerX = roof.rear + 0.32;
  const sideFront = roof.front - 0.06;
  const sideW = Math.max(0.6, sideFront - cornerX);
  const sidePivot = new THREE.Group();
  sidePivot.position.set(cornerX, canopyY, z0 + 0.03);
  const sideGeo = new THREE.BufferGeometry();
  sideGeo.setAttribute('position', new THREE.Float32BufferAttribute([
    0, 0, 0, sideW, 0, 0, sideW, -drop, 1, 0, -drop, 1
  ], 3));
  sideGeo.setIndex([0, 1, 2, 0, 2, 3]);
  sideGeo.computeVertexNormals();
  const sideCanopy = new THREE.Mesh(sideGeo, M.canvasDark);
  sideCanopy.castShadow = true;
  sidePivot.add(sideCanopy);
  group.add(sidePivot);

  /* Задняя часть: четверть круга вокруг заднего угла */
  const rearPivot = new THREE.Group();
  rearPivot.position.set(cornerX, canopyY, z0 + 0.03);
  const ringGeo = new THREE.RingGeometry(0.02, reach, 28, 1, Math.PI, Math.PI / 2);
  ringGeo.rotateX(-Math.PI / 2);
  const rp = ringGeo.attributes.position;
  for (let i = 0; i < rp.count; i++) {
    const r = Math.hypot(rp.getX(i), rp.getZ(i));
    rp.setY(i, -drop * (r / reach));
  }
  rp.needsUpdate = true;
  ringGeo.computeVertexNormals();
  const rearCanopy = new THREE.Mesh(ringGeo, M.canvasDark);
  rearCanopy.castShadow = true;
  rearPivot.add(rearCanopy);
  group.add(rearPivot);

  /* Телескопические опоры */
  const legGeo = new THREE.CylinderGeometry(0.02, 0.02, 1, 8);
  legGeo.translate(0, -0.5, 0);
  const sideLeg = new THREE.Mesh(legGeo, M.alloy);
  sideLeg.castShadow = true;
  const rearLeg = new THREE.Mesh(legGeo, M.alloy);
  rearLeg.castShadow = true;
  group.add(sideLeg, rearLeg);

  group.userData = {
    z0, canopyY, drop, reach, cornerX, sideFront, sideW,
    sidePivot, rearPivot, sideLeg, rearLeg
  };
  return group;
}

/* Маркиза-зонт QuickShade 2.5: прямоугольный тент на бок */
function buildAwningQuick(roof, sp) {
  const group = new THREE.Group();
  group.name = 'quick';
  const z0 = roof.half + 0.06;
  const y0 = roof.top + 0.02;
  const cx = (roof.front + roof.rear) / 2;
  group.add(box(2.3, 0.11, 0.12, M.dark, cx, y0, z0));
  group.add(box(2.32, 0.025, 0.125, M.ember, cx, y0 + 0.045, z0));

  const canopyY = roof.top - 0.02;
  const drop = 0.12;
  const reach = 2.4;
  const halfW = 1.1;
  const inner = new THREE.Group();
  inner.position.set(cx, canopyY, z0 + 0.03);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([
    -halfW, 0, 0, halfW, 0, 0, halfW, -drop, 1, -halfW, -drop, 1
  ], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.computeVertexNormals();
  const canopy = new THREE.Mesh(geo, M.tarp);
  canopy.castShadow = true;
  inner.add(canopy);
  group.add(inner);

  const legGeo = new THREE.CylinderGeometry(0.02, 0.02, 1, 8);
  legGeo.translate(0, -0.5, 0);
  const legs = [];
  [-1, 1].forEach((side) => {
    const leg = new THREE.Mesh(legGeo, M.alloy);
    leg.castShadow = true;
    group.add(leg);
    legs.push({ mesh: leg, x: cx + side * (halfW - 0.06) });
  });
  group.userData = { z0, canopyY, drop, reach, inner, legs };
  return group;
}

/* Выдвижная кухня CampKit 90 из багажника */
function buildKitchen(sp) {
  const group = new THREE.Group();
  group.name = 'kitchen';
  const inner = new THREE.Group();
  /* Корпус */
  inner.add(box(0.95, 0.4, 1.05, M.shell, 0, 0.2, 0));
  /* Фасад с ящиками (наружу, к -X) */
  inner.add(box(0.025, 0.15, 0.96, M.alloy, -0.485, 0.12, 0));
  inner.add(box(0.025, 0.15, 0.96, M.alloy, -0.485, 0.3, 0));
  inner.add(box(0.035, 0.03, 0.5, M.crossbar, -0.505, 0.2, 0));
  /* Столешница */
  inner.add(box(0.97, 0.035, 1.07, M.dark, 0, 0.418, 0));
  /* Плита */
  inner.add(box(0.4, 0.03, 0.46, M.plastic, 0.14, 0.45, 0.24));
  [-0.06, 0.16].forEach((bx) => {
    const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.012, 20), M.alloy);
    burner.position.set(bx + 0.1, 0.47, 0.24);
    inner.add(burner);
  });
  /* Мойка */
  inner.add(box(0.36, 0.03, 0.4, M.alloy, 0.14, 0.452, -0.26));
  inner.add(box(0.28, 0.035, 0.32, M.dark, 0.14, 0.458, -0.26));
  const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.2, 10), M.alloy);
  faucet.position.set(0.32, 0.54, -0.42);
  inner.add(faucet);
  inner.add(box(0.18, 0.03, 0.03, M.alloy, 0.24, 0.64, -0.42));
  group.add(inner);

  /* Откидные ножки у внешнего края */
  const legGeo = new THREE.BoxGeometry(0.05, 1, 0.05);
  legGeo.translate(0, -0.5, 0);
  const legs = [];
  [-1, 1].forEach((side) => {
    const leg = new THREE.Mesh(legGeo, M.crossbar);
    leg.position.set(-0.4, 0, side * 0.46);
    leg.castShadow = true;
    group.add(leg);
    legs.push(leg);
  });
  group.userData = { inner, legs };
  return group;
}

/* Портативная станция на складном столике */
function buildPower() {
  const group = new THREE.Group();
  group.name = 'power';
  const inner = new THREE.Group();
  inner.add(box(0.86, 0.045, 0.6, M.wood, 0, 0.72, 0));
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([ix, iz]) => {
    inner.add(box(0.045, 0.7, 0.045, M.crossbar, ix * 0.36, 0.35, iz * 0.23));
  });
  /* Станция */
  inner.add(box(0.36, 0.27, 0.26, M.dark, -0.08, 0.88, 0));
  inner.add(box(0.362, 0.035, 0.262, M.ember, -0.08, 0.975, 0));
  inner.add(box(0.2, 0.085, 0.012, M.glow, -0.1, 0.89, 0.132));
  inner.add(box(0.05, 0.05, 0.012, M.white, 0.05, 0.87, 0.132));
  group.add(inner);
  group.userData = { inner };
  return group;
}

/* Автохолодильник 45 л */
function buildFridge() {
  const group = new THREE.Group();
  group.name = 'fridge';
  const inner = new THREE.Group();
  inner.add(box(0.66, 0.4, 0.38, M.shell, 0, 0.2, 0));
  inner.add(box(0.67, 0.055, 0.39, M.shellLight, 0, 0.425, 0));
  inner.add(box(0.2, 0.03, 0.03, M.crossbar, -0.18, 0.36, 0.2));
  inner.add(box(0.09, 0.05, 0.012, M.glow, 0.22, 0.34, 0.193));
  inner.add(box(0.68, 0.025, 0.4, M.plastic, 0, 0.035, 0));
  group.add(inner);
  group.userData = { inner };
  return group;
}

/* ============================================================
   Камера, орбитальное управление, анимация
   ============================================================ */
const cam = {
  theta: 0.66, phi: 0.29, radius: 12.2,
  tTheta: 0.66, tPhi: 0.29, tRadius: 12.2,
  defaultRadius: 12.2, lookY: 1.12, idle: 10, touched: false,
  pointers: new Map(), pinchDist: 0, lastTime: 0
};

function initControls() {
  const el = canvasEl;
  el.addEventListener('pointerdown', (e) => {
    el.setPointerCapture(e.pointerId);
    cam.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    cam.idle = 0;
    cam.touched = true;
    if (cam.pointers.size === 2) {
      const [a, b] = [...cam.pointers.values()];
      cam.pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
    }
    el.style.cursor = 'grabbing';
  });
  el.addEventListener('pointermove', (e) => {
    const p = cam.pointers.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    cam.idle = 0;
    if (cam.pointers.size === 1) {
      cam.tTheta -= dx * 0.0052;
      cam.tPhi = Math.min(1.32, Math.max(0.06, cam.tPhi + dy * 0.004));
    } else if (cam.pointers.size === 2) {
      const [a, b] = [...cam.pointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (cam.pinchDist > 0) {
        cam.tRadius = Math.min(18.5, Math.max(7.2, cam.tRadius * (cam.pinchDist / Math.max(1, dist))));
      }
      cam.pinchDist = dist;
    }
  });
  const end = (e) => {
    cam.pointers.delete(e.pointerId);
    cam.pinchDist = 0;
    el.style.cursor = '';
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('wheel', (e) => {
    e.preventDefault();
    cam.idle = 0;
    cam.touched = true;
    cam.tRadius = Math.min(18.5, Math.max(7.2, cam.tRadius * (1 + e.deltaY * 0.0011)));
  }, { passive: false });
  el.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { cam.tTheta -= 0.12; cam.idle = 0; cam.touched = true; }
    else if (e.key === 'ArrowRight') { cam.tTheta += 0.12; cam.idle = 0; cam.touched = true; }
    else if (e.key === 'ArrowUp') { cam.tPhi = Math.min(1.32, cam.tPhi + 0.08); cam.idle = 0; cam.touched = true; }
    else if (e.key === 'ArrowDown') { cam.tPhi = Math.max(0.06, cam.tPhi - 0.08); cam.idle = 0; cam.touched = true; }
    else if (e.key === '+' || e.key === '=') { cam.tRadius = Math.max(7.2, cam.tRadius * 0.9); cam.touched = true; }
    else if (e.key === '-' || e.key === '_') { cam.tRadius = Math.min(18.5, cam.tRadius * 1.1); cam.touched = true; }
    else return;
    e.preventDefault();
  });
  const resetBtn = document.querySelector('[data-cam-reset]');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      cam.tTheta = 0.66; cam.tPhi = 0.29; cam.tRadius = cam.defaultRadius;
      cam.touched = false; cam.idle = 0;
    });
  }
}

function initSceneState() {
  Object.assign(sceneState, state);
  cam.lastTime = 0;
}

function resizeScene() {
  if (!renderer || !camera) return;
  const w = stageEl.clientWidth, h = stageEl.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  const aspect = w / h;
  cam.defaultRadius = aspect < 0.8 ? 15.4 : aspect < 1.05 ? 13.8 : 12.2;
  if (!cam.touched) cam.tRadius = cam.defaultRadius;
  needsDraw = true;
}

function setLeg(mesh, x, topY, z, deploy) {
  mesh.position.set(x, topY, z);
  mesh.scale.y = Math.max(0.001, topY * deploy);
  mesh.visible = deploy > 0.03;
}

function setLadder(ladder, length, lean) {
  ladder.rotation.z = -Math.atan2(lean, length);
  ladder.scale.y = Math.hypot(length, lean);
}

function updateEquipmentTransforms() {
  const sp = currentSpec;
  if (!sp) return;
  const roofTop = sp.roofY;
  const centerX = (sp.roofFrontX + sp.roofRearX) / 2 - 0.03;

  /* Рейлинги и поперечины */
  if (equip.rails) {
    equip.rails.userData.inner.scale.y = Math.max(0.001, anim.railsShow);
    equip.rails.visible = anim.railsShow > 0.004 || targets.railsShow > 0.004;
  }
  if (equip.crossbars) {
    equip.crossbars.userData.inner.scale.y = Math.max(0.001, anim.crossbarsShow);
    equip.crossbars.visible = anim.crossbarsShow > 0.004 || targets.crossbarsShow > 0.004;
  }
  /* Платформа */
  if (equip.platform) {
    equip.platform.userData.inner.scale.y = Math.max(0.001, easeOut(anim.platformShow));
    equip.platform.visible = anim.platformShow > 0.004 || targets.platformShow > 0.004;
  }

  /* Высота установки палатки: платформа > рейлинги > поперечины */
  const baseline = sceneState.rails ? roofTop + 0.075 : roofTop + 0.125;
  const baseY = lerp(baseline, roofTop + 0.165, smooth(anim.platformShow));

  /* SkyCamp 2.0 */
  if (equip.skycamp) {
    const g = equip.skycamp;
    const ud = g.userData;
    const open = anim.skyOpen;
    const a = 0.64 * open;
    g.position.set(centerX, baseY, 0);
    ud.lid.rotation.z = -a;
    const xR = 0.97 - 2.0 * Math.cos(a);
    const yR = 0.14 + 2.0 * Math.sin(a);
    ud.fabrics.forEach((mesh) => {
      const p = mesh.geometry.attributes.position;
      p.setX(2, xR); p.setY(2, yR);
      p.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
    });
    const gp = ud.glow.geometry.attributes.position;
    gp.setX(2, xR); gp.setY(2, yR);
    gp.setX(3, xR); gp.setY(3, yR);
    gp.needsUpdate = true;
    ud.glow.geometry.computeVertexNormals();
    ud.ladder.visible = open > 0.3;
    setLadder(ud.ladder, baseY + 0.02, 0.42);
    g.visible = open > 0.004 || targets.skyOpen > 0.004;
  }

  /* Lite Nomad 140 */
  if (equip.lite) {
    const g = equip.lite;
    const ud = g.userData;
    const open = anim.liteOpen;
    const o = easeOut(open);
    g.position.set(centerX, baseY, 0);
    ud.inner.scale.set(0.86 + 0.14 * o, 0.04 + 0.96 * o, 0.86 + 0.14 * o);
    ud.ladder.visible = open > 0.3;
    setLadder(ud.ladder, baseY + 0.02, 0.42);
    g.visible = open > 0.004 || targets.liteOpen > 0.004;
  }

  /* Shadow Wing 270° */
  if (equip.shadow) {
    const g = equip.shadow;
    const ud = g.userData;
    const d = anim.shadowDeploy;
    const e = Math.max(0.001, easeInOut(d));
    ud.sidePivot.scale.z = e;
    ud.rearPivot.scale.x = e;
    const topY = ud.canopyY - ud.drop * easeInOut(d);
    setLeg(ud.sideLeg, ud.sideFront - 0.06, topY, ud.z0 + 0.03 + (ud.reach - 0.05) * e, e);
    setLeg(ud.rearLeg, ud.cornerX - (ud.reach - 0.05) * e, topY, ud.z0 + 0.03 + 0.08, e);
    g.visible = d > 0.004 || targets.shadowDeploy > 0.004;
  }

  /* QuickShade 2.5 */
  if (equip.quick) {
    const g = equip.quick;
    const ud = g.userData;
    const d = anim.quickDeploy;
    const e = Math.max(0.001, easeInOut(d));
    ud.inner.scale.z = e;
    const topY = ud.canopyY - ud.drop * easeInOut(d);
    ud.legs.forEach((leg) => setLeg(leg.mesh, leg.x, topY, ud.z0 + 0.03 + (ud.reach - 0.05) * e, e));
    g.visible = d > 0.004 || targets.quickDeploy > 0.004;
  }

  /* Выдвижная кухня */
  if (equip.kitchen) {
    const g = equip.kitchen;
    const ud = g.userData;
    const e = easeInOut(anim.kitchenSlide);
    const baseYk = sp.bottomY + 0.36;
    g.position.set(lerp(-sp.L + 0.55, -sp.L - 0.55, e), baseYk, 0);
    const legK = smooth(Math.min(1, Math.max(0, (e - 0.25) / 0.75)));
    ud.legs.forEach((leg) => {
      leg.scale.y = Math.max(0.001, (baseYk - 0.03) * legK);
      leg.visible = legK > 0.02;
    });
    g.visible = anim.kitchenSlide > 0.004 || targets.kitchenSlide > 0.004;
  }

  /* Столик со станцией и холодильник — на правой стороне под маркизой */
  if (equip.power) {
    const g = equip.power;
    const e = smooth(anim.powerShow);
    g.position.set(0.78, 0, 1.72);
    g.userData.inner.scale.setScalar(0.001 + 0.999 * e);
    g.visible = anim.powerShow > 0.004 || targets.powerShow > 0.004;
  }
  if (equip.fridge) {
    const g = equip.fridge;
    const e = smooth(anim.fridgeShow);
    g.position.set(-0.22, 0, 1.68);
    g.rotation.y = -0.18;
    g.userData.inner.scale.setScalar(0.001 + 0.999 * e);
    g.visible = anim.fridgeShow > 0.004 || targets.fridgeShow > 0.004;
  }
}

function applySceneState(kit) {
  Object.assign(sceneState, state);
  if (!sceneReady) return;
  if (sceneState.car !== currentCarType) {
    rebuildCar();
  } else {
    const preset = PAINTS[sceneState.color] || PAINTS.graphite;
    paint.target.set(preset.color);
    paint.material.metalness = preset.metalness;
    paint.material.roughness = preset.roughness;
  }
  targets.skyOpen = state.tent === 'skycamp' ? 1 : 0;
  targets.liteOpen = state.tent === 'lite' ? 1 : 0;
  targets.shadowDeploy = state.awning === 'shadow' ? 1 : 0;
  targets.quickDeploy = state.awning === 'quick' ? 1 : 0;
  targets.kitchenSlide = state.kitchen ? 1 : 0;
  targets.platformShow = state.platform ? 1 : 0;
  targets.powerShow = state.power ? 1 : 0;
  targets.fridgeShow = state.fridge ? 1 : 0;
  targets.railsShow = state.rails ? 1 : 0;
  targets.crossbarsShow = kit && kit.crossbarsNeeded ? 1 : 0;
  needsDraw = true;
  if (reduceMotion) {
    Object.keys(anim).forEach((k) => { anim[k] = targets[k]; });
    if (paint.target) paint.current.copy(paint.target);
    updateEquipmentTransforms();
  }
}

function renderFrame(time) {
  if (!sceneReady) return;
  /* Сцена вне экрана — не тратим GPU-кадры; при возврате IO попросит перерисовать */
  if (!stageVisible) { cam.lastTime = 0; return; }
  const t = time / 1000;
  const dt = cam.lastTime ? Math.min(0.05, t - cam.lastTime) : 0.016;
  cam.lastTime = t;

  let changed = needsDraw;
  needsDraw = false;

  /* Автоповорот, если пользователь давно не трогал сцену */
  cam.idle += dt;
  const autoRotate = !reduceMotion && cam.idle > 2.6 && cam.pointers.size === 0;
  if (autoRotate) cam.tTheta += dt * 0.1;

  const k = reduceMotion ? 1 : 1 - Math.exp(-dt * 7.5);
  const dTheta = cam.tTheta - cam.theta, dPhi = cam.tPhi - cam.phi, dRadius = cam.tRadius - cam.radius;
  if (Math.abs(dTheta) > 0.00025 || Math.abs(dPhi) > 0.00025 || Math.abs(dRadius) > 0.0012) changed = true;
  cam.theta += dTheta * k;
  cam.phi += dPhi * k;
  cam.radius += dRadius * k;
  if (reduceMotion) { cam.theta = cam.tTheta; cam.phi = cam.tPhi; cam.radius = cam.tRadius; }
  else if (!autoRotate && Math.abs(cam.tTheta - cam.theta) < 0.00025 && Math.abs(cam.tPhi - cam.phi) < 0.00025 && Math.abs(cam.tRadius - cam.radius) < 0.0012) {
    cam.theta = cam.tTheta; cam.phi = cam.tPhi; cam.radius = cam.tRadius;
  }

  /* Плавная смена цвета кузова */
  if (paint.current && paint.target) {
    if (reduceMotion) paint.current.copy(paint.target);
    else {
      const pd = Math.abs(paint.current.r - paint.target.r) + Math.abs(paint.current.g - paint.target.g) + Math.abs(paint.current.b - paint.target.b);
      if (pd > 0.0008) {
        paint.current.lerp(paint.target, 1 - Math.exp(-dt * 8));
        changed = true;
      } else if (pd > 0) {
        paint.current.copy(paint.target);
        changed = true;
      }
    }
  }

  /* Анимации снаряжения */
  const ka = reduceMotion ? 1 : 1 - Math.exp(-dt * 3.4);
  let animating = false;
  Object.keys(anim).forEach((key) => {
    const diff = targets[key] - anim[key];
    if (diff === 0) return;
    anim[key] += diff * ka;
    if (Math.abs(targets[key] - anim[key]) < 0.0015) anim[key] = targets[key];
    animating = true;
  });

  if (!changed && !animating && !autoRotate) return;   /* сцена в покое — кадр не рисуем */
  if (animating) updateEquipmentTransforms();

  /* В простое (автоповорот) хватает ~30 fps, при действиях пользователя — полная частота */
  if (autoRotate && lastDrawAt && time - lastDrawAt < 30) return;
  lastDrawAt = time;

  if (paint.current && paint.material) paint.material.color.copy(paint.current);
  const cp = Math.cos(cam.phi);
  camera.position.set(Math.cos(cam.theta) * cp * cam.radius, cam.lookY + Math.sin(cam.phi) * cam.radius, Math.sin(cam.theta) * cp * cam.radius);
  camera.lookAt(0, cam.lookY, 0.28);
  renderer.render(scene, camera);
}

async function bootScene() {
  if (!stageEl || !canvasEl) return;
  try {
    THREE = await import('./vendor/three.module.min.js');
  } catch (error) {
    showFallback();
    return;
  }
  if (!THREE || !THREE.WebGLRenderer) {
    showFallback();
    return;
  }
  initScene();
}

bootScene();
