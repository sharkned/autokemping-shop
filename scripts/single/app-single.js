(function () {
    'use strict';

    /* ============================================================
       Данные каталога (те же 5 категорий и 12 товаров, что в DataSeeder)
       ============================================================ */
    const CONTACTS = {
        phone: '+7 (912) 530-95-93', phoneHref: '+79125309593', email: 'hello@autokemping.ru',
        city: 'Новосибирск', address: 'ул. Фабричная, 31, склад №4', workHours: 'Ежедневно 10:00 — 20:00',
        whatsapp: 'https://wa.me/79125309593', telegram: 'https://t.me/autokemping',
        max: 'https://max.ru/autokemping', mapUrl: 'https://yandex.ru/maps/?text=Новосибирск+Фабричная+31'
    };
    const FREE_FROM = 50000;

    const SEED_CATEGORIES = [
        { slug: 'avtopalatki', name: 'Автопалатки', description: 'Палатки на крышу автомобиля: быстрый лагерь без палатки на земле.' },
        { slug: 'markizy', name: 'Маркизы и навесы', description: 'Тень и защита от дождя для лагеря, кухни и багажника.' },
        { slug: 'kuhnya', name: 'Кемпинговая кухня', description: 'Выдвижные кухни, модули и всё для готовки на улице.' },
        { slug: 'krepleniya', name: 'Крепления и багаж', description: 'Платформы, поперечины и крепёж под конкретный автомобиль.' },
        { slug: 'energiya', name: 'Энергия и вода', description: 'Питание, свет, канистры и душевые наборы для автономности.' }
    ];

    const SEED_PRODUCTS = [
        { id: 1, name: 'Палатка на крышу SkyCamp 2.0', slug: 'skycamp-2', sku: 'AK-T-201', category: 'avtopalatki', imageUrl: 'builtin:tent',
          price: 289000, oldPrice: 319000, stock: 4, featured: true,
          shortDescription: 'Двухместная палатка на крышу с жёстким корпусом и монтажом за 30 секунд.',
          description: 'Жёсткий корпус из армированного пластика, алюминиевый каркас, матрас 6 см, съёмный тент-тамбур. В комплекте лестница, крепёж и чехол.\n\nВнутренние размеры: 210 × 140 × 110 см. Вес: 58 кг. Подходит для большинства внедорожников и кроссоверов с рейлингами.' },
        { id: 2, name: 'Палатка на крышу Lite Nomad 140', slug: 'lite-nomad-140', sku: 'AK-T-140', category: 'avtopalatki', imageUrl: 'builtin:tent',
          price: 169000, oldPrice: null, stock: 6, featured: true,
          shortDescription: 'Лёгкая палатка-ракушка для двоих: 38 кг и чехол в комплекте.',
          description: 'Мягкий корпус из Oxford 600D, москитные сетки на всех окнах, матрас 5 см, алюминиевая лестница.\n\nРазмеры в разложенном виде: 200 × 140 × 105 см. Вес: 38 кг.' },
        { id: 3, name: 'Маркиза 270° Shadow Wing', slug: 'shadow-wing-270', sku: 'AK-A-270', category: 'markizy', imageUrl: 'builtin:awning',
          price: 78000, oldPrice: 86000, stock: 3, featured: true,
          shortDescription: 'Поворотная маркиза на 270 градусов: укрывает кухню и вход в палатку.',
          description: 'Каркас из анодированного алюминия, тент 420D с водостойкостью 3000 мм, боковые стенки в комплекте. Монтаж на рейлинги через кронштейны.\n\nВылет 2,5 м, дуга 270°. Вес: 21 кг.' },
        { id: 4, name: 'Маркиза-зонт QuickShade 2.5', slug: 'quickshade-2-5', sku: 'AK-A-250', category: 'markizy', imageUrl: 'builtin:awning',
          price: 32900, oldPrice: null, stock: 9, featured: false,
          shortDescription: 'Быстрая маркиза для пикника: раскрывается одним движением.',
          description: 'Тент с UV-защитой 50+, стальные дуги, чехол для перевозки. Крепление на поперечины или на землю.' },
        { id: 5, name: 'Выдвижная кухня CampKit 90', slug: 'campkit-90', sku: 'AK-K-090', category: 'kuhnya', imageUrl: 'builtin:kitchen',
          price: 54500, oldPrice: null, stock: 5, featured: true,
          shortDescription: 'Кухонный ящик с плитой, мойкой и местом под посуду.',
          description: 'Выдвигается из багажника на направляющих, корпус из берёзовой фанеры, столешница из нержавеющей стали, газовая плита на 2 конфорки, рукомойник с насосом.\n\nГабариты: 90 × 50 × 32 см. Вес: 26 кг.' },
        { id: 6, name: 'Кухонный модуль BaseCamp', slug: 'basecamp-module', sku: 'AK-K-060', category: 'kuhnya', imageUrl: 'builtin:kitchen',
          price: 39900, oldPrice: 42900, stock: 7, featured: false,
          shortDescription: 'Компактный модуль для готовки: плита, стол и органайзер.',
          description: 'Складной алюминиевый корпус, ветрозащита, регулируемые ножки. Плита покупается отдельно или в комплекте.' },
        { id: 7, name: 'Автохолодильник 45 л', slug: 'fridge-45', sku: 'AK-E-045', category: 'energiya', imageUrl: 'builtin:fridge',
          price: 42000, oldPrice: null, stock: 8, featured: false,
          shortDescription: 'Компрессорный холодильник с питанием 12/220 В.',
          description: 'Охлаждение до −18 °C, режим заморозки, цифровой дисплей, защита аккумулятора от разряда.\n\nОбъём 45 л, потребление 45 Вт. Вес: 14 кг.' },
        { id: 8, name: 'Багажник-платформа Trail 160', slug: 'trail-platform-160', sku: 'AK-R-160', category: 'krepleniya', imageUrl: 'builtin:rack',
          price: 46800, oldPrice: 49900, stock: 4, featured: true,
          shortDescription: 'Платформа 160 × 125 см под палатку, ящики и запас.',
          description: 'Алюминиевый профиль, порошковая окраска, динамическая нагрузка 75 кг. Крепление к штатным точкам автомобиля.' },
        { id: 9, name: 'Поперечины аэродинамические 130 см', slug: 'crossbars-130', sku: 'AK-R-130', category: 'krepleniya', imageUrl: 'builtin:rack',
          price: 12400, oldPrice: null, stock: 15, featured: false,
          shortDescription: 'Тихие поперечины с замками и резиновым профилем.',
          description: 'Алюминий, нагрузка до 75 кг, комплект ключей. Подбор крепления под конкретную модель автомобиля — бесплатно.' },
        { id: 10, name: 'Портативная станция 1000 Вт·ч', slug: 'power-station-1000', sku: 'AK-E-1000', category: 'energiya', imageUrl: 'builtin:power',
          price: 74900, oldPrice: null, stock: 6, featured: true,
          shortDescription: 'Питание для холодильника, света и ноутбука в лагере.',
          description: 'LiFePO4, выход 1000 Вт, зарядка от солнца, 12 В и 220 В, пять портов USB. Вес: 11 кг.' },
        { id: 11, name: 'Канистра для воды 20 л', slug: 'water-canister-20', sku: 'AK-E-020', category: 'energiya', imageUrl: 'builtin:water',
          price: 3900, oldPrice: null, stock: 24, featured: true,
          shortDescription: 'Пищевая канистра с краном и широкой горловиной.',
          description: 'Пластик HDPE, удобная ручка, кран в комплекте. Подходит для питьевой воды.' },
        { id: 12, name: 'Душевой набор с насосом 12 В', slug: 'shower-kit-12v', sku: 'AK-E-012', category: 'energiya', imageUrl: 'builtin:water',
          price: 8700, oldPrice: 9400, stock: 11, featured: false,
          shortDescription: 'Походный душ: насос, шланг и насадка в одном чехле.',
          description: 'Погружной насос 12 В, кабель 3 м с крокодилами, регулируемая насадка, чехол для переноски.' }
    ];

    /* ============================================================
       Статусы, изображения и демо-хранилище (localStorage)
       ============================================================ */
    const ORDER_STATUSES = [
        { code: 'NEW', label: 'Новый', style: 'new' },
        { code: 'CONFIRMED', label: 'Подтверждён', style: 'progress' },
        { code: 'PAID', label: 'Оплачен', style: 'paid' },
        { code: 'SHIPPED', label: 'Отправлен', style: 'ship' },
        { code: 'COMPLETED', label: 'Выполнен', style: 'done' },
        { code: 'CANCELLED', label: 'Отменён', style: 'cancel' }
    ];
    const QUOTE_STATUSES = [
        { code: 'NEW', label: 'Новая', style: 'new' },
        { code: 'IN_PROGRESS', label: 'В работе', style: 'progress' },
        { code: 'DONE', label: 'Обработана', style: 'done' },
        { code: 'REJECTED', label: 'Отклонена', style: 'cancel' }
    ];
    const ORDER_STATUS_MAP = {};
    ORDER_STATUSES.forEach((s) => { ORDER_STATUS_MAP[s.code] = s; });
    const QUOTE_STATUS_MAP = {};
    QUOTE_STATUSES.forEach((s) => { QUOTE_STATUS_MAP[s.code] = s; });

    const BUILTIN_IMAGES = [
        { key: 'tent', file: 'tent.svg', url: '/img/tent.svg', label: 'Автопалатка' },
        { key: 'awning', file: 'awning.svg', url: '/img/awning.svg', label: 'Маркиза' },
        { key: 'kitchen', file: 'kitchen.svg', url: '/img/kitchen.svg', label: 'Кухня' },
        { key: 'rack', file: 'rack.svg', url: '/img/rack.svg', label: 'Багажник' },
        { key: 'fridge', file: 'fridge.svg', url: '/img/fridge.svg', label: 'Холодильник' },
        { key: 'power', file: 'power.svg', url: '/img/power.svg', label: 'Станция' },
        { key: 'water', file: 'water.svg', url: '/img/water.svg', label: 'Вода и душ' },
        { key: 'placeholder', file: 'placeholder.svg', url: '/img/placeholder.svg', label: 'Без фото' }
    ];
    const BUILTIN_BY_KEY = {};
    const BUILTIN_BY_FILE = {};
    BUILTIN_IMAGES.forEach((img) => { BUILTIN_BY_KEY['builtin:' + img.key] = img.url; BUILTIN_BY_FILE[img.file] = img.url; });
    const PLACEHOLDER_IMAGE = '/img/placeholder.svg';

    function imageSrc(value) {
        const raw = String(value == null ? '' : value).trim();
        if (!raw) return PLACEHOLDER_IMAGE;
        if (BUILTIN_BY_KEY[raw]) return BUILTIN_BY_KEY[raw];
        const legacy = /^\/img\/([A-Za-z0-9_.-]+)$/.exec(raw);
        if (legacy) return BUILTIN_BY_FILE[legacy[1]] || PLACEHOLDER_IMAGE;
        return raw;
    }
    function sanitizeImageUrl(value) {
        const raw = String(value == null ? '' : value).trim();
        if (!raw) return 'builtin:placeholder';
        if (BUILTIN_BY_KEY[raw] || /^\/img\/[A-Za-z0-9_.-]+$/.test(raw)) return raw;
        if (/^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,/i.test(raw) || /^https?:\/\//i.test(raw)) return raw;
        return 'builtin:placeholder';
    }

    const CART_KEY = 'ak_demo_cart_v1';
    const CATALOG_KEY = 'ak_demo_catalog_v1';
    const ORDERS_KEY = 'ak_demo_orders_v1';
    const QUOTES_KEY = 'ak_demo_quotes_v1';
    const ADMIN_SESSION_KEY = 'ak_demo_admin_session';
    const ADMIN_LOGIN = 'admin';
    const ADMIN_PASSWORD = 'admin123';

    let storageOk = true;
    let CATEGORIES = [];
    let PRODUCTS = [];
    let ORDERS = [];
    let QUOTES = [];
    let catalogUpdatedAt = null;

    const clone = (v) => JSON.parse(JSON.stringify(v));
    const pad2 = (n) => String(n).padStart(2, '0');
    const isFiniteNum = (v) => typeof v === 'number' && isFinite(v);
    const numOr = (v, def) => { const n = Number(v); return isFinite(n) ? n : def; };

    function readJson(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw == null ? fallback : JSON.parse(raw);
        } catch (e) { storageOk = false; return fallback; }
    }
    function writeJson(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); return true; }
        catch (e) { storageOk = false; return false; }
    }
    function formatDateTime(iso) {
        const d = new Date(iso);
        if (isNaN(d.getTime())) return '—';
        return pad2(d.getDate()) + '.' + pad2(d.getMonth() + 1) + '.' + d.getFullYear() + ', ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    }
    function formatDateOnly(iso) {
        const d = new Date(iso);
        if (isNaN(d.getTime())) return '—';
        return pad2(d.getDate()) + '.' + pad2(d.getMonth() + 1) + '.' + d.getFullYear();
    }
    function dateInputValue(iso) {
        const d = iso ? new Date(iso) : new Date();
        if (isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
        return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
    }
    function telHref(phone) {
        return 'tel:' + String(phone || '').replace(/[^+0-9]/g, '');
    }
    function adminSessionActive() {
        try { return sessionStorage.getItem(ADMIN_SESSION_KEY) === '1'; }
        catch (e) { return window.__adminSession === true; }
    }
    function setAdminSession(active) {
        window.__adminSession = !!active;
        try {
            if (active) sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
            else sessionStorage.removeItem(ADMIN_SESSION_KEY);
        } catch (e) { /* sessionStorage недоступен — сессия живёт в памяти страницы */ }
    }

    /* ---------- Нормализация и валидация данных ---------- */
    const TRANSLIT = {
        'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'e', 'ж': 'zh', 'з': 'z', 'и': 'i', 'й': 'y',
        'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f',
        'х': 'h', 'ц': 'c', 'ч': 'ch', 'ш': 'sh', 'щ': 'sch', 'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya'
    };
    function slugify(value) {
        const src = String(value == null ? '' : value).toLowerCase().trim();
        let out = '';
        for (const ch of src) {
            if (TRANSLIT[ch] !== undefined) out += TRANSLIT[ch];
            else if (/[a-z0-9]/.test(ch)) out += ch;
            else out += '-';
        }
        return out.replace(/-+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
    }
    function uniqueSlug(base, taken, fallback) {
        let root = base || fallback || 'item';
        if (!taken[root]) return root;
        let n = 2;
        while (taken[root + '-' + n]) n += 1;
        return root + '-' + n;
    }

    function normalizeCategory(raw) {
        if (!raw || typeof raw !== 'object') return null;
        const name = String(raw.name == null ? '' : raw.name).trim();
        const slug = String(raw.slug == null ? '' : raw.slug).trim().toLowerCase();
        if (!name || name.length > 80 || !/^[a-z0-9][a-z0-9-]{0,79}$/.test(slug)) return null;
        return { slug: slug, name: name, description: String(raw.description == null ? '' : raw.description).trim().slice(0, 400) };
    }
    function normalizeProduct(raw) {
        if (!raw || typeof raw !== 'object') return null;
        const id = Number(raw.id);
        const name = String(raw.name == null ? '' : raw.name).trim();
        const slug = String(raw.slug == null ? '' : raw.slug).trim().toLowerCase();
        if (!Number.isInteger(id) || id <= 0 || !name || name.length > 140) return null;
        if (!/^[a-z0-9][a-z0-9-]{0,119}$/.test(slug)) return null;
        const price = Math.max(0, Math.round(numOr(raw.price, 0)));
        let oldPrice = raw.oldPrice == null || raw.oldPrice === '' ? null : Math.round(Number(raw.oldPrice));
        if (!isFinite(oldPrice) || oldPrice <= price) oldPrice = null;
        const stock = Math.max(0, Math.min(99999, Math.floor(numOr(raw.stock, 0))));
        return {
            id: id,
            name: name,
            slug: slug,
            sku: String(raw.sku == null ? '' : raw.sku).trim().slice(0, 60),
            category: String(raw.category == null ? '' : raw.category).trim().toLowerCase(),
            imageUrl: sanitizeImageUrl(raw.imageUrl),
            price: price,
            oldPrice: oldPrice,
            stock: stock,
            featured: !!raw.featured,
            hidden: !!raw.hidden,
            shortDescription: String(raw.shortDescription == null ? '' : raw.shortDescription).trim().slice(0, 300),
            description: String(raw.description == null ? '' : raw.description).trim().slice(0, 5000)
        };
    }
    function normalizeCatalog(raw) {
        if (!raw || typeof raw !== 'object' || !Array.isArray(raw.categories) || !Array.isArray(raw.products)) return null;
        const categories = [];
        const catSeen = {};
        raw.categories.forEach((c) => {
            const n = normalizeCategory(c);
            if (n && !catSeen[n.slug]) { catSeen[n.slug] = true; categories.push(n); }
        });
        const products = [];
        const idSeen = {};
        const slugSeen = {};
        raw.products.forEach((p) => {
            const n = normalizeProduct(p);
            if (n && !idSeen[n.id] && !slugSeen[n.slug]) {
                idSeen[n.id] = true; slugSeen[n.slug] = true; products.push(n);
            }
        });
        return {
            version: 1, categories: categories, products: products,
            updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : null
        };
    }
    function normalizeOrder(raw) {
        if (!raw || typeof raw !== 'object') return null;
        const number = String(raw.number == null ? '' : raw.number).trim();
        if (!number) return null;
        const createdAt = isNaN(new Date(raw.createdAt).getTime()) ? new Date().toISOString() : new Date(raw.createdAt).toISOString();
        const updatedAt = isNaN(new Date(raw.updatedAt).getTime()) ? createdAt : new Date(raw.updatedAt).toISOString();
        const status = ORDER_STATUS_MAP[raw.status] ? raw.status : 'NEW';
        const items = (Array.isArray(raw.items) ? raw.items : []).map((it) => {
            if (!it || typeof it !== 'object') return null;
            const qty = Math.max(1, Math.floor(numOr(it.qty, 1)));
            const price = Math.max(0, numOr(it.price, 0));
            const name = String(it.name == null ? '' : it.name).trim();
            if (!name) return null;
            return {
                id: Number(it.id) || null, name: name, slug: String(it.slug == null ? '' : it.slug),
                qty: qty, price: price, lineTotal: Math.max(0, numOr(it.lineTotal, price * qty))
            };
        }).filter(Boolean);
        const subtotal = Math.max(0, numOr(raw.subtotal, items.reduce((s, it) => s + it.lineTotal, 0)));
        const deliveryCost = Math.max(0, numOr(raw.deliveryCost, 0));
        let history = (Array.isArray(raw.history) ? raw.history : []).map((h) => {
            if (!h || !ORDER_STATUS_MAP[h.status]) return null;
            return { status: h.status, at: isNaN(new Date(h.at).getTime()) ? createdAt : new Date(h.at).toISOString() };
        }).filter(Boolean);
        if (!history.length) history = [{ status: 'NEW', at: createdAt }];
        return {
            number: number, createdAt: createdAt, updatedAt: updatedAt, status: status, history: history,
            customerName: String(raw.customerName == null ? '' : raw.customerName).trim() || 'Покупатель',
            phone: String(raw.phone == null ? '' : raw.phone).trim(),
            email: raw.email ? String(raw.email).trim() : null,
            city: raw.city ? String(raw.city).trim() : null,
            address: raw.address ? String(raw.address).trim() : null,
            deliveryId: String(raw.deliveryId || 'pickup'), deliveryTitle: String(raw.deliveryTitle || 'Самовывоз'),
            deliveryEta: raw.deliveryEta ? String(raw.deliveryEta) : null, deliveryCost: deliveryCost,
            paymentId: String(raw.paymentId || 'manual'), paymentTitle: String(raw.paymentTitle || 'При получении или по счёту'),
            comment: raw.comment ? String(raw.comment) : null,
            items: items, subtotal: subtotal, total: Math.max(0, numOr(raw.total, subtotal + deliveryCost))
        };
    }
    function normalizeQuote(raw) {
        if (!raw || typeof raw !== 'object') return null;
        const id = Number(raw.id);
        if (!Number.isInteger(id) || id <= 0) return null;
        const createdAt = isNaN(new Date(raw.createdAt).getTime()) ? new Date().toISOString() : new Date(raw.createdAt).toISOString();
        const productId = raw.productId == null || raw.productId === '' ? null : (Number(raw.productId) || null);
        return {
            id: id, createdAt: createdAt,
            productId: productId,
            productName: String(raw.productName == null ? '' : raw.productName).trim() || 'Подбор снаряжения',
            quantity: Math.max(1, Math.min(999, Math.floor(numOr(raw.quantity, 1)))),
            customerName: String(raw.customerName == null ? '' : raw.customerName).trim() || 'Клиент',
            phone: String(raw.phone == null ? '' : raw.phone).trim(),
            comment: raw.comment ? String(raw.comment) : null,
            status: QUOTE_STATUS_MAP[raw.status] ? raw.status : 'NEW'
        };
    }

    /* ---------- Каталог ---------- */
    function seedCatalog() {
        return { version: 1, categories: clone(SEED_CATEGORIES), products: clone(SEED_PRODUCTS), updatedAt: null };
    }
    function loadCatalog() {
        const stored = normalizeCatalog(readJson(CATALOG_KEY, null));
        if (stored) {
            CATEGORIES = stored.categories;
            PRODUCTS = stored.products;
            catalogUpdatedAt = stored.updatedAt;
        } else {
            const seed = seedCatalog();
            CATEGORIES = seed.categories;
            PRODUCTS = seed.products;
            catalogUpdatedAt = null;
            saveCatalog(false);
        }
    }
    function saveCatalog(touch) {
        if (touch !== false) catalogUpdatedAt = new Date().toISOString();
        return writeJson(CATALOG_KEY, { version: 1, categories: CATEGORIES, products: PRODUCTS, updatedAt: catalogUpdatedAt });
    }
    function resetCatalogToSeed() {
        const seed = seedCatalog();
        CATEGORIES = seed.categories;
        PRODUCTS = seed.products;
        catalogUpdatedAt = null;
        saveCatalog(false);
    }

    /* ---------- Демо-заказы и заявки (чтобы панель не была пустой при первом открытии) ---------- */
    function seedItem(id, qty) {
        const p = SEED_PRODUCTS.find((x) => x.id === id);
        return p ? { id: p.id, name: p.name, slug: p.slug, qty: qty, price: p.price, lineTotal: p.price * qty } : null;
    }
    function seedOrderNumber(date, tail) {
        return 'AK-' + String(date.getFullYear()).slice(2) + pad2(date.getMonth() + 1) + pad2(date.getDate()) + '-' + tail;
    }
    function seedHistory(createdAt, status, updatedAt) {
        const seq = ['NEW', 'CONFIRMED', 'PAID', 'SHIPPED', 'COMPLETED'];
        if (status === 'CANCELLED') return [{ status: 'NEW', at: createdAt }, { status: 'CANCELLED', at: updatedAt }];
        const idx = Math.max(0, seq.indexOf(status));
        return seq.slice(0, idx + 1).map((code, i) => ({ status: code, at: i === idx ? updatedAt : createdAt }));
    }
    function seedOrders() {
        const now = Date.now();
        const ago = (days, hours) => new Date(now - days * 86400000 - hours * 3600000);
        const make = (o) => {
            const items = o.items.filter(Boolean);
            const subtotal = items.reduce((s, it) => s + it.lineTotal, 0);
            const deliveryCost = o.deliveryCost || 0;
            return {
                number: seedOrderNumber(o.createdAt, o.tail), createdAt: o.createdAt.toISOString(), updatedAt: o.updatedAt.toISOString(),
                status: o.status, history: seedHistory(o.createdAt.toISOString(), o.status, o.updatedAt.toISOString()),
                customerName: o.customerName, phone: o.phone, email: o.email || null, city: o.city || null, address: o.address || null,
                deliveryId: o.deliveryId, deliveryTitle: o.deliveryTitle, deliveryEta: o.deliveryEta || null, deliveryCost: deliveryCost,
                paymentId: 'manual', paymentTitle: 'При получении или по счёту', comment: o.comment || null,
                items: items, subtotal: subtotal, total: subtotal + deliveryCost
            };
        };
        const o1 = ago(0, 2), o2 = ago(1, 3), o3 = ago(3, 5), o4 = ago(6, 1);
        return [
            make({
                createdAt: o1, updatedAt: o1, tail: 'K7M2', status: 'NEW',
                customerName: 'Алексей Смирнов', phone: '+7 (913) 245-18-90', email: 'a.smirnov@example.ru',
                city: 'Новосибирск', address: 'ул. Кирова, 113, кв. 42',
                deliveryId: 'courier', deliveryTitle: 'Курьер по городу', deliveryEta: '1–2 дня', deliveryCost: 0,
                comment: 'Интересует установка на Toyota Land Cruiser Prado 150, рейлинги штатные. Удобно принять звонок после 18:00.',
                items: [seedItem(1, 1), seedItem(3, 1)]
            }),
            make({
                createdAt: o2, updatedAt: new Date(o2.getTime() + 3600000), tail: 'D4Q8', status: 'CONFIRMED',
                customerName: 'Екатерина Волкова', phone: '+7 (952) 906-44-17', email: 'ekaterina.v@example.ru',
                city: 'Новосибирск', address: 'склад №4',
                deliveryId: 'pickup', deliveryTitle: 'Самовывоз со склада', deliveryEta: 'сегодня, Ежедневно 10:00 — 20:00', deliveryCost: 0,
                comment: 'Заберу в пятницу после 17:00, нужна помощь с установкой на рейлинги.',
                items: [seedItem(2, 1)]
            }),
            make({
                createdAt: o3, updatedAt: new Date(o3.getTime() + 7200000), tail: 'N9T3', status: 'SHIPPED',
                customerName: 'Марина Ковалёва', phone: '+7 (923) 611-02-58', email: 'm.kovaleva@example.ru',
                city: 'Томск', address: 'ул. Ленина, 74, отделение Почты России № 634050',
                deliveryId: 'pochta', deliveryTitle: 'Почта России', deliveryEta: '3–7 дней', deliveryCost: 690,
                comment: 'Отправьте, пожалуйста, трек-номер после отправки.',
                items: [seedItem(5, 1), seedItem(7, 1)]
            }),
            make({
                createdAt: o4, updatedAt: new Date(o4.getTime() + 86400000), tail: 'R2W6', status: 'COMPLETED',
                customerName: 'Дмитрий Орлов', phone: '+7 (999) 480-36-21',
                city: 'Новосибирск', address: 'склад №4',
                deliveryId: 'pickup', deliveryTitle: 'Самовывоз со склада', deliveryEta: 'сегодня, Ежедневно 10:00 — 20:00', deliveryCost: 0,
                comment: 'Заберу в субботу до 14:00.',
                items: [seedItem(10, 1), seedItem(11, 2)]
            })
        ];
    }
    function seedQuotes() {
        const now = Date.now();
        const ago = (days, hours) => new Date(now - days * 86400000 - hours * 3600000).toISOString();
        return [
            {
                id: 1, createdAt: ago(0, 1), productId: 8, productName: 'Багажник-платформа Trail 160', quantity: 1,
                customerName: 'Игорь Лебедев', phone: '+7 (926) 410-77-32',
                comment: 'Нужна платформа на Mitsubishi Pajero Sport 2021 с креплением под палатку. Город — Кемерово.', status: 'NEW'
            },
            {
                id: 2, createdAt: ago(2, 4), productId: null, productName: 'Подбор снаряжения', quantity: 1,
                customerName: 'Ольга Никитина', phone: '+7 (903) 880-12-45',
                comment: 'Подберите комплект на выходные для двух взрослых и ребёнка: палатка, маркиза, кухня. Бюджет до 400 000 ₽.', status: 'IN_PROGRESS'
            },
            {
                id: 3, createdAt: ago(6, 2), productId: 10, productName: 'Портативная станция 1000 Вт·ч', quantity: 2,
                customerName: 'Сергей Мельников', phone: '+7 (962) 301-55-08',
                comment: 'Сколько проработает холодильник 45 л? Нужен счёт на организацию.', status: 'DONE'
            }
        ];
    }
    function loadOrders() {
        const raw = readJson(ORDERS_KEY, null);
        if (Array.isArray(raw)) {
            ORDERS = raw.map(normalizeOrder).filter(Boolean);
        } else {
            ORDERS = seedOrders();
            saveOrders();
        }
    }
    function saveOrders() { return writeJson(ORDERS_KEY, ORDERS); }
    function loadQuotes() {
        const raw = readJson(QUOTES_KEY, null);
        if (Array.isArray(raw)) {
            QUOTES = raw.map(normalizeQuote).filter(Boolean);
        } else {
            QUOTES = seedQuotes();
            saveQuotes();
        }
    }
    function saveQuotes() { return writeJson(QUOTES_KEY, QUOTES); }
    function findOrder(number) { return ORDERS.find((o) => o.number === number) || null; }
    function nextOrderNumber() {
        const d = new Date();
        const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        for (let attempt = 0; attempt < 20; attempt++) {
            let tail = '';
            for (let i = 0; i < 4; i++) tail += alphabet[Math.floor(Math.random() * alphabet.length)];
            const number = 'AK-' + String(d.getFullYear()).slice(2) + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '-' + tail;
            if (!findOrder(number)) return number;
        }
        return 'AK-' + Date.now();
    }

    /* ============================================================
       Утилиты
       ============================================================ */
    const $ = (s, root) => (root || document).querySelector(s);
    const $$ = (s, root) => Array.from((root || document).querySelectorAll(s));
    const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const money = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
    const rub = (v) => money.format(Number(v) || 0) + ' ₽';
    /* Цены на витрине — «от N ₽»: точной цены нет, стоимость подтверждает менеджер.
       Поставьте false, чтобы вернуть точные цены, зачёркнутые старые цены и скидки. */
    const PRICE_FROM = true;
    const rubFrom = (v) => (PRICE_FROM ? 'от ' : '') + rub(v);
    const plural = (n, one, few, many) => {
        const a = Math.abs(n) % 100, b = a % 10;
        if (a > 10 && a < 20) return many;
        if (b > 1 && b < 5) return few;
        if (b === 1) return one;
        return many;
    };
    const catBySlug = (slug) => CATEGORIES.find((c) => c.slug === slug) || null;
    const anyProductById = (id) => PRODUCTS.find((p) => p.id === Number(id)) || null;
    /* Витрина не показывает скрытые товары; панель администратора видит все */
    const productById = (id) => { const p = anyProductById(id); return p && !p.hidden ? p : null; };
    const productBySlug = (slug) => PRODUCTS.find((p) => p.slug === slug && !p.hidden) || null;
    const visibleProducts = () => PRODUCTS.filter((p) => !p.hidden);
    const categoryName = (slug) => { const c = catBySlug(slug); return c ? c.name : 'Без категории'; };
    const orderStatusBadge = (code) => { const s = ORDER_STATUS_MAP[code] || ORDER_STATUS_MAP.NEW; return `<span class="status-badge" data-style="${s.style}">${esc(s.label)}</span>`; };
    const quoteStatusBadge = (code) => { const s = QUOTE_STATUS_MAP[code] || QUOTE_STATUS_MAP.NEW; return `<span class="status-badge" data-style="${s.style}">${esc(s.label)}</span>`; };
    const oldPriceOf = (p) => (!PRICE_FROM && p.oldPrice && p.oldPrice > p.price ? p.oldPrice : null);
    const discountOf = (p) => { const o = oldPriceOf(p); return o ? Math.round((1 - p.price / o) * 100) : 0; };
    const tpl = (id) => { const el = document.getElementById(id); return el ? el.innerHTML : ''; };
    const numOrNull = (v) => { if (v === null || v === undefined || String(v).trim() === '') return null; const n = Number(String(v).replace(',', '.')); return isFinite(n) && n >= 0 ? n : null; };

    const app = $('#app');

    /* ============================================================
       Корзина (localStorage; при недоступности — память страницы)
       ============================================================ */
    let memCart = [];

    function readCartRaw() {
        try {
            const raw = localStorage.getItem(CART_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch (e) {
            storageOk = false;
            return memCart.slice();
        }
    }
    function writeCartRaw(list) {
        memCart = list.slice();
        try { localStorage.setItem(CART_KEY, JSON.stringify(list)); } catch (e) { storageOk = false; }
        updateCartBadge(true);
    }
    function cartLines() {
        const raw = readCartRaw();
        if (!Array.isArray(raw)) return [];
        return raw.map((l) => ({ id: Number(l.id), qty: Math.max(1, Math.min(99, Number(l.qty) || 1)) })).filter((l) => productById(l.id));
    }
    function cartSummary() {
        const lines = cartLines().map((l) => {
            const p = productById(l.id);
            const qty = Math.min(l.qty, Math.max(1, Math.min(99, p.stock)));
            return { product: p, qty, lineTotal: p.price * qty };
        });
        const units = lines.reduce((s, l) => s + l.qty, 0);
        const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
        return { lines, units, subtotal };
    }
    function addToCart(id, qty) {
        const p = productById(id);
        if (!p) return { units: cartSummary().units };
        const lines = cartLines();
        const add = Math.max(1, Number(qty) || 1);
        const max = Math.max(1, Math.min(99, p.stock));
        const found = lines.find((l) => l.id === p.id);
        if (found) found.qty = Math.min(max, found.qty + add);
        else lines.push({ id: p.id, qty: Math.min(max, add) });
        writeCartRaw(lines);
        return { units: cartSummary().units };
    }
    function setCartQty(id, qty) {
        const p = productById(id);
        if (!p) return;
        const max = Math.max(1, Math.min(99, p.stock));
        const q = Math.min(max, Math.max(0, Number(qty) || 0));
        let lines = cartLines();
        if (q <= 0) lines = lines.filter((l) => l.id !== p.id);
        else {
            const found = lines.find((l) => l.id === p.id);
            if (found) found.qty = q; else lines.push({ id: p.id, qty: q });
        }
        writeCartRaw(lines);
    }
    function removeFromCart(id) { writeCartRaw(cartLines().filter((l) => l.id !== Number(id))); }
    function clearCart() { writeCartRaw([]); }

    function updateCartBadge(bump) {
        const units = cartSummary().units;
        $$('[data-cart-count]').forEach((el) => {
            el.textContent = String(units);
            if (bump) {
                el.classList.remove('is-bumped');
                void el.offsetWidth;
                el.classList.add('is-bumped');
                setTimeout(() => el.classList.remove('is-bumped'), 280);
            }
        });
    }

    /* ============================================================
       Уведомления и меню
       ============================================================ */
    function toast(message, type) {
        const stack = $('#toastStack');
        if (!stack) return;
        const item = document.createElement('div');
        item.className = 'toast-item ' + (type === 'err' || type === 'error' ? 'toast-err' : 'toast-ok');
        item.textContent = message;
        stack.appendChild(item);
        setTimeout(() => {
            item.classList.add('is-hiding');
            setTimeout(() => item.remove(), 260);
        }, 4200);
    }

    function hideQuickSearch() {
        const panel = $('#quickSearch');
        const toggle = $('[data-search-toggle]');
        if (panel) panel.hidden = true;
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('search-open');
    }

    function initNav() {
        const toggle = $('[data-nav-toggle]');
        if (!toggle) return;
        toggle.addEventListener('click', () => {
            const open = document.body.classList.toggle('nav-open');
            toggle.setAttribute('aria-expanded', String(open));
            if (open) hideQuickSearch();
        });
        $$('#mainNav a, #siteHeader .brand, #siteHeader .cart-btn').forEach((link) => link.addEventListener('click', () => {
            document.body.classList.remove('nav-open');
            toggle.setAttribute('aria-expanded', 'false');
        }));
    }

    /* Быстрый поиск в шапке */
    function initSearch() {
        const panel = $('#quickSearch');
        const toggle = $('[data-search-toggle]');
        const form = $('#quickSearchForm');
        const input = $('#quickSearchInput');
        if (!panel || !toggle || !form || !input) return;

        const setOpen = (open) => {
            panel.hidden = !open;
            toggle.setAttribute('aria-expanded', String(open));
            document.body.classList.toggle('search-open', open);
            if (open) {
                document.body.classList.remove('nav-open');
                const navToggle = $('[data-nav-toggle]');
                if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
                setTimeout(() => { try { input.focus(); } catch (e) { /* ignore */ } }, 40);
            }
        };

        toggle.addEventListener('click', () => setOpen(panel.hidden));

        const submit = () => {
            const q = input.value.trim();
            setOpen(false);
            const target = '#/catalog' + (q ? '?q=' + encodeURIComponent(q) : '');
            if (location.hash === target) router();
            else location.hash = target;
        };
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            submit();
        });
        $$('[data-search-q]', panel).forEach((btn) => {
            btn.addEventListener('click', () => {
                input.value = btn.dataset.searchQ || '';
                submit();
            });
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && !panel.hidden) {
                setOpen(false);
                try { toggle.focus(); } catch (e) { /* ignore */ }
            }
        });
        document.addEventListener('click', (event) => {
            if (panel.hidden) return;
            const target = event.target;
            if (!target || !target.closest) return;
            if (panel.contains(target) || toggle.contains(target)) return;
            setOpen(false);
        });
    }

    /* Шапка при скролле и кнопка «наверх» */
    function initChrome() {
        const header = $('#siteHeader');
        const toTop = $('#toTop');
        const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        let ticking = false;
        const update = () => {
            ticking = false;
            const y = window.scrollY || window.pageYOffset || 0;
            if (header) header.classList.toggle('is-scrolled', y > 10);
            if (toTop) toTop.classList.toggle('is-visible', y > 480);
        };
        window.addEventListener('scroll', () => {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(update);
        }, { passive: true });
        update();
        if (toTop) {
            toTop.addEventListener('click', () => {
                try { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }
                catch (e) { window.scrollTo(0, 0); }
            });
        }
    }

    /* Плавное появление блоков при прокрутке */
    const REVEAL_SELECTOR = '.section-head, .cat-card, .product-card, .feature, .info-card, .constructor-promo, .cta-band, ' +
        '.messenger-card, .map-card, .faq-item, .delivery-card, .contact-card, .quote-side > *, .product-extra > *';
    let revealObserver = null;

    function initReveal() {
        if (!document.body || document.body.classList.contains('admin-mode')) return;
        const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        if (reduce || !('IntersectionObserver' in window)) return;
        const root = app || document;
        const els = $$(REVEAL_SELECTOR, root).filter((el) => !el.hasAttribute('data-reveal') &&
            !el.closest('.site-header, .site-footer, .mobile-tabbar, .toast-stack, .admin-shell'));
        if (!els.length) return;

        document.documentElement.classList.add('ak-reveal');
        if (!revealObserver) {
            revealObserver = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add('is-revealed');
                    revealObserver.unobserve(entry.target);
                });
            }, { rootMargin: '0px 0px -7% 0px', threshold: 0.06 });
        }

        const vh = window.innerHeight || 800;
        els.forEach((el) => {
            el.setAttribute('data-reveal', '');
            const parent = el.parentElement;
            if (parent) {
                const siblings = Array.prototype.filter.call(parent.children, (c) => els.indexOf(c) !== -1);
                const idx = siblings.indexOf(el);
                if (idx > 0) el.style.setProperty('--reveal-delay', Math.min(idx, 6) * 60 + 'ms');
            }
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 && rect.height === 0) return;
            // Всё, что уже в кадре или выше него, показываем сразу — без мигания при перерисовке
            if (rect.top < vh * 0.98) el.classList.add('is-revealed');
            else revealObserver.observe(el);
        });

        // Страховка: если наблюдатель не сработал, показать блоки в пределах экрана
        window.setTimeout(() => {
            $$('[data-reveal]:not(.is-revealed)', root).forEach((el) => {
                const r = el.getBoundingClientRect();
                if (r.top < (window.innerHeight || 800) && r.bottom > -40) el.classList.add('is-revealed');
            });
        }, 1000);
    }

    /* Бесконечный новогодний снег: лёгкий canvas-слой, не мешает кликам */
    /* Бесконечный новогодний снег: лёгкий canvas-слой, не мешает кликам.
       Оптимизация: готовые спрайты вместо stroke() каждый кадр, ~30 fps, DPR 1,
       меньше снежинок, пауза в админке и при скрытой вкладке. */
    function initSnow() {
        if (!document.body || document.body.classList.contains('admin-mode')) return;
        const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        if (reduce) return;
        let canvas = $('#snowCanvas');
        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.id = 'snowCanvas';
            canvas.className = 'snow-canvas';
            canvas.setAttribute('aria-hidden', 'true');
            document.body.appendChild(canvas);
        }
        const ctx = canvas.getContext && canvas.getContext('2d', { alpha: true });
        if (!ctx) return;
        let w = 0, h = 0, flakes = [], raf = 0, last = 0, lastDraw = 0;
        const FRAME_MS = 1000 / 30;
        const FAR = 0, NEAR = 1;

        /* Спрайты рисуются один раз в 2x и дальше только масштабируются */
        const makeSprite = (size, draw) => {
            const c = document.createElement('canvas');
            c.width = c.height = size * 2;
            const g = c.getContext('2d');
            g.scale(2, 2);
            g.translate(size / 2, size / 2);
            draw(g, size);
            return c;
        };
        const dotSprite = makeSprite(16, (g, size) => {
            const grad = g.createRadialGradient(0, 0, 0, 0, 0, size / 2);
            grad.addColorStop(0, 'rgba(226, 255, 244, 1)');
            grad.addColorStop(0.3, 'rgba(226, 255, 244, .95)');
            grad.addColorStop(0.55, 'rgba(226, 255, 244, .3)');
            grad.addColorStop(1, 'rgba(226, 255, 244, 0)');
            g.fillStyle = grad;
            g.beginPath();
            g.arc(0, 0, size / 2, 0, Math.PI * 2);
            g.fill();
        });
        const starSprite = makeSprite(32, (g) => {
            g.strokeStyle = 'rgba(226, 255, 244, 1)';
            g.lineWidth = 1.6;
            g.lineCap = 'round';
            const R = 13;
            for (let i = 0; i < 3; i++) {
                g.rotate(Math.PI / 3);
                g.beginPath();
                g.moveTo(-R, 0);
                g.lineTo(R, 0);
                g.moveTo(R * 0.55, 0);
                g.lineTo(R * 0.82, -R * 0.32);
                g.moveTo(R * 0.55, 0);
                g.lineTo(R * 0.82, R * 0.32);
                g.stroke();
            }
        });

        const makeFlake = (fromTop) => {
            const near = Math.random() > 0.8;            // ~20% — крупные «звёздочки»
            return {
                x: Math.random() * (w + 60) - 30,
                y: fromTop ? -12 - Math.random() * 40 : Math.random() * (h + 20) - 10,
                size: near ? 12 + Math.random() * 10 : 4 + Math.random() * 5,
                vy: near ? 26 + Math.random() * 26 : 12 + Math.random() * 20,
                sway: near ? 14 + Math.random() * 22 : 8 + Math.random() * 16,
                phase: Math.random() * Math.PI * 2,
                rate: 0.5 + Math.random() * 1.1,
                rot: Math.random() * Math.PI,
                spin: (Math.random() - 0.5) * 0.9,
                a: near ? 0.42 + Math.random() * 0.34 : 0.22 + Math.random() * 0.32,
                kind: near ? NEAR : FAR
            };
        };

        const resize = () => {
            w = window.innerWidth || 1000;
            h = window.innerHeight || 700;
            canvas.width = w;
            canvas.height = h;
            const count = Math.max(22, Math.min(44, Math.round(w / 34) + 12));
            if (flakes.length > count) flakes.length = count;
            while (flakes.length < count) flakes.push(makeFlake(false));
            flakes.forEach((f) => { if (f.x > w + 30) f.x = Math.random() * w; });
        };

        const frame = (now) => {
            raf = window.requestAnimationFrame(frame);
            if (document.body.classList.contains('admin-mode')) { last = 0; lastDraw = 0; return; }
            if (lastDraw && now - lastDraw < FRAME_MS - 1) return;
            const dt = Math.min(0.08, last ? (now - last) / 1000 : 0.016);
            last = now;
            lastDraw = now;
            ctx.clearRect(0, 0, w, h);
            for (const f of flakes) {
                f.y += f.vy * dt;
                f.phase += f.rate * dt * 1.5;
                f.rot += f.spin * dt;
                f.x += Math.sin(f.phase) * f.sway * dt + (5 * dt);
                if (f.y > h + 16) {
                    f.y = -14 - Math.random() * 30;
                    f.x = Math.random() * (w + 60) - 30;
                }
                if (f.x < -40) f.x = w + 30;
                if (f.x > w + 40) f.x = -30;
                ctx.globalAlpha = f.a;
                const s = f.size, half = s / 2;
                if (f.kind === NEAR) {
                    const c = Math.cos(f.rot), sn = Math.sin(f.rot);
                    ctx.setTransform(c, sn, -sn, c, f.x, f.y);
                    ctx.drawImage(starSprite, -half, -half, s, s);
                } else {
                    ctx.setTransform(1, 0, 0, 1, 0, 0);
                    ctx.drawImage(dotSprite, f.x - half, f.y - half, s, s);
                }
            }
            ctx.globalAlpha = 1;
            ctx.setTransform(1, 0, 0, 1, 0, 0);
        };

        resize();
        window.addEventListener('resize', resize);
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                if (raf) { window.cancelAnimationFrame(raf); raf = 0; last = 0; lastDraw = 0; }
            } else if (!raf) {
                last = 0; lastDraw = 0;
                raf = window.requestAnimationFrame(frame);
            }
        });
        raf = window.requestAnimationFrame(frame);
    }

    function setActiveNav(key, path) {
        $$('#mainNav a').forEach((a) => a.classList.toggle('is-active', a.dataset.nav === key));
        let tab = key;
        if (path === '/cart' || path === '/checkout' || path === '/order-success') tab = 'cart';
        $$('.mobile-tabbar a').forEach((a) => {
            const t = a.dataset.nav || a.dataset.tab || '';
            const active = !!tab && t === tab;
            a.classList.toggle('is-active', active);
            if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
        });
    }

    /* ============================================================
       Общие инициализаторы для отрисованных страниц
       ============================================================ */
    function initCartForms(root) {
        $$('form[data-cart-form]', root || document).forEach((form) => {
            if (form.dataset.bound) return;
            form.dataset.bound = '1';
            form.addEventListener('submit', (event) => {
                event.preventDefault();
                const productId = Number(form.dataset.productId);
                const qtyInput = form.querySelector('input[name="quantity"]');
                const quantity = Math.max(1, Number(qtyInput ? qtyInput.value : 1) || 1);
                const p = productById(productId);
                if (!p) { toast('Товар не найден в каталоге', 'err'); return; }
                if (p.stock <= 0) { toast('Этого товара нет в наличии — оставьте заявку на расчёт', 'err'); return; }
                addToCart(productId, quantity);
                const btn = form.querySelector('[type="submit"]');
                if (btn) {
                    btn.classList.add('is-done');
                    setTimeout(() => btn.classList.remove('is-done'), 1400);
                }
                toast('Товар «' + p.name + '» добавлен в корзину');
            });
        });
    }

    function initQty(root) {
        $$('[data-qty]', root || document).forEach((control) => {
            const input = control.querySelector('input[type="number"]');
            if (!input) return;
            const max = Number(input.max) || 99;
            $$('[data-qty-step]', control).forEach((btn) => {
                btn.addEventListener('click', () => {
                    const step = Number(btn.dataset.qtyStep) || 1;
                    const next = Math.min(max, Math.max(1, (Number(input.value) || 1) + step));
                    input.value = String(next);
                    input.dispatchEvent(new Event('change', { bubbles: true }));
                });
            });
        });
    }

    /* ============================================================
       Карточка товара
       ============================================================ */
    function productCard(p) {
        const cat = catBySlug(p.category);
        const disc = discountOf(p);
        const old = oldPriceOf(p);
        return `<article class="product-card${p.stock <= 0 ? ' is-out' : ''}">
            <a class="product-media" href="#/product/${p.slug}">
                <img src="${imageSrc(p.imageUrl)}" alt="${esc(p.name)}" loading="lazy">
                <span class="product-flags">${disc > 0 ? `<span class="badge-soft badge-sale">-${disc}%</span>` : ''}${p.stock <= 0 ? '<span class="badge-soft badge-out">Под заказ</span>' : ''}</span>
                ${cat ? `<span class="product-cat">${esc(cat.name)}</span>` : ''}
            </a>
            <div class="product-body">
                <h3 class="product-name"><a href="#/product/${p.slug}">${esc(p.name)}</a></h3>
                <p class="product-desc">${esc(p.shortDescription)}</p>
                <div class="product-footer">
                    <div class="product-price"><strong>${rubFrom(p.price)}</strong>${old ? `<s>${rub(old)}</s>` : ''}</div>
                    ${p.stock > 0
                        ? `<form action="#/cart/add" method="post" data-cart-form data-product-id="${p.id}">
                            <input type="hidden" name="productId" value="${p.id}">
                            <input type="hidden" name="quantity" value="1">
                            <button class="add-btn" type="submit" aria-label="Добавить в корзину" title="Добавить в корзину">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 5v14M5 12h14"/></svg>
                            </button>
                        </form>`
                        : `<a class="add-btn is-out" href="#/quote?product=${p.id}" aria-label="Запросить расчёт" title="Запросить расчёт">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
                        </a>`}
                </div>
            </div>
        </article>`;
    }

    /* ============================================================
       Главная: категории, популярные товары и счётчики берутся из каталога
       ============================================================ */
    function homeHtml() {
        const holder = document.createElement('div');
        holder.innerHTML = tpl('tpl-home');

        const stats = holder.querySelectorAll('.hero-stat strong');
        const live = visibleProducts();
        if (stats[0]) stats[0].textContent = live.length ? live.length + '+' : '0';
        if (stats[1]) stats[1].textContent = String(CATEGORIES.length);

        const track = holder.querySelector('.marquee-track');
        if (track) {
            const labels = CATEGORIES.map((c) => c.name).concat(['Доставка по России']);
            if (!CATEGORIES.length) labels.unshift('Снаряжение для автотуризма');
            track.innerHTML = labels.concat(labels).map((name) => `<span>${esc(name)}</span>`).join('');
        }

        const catGrid = holder.querySelector('.cat-grid');
        if (catGrid) {
            if (CATEGORIES.length) {
                catGrid.innerHTML = CATEGORIES.map((c, i) => `
                    <a class="cat-card" href="#/catalog?category=${encodeURIComponent(c.slug)}">
                        <span class="cat-index">${pad2(i + 1)}</span>
                        <h3>${esc(c.name)}</h3>
                        <p>${esc(c.description || '')}</p>
                    </a>`).join('');
            } else {
                const section = catGrid.closest('section');
                if (section) section.remove();
            }
        }

        const popular = holder.querySelector('#popular');
        const popularGrid = holder.querySelector('#popular .product-grid');
        if (popular && popularGrid) {
            const featured = visibleProducts().filter((p) => p.featured).slice(0, 8);
            if (featured.length) popularGrid.innerHTML = featured.map(productCard).join('');
            else popular.remove();
        }

        return holder.innerHTML;
    }

    /* ============================================================
       Каталог
       ============================================================ */
    function catalogHref(s) {
        const q = new URLSearchParams();
        if (s.q) q.set('q', s.q);
        if (s.category) q.set('category', s.category);
        if (s.min != null) q.set('minPrice', s.min);
        if (s.max != null) q.set('maxPrice', s.max);
        if (s.inStock) q.set('inStock', 'true');
        if (s.sort && s.sort !== 'popular') q.set('sort', s.sort);
        const qs = q.toString();
        return '#/catalog' + (qs ? '?' + qs : '');
    }

    function pageCatalog(params) {
        const q = (params.get('q') || '').trim();
        const cat = catBySlug(params.get('category') || '');
        const min = numOrNull(params.get('minPrice'));
        const max = numOrNull(params.get('maxPrice'));
        const inStock = params.get('inStock') === 'true';
        const sortAllowed = ['popular', 'price_asc', 'price_desc', 'new', 'name'];
        let sort = params.get('sort') || 'popular';
        if (sortAllowed.indexOf(sort) < 0) sort = 'popular';
        const state = { q, category: cat ? cat.slug : '', min, max, inStock, sort };

        let list = PRODUCTS.filter((p) => {
            if (p.hidden) return false;
            if (state.category && p.category !== state.category) return false;
            if (q) {
                const hay = [p.name, p.shortDescription, p.description, p.sku].join(' ').toLowerCase();
                if (hay.indexOf(q.toLowerCase()) < 0) return false;
            }
            if (min != null && p.price < min) return false;
            if (max != null && p.price > max) return false;
            if (inStock && p.stock <= 0) return false;
            return true;
        }).slice();
        if (sort === 'price_asc') list.sort((a, b) => a.price - b.price);
        else if (sort === 'price_desc') list.sort((a, b) => b.price - a.price);
        else if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
        else if (sort === 'new') list.sort((a, b) => b.id - a.id);
        else list.sort((a, b) => (Number(b.featured) - Number(a.featured)) || (a.id - b.id));

        const title = cat ? cat.name : 'Всё для жизни за пределами асфальта';
        const lead = cat ? cat.description : 'Автопалатки, маркизы, кемпинговые кухни, крепления и энергия. Фильтруйте по категории, цене и наличию — добавляйте в корзину то, что подходит вашему маршруту.';

        const catLinks = [`<a href="${catalogHref(Object.assign({}, state, { category: '' }))}" class="${!state.category ? 'is-active' : ''}">Все товары</a>`]
            .concat(CATEGORIES.map((c) => `<a href="${catalogHref(Object.assign({}, state, { category: c.slug }))}" class="${state.category === c.slug ? 'is-active' : ''}">${esc(c.name)}</a>`)).join('');

        const chips = [];
        if (q) chips.push(`<a class="chip" href="${catalogHref(Object.assign({}, state, { q: '' }))}">Поиск: <span>${esc(q)}</span> ×</a>`);
        if (state.category && cat) chips.push(`<a class="chip" href="${catalogHref(Object.assign({}, state, { category: '' }))}"><span>${esc(cat.name)}</span> ×</a>`);
        if (min != null || max != null) chips.push(`<a class="chip" href="${catalogHref(Object.assign({}, state, { min: null, max: null }))}">Цена: <span>${min != null ? min : 0} – ${max != null ? max : '∞'}</span> ×</a>`);
        if (inStock) chips.push(`<a class="chip" href="${catalogHref(Object.assign({}, state, { inStock: false }))}">Только в наличии ×</a>`);

        const sortOptions = [
            ['popular', 'Сначала популярные'], ['price_asc', 'Сначала дешевле'], ['price_desc', 'Сначала дороже'],
            ['new', 'Новинки'], ['name', 'По алфавиту']
        ].map(([v, label]) => `<option value="${v}" ${sort === v ? 'selected' : ''}>${label}</option>`).join('');

        const html = `
        <section class="page-head">
            <div class="container-xl">
                <nav class="breadcrumbs" aria-label="Хлебные крошки">
                    <a href="#/">Главная</a>
                    ${cat ? `<a href="#/catalog">Каталог</a><span>${esc(cat.name)}</span>` : '<span>Каталог</span>'}
                </nav>
                <span class="eyebrow">Каталог снаряжения</span>
                <h1 class="display-sm mt-2">${esc(title)}</h1>
                <p class="lead">${esc(lead)}</p>
            </div>
        </section>
        <section class="container-xl">
            <div class="catalog-layout">
                <aside class="filter-card" id="catalogFilters">
                    <form id="filterForm">
                        <div class="filter-group">
                            <div class="filter-title">Категории</div>
                            <div class="filter-list">${catLinks}</div>
                        </div>
                        <div class="filter-group">
                            <div class="filter-title">Цена, ₽</div>
                            <div class="price-row">
                                <input class="form-control" type="number" name="minPrice" min="0" step="100" placeholder="от" value="${min != null ? min : ''}" aria-label="Цена от">
                                <input class="form-control" type="number" name="maxPrice" min="0" step="100" placeholder="до" value="${max != null ? max : ''}" aria-label="Цена до">
                            </div>
                        </div>
                        <div class="filter-group">
                            <div class="filter-title">Наличие</div>
                            <div class="filter-list">
                                <label><input type="checkbox" name="inStock" value="true" ${inStock ? 'checked' : ''}> Только в наличии</label>
                            </div>
                        </div>
                        <div class="filter-group d-grid gap-2">
                            <button class="btn-x btn-ink btn-sm-x" type="submit">Применить фильтры</button>
                            <a class="btn-x btn-outline btn-sm-x" href="#/catalog">Сбросить</a>
                        </div>
                    </form>
                </aside>
                <div>
                    <div class="catalog-toolbar">
                        <form class="search-form" id="searchForm">
                            <input class="form-control" type="search" name="q" value="${esc(q)}" placeholder="Поиск по каталогу: палатка, маркиза, кухня…" aria-label="Поиск по каталогу">
                            <button class="btn-x btn-ink btn-sm-x" type="submit">Найти</button>
                        </form>
                        <div class="catalog-toolbar-right">
                            <button class="btn-x btn-outline btn-sm-x filter-mobile-toggle" type="button" data-filter-toggle>Фильтры</button>
                            <span class="result-count">Найдено: <b>${list.length}</b></span>
                            <form id="sortForm">
                                <select class="form-select sort-select" name="sort" aria-label="Сортировка">${sortOptions}</select>
                            </form>
                        </div>
                    </div>
                    ${chips.length ? `<div class="active-filters">${chips.join('')}</div>` : ''}
                    ${list.length
                        ? `<div class="product-grid product-grid--3">${list.map(productCard).join('')}</div>`
                        : (visibleProducts().length === 0
                            ? `<div class="empty-state">
                                <h3>Каталог пока пуст</h3>
                                <p>Товары скоро появятся. А пока оставьте заявку — подберём снаряжение под ваш автомобиль и задачу.</p>
                                <div class="d-flex flex-wrap gap-2 justify-content-center">
                                    <a class="btn-x btn-ink btn-sm-x" href="#/quote">Оставить заявку на расчёт</a>
                                </div>
                            </div>`
                            : `<div class="empty-state">
                                <h3>Ничего не нашлось</h3>
                                <p>Попробуйте изменить фильтры или оставьте заявку — подберём снаряжение под ваш автомобиль и задачу.</p>
                                <div class="d-flex flex-wrap gap-2 justify-content-center">
                                    <a class="btn-x btn-ink btn-sm-x" href="#/catalog">Сбросить фильтры</a>
                                    <a class="btn-x btn-outline btn-sm-x" href="#/quote">Оставить заявку на расчёт</a>
                                </div>
                            </div>`)}
                </div>
            </div>
        </section>`;

        return { html, title: cat ? cat.name : 'Каталог', state };
    }

    function initCatalog(state) {
        const filterForm = $('#filterForm');
        if (filterForm) {
            filterForm.addEventListener('submit', (event) => {
                event.preventDefault();
                const fd = new FormData(filterForm);
                const inStockBox = filterForm.querySelector('[name="inStock"]');
                location.hash = catalogHref({
                    q: state.q, category: state.category, sort: state.sort,
                    min: numOrNull(fd.get('minPrice')), max: numOrNull(fd.get('maxPrice')),
                    inStock: !!(inStockBox && inStockBox.checked)
                });
            });
        }
        const searchForm = $('#searchForm');
        if (searchForm) {
            searchForm.addEventListener('submit', (event) => {
                event.preventDefault();
                const input = searchForm.querySelector('[name="q"]');
                location.hash = catalogHref(Object.assign({}, state, { q: input ? input.value.trim() : '' }));
            });
        }
        const sortForm = $('#sortForm');
        if (sortForm) {
            sortForm.addEventListener('change', () => {
                const sel = sortForm.querySelector('[name="sort"]');
                location.hash = catalogHref(Object.assign({}, state, { sort: sel ? sel.value : 'popular' }));
            });
        }
        const toggle = $('[data-filter-toggle]');
        const card = $('#catalogFilters');
        if (toggle && card) toggle.addEventListener('click', () => card.classList.toggle('is-open'));
        initCartForms(app);
    }

    /* ============================================================
       Страница товара
       ============================================================ */
    function pageProduct(slug) {
        const p = productBySlug(slug);
        if (!p) return { html: page404(), title: 'Товар не найден' };
        const cat = catBySlug(p.category);
        const disc = discountOf(p);
        const old = oldPriceOf(p);
        const related = visibleProducts().filter((x) => x.category === p.category && x.id !== p.id).slice(0, 3);
        const inCartLine = cartLines().find((x) => x.id === p.id);
        const inCartQty = inCartLine ? inCartLine.qty : 0;
        const specs = [];
        if (p.sku) specs.push(['Артикул', p.sku]);
        if (cat) specs.push(['Категория', cat.name]);
        specs.push(['Наличие', p.stock > 0 ? p.stock + ' шт. на складе' : 'Под заказ']);
        specs.push(['Цена', rubFrom(p.price)]);

        const html = `
        <section class="page-head">
            <div class="container-xl">
                <nav class="breadcrumbs" aria-label="Хлебные крошки">
                    <a href="#/">Главная</a>
                    <a href="#/catalog">Каталог</a>
                    ${cat ? `<a href="#/catalog?category=${cat.slug}">${esc(cat.name)}</a>` : ''}
                    <span>${esc(p.name)}</span>
                </nav>
            </div>
        </section>
        <section class="container-xl">
            <div class="product-page">
                <div class="product-gallery">
                    <div class="product-main-media"><img id="productMainImage" src="${imageSrc(p.imageUrl)}" alt="${esc(p.name)}"></div>
                </div>
                <div class="product-info">
                    ${cat ? `<span class="eyebrow">${esc(cat.name)}</span>` : ''}
                    <h1>${esc(p.name)}</h1>
                    <div class="product-meta">
                        ${disc > 0 ? `<span class="badge-soft badge-sale">Выгода ${disc}%</span>` : ''}
                        ${p.stock > 0 ? `<span class="badge-soft badge-stock">В наличии: ${p.stock} шт.</span>` : '<span class="badge-soft badge-out">Под заказ — уточните срок</span>'}
                        ${p.sku ? `<span class="badge-soft">Артикул: ${esc(p.sku)}</span>` : ''}
                    </div>
                    <div class="product-price-row">
                        <span class="now">${rubFrom(p.price)}</span>
                        ${old ? `<s class="was">${rub(old)}</s>` : ''}
                    </div>
                    <p class="lead">${esc(p.shortDescription)}</p>
                    ${p.stock > 0 ? `<div class="product-buy">
                        <form action="#/cart/add" method="post" data-cart-form data-product-id="${p.id}" class="d-flex gap-3 flex-wrap align-items-center">
                            <input type="hidden" name="productId" value="${p.id}">
                            <div class="qty-control" data-qty>
                                <button type="button" data-qty-step="-1" aria-label="Уменьшить количество">−</button>
                                <input type="number" name="quantity" value="1" min="1" max="${p.stock}" aria-label="Количество">
                                <button type="button" data-qty-step="1" aria-label="Увеличить количество" ${inCartQty >= p.stock ? 'disabled' : ''}>+</button>
                            </div>
                            <button class="btn-x btn-ember" type="submit">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 4h2l2.2 11.2a1.5 1.5 0 0 0 1.5 1.2h8.8a1.5 1.5 0 0 0 1.5-1.2L20.5 8H6.2"/><circle cx="9.5" cy="20" r="1.3"/><circle cx="17.5" cy="20" r="1.3"/></svg>
                                Добавить в корзину
                            </button>
                        </form>
                        <a class="btn-x btn-outline" href="#/quote?product=${p.id}">Заказать расчёт</a>
                    </div>` : `<div class="product-buy">
                        <a class="btn-x btn-ember" href="#/quote?product=${p.id}">Оставить заявку на поставку</a>
                        <a class="btn-x btn-outline" href="#/catalog">Вернуться в каталог</a>
                    </div>`}
                    <div class="product-extra">
                        <div class="product-extra-item"><strong>Доставка</strong><span>Рассчитывается при оформлении: самовывоз, курьер, СДЭК, Почта России</span></div>
                        <div class="product-extra-item"><strong>Проверка</strong><span>Комплектность и фото товара до отправки</span></div>
                        <div class="product-extra-item"><strong>Оплата</strong><span>При получении или по счёту</span></div>
                    </div>
                    ${p.description ? `<div class="product-section"><h2>Описание</h2><p class="product-description">${esc(p.description)}</p></div>` : ''}
                    <div class="product-section">
                        <h2>Характеристики</h2>
                        <dl class="spec-list mb-0">${specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
                    </div>
                </div>
            </div>
            ${related.length ? `<section class="section section--tight">
                <div class="section-head">
                    <div><span class="eyebrow">Из той же категории</span><h2 class="display-sm">Похожие товары</h2></div>
                    ${cat ? `<a class="link-arrow" href="#/catalog?category=${cat.slug}">Все товары категории</a>` : ''}
                </div>
                <div class="product-grid product-grid--related">${related.map(productCard).join('')}</div>
            </section>` : ''}
        </section>`;

        return {
            html, title: p.name,
            after: () => { initCartForms(app); initQty(app); }
        };
    }

    /* ============================================================
       Корзина
       ============================================================ */
    function pageCart() {
        const s = cartSummary();
        const head = `
        <section class="page-head">
            <div class="container-xl">
                <nav class="breadcrumbs" aria-label="Хлебные крошки"><a href="#/">Главная</a><span>Корзина</span></nav>
                <span class="eyebrow">Ваш заказ</span>
                <h1 class="display-sm mt-2">Корзина</h1>
                <p class="lead">Проверьте состав заказа и количество. Стоимость доставки рассчитается на следующем шаге.</p>
            </div>
        </section>`;
        if (!s.lines.length) {
            return head + `
            <section class="container-xl">
                <div class="empty-state" style="margin-bottom:72px">
                    <h3>Корзина пока пуста</h3>
                    <p>Загляните в каталог — там автопалатки, маркизы, кемпинговые кухни и всё для автономного лагеря.</p>
                    <a class="btn-x btn-ink" href="#/catalog">Перейти в каталог</a>
                </div>
            </section>`;
        }
        const rows = s.lines.map((l) => {
            const p = l.product;
            return `<div class="cart-line">
                <a class="cart-line-media" href="#/product/${p.slug}"><img src="${imageSrc(p.imageUrl)}" alt="${esc(p.name)}"></a>
                <div class="cart-line-info">
                    <h3><a href="#/product/${p.slug}">${esc(p.name)}</a></h3>
                    <span class="unit">${rubFrom(p.price)} за шт.</span>
                    <div class="cart-line-controls">
                        <div class="qty-control">
                            <button type="button" data-cart-dec="${p.id}" aria-label="Уменьшить количество">−</button>
                            <input type="number" value="${l.qty}" min="1" max="${p.stock}" data-cart-qty="${p.id}" aria-label="Количество">
                            <button type="button" data-cart-inc="${p.id}" aria-label="Увеличить количество" ${l.qty >= p.stock ? 'disabled' : ''}>+</button>
                        </div>
                        <button class="link-danger" type="button" data-cart-remove="${p.id}">Удалить</button>
                    </div>
                </div>
                <div class="cart-line-total">
                    <strong>${rubFrom(l.lineTotal)}</strong>
                    ${p.stock > 0 && l.qty >= p.stock ? `<span class="stock-note">В наличии ${p.stock} шт.</span>` : ''}
                </div>
            </div>`;
        }).join('');

        return head + `
        <section class="container-xl">
            <div class="cart-layout">
                <div>
                    <div class="cart-list">${rows}</div>
                    <div class="d-flex flex-wrap gap-2 mt-3 align-items-center">
                        <a class="btn-x btn-outline btn-sm-x" href="#/catalog">← Продолжить покупки</a>
                        <button class="link-danger" type="button" data-cart-clear>Очистить корзину</button>
                    </div>
                </div>
                <aside class="summary-card">
                    <h3>Ваш заказ</h3>
                    <div class="summary-row"><span>Товары (${s.units} шт.)</span><strong>${rubFrom(s.subtotal)}</strong></div>
                    <div class="summary-row"><span>Доставка</span><span>рассчитывается при оформлении</span></div>
                    <div class="summary-total"><span>Итого</span><strong>${rubFrom(s.subtotal)}</strong></div>
                    <a class="btn-x btn-ember btn-block" href="#/checkout">Перейти к оформлению</a>
                    <p class="summary-note">Бесплатная доставка курьером по ${esc(CONTACTS.city)} при заказе от ${rub(FREE_FROM)}. Оплата при получении или по счёту — менеджер подтвердит заказ по телефону.</p>
                </aside>
            </div>
        </section>`;
    }

    /* ============================================================
       Доставка: те же правила, что в DeliveryProvider (демо-режим)
       ============================================================ */
    function deliveryOptions(cityRaw, subtotal, weightKg) {
        const city = (cityRaw || '').trim();
        const cityLower = city.toLowerCase();
        const home = CONTACTS.city.toLowerCase();
        const weight = Math.max(1, Number(weightKg) || 1);
        const options = [];

        options.push({
            id: 'cdek', title: 'СДЭК', description: 'Пункты выдачи и постаматы по России, расчёт по тарифу API v2.',
            available: false, requiresAddress: true, price: null, priceText: '—', eta: null,
            message: 'Интеграция не настроена: задайте CDEK_ACCOUNT и CDEK_SECURE_PASSWORD.'
        });

        if (cityLower.indexOf(home) < 0) {
            options.push({
                id: 'courier', title: 'Курьер по городу', description: 'Доставка до двери в городе ' + CONTACTS.city + ' и пригороде.',
                available: false, requiresAddress: true, price: null, priceText: '—', eta: null,
                message: 'Курьер работает только в городе ' + CONTACTS.city + '. Выберите транспортную компанию.'
            });
        } else {
            const free = subtotal >= FREE_FROM;
            const price = free ? 0 : 490;
            options.push({
                id: 'courier', title: 'Курьер по городу', description: 'Доставка до двери в городе ' + CONTACTS.city + ' и пригороде.',
                available: true, requiresAddress: true, price, priceText: price > 0 ? rub(price) : 'бесплатно', eta: '1–2 дня',
                message: free ? 'Бесплатно при заказе от ' + FREE_FROM + ' ₽' : 'Доставка курьером по городу'
            });
        }

        options.push({
            id: 'pickup', title: 'Самовывоз со склада', description: CONTACTS.city + ', ' + CONTACTS.address,
            available: true, requiresAddress: false, price: 0, priceText: 'бесплатно', eta: 'сегодня, ' + CONTACTS.workHours,
            message: 'Заберите заказ со склада после подтверждения менеджера.'
        });

        if (!city) {
            options.push({
                id: 'pochta', title: 'Почта России', description: 'Доставка в отделение по всей России, 3–7 дней.',
                available: false, requiresAddress: true, price: null, priceText: '—', eta: null,
                message: 'Укажите город получателя.'
            });
        } else {

            const price = 450 + 120 * weight;
            options.push({
                id: 'pochta', title: 'Почта России', description: 'Доставка в отделение по всей России, 3–7 дней.',
                available: true, requiresAddress: true, price, priceText: rub(price), eta: '3–7 дней',
                message: 'Предварительный расчёт. Точную стоимость подтвердит менеджер.'
            });
        }
        return options;
    }

    /* ============================================================
       Оформление заказа
       ============================================================ */
    function pageCheckout() {
        const s = cartSummary();
        const options = deliveryOptions(CONTACTS.city, s.subtotal, Math.max(1, s.units));
        const selected = 'pickup';

        const deliveryCards = options.map((o) => `
            <label class="option-card" data-delivery-option="${o.id}">
                <input type="radio" name="deliveryProvider" value="${o.id}" ${o.id === selected ? 'checked' : ''} ${o.available ? '' : 'disabled'}>
                <span class="option-card-inner">
                    <span class="option-radio"></span>
                    <span class="option-main"><strong>${esc(o.title)}</strong><small>${esc(o.description)}</small></span>
                    <span class="option-price">
                        <strong class="js-delivery-price${o.available ? '' : ' is-unavailable'}">${esc(o.available ? o.priceText : (o.message || 'Недоступно'))}</strong>
                        <span class="js-delivery-eta">${esc(o.available ? (o.eta || '') : '')}</span>
                    </span>
                </span>
            </label>`).join('');

        const payments = [
            { id: 'manual', title: 'Оплата при получении или по счёту', description: 'Менеджер подтверждает заказ и присылает реквизиты или принимает оплату при получении.', enabled: true },
            { id: 'yookassa', title: 'Онлайн-оплата картой', description: 'Скоро: оплата на сайте через платёжный шлюз.', enabled: false }
        ];
        const paymentCards = payments.map((pm) => `
            <label class="option-card">
                <input type="radio" name="paymentProvider" value="${pm.id}" ${pm.id === 'manual' ? 'checked' : ''} ${pm.enabled ? '' : 'disabled'}>
                <span class="option-card-inner">
                    <span class="option-radio"></span>
                    <span class="option-main"><strong>${esc(pm.title)}</strong><small>${esc(pm.description)}</small></span>
                    <span class="option-price">${pm.enabled ? '<span class="badge-soft badge-stock">Доступно</span>' : '<span class="badge-soft">Скоро</span>'}</span>
                </span>
            </label>`).join('');

        const summaryItems = s.lines.map((l) => `
            <div class="checkout-item">
                <span><b>${esc(l.product.name)}</b> × <span>${l.qty}</span></span>
                <strong>${rubFrom(l.lineTotal)}</strong>
            </div>`).join('');

        return `
        <section class="page-head">
            <div class="container-xl">
                <nav class="breadcrumbs" aria-label="Хлебные крошки"><a href="#/">Главная</a><a href="#/cart">Корзина</a><span>Оформление заказа</span></nav>
                <span class="eyebrow">Шаг 2 из 2</span>
                <h1 class="display-sm mt-2">Оформление заказа</h1>
                <p class="lead">Заполните контакты и выберите способ доставки. Менеджер свяжется с вами для подтверждения.</p>
            </div>
        </section>
        <section class="container-xl">
            <form id="checkoutForm" action="#/checkout" method="post" novalidate>
                <div class="checkout-layout">
                    <div>
                        <div class="alert-x alert-x--err" id="checkoutError" hidden></div>
                        <div class="checkout-card">
                            <h2><span class="step-dot">1</span> Контактные данные</h2>
                            <div class="row g-3">
                                <div class="col-md-6">
                                    <label class="form-label" for="customerName">Имя и фамилия *</label>
                                    <input class="form-control" id="customerName" name="customerName" type="text" placeholder="Например, Алексей Смирнов" autocomplete="name" maxlength="80">
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label" for="phone">Телефон *</label>
                                    <input class="form-control" id="phone" name="phone" type="tel" placeholder="+7 (999) 123-45-67" autocomplete="tel">
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label" for="email">E-mail</label>
                                    <input class="form-control" id="email" name="email" type="email" placeholder="you@example.ru" autocomplete="email" maxlength="120">
                                    <div class="form-text">Необязательно — пришлём копию заказа.</div>
                                </div>
                            </div>
                        </div>
                        <div class="checkout-card">
                            <h2><span class="step-dot">2</span> Способ доставки</h2>
                            <div class="option-list">${deliveryCards}</div>
                            <div class="row g-3 mt-1">
                                <div class="col-md-5">
                                    <label class="form-label" for="city">Город</label>
                                    <input class="form-control" id="city" name="city" type="text" value="${esc(CONTACTS.city)}" placeholder="Новосибирск" autocomplete="address-level2" maxlength="100">
                                </div>
                                <div class="col-md-7">
                                    <label class="form-label" for="address">Адрес или пункт выдачи</label>
                                    <input class="form-control" id="address" name="address" type="text" placeholder="Улица, дом, квартира / адрес ПВЗ" autocomplete="street-address" maxlength="300">
                                </div>
                            </div>
                            <div class="form-text mt-2">Для курьера адрес обязателен. Для самовывоза город и адрес не нужны — менеджер подтвердит готовность заказа.</div>
                        </div>
                        <div class="checkout-card">
                            <h2><span class="step-dot">3</span> Оплата</h2>
                            <div class="option-list">${paymentCards}</div>
                            <div class="form-text mt-2">Онлайн-оплата картой появится после подключения платёжного шлюза. Сейчас заказ подтверждается менеджером.</div>
                        </div>
                        <div class="checkout-card">
                            <h2><span class="step-dot">4</span> Комментарий к заказу</h2>
                            <label class="form-label" for="comment">Пожелания по заказу</label>
                            <textarea class="form-control" id="comment" name="comment" maxlength="1000" placeholder="Модель автомобиля, удобное время звонка, вопросы по установке…"></textarea>
                            <div class="consent-row mt-3">
                                <input class="form-check-input mt-1" type="checkbox" id="consent" name="consent">
                                <label class="form-check-label" for="consent">Согласен на обработку персональных данных для оформления и доставки заказа.</label>
                            </div>
                        </div>
                    </div>
                    <aside class="summary-card checkout-summary">
                        <h3>Ваш заказ</h3>
                        <div class="checkout-items">${summaryItems}</div>
                        <div class="summary-row"><span>Товары</span><strong>${rubFrom(s.subtotal)}</strong></div>
                        <div class="summary-row"><span>Доставка</span><strong id="summaryDelivery">—</strong></div>
                        <div class="summary-total"><span>Итого</span><strong id="summaryTotal">${rubFrom(s.subtotal)}</strong></div>
                        <button class="btn-x btn-ember btn-block" type="submit">Подтвердить заказ</button>
                        <p class="summary-note">Нажимая кнопку, вы соглашаетесь с условиями обработки данных. Менеджер позвонит для подтверждения наличия и сроков.</p>
                        <a class="link-arrow mt-2" href="#/cart">Изменить корзину</a>
                    </aside>
                </div>
            </form>
        </section>`;
    }

    function initCheckout() {
        const form = $('#checkoutForm');
        if (!form) return;
        const s = cartSummary();
        const subtotal = s.subtotal;
        const weight = Math.max(1, s.units);
        const cityInput = form.querySelector('[name="city"]');
        const deliveryEl = $('#summaryDelivery');
        const totalEl = $('#summaryTotal');

        const refresh = () => {
            const city = cityInput ? cityInput.value.trim() : '';
            const options = deliveryOptions(city, subtotal, weight);
            const byId = {};
            options.forEach((o) => { byId[o.id] = o; });
            $$('[data-delivery-option]', form).forEach((card) => {
                const o = byId[card.dataset.deliveryOption];
                if (!o) return;
                const input = card.querySelector('input');
                const priceEl = card.querySelector('.js-delivery-price');
                const etaEl = card.querySelector('.js-delivery-eta');
                input.disabled = !o.available;
                if (o.available) {
                    priceEl.textContent = o.priceText;
                    priceEl.classList.remove('is-unavailable');
                    etaEl.textContent = o.eta || '';
                } else {
                    priceEl.textContent = o.message || 'Недоступно';
                    priceEl.classList.add('is-unavailable');
                    etaEl.textContent = '';
                }
            });
            let checked = form.querySelector('input[name="deliveryProvider"]:checked');
            if (!checked || checked.disabled) {
                const fallback = form.querySelector('input[name="deliveryProvider"]:not(:disabled)');
                if (fallback) { fallback.checked = true; checked = fallback; }
            }
            const opt = checked ? byId[checked.value] : null;
            let delivery = 0;
            let label = 'бесплатно';
            if (opt && opt.available) {
                delivery = Number(opt.price) || 0;
                label = delivery > 0 ? rub(delivery) : 'бесплатно';
            }
            if (deliveryEl) deliveryEl.textContent = label;
            if (totalEl) totalEl.textContent = rubFrom(subtotal + delivery);
        };

        form.addEventListener('change', (event) => {
            if (event.target && event.target.name === 'deliveryProvider') refresh();
        });
        if (cityInput) {
            let timer = null;
            cityInput.addEventListener('input', () => {
                clearTimeout(timer);
                timer = setTimeout(refresh, 350);
            });
        }
        refresh();
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            submitCheckout(form);
        });
    }

    function submitCheckout(form) {
        const s = cartSummary();
        if (!s.lines.length) { location.hash = '#/cart'; return; }
        const get = (name) => {
            const el = form.querySelector('[name="' + name + '"]');
            return el ? String(el.value || '').trim() : '';
        };
        const mark = (name, bad) => {
            const el = form.querySelector('[name="' + name + '"]');
            if (el) el.classList.toggle('is-invalid', !!bad);
        };
        const errors = [];
        const name = get('customerName');
        const phone = get('phone');
        const email = get('email');
        const city = get('city');
        const address = get('address');
        const comment = get('comment');
        const deliveryInput = form.querySelector('input[name="deliveryProvider"]:checked');
        const deliveryId = deliveryInput ? deliveryInput.value : 'pickup';
        const paymentInput = form.querySelector('input[name="paymentProvider"]:checked');
        const paymentId = paymentInput ? paymentInput.value : 'manual';
        const consentBox = form.querySelector('[name="consent"]');
        const consent = !!(consentBox && consentBox.checked);

        const nameBad = name.length < 2 || name.length > 80;
        mark('customerName', nameBad);
        if (nameBad) errors.push(name.length < 2 ? 'Укажите имя (минимум 2 символа)' : 'Имя должно быть не длиннее 80 символов');

        const phoneBad = !/^[+0-9()\-\s]{7,25}$/.test(phone);
        mark('phone', phoneBad);
        if (phoneBad) errors.push('Укажите телефон в формате +7 (999) 123-45-67');

        const emailBad = email !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        mark('email', emailBad);
        if (emailBad) errors.push('Проверьте формат e-mail');

        const cityBad = city.length > 100;
        if (cityBad) { mark('city', true); errors.push('Слишком длинное название города'); }
        const addressBad = address.length > 300;
        if (addressBad) { mark('address', true); errors.push('Слишком длинный адрес'); }
        const commentBad = comment.length > 1000;
        if (commentBad) { mark('comment', true); errors.push('Комментарий не длиннее 1000 символов'); }

        const opt = deliveryOptions(city, s.subtotal, Math.max(1, s.units)).find((o) => o.id === deliveryId);
        if (!opt || !opt.available) errors.push('Выбранный способ доставки недоступен для этого города');
        if (opt && opt.requiresAddress && !city) { mark('city', true); errors.push('Укажите город для выбранного способа доставки'); }
        if (deliveryId === 'courier' && !address) { mark('address', true); errors.push('Для курьера укажите адрес доставки'); }
        if (!consent) errors.push('Нужно согласие на обработку персональных данных');

        const errorBox = $('#checkoutError');
        if (errors.length) {
            if (errorBox) {
                errorBox.hidden = false;
                errorBox.innerHTML = errors.map((x) => '<div>' + esc(x) + '</div>').join('');
                errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }
        if (errorBox) errorBox.hidden = true;

        const deliveryPrice = opt ? (Number(opt.price) || 0) : 0;
        const nowIso = new Date().toISOString();
        const order = {
            number: nextOrderNumber(),
            createdAt: nowIso, updatedAt: nowIso, status: 'NEW', history: [{ status: 'NEW', at: nowIso }],
            customerName: name, phone: phone, email: email || null, city: city || null, address: address || null,
            deliveryId: deliveryId, deliveryTitle: opt.title, deliveryEta: opt.eta || null, deliveryCost: deliveryPrice,
            paymentId: paymentId, paymentTitle: paymentId === 'manual' ? 'При получении или по счёту' : paymentId,
            comment: comment || null,
            items: s.lines.map((l) => ({ id: l.product.id, name: l.product.name, slug: l.product.slug, qty: l.qty, price: l.product.price, lineTotal: l.lineTotal })),
            subtotal: s.subtotal, total: s.subtotal + deliveryPrice
        };
        /* Заказ попадает в демо-панель администратора, остатки уменьшаются */
        ORDERS.unshift(order);
        saveOrders();
        s.lines.forEach((l) => {
            const p = productById(l.product.id);
            if (p) p.stock = Math.max(0, p.stock - l.qty);
        });
        saveCatalog();
        try { sessionStorage.setItem('ak_demo_last_order', JSON.stringify(order)); } catch (e) { window.__lastOrder = order; }
        clearCart();
        location.hash = '#/order-success';
    }

    /* ============================================================
       Страница успешного заказа
       ============================================================ */
    function lastOrder() {
        let saved = window.__lastOrder || null;
        try {
            const raw = sessionStorage.getItem('ak_demo_last_order');
            if (raw) saved = JSON.parse(raw);
        } catch (e) { /* ignore */ }
        if (saved && saved.number) {
            const current = findOrder(saved.number);
            if (current) return current;
        }
        return saved;
    }

    function pageOrderSuccess() {
        const o = lastOrder();
        if (!o) return { html: page404('Заказ не найден'), title: 'Заказ не найден' };
        const items = o.items.map((it) => `
            <div class="order-item-row">
                <span>${it.slug ? `<a href="#/product/${it.slug}">${esc(it.name)}</a>` : esc(it.name)} × <span>${it.qty}</span></span>
                <strong>${rubFrom(it.lineTotal)}</strong>
            </div>`).join('');
        const rows = [];
        rows.push(`<div class="summary-row"><span>Получатель</span><strong>${esc(o.customerName)}</strong></div>`);
        if (o.email) rows.push(`<div class="summary-row"><span>E-mail</span><strong>${esc(o.email)}</strong></div>`);
        rows.push(`<div class="summary-row"><span>Способ получения</span><strong>${esc(o.deliveryTitle)}${o.deliveryEta ? ` <span class="muted">· ${esc(o.deliveryEta)}</span>` : ''}</strong></div>`);
        if (o.city) rows.push(`<div class="summary-row"><span>Город</span><strong>${esc(o.city)}</strong></div>`);
        if (o.address) rows.push(`<div class="summary-row"><span>Адрес</span><strong>${esc(o.address)}</strong></div>`);
        rows.push(`<div class="summary-row"><span>Оплата</span><strong>${esc(o.paymentTitle)}</strong></div>`);
        if (o.comment) rows.push(`<div class="summary-row"><span>Комментарий</span><strong>${esc(o.comment)}</strong></div>`);
        rows.push(`<div class="summary-row"><span>Статус</span><span>${orderStatusBadge(o.status || 'NEW')}</span></div>`);

        const html = `
        <section class="page-head">
            <div class="container-xl">
                <nav class="breadcrumbs" aria-label="Хлебные крошки"><a href="#/">Главная</a><a href="#/catalog">Каталог</a><span>Заказ ${esc(o.number)}</span></nav>
            </div>
        </section>
        <section class="container-xl">
            <div class="success-wrap">
                <div class="success-card">
                    <div class="success-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12 4.5 4.5L19 7"/></svg>
                    </div>
                    <span class="eyebrow">Заказ принят</span>
                    <h1 class="display-sm mt-2">Спасибо! Заказ оформлен</h1>
                    <div class="success-number"><span>Номер заказа</span><span>${esc(o.number)}</span></div>
                    <p class="lead mt-3">Мы получили заказ и свяжемся с вами по телефону <strong>${esc(o.phone)}</strong>, чтобы подтвердить наличие, сроки и способ получения.</p>
                    <div class="order-summary-list">${rows.join('')}</div>
                    <div class="order-items">${items}</div>
                    <div class="summary-total"><span>Товары</span><strong style="font-size:1rem">${rubFrom(o.subtotal)}</strong></div>
                    <div class="summary-row"><span>Доставка</span><strong>${o.deliveryCost > 0 ? rub(o.deliveryCost) : 'бесплатно'}</strong></div>
                    <div class="summary-total"><span>Итого к оплате</span><strong>${rubFrom(o.total)}</strong></div>
                    <div class="success-actions">
                        <a class="btn-x btn-ink" href="#/catalog">Вернуться в каталог</a>
                        <a class="btn-x btn-outline" href="${esc(CONTACTS.whatsapp)}" target="_blank" rel="noopener">Написать в WhatsApp</a>
                        <a class="btn-x btn-outline" href="#/">На главную</a>
                        ${adminSessionActive() ? `<a class="btn-x btn-outline" href="#/admin/orders/${encodeURIComponent(o.number)}">Открыть в админке</a>` : ''}
                    </div>
                    <p class="summary-note mt-3">Сохраните номер заказа — по нему менеджер быстро найдёт вашу заявку. Если планы изменились, позвоните нам: <a href="tel:${CONTACTS.phoneHref}">${esc(CONTACTS.phone)}</a>.</p>
                    <p class="summary-note mt-2"><strong>Это демо-файл:</strong> заказ сохранён в вашем браузере и виден в демо-панели администратора (в этом же браузере). Другим посетителям и менеджеру он не отправляется.</p>
                </div>
            </div>
        </section>`;
        return { html, title: 'Заказ оформлен' };
    }

    /* ============================================================
       Заявка на расчёт
       ============================================================ */
    function initQuote(params) {
        const form = $('.quote-form-card form');
        if (!form) return;
        const select = $('[data-quote-select]', form);
        const nameInput = $('#quoteProductName');
        const nameField = $('#quoteProductNameField');
        const comment = $('#quoteComment');

        if (select) {
            const options = visibleProducts().slice().sort((a, b) => a.name.localeCompare(b.name, 'ru'));
            select.innerHTML = '<option value="">Подбор комплекта / другой товар</option>' +
                options.map((p) => `<option value="${p.id}">${esc(p.name)} — ${rubFrom(p.price)}</option>`).join('');
        }

        const sync = () => {
            if (!select) return;
            const has = select.value !== '';
            if (nameInput) {
                nameInput.disabled = has;
                if (has) { nameInput.value = ''; nameInput.classList.remove('is-invalid'); }
            }
            if (nameField) nameField.classList.toggle('d-none', has);
        };
        if (select) {
            const prod = params.get('product');
            if (prod) {
                const val = String(Number(prod));
                if (select.querySelector('option[value="' + val + '"]')) select.value = val;
            }
            select.addEventListener('change', sync);
            sync();
        }
        const preComment = params.get('comment');
        if (preComment && comment) comment.value = preComment.slice(0, 1000);

        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const errors = [];
            const mark = (el, bad) => { if (el) el.classList.toggle('is-invalid', !!bad); };
            const qty = $('#quantity', form);
            const qtyVal = Number(qty ? qty.value : 1);
            const qtyBad = !(Number.isInteger(qtyVal) && qtyVal >= 1 && qtyVal <= 999);
            mark(qty, qtyBad);
            if (qtyBad) errors.push('Количество — целое число от 1 до 999');

            const hasProduct = !!(select && select.value !== '');
            const nameVal = nameInput ? nameInput.value.trim() : '';
            const nameBad = !hasProduct && nameVal.length > 200;
            mark(nameInput, nameBad);
            if (nameBad) errors.push('Название товара или задачи слишком длинное');

            const buyer = $('#name', form);
            const buyerVal = buyer ? buyer.value.trim() : '';
            const buyerBad = buyerVal.length < 2 || buyerVal.length > 80;
            mark(buyer, buyerBad);
            if (buyerBad) errors.push('Укажите имя (от 2 до 80 символов)');

            const phone = $('#quotePhone', form);
            const phoneVal = phone ? phone.value.trim() : '';
            const phoneBad = !/^[+0-9()\-\s]{7,25}$/.test(phoneVal);
            mark(phone, phoneBad);
            if (phoneBad) errors.push('Укажите телефон в формате +7 (999) 123-45-67');

            const commentBad = comment && comment.value.length > 1000;
            mark(comment, commentBad);
            if (commentBad) errors.push('Комментарий не длиннее 1000 символов');

            const consent = $('#quoteConsent', form);
            if (consent) consent.classList.toggle('is-invalid', !consent.checked);
            if (!consent || !consent.checked) errors.push('Нужно согласие на обработку персональных данных');

            let alertEl = form.parentElement.querySelector('.quote-sent-alert');
            if (!alertEl) {
                alertEl = document.createElement('div');
                alertEl.className = 'alert-x alert-x--ok quote-sent-alert';
                form.parentElement.insertBefore(alertEl, form);
            }
            if (errors.length) {
                alertEl.className = 'alert-x alert-x--err quote-sent-alert';
                alertEl.innerHTML = errors.map((x) => '<div>' + esc(x) + '</div>').join('');
                alertEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                return;
            }
            const selectedProduct = select && select.value !== '' ? productById(select.value) : null;
            const productName = selectedProduct ? selectedProduct.name : (nameVal || 'Подбор снаряжения');
            const nextId = QUOTES.reduce((max, q) => Math.max(max, Number(q.id) || 0), 0) + 1;
            const quote = {
                id: nextId, createdAt: new Date().toISOString(),
                productId: selectedProduct ? selectedProduct.id : null,
                productName: productName, quantity: qtyVal,
                customerName: buyerVal, phone: phoneVal,
                comment: comment && comment.value.trim() ? comment.value.trim() : null,
                status: 'NEW'
            };
            QUOTES.unshift(quote);
            saveQuotes();

            alertEl.className = 'alert-x alert-x--ok quote-sent-alert';
            alertEl.textContent = 'Заявка № ' + quote.id + ' принята! Менеджер свяжется с вами в рабочее время. Если вопрос срочный — позвоните нам. (Демо-режим: заявка сохранена в вашем браузере и видна в демо-панели администратора.)';
            alertEl.scrollIntoView({ behavior: 'smooth', block: 'center' });

            /* Очищаем форму, чтобы можно было сразу оставить следующую заявку */
            $$('.is-invalid', form).forEach((el) => el.classList.remove('is-invalid'));
            if (select) select.value = '';
            sync();
            if (qty) qty.value = '1';
            if (buyer) buyer.value = '';
            if (phone) phone.value = '';
            if (comment) comment.value = '';
            if (consent) consent.checked = false;
            if (nameInput) nameInput.value = '';
            toast('Заявка сохранена (демо)');
        });
    }

    /* ============================================================
       3D-конфигуратор: загрузка модуля из встроенных исходников
       ============================================================ */
    function threeUrl() {
        if (window.__THREE_URL__) return window.__THREE_URL__;
        const node = document.getElementById('three-b64');
        const b64 = node ? node.textContent.trim() : '';
        if (!b64) throw new Error('Three.js не встроен в файл');
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        window.__THREE_URL__ = URL.createObjectURL(new Blob([bytes], { type: 'text/javascript' }));
        return window.__THREE_URL__;
    }

    function constructorFallback(error) {
        if (error) console.error('3D-конфигуратор:', error);
        const fb = document.getElementById('constructorFallback');
        if (fb) fb.hidden = false;
        const ld = document.getElementById('constructorLoading');
        if (ld) ld.classList.add('is-hidden');
    }

    /* Подставляем актуальные названия, цены и наличие из каталога в разметку конфигуратора.
       Если товар удалён или остаток 0 — вариант убирается, а группа переключается на «Без …». */
    function syncConstructorDom(root) {
        $$('label.cfg-option', root).forEach((label) => {
            const input = label.querySelector('input[data-opt][data-id]');
            if (!input) return;
            const p = productById(input.dataset.id);
            if (!p || p.stock <= 0) { label.remove(); return; }
            const old = oldPriceOf(p);
            input.dataset.price = String(p.price);
            if (old) input.dataset.oldPrice = String(old); else input.removeAttribute('data-old-price');
            input.dataset.name = p.name;
            input.dataset.url = '#/product/' + p.slug;
            const strong = label.querySelector('.cfg-option-text strong');
            if (strong) strong.textContent = p.name;
            const small = label.querySelector('.cfg-option-text small');
            if (small) small.textContent = p.shortDescription || '';
            const priceBox = label.querySelector('.cfg-option-price');
            if (priceBox) priceBox.innerHTML = `<strong>${rubFrom(p.price)}</strong>${old ? `<s>${rub(old)}</s>` : ''}`;
        });
        ['tent', 'awning'].forEach((key) => {
            const inputs = $$('input[data-opt="' + key + '"]', root);
            if (inputs.length && !inputs.some((i) => i.checked)) {
                const none = inputs.find((i) => i.value === 'none');
                /* checked-атрибут тоже важен: разметка потом сериализуется через innerHTML */
                if (none) { none.checked = true; none.setAttribute('checked', ''); }
            }
        });
        const stage = $('[data-constructor-stage]', root);
        if (stage) {
            const cross = productById(stage.dataset.crossbarsId);
            if (!cross || cross.stock <= 0) {
                stage.dataset.crossbarsId = '';
                stage.dataset.crossbarsPrice = '0';
                stage.dataset.crossbarsOldPrice = '0';
                stage.dataset.crossbarsName = '';
            } else {
                const old = oldPriceOf(cross);
                stage.dataset.crossbarsPrice = String(cross.price);
                stage.dataset.crossbarsOldPrice = old ? String(old) : '0';
                stage.dataset.crossbarsName = cross.name;
                stage.dataset.crossbarsUrl = '#/product/' + cross.slug;
            }
        }
    }
    function constructorHtml() {
        const holder = document.createElement('div');
        holder.innerHTML = tpl('tpl-constructor');
        syncConstructorDom(holder);
        return holder.innerHTML;
    }

    async function initConstructor() {
        if (!document.querySelector('[data-constructor-stage]')) return;
        try {
            threeUrl();
            const node = document.getElementById('ctor-src');
            const src = node ? node.textContent : '';
            if (!src || !src.trim()) throw new Error('модуль конструктора не встроен');
            const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
            await import(url);
            if (!document.querySelector('[data-constructor-stage]') && typeof window.__ctorDispose === 'function') {
                window.__ctorDispose();
            }
        } catch (error) {
            constructorFallback(error);
        }
    }

    /* ============================================================
       Служебные страницы
       ============================================================ */
    function page404(message) {
        return `
        <section class="page-head">
            <div class="container-xl">
                <nav class="breadcrumbs" aria-label="Хлебные крошки"><a href="#/">Главная</a><span>Страница не найдена</span></nav>
                <span class="eyebrow">Ошибка 404</span>
                <h1 class="display-sm mt-2">Такой страницы нет</h1>
                <p class="lead">${esc(message || 'Возможно, ссылка устарела или в адресе опечатка. Загляните в каталог — там всё снаряжение для лагеря на колёсах.')}</p>
            </div>
        </section>
        <section class="container-xl">
            <div class="empty-state" style="margin-bottom:72px">
                <h3>Что можно сделать</h3>
                <p>Открыть каталог, собрать комплект в 3D-конфигураторе или оставить заявку на расчёт.</p>
                <div class="d-flex flex-wrap gap-2 justify-content-center">
                    <a class="btn-x btn-ink btn-sm-x" href="#/catalog">В каталог</a>
                    <a class="btn-x btn-outline btn-sm-x" href="#/constructor">3D-конфигуратор</a>
                    <a class="btn-x btn-outline btn-sm-x" href="#/">На главную</a>
                </div>
            </div>
        </section>`;
    }

    /* ============================================================
       Демо-панель администратора
       Данные хранятся в localStorage браузера: это витрина для показа,
       а не серверная система с общей базой и настоящей авторизацией.
       ============================================================ */
    let pendingAdminHash = null;
    let adminSettingsNotice = null;

    const ADMIN_ICONS = {
        dashboard: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
        products: '<path d="M21 8 12 3 3 8v8l9 5 9-5V8Z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
        categories: '<path d="M4 5h7l9 9-7 7-9-9V5Z"/><circle cx="8" cy="9" r="1.3"/>',
        orders: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6"/>',
        quotes: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H5l-2 2v-9.5A8.5 8.5 0 0 1 11.5 4h1A8.5 8.5 0 0 1 21 11.5Z"/><path d="M8 11h8M8 15h5"/>',
        settings: '<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h7M15 18h5"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="13" cy="18" r="2"/>',
        site: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
        logout: '<path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5M15 8l4 4-4 4M19 12H9"/>'
    };
    function adminIcon(name) {
        return `<svg class="admin-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ADMIN_ICONS[name] || ''}</svg>`;
    }
    function adminBrandMark() {
        return `<span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="M4 31 15.5 11 22 21l4.5-7L36 31H4Z" fill="currentColor"/><path d="M17.5 31 23 21l4 6.5L29.5 31h-12Z" fill="#5BE0AE"/><circle cx="30" cy="9" r="3" fill="#FFD28F"/></svg></span>`;
    }
    function compactRub(v) {
        const n = Number(v) || 0;
        if (n >= 1000000) return (n / 1000000).toLocaleString('ru-RU', { maximumFractionDigits: 1 }) + ' млн ₽';
        if (n >= 1000) return Math.round(n / 1000) + ' тыс. ₽';
        return rub(n);
    }
    function adminStorageAvailable() {
        try { const k = '__ak_probe__'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return true; }
        catch (e) { return false; }
    }
    function adminStorageBytes() {
        let total = 0;
        [CATALOG_KEY, ORDERS_KEY, QUOTES_KEY, CART_KEY].forEach((key) => {
            try { const raw = localStorage.getItem(key); if (raw) total += (raw.length + key.length) * 2; } catch (e) { /* ignore */ }
        });
        return total;
    }
    function formatBytes(n) {
        if (n < 1024) return n + ' Б';
        if (n < 1024 * 1024) return (n / 1024).toFixed(1).replace('.', ',') + ' КБ';
        return (n / 1024 / 1024).toFixed(2).replace('.', ',') + ' МБ';
    }
    function clearLastOrder() {
        window.__lastOrder = null;
        try { sessionStorage.removeItem('ak_demo_last_order'); } catch (e) { /* ignore */ }
    }
    function rerenderAdmin(keepScroll) {
        if (keepScroll) window.__keepScrollY = window.scrollY;
        router();
    }

    function adminShell(active, opts) {
        const newOrders = ORDERS.filter((o) => o.status === 'NEW').length;
        const newQuotes = QUOTES.filter((q) => q.status === 'NEW').length;
        const item = (key, href, label, icon, badge) =>
            `<a href="${href}" class="${active === key ? 'is-active' : ''}">${adminIcon(icon)}<span>${label}</span>${badge ? `<span class="nav-count">${badge}</span>` : ''}</a>`;
        return `<div class="admin-shell">
            <aside class="admin-side">
                <a class="admin-brand" href="#/admin">${adminBrandMark()}<span><strong>АВТОКЕМПИНГ</strong><small>демо-панель</small></span></a>
                <nav class="admin-nav" aria-label="Разделы панели управления">
                    <div class="nav-sep">Управление</div>
                    ${item('dashboard', '#/admin', 'Обзор', 'dashboard')}
                    ${item('products', '#/admin/products', 'Товары', 'products')}
                    ${item('categories', '#/admin/categories', 'Категории', 'categories')}
                    <div class="nav-sep">Продажи</div>
                    ${item('orders', '#/admin/orders', 'Заказы', 'orders', newOrders)}
                    ${item('quotes', '#/admin/quotes', 'Заявки на расчёт', 'quotes', newQuotes)}
                    ${item('settings', '#/admin/settings', 'Настройки и данные', 'settings')}
                </nav>
                <div class="admin-side-foot">
                    <a href="#/">${adminIcon('site')}<span>Открыть сайт</span></a>
                    <button type="button" data-admin-logout>${adminIcon('logout')}<span>Выйти</span></button>
                </div>
            </aside>
            <main class="admin-main">
                <div class="admin-demo-bar"><span class="admin-demo-dot"></span><span><strong>Демо-режим.</strong> Данные панели хранятся только в этом браузере и не отправляются на сервер.</span></div>
                <div class="admin-topbar">
                    <div>
                        <div class="crumb">${opts.crumb || 'Панель управления'}</div>
                        <h1>${opts.title || ''}</h1>
                    </div>
                    <div class="admin-topbar-actions">${opts.actions || ''}</div>
                </div>
                ${opts.content || ''}
            </main>
        </div>`;
    }

    /* ---------- Вход ---------- */
    function pageAdminLogin() {
        return `<div class="login-page">
            <div class="login-card">
                <a class="brand" href="#/">${adminBrandMark()}<span class="brand-text"><strong>АВТОКЕМПИНГ</strong><small>снаряжение для свободы</small></span></a>
                <h1>Вход в панель управления</h1>
                <p class="sub">Демонстрационная админ-панель магазина: товары, категории, заказы и заявки.</p>
                <div class="alert-x alert-x--err" id="adminLoginError" hidden></div>
                <form id="adminLoginForm" novalidate>
                    <div class="mb-3">
                        <label class="form-label" for="adminLogin">Логин</label>
                        <input class="form-control" id="adminLogin" name="username" type="text" value="admin" autocomplete="username" maxlength="60">
                    </div>
                    <div class="mb-3">
                        <label class="form-label" for="adminPassword">Пароль</label>
                        <input class="form-control" id="adminPassword" name="password" type="password" value="admin123" autocomplete="current-password" maxlength="60">
                    </div>
                    <button class="btn-x btn-ember" type="submit">Войти в панель</button>
                </form>
                <div class="admin-login-hint">
                    <strong>Демо-доступ уже подставлен</strong>
                    <span>Логин <code>admin</code>, пароль <code>admin123</code>. Это клиентская демонстрация: вход и данные хранятся только в вашем браузере.</span>
                </div>
                <a class="login-back" href="#/">← Вернуться на сайт</a>
            </div>
        </div>`;
    }
    function initAdminLogin() {
        const form = $('#adminLoginForm');
        if (!form) return;
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const username = String((form.querySelector('[name="username"]') || {}).value || '').trim();
            const password = String((form.querySelector('[name="password"]') || {}).value || '');
            const error = $('#adminLoginError');
            if (username === ADMIN_LOGIN && password === ADMIN_PASSWORD) {
                setAdminSession(true);
                const target = pendingAdminHash && /^#\/admin/.test(pendingAdminHash) && pendingAdminHash.indexOf('#/admin/login') !== 0 ? pendingAdminHash : '#/admin';
                pendingAdminHash = null;
                toast('Добро пожаловать в демо-панель');
                if (location.hash === target) router(); else location.hash = target;
            } else if (error) {
                error.hidden = false;
                error.textContent = 'Неверный логин или пароль. Для демо-доступа используйте admin / admin123.';
                const pass = form.querySelector('[name="password"]');
                if (pass) { pass.classList.add('is-invalid'); pass.focus(); pass.select(); }
            }
        });
    }

    /* ---------- Обзор ---------- */
    function adminPageDashboard() {
        const activeOrders = ORDERS.filter((o) => o.status !== 'CANCELLED');
        const revenue = activeOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
        const newOrders = ORDERS.filter((o) => o.status === 'NEW').length;
        const newQuotes = QUOTES.filter((q) => q.status === 'NEW').length;
        const outOfStock = PRODUCTS.filter((p) => p.stock <= 0).length;
        const lowStock = PRODUCTS.filter((p) => p.stock <= 2).slice().sort((a, b) => a.stock - b.stock || a.name.localeCompare(b.name, 'ru')).slice(0, 5);
        const recentOrders = ORDERS.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
        const recentQuotes = QUOTES.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 4);

        const days = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
            days.push({ date: d, total: 0, count: 0 });
        }
        activeOrders.forEach((o) => {
            const d = new Date(o.createdAt); if (isNaN(d.getTime())) return;
            d.setHours(0, 0, 0, 0);
            const bucket = days.find((b) => b.date.getTime() === d.getTime());
            if (bucket) { bucket.total += Number(o.total) || 0; bucket.count += 1; }
        });
        const maxTotal = Math.max(1, ...days.map((b) => b.total));
        const weekTotal = days.reduce((s, b) => s + b.total, 0);
        const chart = days.map((b) => {
            const h = b.total > 0 ? Math.max(8, Math.round(b.total / maxTotal * 100)) : 3;
            const label = b.date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
            return `<div class="admin-chart-col" title="${label}: ${rub(b.total)} · заказов: ${b.count}">
                <div class="admin-chart-value">${b.total > 0 ? compactRub(b.total) : ''}</div>
                <div class="admin-chart-track"><div class="admin-chart-bar${b.total > 0 ? '' : ' is-zero'}" style="height:${h}%"></div></div>
                <div class="admin-chart-label">${label}</div>
            </div>`;
        }).join('');

        const ordersRows = recentOrders.length ? recentOrders.map((o) => `<tr>
            <td><a class="admin-link" href="#/admin/orders/${encodeURIComponent(o.number)}">${esc(o.number)}</a><div class="muted admin-sub">${formatDateTime(o.createdAt)}</div></td>
            <td><div class="fw-bold">${esc(o.customerName)}</div><div class="muted admin-sub">${esc(o.phone)}</div></td>
            <td class="num">${rub(o.total)}</td>
            <td>${orderStatusBadge(o.status)}</td>
        </tr>`).join('') : '<tr><td colspan="4"><div class="empty-admin">Заказов пока нет. Оформите заказ на витрине — он появится здесь.</div></td></tr>';

        const quotesRows = recentQuotes.length ? recentQuotes.map((q) => `<tr>
            <td><div class="fw-bold">${esc(q.customerName)}</div><div class="muted admin-sub">${esc(q.productName)}</div></td>
            <td class="num">${q.quantity} шт.</td>
            <td>${quoteStatusBadge(q.status)}</td>
        </tr>`).join('') : '<tr><td colspan="3"><div class="empty-admin">Заявок пока нет.</div></td></tr>';

        const lowStockHtml = lowStock.length ? `<div class="admin-low-list">${lowStock.map((p) => `<a class="admin-low-item" href="#/admin/products/${p.id}">
            <span class="thumb"><img src="${imageSrc(p.imageUrl)}" alt=""></span>
            <span class="admin-low-info"><strong>${esc(p.name)}</strong><small>${rub(p.price)} · ${esc(categoryName(p.category))}</small></span>
            <span class="badge-soft ${p.stock <= 0 ? 'badge-out' : 'badge-sale'}">${p.stock <= 0 ? 'Нет в наличии' : p.stock + ' шт.'}</span>
        </a>`).join('')}</div>` : '<div class="empty-admin">Все товары в наличии — остатки не ниже 3 шт.</div>';

        const content = `
        <div class="stat-grid">
            <div class="stat-card stat-card--accent">
                <div class="label">Новые заказы</div>
                <div class="value">${newOrders}</div>
                <div class="hint">ждут подтверждения менеджером</div>
            </div>
            <div class="stat-card">
                <div class="label">Сумма заказов</div>
                <div class="value">${compactRub(revenue)}</div>
                <div class="hint">${activeOrders.length} ${plural(activeOrders.length, 'заказ', 'заказа', 'заказов')} без отменённых</div>
            </div>
            <div class="stat-card">
                <div class="label">Товары в каталоге</div>
                <div class="value">${PRODUCTS.length}</div>
                <div class="hint">${CATEGORIES.length} ${plural(CATEGORIES.length, 'категория', 'категории', 'категорий')}${outOfStock ? ` · нет в наличии: ${outOfStock}` : ' · все в наличии'}</div>
            </div>
            <div class="stat-card">
                <div class="label">Новые заявки</div>
                <div class="value">${newQuotes}</div>
                <div class="hint">всего заявок на расчёт: ${QUOTES.length}</div>
            </div>
        </div>

        <div class="admin-grid-2">
            <div>
                <div class="admin-card">
                    <div class="admin-card-head">
                        <h2>Продажи за 7 дней</h2>
                        <span class="badge-soft">${rub(weekTotal)}</span>
                    </div>
                    <div class="admin-chart" role="img" aria-label="Сумма заказов по дням за последние 7 дней">${chart}</div>
                </div>
                <div class="admin-card">
                    <div class="admin-card-head">
                        <h2>Последние заказы</h2>
                        <a class="link-arrow" href="#/admin/orders">Все заказы</a>
                    </div>
                    <div class="table-wrap">
                        <table class="admin-table admin-table--compact">
                            <thead><tr><th>Заказ</th><th>Покупатель</th><th>Сумма</th><th>Статус</th></tr></thead>
                            <tbody>${ordersRows}</tbody>
                        </table>
                    </div>
                </div>
            </div>
            <div>
                <div class="admin-card">
                    <div class="admin-card-head">
                        <h2>Заканчивается на складе</h2>
                        <a class="link-arrow" href="#/admin/products?stock=low">Товары</a>
                    </div>
                    ${lowStockHtml}
                </div>
                <div class="admin-card">
                    <div class="admin-card-head">
                        <h2>Последние заявки</h2>
                        <a class="link-arrow" href="#/admin/quotes">Все заявки</a>
                    </div>
                    <div class="table-wrap">
                        <table class="admin-table admin-table--compact">
                            <thead><tr><th>Клиент и товар</th><th>Кол-во</th><th>Статус</th></tr></thead>
                            <tbody>${quotesRows}</tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>`;

        return {
            html: adminShell('dashboard', {
                crumb: 'Панель управления', title: 'Обзор магазина',
                actions: `<a class="btn-admin" href="#/admin/categories">${adminIcon('categories')} Категории</a><a class="btn-admin btn-admin--primary" href="#/admin/products/new">+ Добавить товар</a>`,
                content: content
            }),
            title: 'Обзор магазина', bodyClass: 'admin-mode admin-body'
        };
    }

    /* ---------- Товары: список ---------- */
    function stockBadge(p) {
        if (p.hidden) return '<span class="badge-soft badge-hidden">Скрыт с витрины</span>';
        if (p.stock <= 0) return '<span class="badge-soft badge-out">Под заказ</span>';
        if (p.stock <= 2) return `<span class="badge-soft badge-sale">Осталось ${p.stock} шт.</span>`;
        return `<span class="badge-soft badge-stock">${p.stock} шт.</span>`;
    }
    function adminPageProducts(params) {
        const q = (params.get('q') || '').trim();
        const catFilter = params.get('category') || '';
        const stockFilter = params.get('stock') || '';
        const list = PRODUCTS.slice().sort((a, b) => a.id - b.id);
        const catOptions = ['<option value="">Все категории</option>']
            .concat(CATEGORIES.map((c) => `<option value="${esc(c.slug)}" ${catFilter === c.slug ? 'selected' : ''}>${esc(c.name)}</option>`))
            .concat('<option value="__none" ' + (catFilter === '__none' ? 'selected' : '') + '>Без категории</option>').join('');
        const stockOptions = [['', 'Любое наличие'], ['in', 'В наличии'], ['low', 'Заканчиваются (≤ 2 шт.)'], ['out', 'Нет в наличии (под заказ)'], ['hidden', 'Скрытые с витрины']]
            .map(([v, label]) => `<option value="${v}" ${stockFilter === v ? 'selected' : ''}>${label}</option>`).join('');

        const rows = list.map((p) => {
            const cat = catBySlug(p.category);
            const old = oldPriceOf(p);
            const stockState = p.hidden ? 'hidden' : (p.stock <= 0 ? 'out' : (p.stock <= 2 ? 'low' : 'in'));
            const hay = [p.name, p.sku, p.slug, p.shortDescription].join(' ').toLowerCase();
            return `<tr data-prow data-hay="${esc(hay)}" data-cat="${esc(p.category || '__none')}" data-stock="${stockState}">
                <td>
                    <div class="admin-prod">
                        <span class="thumb"><img src="${imageSrc(p.imageUrl)}" alt=""></span>
                        <div class="admin-prod-info">
                            <a class="admin-link fw-bold" href="#/admin/products/${p.id}">${esc(p.name)}</a>
                            <div class="muted admin-sub">ID ${p.id}${p.sku ? ' · ' + esc(p.sku) : ''} · /${esc(p.slug)}</div>
                        </div>
                    </div>
                </td>
                <td>${cat ? esc(cat.name) : '<span class="muted">Без категории</span>'}</td>
                <td class="num">${rub(p.price)}${old ? `<div class="muted admin-sub"><s>${rub(old)}</s></div>` : ''}</td>
                <td>${stockBadge(p)}</td>
                <td>${p.featured && !p.hidden ? '<span class="badge-soft badge-feature">На главной</span>' : '<span class="muted">—</span>'}</td>
                <td>
                    <div class="actions">
                        <a class="btn-admin btn-admin--sm" href="#/admin/products/${p.id}">Изменить</a>
                        <button class="btn-admin btn-admin--sm" type="button" data-prod-hide="${p.id}">${p.hidden ? 'Показать' : 'Скрыть'}</button>
                        <button class="btn-admin btn-admin--sm btn-admin--danger" type="button" data-prod-delete="${p.id}" data-prod-name="${esc(p.name)}">Удалить</button>
                    </div>
                </td>
            </tr>`;
        }).join('');

        const content = `
        <div class="admin-card">
            <div class="admin-toolbar">
                <div class="admin-search">
                    <svg class="admin-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
                    <input class="form-control" type="search" id="adminProductSearch" value="${esc(q)}" placeholder="Поиск: название, артикул, slug…" aria-label="Поиск по товарам">
                </div>
                <select class="form-select" id="adminProductCat" aria-label="Категория">${catOptions}</select>
                <select class="form-select" id="adminProductStock" aria-label="Наличие">${stockOptions}</select>
                <span class="admin-found">Показано: <b id="adminProductsShown">${list.length}</b> из ${list.length}</span>
            </div>
            <div class="table-wrap">
                <table class="admin-table" id="adminProductsTable">
                    <thead><tr><th>Товар</th><th>Категория</th><th>Цена</th><th>Наличие</th><th>Метка</th><th class="ta-right">Действия</th></tr></thead>
                    <tbody>
                        ${rows || '<tr><td colspan="6"><div class="empty-admin">В каталоге пока нет товаров. Добавьте первый товар — он сразу появится на витрине. Вернуть исходный демо-каталог можно в разделе «Настройки и данные».</div></td></tr>'}
                        <tr id="adminProductsEmpty" hidden><td colspan="6"><div class="empty-admin">По вашему запросу ничего не найдено. Измените фильтры или поиск.</div></td></tr>
                    </tbody>
                </table>
            </div>
        </div>`;

        return {
            html: adminShell('products', {
                crumb: 'Каталог', title: 'Товары',
                actions: `<a class="btn-admin" href="#/catalog" target="_blank" rel="noopener">${adminIcon('site')} Открыть витрину</a>${PRODUCTS.length ? '<button class="btn-admin btn-admin--danger" type="button" data-products-delete-all>Удалить все товары</button>' : ''}<a class="btn-admin btn-admin--primary" href="#/admin/products/new">+ Добавить товар</a>`,
                content: content
            }),
            title: 'Товары', bodyClass: 'admin-mode admin-body', after: initAdminProducts
        };
    }
    function initAdminProducts() {
        const search = $('#adminProductSearch');
        const cat = $('#adminProductCat');
        const stock = $('#adminProductStock');
        const table = $('#adminProductsTable');
        if (!table) return;
        const apply = () => {
            const q = String(search ? search.value : '').trim().toLowerCase();
            const c = cat ? cat.value : '';
            const st = stock ? stock.value : '';
            let shown = 0;
            $$('[data-prow]', table).forEach((row) => {
                let ok = true;
                if (q && row.dataset.hay.indexOf(q) < 0) ok = false;
                if (c && row.dataset.cat !== c) ok = false;
                if (st === 'in' && !(row.dataset.stock === 'in' || row.dataset.stock === 'low')) ok = false;
                if (st === 'low' && row.dataset.stock !== 'low') ok = false;
                if (st === 'out' && row.dataset.stock !== 'out') ok = false;
                if (st === 'hidden' && row.dataset.stock !== 'hidden') ok = false;
                row.hidden = !ok;
                if (ok) shown += 1;
            });
            const shownEl = $('#adminProductsShown');
            if (shownEl) shownEl.textContent = String(shown);
            const empty = $('#adminProductsEmpty');
            if (empty) empty.hidden = shown > 0 || !$('[data-prow]', table);
        };
        if (search) search.addEventListener('input', apply);
        if (cat) cat.addEventListener('change', apply);
        if (stock) stock.addEventListener('change', apply);
        apply();

        const delAllBtn = $('[data-products-delete-all]');
        if (delAllBtn) {
            delAllBtn.addEventListener('click', () => {
                const n = PRODUCTS.length;
                if (!n) return;
                const sure = window.confirm('Удалить ВСЕ товары (' + n + ' ' + plural(n, 'товар', 'товара', 'товаров') + ') из каталога?\n\nОни исчезнут с витрины, из 3D-конфигуратора и из корзины. Категории, заказы и заявки останутся. Действие нельзя отменить — каталог можно вернуть кнопкой «Сбросить каталог» в разделе «Настройки и данные».');
                if (!sure) return;
                PRODUCTS = [];
                saveCatalog();
                clearCart();
                toast('Каталог очищен: удалено ' + n + ' ' + plural(n, 'товар', 'товара', 'товаров'));
                rerenderAdmin(false);
            });
        }

        table.addEventListener('click', (event) => {
            const hideBtn = event.target.closest ? event.target.closest('[data-prod-hide]') : null;
            const delBtn = event.target.closest ? event.target.closest('[data-prod-delete]') : null;
            if (hideBtn) {
                const p = anyProductById(hideBtn.getAttribute('data-prod-hide'));
                if (!p) return;
                p.hidden = !p.hidden;
                saveCatalog();
                toast(p.hidden ? 'Товар скрыт с витрины: «' + p.name + '»' : 'Товар снова на витрине: «' + p.name + '»');
                rerenderAdmin(true);
            } else if (delBtn) {
                const p = anyProductById(delBtn.getAttribute('data-prod-delete'));
                if (!p) return;
                if (!window.confirm('Удалить товар «' + p.name + '» из каталога? Он исчезнет с витрины и из 3D-конфигуратора. Уже оформленные заказы не изменятся.')) return;
                PRODUCTS = PRODUCTS.filter((x) => x.id !== p.id);
                saveCatalog();
                toast('Товар удалён: «' + p.name + '»');
                rerenderAdmin(true);
            }
        });
    }

    /* ---------- Товары: создание и редактирование ---------- */
    let productFormImage = 'builtin:placeholder';
    function readImageFile(file, done) {
        if (!file) return;
        if (file.size > 8 * 1024 * 1024) { toast('Файл больше 8 МБ — выберите изображение поменьше', 'err'); return; }
        const isSvg = /svg/i.test(file.type) || /\.svg$/i.test(file.name);
        const reader = new FileReader();
        reader.onerror = () => toast('Не удалось прочитать файл', 'err');
        reader.onload = () => {
            const dataUrl = String(reader.result || '');
            if (isSvg) { done(dataUrl); return; }
            const img = new Image();
            img.onload = () => {
                try {
                    const maxSide = 900;
                    const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
                    const w = Math.max(1, Math.round((img.width || 1) * scale));
                    const h = Math.max(1, Math.round((img.height || 1) * scale));
                    const canvas = document.createElement('canvas');
                    canvas.width = w; canvas.height = h;
                    const ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, w, h);
                    ctx.drawImage(img, 0, 0, w, h);
                    done(canvas.toDataURL('image/jpeg', 0.82));
                } catch (e) { done(dataUrl); }
            };
            img.onerror = () => toast('Не удалось открыть изображение', 'err');
            img.src = dataUrl;
        };
        reader.readAsDataURL(file);
    }
    function adminPageProductForm(idParam) {
        const isNew = idParam === 'new';
        const p = isNew ? null : anyProductById(idParam);
        if (!isNew && !p) return { html: adminShell('products', { crumb: 'Каталог', title: 'Товар не найден', actions: '<a class="btn-admin" href="#/admin/products">← К списку товаров</a>', content: '<div class="admin-card"><div class="empty-admin">Товар не найден — возможно, он был удалён. <a class="admin-link" href="#/admin/products">Вернуться к списку товаров</a></div></div>' }), title: 'Товар не найден', bodyClass: 'admin-mode admin-body' };
        const v = p || { id: null, name: '', slug: '', sku: '', category: CATEGORIES.length ? CATEGORIES[0].slug : '', imageUrl: 'builtin:placeholder', price: '', oldPrice: null, stock: 5, featured: false, hidden: false, shortDescription: '', description: '' };
        productFormImage = sanitizeImageUrl(v.imageUrl);
        const catOptions = ['<option value="">Без категории</option>']
            .concat(CATEGORIES.map((c) => `<option value="${esc(c.slug)}" ${v.category === c.slug ? 'selected' : ''}>${esc(c.name)}</option>`)).join('');
        const library = BUILTIN_IMAGES.map((img) => {
            const val = 'builtin:' + img.key;
            return `<button type="button" class="img-lib-item${productFormImage === val ? ' is-active' : ''}" data-img-pick="${val}" title="${esc(img.label)}">
                <img src="${imageSrc(val)}" alt="${esc(img.label)}"><span>${esc(img.label)}</span>
            </button>`;
        }).join('');
        const isData = /^data:image\//i.test(productFormImage);

        const content = `
        <form id="productForm" novalidate autocomplete="off">
            <div class="alert-x alert-x--err" id="productFormError" hidden></div>
            <div class="admin-form-layout">
                <div class="admin-card">
                    <div class="admin-card-head"><h2>Основные данные</h2></div>
                    <div class="form-grid">
                        <div class="span-2">
                            <label class="form-label" for="pfName">Название товара *</label>
                            <input class="form-control" id="pfName" name="name" type="text" maxlength="140" value="${esc(v.name)}" placeholder="Например, Палатка на крышу SkyCamp 3.0">
                        </div>
                        <div>
                            <label class="form-label" for="pfSku">Артикул</label>
                            <input class="form-control" id="pfSku" name="sku" type="text" maxlength="60" value="${esc(v.sku || '')}" placeholder="AK-T-301">
                        </div>
                        <div>
                            <label class="form-label" for="pfCategory">Категория</label>
                            <select class="form-select" id="pfCategory" name="category">${catOptions}</select>
                        </div>
                        <div>
                            <label class="form-label" for="pfPrice">Цена, ₽ *</label>
                            <input class="form-control" id="pfPrice" name="price" type="number" min="0" step="100" value="${v.price === '' ? '' : esc(v.price)}" placeholder="299000">
                        </div>
                        <div>
                            <label class="form-label" for="pfOldPrice">Старая цена, ₽ <span class="muted">(для скидки)</span></label>
                            <input class="form-control" id="pfOldPrice" name="oldPrice" type="number" min="0" step="100" value="${v.oldPrice != null ? esc(v.oldPrice) : ''}" placeholder="необязательно">
                        </div>
                        <div>
                            <label class="form-label" for="pfStock">Остаток на складе, шт.</label>
                            <input class="form-control" id="pfStock" name="stock" type="number" min="0" step="1" value="${esc(v.stock)}">
                            <div class="form-hint">При остатке 0 товар показывается как «Под заказ» и не добавляется в корзину.</div>
                        </div>
                        <div>
                            <label class="form-label" for="pfSlug">Адрес страницы (slug)</label>
                            <input class="form-control" id="pfSlug" name="slug" type="text" maxlength="120" value="${esc(v.slug || '')}" placeholder="генерируется из названия">
                            <div class="form-hint">Латиница, цифры и дефис. Например: skycamp-3.</div>
                        </div>
                        <div class="span-2 admin-checks">
                            <label class="admin-check"><input type="checkbox" id="pfFeatured" name="featured" ${v.featured ? 'checked' : ''}> <span><strong>Показывать на главной</strong><small>Товар попадёт в блок «Популярные товары».</small></span></label>
                            <label class="admin-check"><input type="checkbox" id="pfHidden" name="hidden" ${v.hidden ? 'checked' : ''}> <span><strong>Скрыть с витрины</strong><small>Товар останется в панели, но исчезнет из каталога, поиска, корзины и 3D-конфигуратора.</small></span></label>
                        </div>
                        <div class="span-2">
                            <label class="form-label" for="pfShort">Краткое описание</label>
                            <textarea class="form-control" id="pfShort" name="shortDescription" rows="2" maxlength="300" placeholder="Одна строка для карточки товара">${esc(v.shortDescription || '')}</textarea>
                        </div>
                        <div class="span-2">
                            <label class="form-label" for="pfDesc">Полное описание</label>
                            <textarea class="form-control" id="pfDesc" name="description" rows="6" maxlength="5000" placeholder="Комплектация, размеры, вес, особенности монтажа…">${esc(v.description || '')}</textarea>
                        </div>
                    </div>
                </div>
                <div class="admin-card">
                    <div class="admin-card-head"><h2>Изображение</h2></div>
                    <img class="admin-image-preview" id="pfPreview" src="${imageSrc(productFormImage)}" alt="Предпросмотр изображения товара">
                    <div class="form-hint" id="pfImageHint">${isData ? 'Загруженный файл (хранится в браузере как data URL).' : 'Встроенная иллюстрация из библиотеки.'}</div>
                    <label class="btn-admin admin-upload-btn" for="pfImageFile">
                        ${adminIcon('products')} Загрузить своё фото
                        <input type="file" id="pfImageFile" accept="image/*" hidden>
                    </label>
                    <div class="form-hint">JPG, PNG, WebP или SVG до 8 МБ. Фото автоматически уменьшается до 900 px по длинной стороне и сохраняется в браузере.</div>
                    <div class="admin-subtitle">Или выберите из библиотеки</div>
                    <div class="img-lib" id="pfImageLib">${library}</div>
                </div>
            </div>
            <div class="admin-form-bar">
                <button class="btn-admin btn-admin--primary" type="submit">${isNew ? 'Создать товар' : 'Сохранить изменения'}</button>
                <a class="btn-admin" href="#/admin/products">Отмена</a>
                ${p ? `<a class="btn-admin" href="#/product/${esc(p.slug)}" target="_blank" rel="noopener">Открыть на сайте</a>` : ''}
                ${p ? `<button class="btn-admin btn-admin--danger admin-form-bar-end" type="button" id="pfDelete">Удалить товар</button>` : ''}
            </div>
        </form>`;

        return {
            html: adminShell('products', {
                crumb: `<a href="#/admin/products">Каталог</a> / ${isNew ? 'Новый товар' : 'Редактирование'}`,
                title: isNew ? 'Новый товар' : 'Редактирование товара',
                content: content
            }),
            title: isNew ? 'Новый товар' : 'Редактирование товара', bodyClass: 'admin-mode admin-body',
            after: () => initAdminProductForm(p ? p.id : null)
        };
    }
    function initAdminProductForm(existingId) {
        const form = $('#productForm');
        if (!form) return;
        const nameEl = $('#pfName');
        const slugEl = $('#pfSlug');
        const preview = $('#pfPreview');
        const hint = $('#pfImageHint');
        const lib = $('#pfImageLib');
        const errorBox = $('#productFormError');
        let slugTouched = !!(existingId && slugEl && slugEl.value.trim());

        const setImage = (value, text) => {
            productFormImage = sanitizeImageUrl(value);
            if (preview) preview.src = imageSrc(productFormImage);
            if (hint) hint.textContent = text || (/^data:image\//i.test(productFormImage) ? 'Загруженный файл (хранится в браузере как data URL).' : (productFormImage === 'builtin:placeholder' ? 'Без изображения — будет показана заглушка.' : 'Встроенная иллюстрация из библиотеки.'));
            if (lib) $$('[data-img-pick]', lib).forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-img-pick') === productFormImage));
        };
        if (lib) {
            lib.addEventListener('click', (event) => {
                const btn = event.target.closest ? event.target.closest('[data-img-pick]') : null;
                if (!btn) return;
                setImage(btn.getAttribute('data-img-pick'));
            });
        }
        const fileInput = $('#pfImageFile');
        if (fileInput) {
            fileInput.addEventListener('change', () => {
                const file = fileInput.files && fileInput.files[0];
                if (!file) return;
                readImageFile(file, (dataUrl) => {
                    setImage(dataUrl, 'Загружено: ' + file.name + ' (сжато и сохранено в браузере).');
                    toast('Изображение загружено');
                });
                fileInput.value = '';
            });
        }
        if (nameEl && slugEl) {
            slugEl.addEventListener('input', () => { slugTouched = slugEl.value.trim() !== ''; });
            nameEl.addEventListener('input', () => {
                if (existingId || slugTouched) return;
                slugEl.value = slugify(nameEl.value);
            });
        }

        const fail = (messages) => {
            if (errorBox) {
                errorBox.hidden = false;
                errorBox.innerHTML = '<strong>Проверьте поля формы:</strong><ul>' + messages.map((m) => `<li>${esc(m)}</li>`).join('') + '</ul>';
                errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            toast('Не удалось сохранить товар — проверьте выделенные поля', 'err');
        };
        const markBad = (sel) => { const el = $(sel, form); if (el) el.classList.add('is-invalid'); };

        form.addEventListener('submit', (event) => {
            event.preventDefault();
            $$('.is-invalid', form).forEach((el) => el.classList.remove('is-invalid'));
            if (errorBox) errorBox.hidden = true;
            const val = (id) => { const el = $('#' + id, form); return el ? String(el.value || '').trim() : ''; };
            const errors = [];
            const name = val('pfName');
            if (!name) { errors.push('Укажите название товара.'); markBad('#pfName'); }
            else if (name.length > 140) { errors.push('Название не должно превышать 140 символов.'); markBad('#pfName'); }

            const priceRaw = val('pfPrice');
            const price = Number(priceRaw);
            if (priceRaw === '' || !isFinite(price) || price < 0) { errors.push('Укажите цену — целое число от 0 ₽.'); markBad('#pfPrice'); }
            const oldRaw = val('pfOldPrice');
            let oldPrice = oldRaw === '' ? null : Number(oldRaw);
            if (oldRaw !== '' && (!isFinite(oldPrice) || oldPrice < 0)) { errors.push('Старая цена должна быть числом от 0 ₽.'); markBad('#pfOldPrice'); }
            else if (oldPrice != null && oldPrice <= price) { errors.push('Старая цена должна быть больше текущей, иначе скидка не показывается.'); markBad('#pfOldPrice'); }

            const stockRaw = val('pfStock');
            const stock = Number(stockRaw === '' ? '0' : stockRaw);
            if (!isFinite(stock) || stock < 0 || Math.floor(stock) !== stock || stock > 99999) { errors.push('Остаток — целое число от 0 до 99 999.'); markBad('#pfStock'); }

            let slug = slugify(val('pfSlug') || name);
            if (!slug) slug = slugify(name) || 'product';
            const taken = {};
            PRODUCTS.forEach((x) => { if (x.id !== existingId) taken[x.slug] = true; });
            if (existingId && anyProductById(existingId) && slugEl && slugEl.value.trim() && anyProductById(existingId).slug === slugEl.value.trim().toLowerCase()) {
                /* slug не менялся */
            } else if (taken[slug]) {
                const free = uniqueSlug(slug, taken, 'product');
                if (slugEl) slugEl.value = free;
                slug = free;
            }

            const category = val('pfCategory');
            if (category && !catBySlug(category)) { errors.push('Выбранная категория не найдена — обновите страницу.'); }

            const shortDescription = val('pfShort');
            if (shortDescription.length > 300) { errors.push('Краткое описание — не более 300 символов.'); markBad('#pfShort'); }
            const description = val('pfDesc');
            if (errors.length) { fail(errors); return; }

            const data = {
                name: name, slug: slug, sku: val('pfSku'), category: category, imageUrl: productFormImage,
                price: Math.round(price), oldPrice: oldPrice == null ? null : Math.round(oldPrice), stock: stock,
                featured: $('#pfFeatured', form) ? $('#pfFeatured', form).checked : false,
                hidden: $('#pfHidden', form) ? $('#pfHidden', form).checked : false,
                shortDescription: shortDescription, description: description
            };

            if (existingId) {
                const idx = PRODUCTS.findIndex((x) => x.id === existingId);
                if (idx < 0) { toast('Товар не найден — возможно, он был удалён', 'err'); location.hash = '#/admin/products'; return; }
                PRODUCTS[idx] = normalizeProduct(Object.assign({}, PRODUCTS[idx], data, { id: existingId }));
                saveCatalog();
                toast('Изменения сохранены: «' + data.name + '»');
            } else {
                const nextId = PRODUCTS.reduce((max, x) => Math.max(max, x.id), 0) + 1;
                PRODUCTS.push(normalizeProduct(Object.assign({}, data, { id: nextId })));
                saveCatalog();
                toast('Товар создан: «' + data.name + '»');
            }
            location.hash = '#/admin/products';
        });

        const delBtn = $('#pfDelete');
        if (delBtn && existingId) {
            delBtn.addEventListener('click', () => {
                const p = anyProductById(existingId);
                if (!p) { location.hash = '#/admin/products'; return; }
                if (!window.confirm('Удалить товар «' + p.name + '» из каталога? Действие нельзя отменить.')) return;
                PRODUCTS = PRODUCTS.filter((x) => x.id !== existingId);
                saveCatalog();
                toast('Товар удалён: «' + p.name + '»');
                location.hash = '#/admin/products';
            });
        }
    }

    /* ---------- Категории ---------- */
    function categoryProductCount(slug) { return PRODUCTS.filter((p) => p.category === slug).length; }
    function adminPageCategories() {
        const cards = CATEGORIES.map((c, i) => {
            const count = categoryProductCount(c.slug);
            return `<div class="admin-cat" data-cat-card="${esc(c.slug)}">
                <div class="admin-cat-head">
                    <span class="admin-cat-index">${pad2(i + 1)}</span>
                    <div class="admin-cat-title">
                        <strong>${esc(c.name)}</strong>
                        <small class="muted">/${esc(c.slug)} · ${count} ${plural(count, 'товар', 'товара', 'товаров')}</small>
                    </div>
                    <div class="admin-cat-actions">
                        <button class="btn-admin btn-admin--sm" type="button" data-cat-move="${esc(c.slug)}" data-dir="-1" ${i === 0 ? 'disabled' : ''} aria-label="Переместить выше" title="Переместить выше">↑</button>
                        <button class="btn-admin btn-admin--sm" type="button" data-cat-move="${esc(c.slug)}" data-dir="1" ${i === CATEGORIES.length - 1 ? 'disabled' : ''} aria-label="Переместить ниже" title="Переместить ниже">↓</button>
                        <button class="btn-admin btn-admin--sm" type="button" data-cat-edit="${esc(c.slug)}">Изменить</button>
                        <button class="btn-admin btn-admin--sm btn-admin--danger" type="button" data-cat-delete="${esc(c.slug)}" ${count > 0 ? 'disabled' : ''} title="${count > 0 ? 'Удалить можно только пустую категорию' : 'Удалить категорию'}">Удалить</button>
                    </div>
                </div>
                ${c.description ? `<p class="admin-cat-desc">${esc(c.description)}</p>` : '<p class="admin-cat-desc muted">Без описания</p>'}
                <form class="admin-cat-edit" data-cat-form="${esc(c.slug)}" hidden novalidate>
                    <div class="form-grid">
                        <div>
                            <label class="form-label" for="ce-name-${esc(c.slug)}">Название *</label>
                            <input class="form-control" id="ce-name-${esc(c.slug)}" name="name" type="text" maxlength="80" value="${esc(c.name)}">
                        </div>
                        <div>
                            <label class="form-label" for="ce-slug-${esc(c.slug)}">Slug *</label>
                            <input class="form-control" id="ce-slug-${esc(c.slug)}" name="slug" type="text" maxlength="80" value="${esc(c.slug)}">
                            <div class="form-hint">Если изменить slug, товары категории переедут вместе с ней.</div>
                        </div>
                        <div class="span-2">
                            <label class="form-label" for="ce-desc-${esc(c.slug)}">Описание</label>
                            <textarea class="form-control" id="ce-desc-${esc(c.slug)}" name="description" rows="2" maxlength="400">${esc(c.description || '')}</textarea>
                        </div>
                    </div>
                    <div class="form-actions">
                        <button class="btn-admin btn-admin--primary" type="submit">Сохранить</button>
                        <button class="btn-admin" type="button" data-cat-cancel>Отмена</button>
                    </div>
                </form>
            </div>`;
        }).join('');

        const content = `<div class="admin-grid-2 admin-grid-2--cats">
            <div class="admin-card">
                <div class="admin-card-head">
                    <h2>Категории каталога</h2>
                    <span class="badge-soft">${CATEGORIES.length} ${plural(CATEGORIES.length, 'категория', 'категории', 'категорий')}</span>
                </div>
                ${cards || '<div class="empty-admin">Категорий пока нет — добавьте первую справа.</div>'}
                <p class="summary-note mt-3">Порядок категорий на главной странице и в фильтрах каталога совпадает с порядком в этом списке. Удалить можно только категорию без товаров.</p>
            </div>
            <div>
                <div class="admin-card">
                    <div class="admin-card-head"><h2>Новая категория</h2></div>
                    <form id="categoryAddForm" novalidate autocomplete="off">
                        <div class="alert-x alert-x--err" id="categoryAddError" hidden></div>
                        <div class="mb-3">
                            <label class="form-label" for="caName">Название *</label>
                            <input class="form-control" id="caName" name="name" type="text" maxlength="80" placeholder="Например, Аксессуары для кемпинга">
                        </div>
                        <div class="mb-3">
                            <label class="form-label" for="caSlug">Slug *</label>
                            <input class="form-control" id="caSlug" name="slug" type="text" maxlength="80" placeholder="генерируется из названия">
                            <div class="form-hint">Латиница, цифры и дефис: например, aksessuary.</div>
                        </div>
                        <div class="mb-3">
                            <label class="form-label" for="caDesc">Описание</label>
                            <textarea class="form-control" id="caDesc" name="description" rows="3" maxlength="400" placeholder="Коротко о том, что в категории"></textarea>
                        </div>
                        <button class="btn-admin btn-admin--primary" type="submit">+ Добавить категорию</button>
                    </form>
                </div>
                <div class="admin-card admin-tip-card">
                    <h2>Как это работает</h2>
                    <ul class="admin-tip-list">
                        <li>Новая категория сразу появляется на главной и в фильтрах каталога.</li>
                        <li>Переименование меняет название на всех страницах витрины.</li>
                        <li>Товары привязываются к категории по slug — при его смене они обновятся автоматически.</li>
                    </ul>
                </div>
            </div>
        </div>`;

        return {
            html: adminShell('categories', {
                crumb: 'Каталог', title: 'Категории',
                actions: `<a class="btn-admin" href="#/admin/products">${adminIcon('products')} К товарам</a>`,
                content: content
            }),
            title: 'Категории', bodyClass: 'admin-mode admin-body', after: initAdminCategories
        };
    }
    function initAdminCategories() {
        const root = $('.admin-grid-2--cats');
        if (!root) return;
        root.addEventListener('click', (event) => {
            const t = event.target;
            const moveBtn = t.closest ? t.closest('[data-cat-move]') : null;
            const editBtn = t.closest ? t.closest('[data-cat-edit]') : null;
            const delBtn = t.closest ? t.closest('[data-cat-delete]') : null;
            const cancelBtn = t.closest ? t.closest('[data-cat-cancel]') : null;
            if (moveBtn) {
                const slug = moveBtn.getAttribute('data-cat-move');
                const dir = Number(moveBtn.getAttribute('data-dir')) || 0;
                const idx = CATEGORIES.findIndex((c) => c.slug === slug);
                const swap = idx + dir;
                if (idx < 0 || swap < 0 || swap >= CATEGORIES.length) return;
                const tmp = CATEGORIES[idx]; CATEGORIES[idx] = CATEGORIES[swap]; CATEGORIES[swap] = tmp;
                saveCatalog();
                rerenderAdmin(true);
            } else if (editBtn) {
                const card = editBtn.closest('[data-cat-card]');
                const form = card ? card.querySelector('[data-cat-form]') : null;
                if (form) {
                    const willOpen = form.hidden;
                    $$('[data-cat-form]', root).forEach((f) => { f.hidden = true; });
                    form.hidden = !willOpen;
                    if (willOpen) { const input = form.querySelector('[name="name"]'); if (input) input.focus(); }
                }
            } else if (cancelBtn) {
                const form = cancelBtn.closest('[data-cat-form]');
                if (form) form.hidden = true;
            } else if (delBtn) {
                const slug = delBtn.getAttribute('data-cat-delete');
                const cat = catBySlug(slug);
                if (!cat) return;
                const count = categoryProductCount(slug);
                if (count > 0) { toast('Нельзя удалить категорию «' + cat.name + '»: в ней ' + count + ' ' + plural(count, 'товар', 'товара', 'товаров') + '. Сначала перенесите или удалите товары.', 'err'); return; }
                if (!window.confirm('Удалить пустую категорию «' + cat.name + '»?')) return;
                CATEGORIES = CATEGORIES.filter((c) => c.slug !== slug);
                saveCatalog();
                toast('Категория удалена: «' + cat.name + '»');
                rerenderAdmin(true);
            }
        });

        root.addEventListener('submit', (event) => {
            const form = event.target;
            if (form.matches && form.matches('[data-cat-form]')) {
                event.preventDefault();
                const oldSlug = form.getAttribute('data-cat-form');
                const cat = catBySlug(oldSlug);
                if (!cat) return;
                const nameEl = form.querySelector('[name="name"]');
                const slugEl = form.querySelector('[name="slug"]');
                const descEl = form.querySelector('[name="description"]');
                const name = String(nameEl ? nameEl.value : '').trim();
                const slug = slugify(String(slugEl ? slugEl.value : '') || name);
                const description = String(descEl ? descEl.value : '').trim();
                [nameEl, slugEl].forEach((el) => { if (el) el.classList.remove('is-invalid'); });
                if (!name) { if (nameEl) { nameEl.classList.add('is-invalid'); nameEl.focus(); } toast('Укажите название категории', 'err'); return; }
                if (!slug) { if (slugEl) { slugEl.classList.add('is-invalid'); slugEl.focus(); } toast('Укажите slug латиницей: например, aksessuary', 'err'); return; }
                if (slug !== oldSlug && catBySlug(slug)) { if (slugEl) { slugEl.classList.add('is-invalid'); slugEl.focus(); } toast('Категория со slug «' + slug + '» уже существует', 'err'); return; }
                cat.name = name; cat.description = description;
                if (slug !== oldSlug) {
                    cat.slug = slug;
                    PRODUCTS.forEach((p) => { if (p.category === oldSlug) p.category = slug; });
                }
                saveCatalog();
                toast('Категория сохранена: «' + name + '»');
                rerenderAdmin(true);
                return;
            }
            if (form.id === 'categoryAddForm') {
                event.preventDefault();
                const nameEl = $('#caName');
                const slugEl = $('#caSlug');
                const descEl = $('#caDesc');
                const errorBox = $('#categoryAddError');
                const name = String(nameEl.value || '').trim();
                let slug = slugify(String(slugEl.value || '') || name);
                const description = String(descEl.value || '').trim();
                nameEl.classList.remove('is-invalid'); slugEl.classList.remove('is-invalid');
                const showErr = (msg) => { errorBox.hidden = false; errorBox.textContent = msg; toast(msg, 'err'); };
                if (!name) { nameEl.classList.add('is-invalid'); nameEl.focus(); showErr('Укажите название категории.'); return; }
                if (name.length > 80) { nameEl.classList.add('is-invalid'); nameEl.focus(); showErr('Название категории — не более 80 символов.'); return; }
                if (!slug) slug = slugify(name);
                if (!slug) { slugEl.classList.add('is-invalid'); slugEl.focus(); showErr('Не удалось построить slug — введите его вручную латиницей.'); return; }
                const taken = {}; CATEGORIES.forEach((c) => { taken[c.slug] = true; });
                if (taken[slug]) { slug = uniqueSlug(slug, taken, 'category'); }
                if (description.length > 400) { descEl.classList.add('is-invalid'); descEl.focus(); showErr('Описание — не более 400 символов.'); return; }
                const created = normalizeCategory({ name: name, slug: slug, description: description });
                if (!created) { showErr('Не удалось создать категорию — проверьте поля.'); return; }
                CATEGORIES.push(created);
                saveCatalog();
                toast('Категория добавлена: «' + created.name + '»');
                rerenderAdmin(true);
            }
        });

        const nameEl = $('#caName');
        const slugEl = $('#caSlug');
        if (nameEl && slugEl) {
            let touched = false;
            slugEl.addEventListener('input', () => { touched = slugEl.value.trim() !== ''; });
            nameEl.addEventListener('input', () => { if (!touched) slugEl.value = slugify(nameEl.value); });
        }
    }

    /* ---------- Заказы: список ---------- */
    const ORDER_FLOW = ['NEW', 'CONFIRMED', 'PAID', 'SHIPPED', 'COMPLETED'];
    function nextOrderStatus(status) {
        const i = ORDER_FLOW.indexOf(status);
        return i >= 0 && i < ORDER_FLOW.length - 1 ? ORDER_FLOW[i + 1] : null;
    }
    function adminPageOrders(params) {
        const statusFilter = params.get('status') || '';
        const q = (params.get('q') || '').trim();
        const list = ORDERS.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        const countBy = (code) => ORDERS.filter((o) => o.status === code).length;
        const chips = [`<a class="chip${!statusFilter ? ' is-active' : ''}" href="#/admin/orders">Все <b>${ORDERS.length}</b></a>`]
            .concat(ORDER_STATUSES.map((s) => `<a class="chip${statusFilter === s.code ? ' is-active' : ''}" href="#/admin/orders?status=${s.code}">${esc(s.label)} <b>${countBy(s.code)}</b></a>`)).join('');

        const rows = list.map((o) => {
            const hay = [o.number, o.customerName, o.phone, o.email || '', o.city || '', o.deliveryTitle].join(' ').toLowerCase();
            const units = o.items.reduce((s, it) => s + it.qty, 0);
            return `<tr data-orow data-status="${esc(o.status)}" data-hay="${esc(hay)}" ${statusFilter && o.status !== statusFilter ? 'hidden' : ''}>
                <td>
                    <a class="admin-link fw-bold" href="#/admin/orders/${encodeURIComponent(o.number)}">${esc(o.number)}</a>
                    <div class="muted admin-sub">${formatDateTime(o.createdAt)}</div>
                </td>
                <td>
                    <div class="fw-bold">${esc(o.customerName)}</div>
                    <div class="muted admin-sub">${esc(o.phone)}${o.city ? ' · ' + esc(o.city) : ''}</div>
                </td>
                <td>
                    <div>${esc(o.deliveryTitle)}</div>
                    <div class="muted admin-sub">${units} ${plural(units, 'товар', 'товара', 'товаров')} · ${rub(o.subtotal)}${o.deliveryCost ? ' + доставка ' + rub(o.deliveryCost) : ''}</div>
                </td>
                <td class="num">${rub(o.total)}</td>
                <td>${orderStatusBadge(o.status)}</td>
                <td><div class="actions"><a class="btn-admin btn-admin--sm" href="#/admin/orders/${encodeURIComponent(o.number)}">Открыть</a></div></td>
            </tr>`;
        }).join('');

        const content = `
        <div class="admin-filters">${chips}</div>
        <div class="admin-card">
            <div class="admin-toolbar">
                <div class="admin-search">
                    <svg class="admin-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
                    <input class="form-control" type="search" id="adminOrderSearch" value="${esc(q)}" placeholder="Поиск: номер, покупатель, телефон, город…" aria-label="Поиск по заказам">
                </div>
                <span class="admin-found">Показано: <b id="adminOrdersShown">${list.filter((o) => !statusFilter || o.status === statusFilter).length}</b> из ${list.length}</span>
            </div>
            <div class="table-wrap">
                <table class="admin-table" id="adminOrdersTable" data-status="${esc(statusFilter)}">
                    <thead><tr><th>Заказ</th><th>Покупатель</th><th>Состав и доставка</th><th>Сумма</th><th>Статус</th><th class="ta-right">Действия</th></tr></thead>
                    <tbody>
                        ${rows || '<tr><td colspan="6"><div class="empty-admin">Заказов пока нет. Оформите заказ на витрине — он сразу появится в этом списке.</div></td></tr>'}
                        <tr id="adminOrdersEmpty" hidden><td colspan="6"><div class="empty-admin">Заказов с такими параметрами не найдено.</div></td></tr>
                    </tbody>
                </table>
            </div>
        </div>`;

        return {
            html: adminShell('orders', {
                crumb: 'Продажи', title: 'Заказы',
                actions: `<a class="btn-admin" href="#/admin/orders?status=NEW">${adminIcon('orders')} Новые (${countBy('NEW')})</a>`,
                content: content
            }),
            title: 'Заказы', bodyClass: 'admin-mode admin-body', after: initAdminOrders
        };
    }
    function initAdminOrders() {
        const table = $('#adminOrdersTable');
        if (!table) return;
        const search = $('#adminOrderSearch');
        const apply = () => {
            const q = String(search ? search.value : '').trim().toLowerCase();
            const st = table.dataset.status || '';
            let shown = 0;
            $$('[data-orow]', table).forEach((row) => {
                const ok = (!st || row.dataset.status === st) && (!q || row.dataset.hay.indexOf(q) >= 0);
                row.hidden = !ok;
                if (ok) shown += 1;
            });
            const shownEl = $('#adminOrdersShown');
            if (shownEl) shownEl.textContent = String(shown);
            const empty = $('#adminOrdersEmpty');
            if (empty) empty.hidden = shown > 0 || !$('[data-orow]', table);
        };
        if (search) search.addEventListener('input', apply);
        apply();
    }

    /* ---------- Заказы: карточка ---------- */
    function adminPageOrderDetail(number) {
        const o = findOrder(number);
        if (!o) {
            return {
                html: adminShell('orders', {
                    crumb: '<a href="#/admin/orders">Продажи</a> / Заказ', title: 'Заказ не найден',
                    actions: '<a class="btn-admin" href="#/admin/orders">← Ко всем заказам</a>',
                    content: '<div class="admin-card"><div class="empty-admin">Заказ с таким номером не найден — возможно, данные были сброшены или импортированы из другого файла. <a class="admin-link" href="#/admin/orders">Вернуться к списку заказов</a></div></div>'
                }),
                title: 'Заказ не найден', bodyClass: 'admin-mode admin-body'
            };
        }
        const units = o.items.reduce((s, it) => s + it.qty, 0);
        const next = nextOrderStatus(o.status);
        const nextLabel = next ? ORDER_STATUS_MAP[next].label : '';
        const statusOptions = ORDER_STATUSES.map((s) => `<option value="${s.code}" ${o.status === s.code ? 'selected' : ''}>${esc(s.label)}</option>`).join('');
        const itemsRows = o.items.map((it) => {
            const live = it.id ? anyProductById(it.id) : null;
            const nameHtml = live ? `<a class="admin-link" href="#/product/${esc(live.slug)}" target="_blank" rel="noopener">${esc(it.name)}</a>` : `${esc(it.name)} <span class="muted admin-sub">(нет в каталоге)</span>`;
            return `<tr>
                <td>${nameHtml}</td>
                <td class="num">${it.qty} шт.</td>
                <td class="num">${rub(it.price)}</td>
                <td class="num">${rub(it.lineTotal)}</td>
            </tr>`;
        }).join('');
        const history = o.history.map((h, i) => {
            const s = ORDER_STATUS_MAP[h.status] || ORDER_STATUS_MAP.NEW;
            return `<li class="${i === o.history.length - 1 ? 'is-current' : ''}">
                <span class="order-history-dot" data-style="${s.style}"></span>
                <div><strong>${esc(s.label)}</strong><small>${formatDateTime(h.at)}</small></div>
            </li>`;
        }).join('');

        const content = `
        <div class="admin-grid-2 admin-grid-2--order">
            <div>
                <div class="admin-card">
                    <div class="admin-card-head">
                        <h2>Состав заказа <span class="muted admin-sub">· ${units} ${plural(units, 'товар', 'товара', 'товаров')}</span></h2>
                        <a class="link-arrow" href="#/admin/orders">Все заказы</a>
                    </div>
                    <div class="table-wrap">
                        <table class="admin-table">
                            <thead><tr><th>Товар</th><th>Кол-во</th><th>Цена</th><th>Сумма</th></tr></thead>
                            <tbody>
                                ${itemsRows}
                            </tbody>
                        </table>
                    </div>
                    <div class="order-totals">
                        <div><span>Товары</span><span>${rub(o.subtotal)}</span></div>
                        <div><span>Доставка · ${esc(o.deliveryTitle)}</span><span>${o.deliveryCost > 0 ? rub(o.deliveryCost) : 'бесплатно'}</span></div>
                        <div class="order-totals-total"><span>Итого</span><span>${rub(o.total)}</span></div>
                    </div>
                </div>
                <div class="admin-card">
                    <div class="admin-card-head"><h2>Покупатель и доставка</h2></div>
                    <dl class="admin-dl">
                        <div><dt>Покупатель</dt><dd>${esc(o.customerName)}</dd></div>
                        <div><dt>Телефон</dt><dd><a class="admin-link" href="${telHref(o.phone)}">${esc(o.phone)}</a></dd></div>
                        ${o.email ? `<div><dt>E-mail</dt><dd><a class="admin-link" href="mailto:${esc(o.email)}">${esc(o.email)}</a></dd></div>` : ''}
                        <div><dt>Способ получения</dt><dd>${esc(o.deliveryTitle)}${o.deliveryEta ? ` <span class="muted">· ${esc(o.deliveryEta)}</span>` : ''}</dd></div>
                        ${o.city ? `<div><dt>Город</dt><dd>${esc(o.city)}</dd></div>` : ''}
                        ${o.address ? `<div><dt>Адрес</dt><dd>${esc(o.address)}</dd></div>` : ''}
                        <div><dt>Оплата</dt><dd>${esc(o.paymentTitle)}</dd></div>
                        ${o.comment ? `<div><dt>Комментарий</dt><dd class="order-comment">${esc(o.comment)}</dd></div>` : ''}
                    </dl>
                </div>
            </div>
            <div>
                <div class="admin-card">
                    <div class="admin-card-head"><h2>Статус заказа</h2>${orderStatusBadge(o.status)}</div>
                    <label class="form-label" for="orderStatusSelect">Новый статус</label>
                    <div class="order-status-control">
                        <select class="form-select" id="orderStatusSelect">${statusOptions}</select>
                        <button class="btn-admin btn-admin--primary" type="button" id="orderStatusApply">Применить</button>
                    </div>
                    ${next ? `<button class="btn-admin order-next-btn" type="button" id="orderStatusNext">Следующий шаг: ${esc(nextLabel)} →</button>` : ''}
                    ${o.status !== 'CANCELLED' && o.status !== 'COMPLETED' ? `<button class="btn-admin btn-admin--danger order-next-btn" type="button" id="orderStatusCancel">Отменить заказ</button>` : ''}
                    <p class="summary-note mt-3">Статус сразу обновится на странице «Заказ оформлен» в этом браузере, в списке заказов и в счётчиках панели.</p>
                </div>
                <div class="admin-card">
                    <div class="admin-card-head"><h2>История статусов</h2></div>
                    <ul class="order-history">${history}</ul>
                </div>
                <div class="admin-card admin-order-meta">
                    <div><span class="muted">Номер</span><strong>${esc(o.number)}</strong></div>
                    <div><span class="muted">Создан</span><strong>${formatDateTime(o.createdAt)}</strong></div>
                    <div><span class="muted">Обновлён</span><strong>${formatDateTime(o.updatedAt)}</strong></div>
                </div>
            </div>
        </div>`;

        return {
            html: adminShell('orders', {
                crumb: '<a href="#/admin/orders">Продажи</a> / Заказ',
                title: 'Заказ ' + o.number,
                actions: `<a class="btn-admin" href="#/admin/orders">← Все заказы</a>`,
                content: content
            }),
            title: 'Заказ ' + o.number, bodyClass: 'admin-mode admin-body',
            after: () => initAdminOrderDetail(o.number)
        };
    }
    function initAdminOrderDetail(number) {
        const select = $('#orderStatusSelect');
        const apply = $('#orderStatusApply');
        const nextBtn = $('#orderStatusNext');
        const cancelBtn = $('#orderStatusCancel');
        if (!select && !nextBtn && !cancelBtn) return;
        const setStatus = (code, opts) => {
            const o = findOrder(number);
            if (!o) return;
            if (!ORDER_STATUS_MAP[code] || o.status === code) { if (opts && opts.silentSame) toast('Этот статус уже установлен'); return; }
            if (code === 'CANCELLED' && !(opts && opts.confirmed)) {
                if (!window.confirm('Отменить заказ ' + o.number + '? Покупатель увидит статус «Отменён».')) return;
            }
            const now = new Date().toISOString();
            o.status = code;
            o.updatedAt = now;
            o.history.push({ status: code, at: now });
            saveOrders();
            toast('Статус заказа ' + o.number + ': ' + ORDER_STATUS_MAP[code].label);
            rerenderAdmin(true);
        };
        if (apply && select) apply.addEventListener('click', () => setStatus(select.value, { silentSame: true }));
        if (select) select.addEventListener('change', () => { if (apply) apply.classList.add('is-pulsing'); setTimeout(() => apply && apply.classList.remove('is-pulsing'), 600); });
        if (nextBtn) nextBtn.addEventListener('click', () => {
            const o = findOrder(number);
            const n = o ? nextOrderStatus(o.status) : null;
            if (n) setStatus(n);
        });
        if (cancelBtn) cancelBtn.addEventListener('click', () => setStatus('CANCELLED'));
    }

    /* ---------- Заявки на расчёт ---------- */
    function adminPageQuotes(params) {
        const statusFilter = params.get('status') || '';
        const q = (params.get('q') || '').trim();
        const list = QUOTES.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        const countBy = (code) => QUOTES.filter((x) => x.status === code).length;
        const chips = [`<a class="chip${!statusFilter ? ' is-active' : ''}" href="#/admin/quotes">Все <b>${QUOTES.length}</b></a>`]
            .concat(QUOTE_STATUSES.map((s) => `<a class="chip${statusFilter === s.code ? ' is-active' : ''}" href="#/admin/quotes?status=${s.code}">${esc(s.label)} <b>${countBy(s.code)}</b></a>`)).join('');

        const rows = list.map((x) => {
            const hay = [String(x.id), x.customerName, x.phone, x.productName, x.comment || ''].join(' ').toLowerCase();
            const productLink = x.productId && anyProductById(x.productId)
                ? `<a class="admin-link" href="#/admin/products/${x.productId}">${esc(x.productName)}</a>`
                : esc(x.productName);
            const options = QUOTE_STATUSES.map((s) => `<option value="${s.code}" ${x.status === s.code ? 'selected' : ''}>${esc(s.label)}</option>`).join('');
            return `<tr data-qrow data-status="${esc(x.status)}" data-hay="${esc(hay)}" ${statusFilter && x.status !== statusFilter ? 'hidden' : ''}>
                <td><strong>№ ${x.id}</strong><div class="muted admin-sub">${formatDateTime(x.createdAt)}</div></td>
                <td>
                    <div class="fw-bold">${esc(x.customerName)}</div>
                    <div class="muted admin-sub"><a class="admin-link" href="${telHref(x.phone)}">${esc(x.phone)}</a></div>
                </td>
                <td>
                    <div>${productLink}</div>
                    <div class="muted admin-sub">${x.quantity} шт.</div>
                </td>
                <td class="admin-quote-comment">${x.comment ? esc(x.comment) : '<span class="muted">Без комментария</span>'}</td>
                <td>
                    <div class="quote-status-cell">
                        <select class="form-select form-select-sm" data-quote-status="${x.id}" aria-label="Статус заявки № ${x.id}">${options}</select>
                        <span class="quote-status-badge">${quoteStatusBadge(x.status)}</span>
                    </div>
                </td>
            </tr>`;
        }).join('');

        const content = `
        <div class="admin-filters">${chips}</div>
        <div class="admin-card">
            <div class="admin-toolbar">
                <div class="admin-search">
                    <svg class="admin-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
                    <input class="form-control" type="search" id="adminQuoteSearch" value="${esc(q)}" placeholder="Поиск: клиент, телефон, товар, комментарий…" aria-label="Поиск по заявкам">
                </div>
                <span class="admin-found">Показано: <b id="adminQuotesShown">${list.filter((x) => !statusFilter || x.status === statusFilter).length}</b> из ${list.length}</span>
            </div>
            <div class="table-wrap">
                <table class="admin-table" id="adminQuotesTable" data-status="${esc(statusFilter)}">
                    <thead><tr><th>Заявка</th><th>Клиент</th><th>Товар</th><th>Комментарий</th><th>Статус</th></tr></thead>
                    <tbody>
                        ${rows || '<tr><td colspan="5"><div class="empty-admin">Заявок пока нет. Оставьте заявку на странице «Расчёт стоимости» — она появится здесь.</div></td></tr>'}
                        <tr id="adminQuotesEmpty" hidden><td colspan="5"><div class="empty-admin">Заявок с такими параметрами не найдено.</div></td></tr>
                    </tbody>
                </table>
            </div>
        </div>`;

        return {
            html: adminShell('quotes', {
                crumb: 'Продажи', title: 'Заявки на расчёт',
                actions: `<a class="btn-admin" href="#/admin/quotes?status=NEW">${adminIcon('quotes')} Новые (${countBy('NEW')})</a>`,
                content: content
            }),
            title: 'Заявки на расчёт', bodyClass: 'admin-mode admin-body', after: initAdminQuotes
        };
    }
    function initAdminQuotes() {
        const table = $('#adminQuotesTable');
        if (!table) return;
        const search = $('#adminQuoteSearch');
        const apply = () => {
            const q = String(search ? search.value : '').trim().toLowerCase();
            const st = table.dataset.status || '';
            let shown = 0;
            $$('[data-qrow]', table).forEach((row) => {
                const ok = (!st || row.dataset.status === st) && (!q || row.dataset.hay.indexOf(q) >= 0);
                row.hidden = !ok;
                if (ok) shown += 1;
            });
            const shownEl = $('#adminQuotesShown');
            if (shownEl) shownEl.textContent = String(shown);
            const empty = $('#adminQuotesEmpty');
            if (empty) empty.hidden = shown > 0 || !$('[data-qrow]', table);
        };
        if (search) search.addEventListener('input', apply);
        apply();
        table.addEventListener('change', (event) => {
            const sel = event.target.closest ? event.target.closest('[data-quote-status]') : null;
            if (!sel) return;
            const id = Number(sel.getAttribute('data-quote-status'));
            const quote = QUOTES.find((x) => x.id === id);
            if (!quote || !QUOTE_STATUS_MAP[sel.value]) return;
            quote.status = sel.value;
            saveQuotes();
            toast('Заявка № ' + id + ': ' + QUOTE_STATUS_MAP[sel.value].label);
            rerenderAdmin(true);
        });
    }

    /* ---------- Настройки и данные ---------- */
    function buildExportPayload() {
        return {
            app: 'autokemping-demo', version: 1, exportedAt: new Date().toISOString(),
            catalog: { version: 1, categories: CATEGORIES, products: PRODUCTS, updatedAt: catalogUpdatedAt },
            orders: ORDERS, quotes: QUOTES
        };
    }
    function adminPageSettings() {
        const bytes = adminStorageBytes();
        const available = adminStorageAvailable();
        const content = `
        <div class="admin-grid-2 admin-grid-2--settings">
            <div>
                <div class="admin-card">
                    <div class="admin-card-head"><h2>Экспорт и импорт данных</h2><span class="badge-soft">JSON</span></div>
                    <p class="admin-text">Выгрузите каталог, заказы и заявки в один JSON-файл, чтобы перенести демо на другой компьютер или сохранить как резервную копию. Импорт полностью заменяет текущие данные панели в этом браузере.</p>
                    <div class="admin-btn-row">
                        <button class="btn-admin btn-admin--primary" type="button" id="adminExportDownload">Скачать JSON</button>
                        <button class="btn-admin" type="button" id="adminExportFill">Показать JSON для копирования</button>
                    </div>
                    <textarea class="form-control admin-json" id="adminJsonBox" rows="7" spellcheck="false" placeholder="Здесь появится JSON для копирования или вставьте сюда JSON для импорта…" aria-label="JSON для экспорта и импорта"></textarea>
                    <div class="admin-btn-row">
                        <label class="btn-admin" for="adminImportFile">Выбрать файл .json<input type="file" id="adminImportFile" accept="application/json,.json" hidden></label>
                        <button class="btn-admin" type="button" id="adminImportApply">Импортировать из поля выше</button>
                    </div>
                    <div class="alert-x ${adminSettingsNotice ? (adminSettingsNotice.ok ? 'alert-x--ok' : 'alert-x--err') : ''}" id="adminImportResult" ${adminSettingsNotice ? '' : 'hidden'}>${adminSettingsNotice ? esc(adminSettingsNotice.text) : ''}</div>
                </div>
                <div class="admin-card">
                    <div class="admin-card-head"><h2>Сброс демо-данных</h2></div>
                    <p class="admin-text">Вернуть исходное состояние: 5 категорий, 12 товаров, 4 демо-заказа и 3 демо-заявки. Все изменения, сделанные в панели, будут потеряны.</p>
                    <div class="admin-btn-row">
                        <button class="btn-admin btn-admin--danger" type="button" id="adminResetAll">Сбросить всё к демо-данным</button>
                        <button class="btn-admin" type="button" id="adminResetCatalog">Только каталог</button>
                        <button class="btn-admin" type="button" id="adminResetSales">Только заказы и заявки</button>
                    </div>
                </div>
                <div class="admin-card admin-tip-card">
                    <h2>Что важно знать о демо-режиме</h2>
                    <ul class="admin-tip-list">
                        <li><strong>Данные локальные.</strong> Товары, категории, заказы и заявки хранятся в <code>localStorage</code> этого браузера. Другой посетитель GitHub Pages увидит исходный каталог, а его заказ не попадёт в вашу панель.</li>
                        <li><strong>Вход — условный.</strong> Логин и пароль проверяются в браузере, это не настоящая защита. Не используйте демо-пароль для реальных данных.</li>
                        <li><strong>Нужен общий доступ?</strong> Полная версия на Spring Boot хранит данные в PostgreSQL, поддерживает загрузку фото на сервер, Telegram-уведомления и настоящую авторизацию.</li>
                    </ul>
                </div>
            </div>
            <div>
                <div class="admin-card">
                    <div class="admin-card-head"><h2>Состояние хранилища</h2><span class="badge-soft ${available ? 'badge-stock' : 'badge-out'}">${available ? 'Работает' : 'Недоступно'}</span></div>
                    <dl class="admin-dl">
                        <div><dt>Товаров</dt><dd><strong>${PRODUCTS.length}</strong>${PRODUCTS.filter((p) => p.hidden).length ? ` <span class="muted">· скрыто: ${PRODUCTS.filter((p) => p.hidden).length}</span>` : ''}</dd></div>
                        <div><dt>Категорий</dt><dd><strong>${CATEGORIES.length}</strong></dd></div>
                        <div><dt>Заказов</dt><dd><strong>${ORDERS.length}</strong></dd></div>
                        <div><dt>Заявок</dt><dd><strong>${QUOTES.length}</strong></dd></div>
                        <div><dt>Занято в браузере</dt><dd><strong>${formatBytes(bytes)}</strong> <span class="muted">из ~5 МБ</span></dd></div>
                        <div><dt>Каталог изменён</dt><dd>${catalogUpdatedAt ? formatDateTime(catalogUpdatedAt) : 'исходные демо-данные'}</dd></div>
                    </dl>
                    ${!storageOk ? '<div class="alert-x alert-x--err mt-3">Браузер запретил запись в localStorage (например, приватный режим). Изменения будут жить только до перезагрузки страницы.</div>' : ''}
                </div>
                <div class="admin-card">
                    <div class="admin-card-head"><h2>Демо-доступ</h2></div>
                    <dl class="admin-dl">
                        <div><dt>Логин</dt><dd><code>admin</code></dd></div>
                        <div><dt>Пароль</dt><dd><code>admin123</code></dd></div>
                        <div><dt>Адрес панели</dt><dd><code>#/admin</code></dd></div>
                    </dl>
                    <p class="summary-note mt-3">Сессия хранится до закрытия вкладки. Кнопка «Выйти» — в нижней части бокового меню.</p>
                </div>
            </div>
        </div>`;

        return {
            html: adminShell('settings', {
                crumb: 'Система', title: 'Настройки и данные',
                actions: `<a class="btn-admin" href="#/" target="_blank" rel="noopener">${adminIcon('site')} Открыть сайт</a>`,
                content: content
            }),
            title: 'Настройки и данные', bodyClass: 'admin-mode admin-body', after: initAdminSettings
        };
    }
    function initAdminSettings() {
        const box = $('#adminJsonBox');
        const result = $('#adminImportResult');
        if (!box) return;
        adminSettingsNotice = null;
        const showResult = (ok, text) => {
            if (!result) return;
            result.hidden = false;
            result.className = 'alert-x ' + (ok ? 'alert-x--ok' : 'alert-x--err');
            result.textContent = text;
        };
        const dl = $('#adminExportDownload');
        if (dl) dl.addEventListener('click', () => {
            const payload = buildExportPayload();
            const text = JSON.stringify(payload, null, 2);
            box.value = text;
            try {
                const blob = new Blob([text], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'autokemping-demo-' + dateInputValue(new Date().toISOString()) + '.json';
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 2000);
                showResult(true, 'Файл autokemping-demo-' + dateInputValue(new Date().toISOString()) + '.json сохранён. Если браузер заблокировал скачивание — скопируйте JSON из поля выше.');
            } catch (e) {
                showResult(true, 'Скачивание недоступно в этом окружении — JSON показан в поле выше, скопируйте его вручную.');
            }
            toast('Экспорт готов: ' + PRODUCTS.length + ' ' + plural(PRODUCTS.length, 'товар', 'товара', 'товаров') + ', ' + ORDERS.length + ' ' + plural(ORDERS.length, 'заказ', 'заказа', 'заказов') + ', ' + QUOTES.length + ' ' + plural(QUOTES.length, 'заявка', 'заявки', 'заявок'));
        });
        const fill = $('#adminExportFill');
        if (fill) fill.addEventListener('click', () => {
            box.value = JSON.stringify(buildExportPayload(), null, 2);
            box.focus(); box.select();
            showResult(true, 'JSON сформирован и выделен — скопируйте его (Ctrl+C).');
        });

        const importText = (raw) => {
            let parsed;
            try { parsed = JSON.parse(String(raw || '')); }
            catch (e) { showResult(false, 'Не удалось разобрать JSON: ' + (e && e.message ? e.message : 'синтаксическая ошибка') + '. Проверьте, что вставлен полный текст файла.'); toast('Импорт не выполнен: ошибка в JSON', 'err'); return; }
            const catalogRaw = parsed && parsed.catalog && typeof parsed.catalog === 'object' ? parsed.catalog : parsed;
            const catalog = normalizeCatalog(catalogRaw);
            if (!catalog || (!catalog.categories.length && !catalog.products.length)) {
                showResult(false, 'В файле не найден каталог: ожидаются массивы categories и products. Импорт отменён, текущие данные не изменены.');
                toast('Импорт не выполнен: неверный формат', 'err');
                return;
            }
            const orphan = catalog.products.filter((p) => p.category && !catalog.categories.some((c) => c.slug === p.category)).length;
            CATEGORIES = catalog.categories;
            PRODUCTS = catalog.products;
            catalogUpdatedAt = new Date().toISOString();
            let importedOrders = null;
            let importedQuotes = null;
            if (Array.isArray(parsed.orders)) {
                importedOrders = parsed.orders.map(normalizeOrder).filter(Boolean);
                const seen = {};
                importedOrders = importedOrders.filter((o) => (seen[o.number] ? false : (seen[o.number] = true)));
                ORDERS = importedOrders;
                saveOrders();
            }
            if (Array.isArray(parsed.quotes)) {
                importedQuotes = parsed.quotes.map(normalizeQuote).filter(Boolean);
                const seenIds = {};
                importedQuotes = importedQuotes.filter((q) => (seenIds[q.id] ? false : (seenIds[q.id] = true)));
                QUOTES = importedQuotes;
                saveQuotes();
            }
            saveCatalog();
            clearLastOrder();
            adminSettingsNotice = { ok: true, text: 'Импорт выполнен: ' + PRODUCTS.length + ' ' + plural(PRODUCTS.length, 'товар', 'товара', 'товаров') + ', ' + CATEGORIES.length + ' ' + plural(CATEGORIES.length, 'категория', 'категории', 'категорий') +
                (importedOrders ? ', ' + ORDERS.length + ' ' + plural(ORDERS.length, 'заказ', 'заказа', 'заказов') : '') + (importedQuotes ? ', ' + QUOTES.length + ' ' + plural(QUOTES.length, 'заявка', 'заявки', 'заявок') : '') + '.' +
                (orphan ? ' Внимание: у ' + orphan + ' ' + plural(orphan, 'товара', 'товаров', 'товаров') + ' категория отсутствует в списке категорий — они будут видны в каталоге с пометкой «Без категории».' : '') };
            toast('Данные импортированы');
            rerenderAdmin(true);
        };
        const applyBtn = $('#adminImportApply');
        if (applyBtn) applyBtn.addEventListener('click', () => importText(box.value));
        const fileInput = $('#adminImportFile');
        if (fileInput) fileInput.addEventListener('change', () => {
            const file = fileInput.files && fileInput.files[0];
            if (!file) return;
            if (file.size > 5 * 1024 * 1024) { showResult(false, 'Файл больше 5 МБ — это не похоже на экспорт демо-данных.'); fileInput.value = ''; return; }
            const reader = new FileReader();
            reader.onload = () => { box.value = String(reader.result || ''); importText(box.value); };
            reader.onerror = () => showResult(false, 'Не удалось прочитать файл.');
            reader.readAsText(file);
            fileInput.value = '';
        });

        const resetAll = $('#adminResetAll');
        if (resetAll) resetAll.addEventListener('click', () => {
            if (!window.confirm('Сбросить ВСЁ к демо-данным? Каталог, заказы, заявки, корзина и последний заказ будут заменены исходными.')) return;
            resetCatalogToSeed();
            ORDERS = seedOrders(); saveOrders();
            QUOTES = seedQuotes(); saveQuotes();
            clearCart(); clearLastOrder();
            toast('Демо-данные восстановлены');
            rerenderAdmin(true);
        });
        const resetCatalog = $('#adminResetCatalog');
        if (resetCatalog) resetCatalog.addEventListener('click', () => {
            if (!window.confirm('Сбросить только каталог (товары и категории) к исходным 12 товарам и 5 категориям? Заказы и заявки останутся.')) return;
            resetCatalogToSeed();
            toast('Каталог восстановлен к демо-данным');
            rerenderAdmin(true);
        });
        const resetSales = $('#adminResetSales');
        if (resetSales) resetSales.addEventListener('click', () => {
            if (!window.confirm('Сбросить только заказы и заявки к демо-набору? Каталог останется без изменений.')) return;
            ORDERS = seedOrders(); saveOrders();
            QUOTES = seedQuotes(); saveQuotes();
            clearLastOrder();
            toast('Заказы и заявки восстановлены к демо-набору');
            rerenderAdmin(true);
        });
    }

    /* ============================================================
       Маршрутизация по hash (#/catalog, #/product/slug, ...)
       ============================================================ */
    /* Ссылки в футере на категории тоже следуют за каталогом из панели */
    function syncFooterCategories() {
        const col = $$('.site-footer .footer-col').find((c) => { const h = c.querySelector('h4'); return h && h.textContent.trim() === 'Каталог'; });
        if (!col) return;
        const links = CATEGORIES.slice(0, 6).map((c) => `<a href="#/catalog?category=${encodeURIComponent(c.slug)}">${esc(c.name)}</a>`).join('');
        col.innerHTML = '<h4>Каталог</h4>' + (links || '<a href="#/catalog">Весь каталог</a>');
    }

    let lastRenderedPath = '';

    function router() {
        if (typeof window.__ctorDispose === 'function') {
            try { window.__ctorDispose(); } catch (e) { /* ignore */ }
        }
        const raw = location.hash.replace(/^#/, '') || '/';
        const qi = raw.indexOf('?');
        const path = qi >= 0 ? raw.slice(0, qi) : raw;
        const params = new URLSearchParams(qi >= 0 ? raw.slice(qi + 1) : '');
        const pathChanged = lastRenderedPath !== path;
        lastRenderedPath = path;

        let html = '';
        let title = 'Автокемпинг';
        let nav = '';
        let after = null;
        let bodyClass = '';

        if (path === '/' || path === '') {
            html = homeHtml(); title = 'Главная'; nav = 'home';
            after = () => initCartForms(app);
        } else if (path === '/catalog') {
            const r = pageCatalog(params);
            html = r.html; title = r.title; nav = 'catalog';
            after = () => initCatalog(r.state);
        } else if (path.indexOf('/product/') === 0) {
            const slug = decodeURIComponent(path.slice('/product/'.length));
            const r = pageProduct(slug);
            html = r.html; title = r.title; nav = 'catalog'; after = r.after || null;
        } else if (path === '/cart') {
            html = pageCart(); title = 'Корзина';
        } else if (path === '/checkout') {
            if (!cartSummary().lines.length) { location.replace('#/cart'); return; }
            html = pageCheckout(); title = 'Оформление заказа'; after = initCheckout;
        } else if (path === '/order-success') {
            const r = pageOrderSuccess();
            html = r.html; title = r.title;
        } else if (path === '/quote') {
            html = tpl('tpl-quote'); title = 'Заявка на расчёт'; nav = 'quote';
            after = () => initQuote(params);
        } else if (path === '/delivery') {
            html = tpl('tpl-delivery'); title = 'Доставка и оплата'; nav = 'delivery';
        } else if (path === '/contacts') {
            html = tpl('tpl-contacts'); title = 'Контакты'; nav = 'contacts';
        } else if (path === '/constructor') {
            html = constructorHtml(); title = '3D-конфигуратор'; nav = 'constructor';
            after = () => { initConstructor(); };
        } else if (path === '/admin' || path === '/admin/' || path === '/admin/login') {
            if (adminSessionActive()) {
                const r = adminPageDashboard();
                html = r.html; title = r.title; bodyClass = r.bodyClass || 'admin-mode admin-body'; after = r.after || null;
            } else {
                html = pageAdminLogin(); title = 'Вход в панель управления'; bodyClass = 'admin-mode admin-body'; after = initAdminLogin;
            }
        } else if (path.indexOf('/admin/') === 0) {
            if (!adminSessionActive()) {
                pendingAdminHash = location.hash;
                html = pageAdminLogin(); title = 'Вход в панель управления'; bodyClass = 'admin-mode admin-body'; after = initAdminLogin;
            } else {
                const segs = path.slice('/admin/'.length).split('/').filter(Boolean).map((s) => { try { return decodeURIComponent(s); } catch (e) { return s; } });
                let r;
                if (segs[0] === 'products') r = segs.length === 1 ? adminPageProducts(params) : adminPageProductForm(segs[1]);
                else if (segs[0] === 'categories') r = adminPageCategories();
                else if (segs[0] === 'orders') r = segs.length === 1 ? adminPageOrders(params) : adminPageOrderDetail(segs[1]);
                else if (segs[0] === 'quotes') r = adminPageQuotes(params);
                else if (segs[0] === 'settings') r = adminPageSettings();
                else r = {
                    html: adminShell('dashboard', { crumb: 'Панель управления', title: 'Раздел не найден', actions: '<a class="btn-admin" href="#/admin">← В обзор</a>', content: '<div class="admin-card"><div class="empty-admin">Такого раздела в демо-панели нет. <a class="admin-link" href="#/admin">Вернуться в обзор</a></div></div>' }),
                    title: 'Раздел не найден', bodyClass: 'admin-mode admin-body'
                };
                html = r.html; title = r.title; bodyClass = r.bodyClass || 'admin-mode admin-body'; after = r.after || null;
            }
        } else {
            html = page404(); title = 'Страница не найдена';
        }

        app.innerHTML = html;
        document.title = title + ' — Автокемпинг';
        document.body.classList.toggle('admin-mode', !!bodyClass);
        document.body.classList.toggle('admin-body', !!bodyClass);
        syncFooterCategories();
        setActiveNav(nav, path);
        document.body.classList.remove('nav-open');
        const toggle = $('[data-nav-toggle]');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
        hideQuickSearch();
        const keepY = window.__keepScrollY;
        window.__keepScrollY = null;
        // Мгновенный сброс скролла при смене страницы (плавность даёт анимация входа #app)
        const rootEl = document.documentElement;
        const prevBehavior = rootEl.style.scrollBehavior;
        rootEl.style.scrollBehavior = 'auto';
        window.scrollTo(0, typeof keepY === 'number' ? keepY : 0);
        rootEl.style.scrollBehavior = prevBehavior;
        if (pathChanged && !bodyClass) {
            app.classList.remove('page-enter');
            void app.offsetWidth;
            app.classList.add('page-enter');
        } else if (bodyClass) {
            app.classList.remove('page-enter');
        }
        updateCartBadge(false);
        if (after) {
            try { after(); } catch (e) { console.error(e); }
        }
        initReveal();
    }

    /* Выход из демо-панели — делегированный обработчик для всех страниц админки */
    document.addEventListener('click', (event) => {
        const btn = event.target && event.target.closest ? event.target.closest('[data-admin-logout]') : null;
        if (!btn) return;
        event.preventDefault();
        setAdminSession(false);
        pendingAdminHash = null;
        toast('Вы вышли из демо-панели');
        if (location.hash === '#/admin' || location.hash === '') router();
        else location.hash = '#/admin';
    });

    /* ============================================================
       Делегированные обработчики корзины (работают на страницах /cart и /checkout)
       ============================================================ */
    app.addEventListener('click', (event) => {
        const target = event.target.closest ? event.target.closest('[data-cart-dec],[data-cart-inc],[data-cart-remove],[data-cart-clear]') : null;
        if (!target) return;
        const raw = location.hash.replace(/^#/, '') || '/';
        const path = raw.split('?')[0];
        if (target.hasAttribute('data-cart-clear')) {
            if (!window.confirm('Очистить корзину полностью?')) return;
            clearCart();
            toast('Корзина очищена');
            router();
            return;
        }
        const id = Number(target.getAttribute('data-cart-dec') || target.getAttribute('data-cart-inc') || target.getAttribute('data-cart-remove'));
        const line = cartLines().find((l) => l.id === id);
        if (target.hasAttribute('data-cart-remove')) {
            removeFromCart(id);
            toast('Товар удалён из корзины');
        } else if (line) {
            setCartQty(id, line.qty + (target.hasAttribute('data-cart-inc') ? 1 : -1));
        }
        if (path === '/cart' || path === '/checkout') router();
    });

    app.addEventListener('change', (event) => {
        const input = event.target && event.target.closest ? event.target.closest('[data-cart-qty]') : null;
        if (!input) return;
        const id = Number(input.getAttribute('data-cart-qty'));
        setCartQty(id, input.value);
        router();
    });

    /* ============================================================
       Старт
       ============================================================ */
    window.shopToast = toast;
    window.AK_DEMO = {
        addToCart: function (productId, quantity) { return addToCart(productId, quantity); },
        cart: function () { return cartSummary(); },
        clearCart: clearCart,
        storageOk: function () { return storageOk; }
    };

    loadCatalog();
    loadOrders();
    loadQuotes();
    initNav();
    initSearch();
    initChrome();
    initSnow();
    updateCartBadge(false);
    if (!location.hash) location.replace('#/');
    window.addEventListener('hashchange', router);
    router();
})();
