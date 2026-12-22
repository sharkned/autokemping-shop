import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SINGLE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SINGLE, '..', '..');
const OUT = path.join(ROOT, 'autokemping-site.html');

function must(cond, msg) { if (!cond) throw new Error('BUILD FAILED: ' + msg); }
function read(p) { return fs.readFileSync(p, 'utf8'); }

/* ---------- 1. Исходники ---------- */
const shell = read(path.join(SINGLE, 'shell.html'));
const bootstrapCss = read(path.join(SINGLE, 'bootstrap.min.css'));
const appCss = read(path.join(ROOT, 'src/main/resources/static/css/app.css'));
const adminCss = read(path.join(ROOT, 'src/main/resources/static/css/admin.css'));
const demoCss = read(path.join(SINGLE, 'demo.css'));
const appJs = read(path.join(SINGLE, 'app-single.js'));
let ctor = read(path.join(ROOT, 'src/main/resources/static/js/constructor.js'));
const three = fs.readFileSync(path.join(ROOT, 'src/main/resources/static/js/vendor/three.module.min.js'));

must(!/<\/script/i.test(appJs), 'app-single.js contains </script');
must(!/<\/script/i.test(ctor), 'constructor.js contains </script');
must(!/<\/style/i.test(bootstrapCss) && !/<\/style/i.test(appCss) && !/<\/style/i.test(adminCss) && !/<\/style/i.test(demoCss), 'css contains </style');
must(!/<\/script/i.test(bootstrapCss) && !/<\/script/i.test(appCss) && !/<\/script/i.test(adminCss) && !/<\/script/i.test(demoCss), 'css contains </script');

/* ---------- 2. Подготовка захваченных <main> ---------- */
function prepareMain(name) {
    let html = read(path.join(SINGLE, 'captured', name + '.html'));
    const before = html;
    /* CSRF-скрытые поля сервера в демо-файле не нужны */
    html = html.replace(/<input[^>]*name="_csrf"[^>]*>/g, '');
    /* Внутренние ссылки -> hash-маршруты */
    html = html.replace(/(href|action)="\/(?!#)([^"]*)"/g, (m, attr, rest) => attr + '="#/' + rest + '"');
    /* <main> -> <div>, чтобы не было вложенного <main> */
    html = html.replace(/^<main([^>]*)>/i, '<div$1>');
    html = html.replace(/<\/main>\s*$/i, '</div>');
    must(html !== before || name === 'x', 'prepareMain no-op ' + name);
    must(!/name="_csrf"/.test(html), 'csrf left in ' + name);
    must(!/(href|action)="\/(?!#)/.test(html), 'absolute link left in ' + name + ': ' + (html.match(/(href|action)="\/(?!#)[^"]*"/) || [])[0]);
    must(/^<div/.test(html) && /<\/div>\s*$/.test(html), 'main wrapper not converted in ' + name);
    return html.trim();
}

const templates = {
    home: prepareMain('home'),
    constructor: prepareMain('constructor'),
    delivery: prepareMain('delivery'),
    contacts: prepareMain('contacts'),
    quote: prepareMain('quote')
};

/* ---------- 3. Патчи модуля конструктора для автономного файла ---------- */
const shim = `/* Демо-режим одного HTML-файла: добавление в корзину хранится в localStorage браузера. */
const fetch = async (url, options) => {
  if (url === '/api/cart/items' && options && String(options.method || '').toUpperCase() === 'POST') {
    const body = JSON.parse(options.body || '{}');
    const res = window.AK_DEMO.addToCart(body.productId, body.quantity || 1);
    return { ok: true, status: 200, json: async () => res };
  }
  return window.fetch(url, options);
};
`;
ctor = shim + '\n' + ctor;

must(ctor.includes("await import('./vendor/three.module.min.js')"), 'three import not found');
ctor = ctor.replace("await import('./vendor/three.module.min.js')", 'await import(window.__THREE_URL__)');

must(ctor.includes("link.href = '/cart';"), 'cart link not found');
ctor = ctor.replace("link.href = '/cart';", "link.href = '#/cart';");

const roOld = 'if (window.ResizeObserver) new ResizeObserver(resizeScene).observe(stageEl);';
must(ctor.includes(roOld), 'ResizeObserver line not found');
ctor = ctor.replace(roOld, 'let ro = null;\n  if (window.ResizeObserver) { ro = new ResizeObserver(resizeScene); ro.observe(stageEl); }');

const loopOld = 'renderer.setAnimationLoop(renderFrame);';
must(ctor.includes(loopOld), 'setAnimationLoop not found');
ctor = ctor.replace(loopOld, `renderer.setAnimationLoop(renderFrame);
  window.__ctorDispose = () => {
    try {
      renderer.setAnimationLoop(null);
      window.removeEventListener('resize', resizeScene);
      if (ro) ro.disconnect();
      renderer.dispose();
    } catch (e) { /* сцена уже недоступна */ }
    sceneReady = false;
    window.__ctorDispose = null;
  };`);

/* ---------- 4. Сборка HTML ---------- */
let html = shell;
const put = (marker, value) => {
    must(html.includes(marker), 'marker not found: ' + marker);
    html = html.replace(marker, () => value);
};

put('%%BOOTSTRAP_CSS%%', bootstrapCss);
put('%%APP_CSS%%', appCss);
put('%%ADMIN_CSS%%', adminCss);
put('%%DEMO_CSS%%', demoCss);
put('%%TPL_HOME%%', templates.home);
put('%%TPL_CONSTRUCTOR%%', templates.constructor);
put('%%TPL_DELIVERY%%', templates.delivery);
put('%%TPL_CONTACTS%%', templates.contacts);
put('%%TPL_QUOTE%%', templates.quote);
put('%%APP_JS%%', appJs);

/* ---------- 5. Картинки -> data:URI (до вставки Three.js и модуля конструктора) ---------- */
const imgDir = path.join(ROOT, 'src/main/resources/static/img');
let imgCount = 0;
for (const file of fs.readdirSync(imgDir)) {
    const buf = fs.readFileSync(path.join(imgDir, file));
    const ext = path.extname(file).toLowerCase();
    const mime = ext === '.svg' ? 'image/svg+xml' : ext === '.png' ? 'image/png' : ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : 'application/octet-stream';
    const uri = 'data:' + mime + ';base64,' + buf.toString('base64');
    const needle = '/img/' + file;
    const parts = html.split(needle);
    if (parts.length > 1) {
        imgCount += parts.length - 1;
        html = parts.join(uri);
    }
}
const leftoverImg = html.match(/\/img\/[A-Za-z0-9_.-]+/g);
must(!leftoverImg, 'unresolved image refs: ' + (leftoverImg || []).join(', '));

/* ---------- 6. Встроенные Three.js (base64) и модуль конструктора ---------- */
put('%%THREE_B64%%', three.toString('base64'));
put('%%CTOR_SRC%%', ctor);

must(!/%%[A-Z_]+%%/.test(html), 'unresolved marker: ' + (html.match(/%%[A-Z_]+%%/) || [])[0]);
must(!/name="_csrf"/.test(html), 'csrf in final html');

fs.writeFileSync(OUT, html, 'utf8');
const size = fs.statSync(OUT).size;
console.log('OK', OUT);
console.log('bytes', size, '(' + (size / 1024 / 1024).toFixed(2) + ' MB)');
console.log('images inlined', imgCount);
console.log('templates', Object.entries(templates).map(([k, v]) => k + ':' + v.length).join(' '));
console.log('three b64 len', three.toString('base64').length, 'ctor len', ctor.length);
