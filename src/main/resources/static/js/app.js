(function () {
    'use strict';

    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

    const money = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
    const rub = (value) => money.format(Number(value) || 0) + ' ₽';
    /* Итог заказа на витрине — «от N ₽»: точную стоимость менеджер подтверждает при заказе. */
    const rubFrom = (value) => 'от ' + rub(value);

    /* ---------- CSRF ---------- */
    function cookie(name) {
        const match = document.cookie.match(new RegExp('(?:^|; )' + name.replace(/([.*+?^${}()|[\]\\])/g, '\\$1') + '=([^;]*)'));
        return match ? decodeURIComponent(match[1]) : null;
    }

    function csrfHeaders() {
        const headers = { 'Accept': 'application/json' };
        const headerName = ($('meta[name="csrf-header"]') || {}).content || 'X-XSRF-TOKEN';
        const token = cookie('XSRF-TOKEN') || ($('meta[name="csrf"]') || {}).content;
        if (token) {
            headers[headerName] = token;
            headers['X-XSRF-TOKEN'] = token;
        }
        return headers;
    }

    async function api(url, options = {}) {
        const opts = Object.assign({ credentials: 'same-origin' }, options);
        opts.headers = Object.assign({}, csrfHeaders(), opts.headers || {});
        if (opts.body && typeof opts.body !== 'string') {
            opts.headers['Content-Type'] = 'application/json';
            opts.body = JSON.stringify(opts.body);
        }
        const response = await fetch(url, opts);
        let data = null;
        try { data = await response.json(); } catch (e) { /* пустой ответ */ }
        if (!response.ok) {
            const message = (data && (data.error || data.message)) || 'Не удалось выполнить запрос';
            throw new Error(message);
        }
        return data;
    }

    /* ---------- Уведомления ---------- */
    function toast(message, type = 'ok') {
        const stack = $('#toastStack');
        if (!stack) return;
        const item = document.createElement('div');
        item.className = 'toast-item ' + (type === 'err' ? 'toast-err' : 'toast-ok');
        item.textContent = message;
        stack.appendChild(item);
        setTimeout(() => {
            item.classList.add('is-hiding');
            setTimeout(() => item.remove(), 260);
        }, 4200);
    }

    function initToasts() {
        $$('#toastStack .toast-item').forEach((item) => {
            setTimeout(() => {
                item.classList.add('is-hiding');
                setTimeout(() => item.remove(), 260);
            }, 4600);
        });
    }

    /* ---------- Меню ---------- */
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
        $$('#mainNav a').forEach((link) => link.addEventListener('click', () => {
            document.body.classList.remove('nav-open');
            toggle.setAttribute('aria-expanded', 'false');
        }));
    }

    /* ---------- Быстрый поиск в шапке ---------- */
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
        $$('[data-search-q]', panel).forEach((btn) => {
            btn.addEventListener('click', () => {
                input.value = btn.dataset.searchQ || '';
                form.submit();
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

    /* ---------- Шапка при скролле и кнопка «наверх» ---------- */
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

    /* ---------- Плавное появление блоков при прокрутке ---------- */
    const REVEAL_SELECTOR = '.section-head, .cat-card, .product-card, .feature, .info-card, .constructor-promo, .cta-band, ' +
        '.messenger-card, .map-card, .faq-item, .delivery-card, .contact-card, .quote-side > *, .product-extra > *';
    let revealObserver = null;

    function initReveal() {
        if (!document.body || document.body.classList.contains('admin-mode') || document.body.classList.contains('admin-body')) return;
        const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        if (reduce || !('IntersectionObserver' in window)) return;
        const root = document.querySelector('#app') || document.querySelector('main') || document;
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

    /* ---------- Новогодний снег: бесконечные маленькие снежинки ---------- */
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

    /* ---------- Счётчик корзины ---------- */
    function setCartCount(count) {
        $$('[data-cart-count]').forEach((el) => {
            el.textContent = String(count);
            el.classList.add('is-bumped');
            setTimeout(() => el.classList.remove('is-bumped'), 260);
        });
    }

    /* ---------- AJAX-добавление в корзину ---------- */
    function initCartForms() {
        $$('form[data-cart-form]').forEach((form) => {
            form.addEventListener('submit', async (event) => {
                event.preventDefault();
                const productId = Number(form.dataset.productId);
                const qtyInput = form.querySelector('input[name="quantity"]');
                const quantity = Math.max(1, Number(qtyInput ? qtyInput.value : 1) || 1);
                const button = form.querySelector('[type="submit"]');
                if (button) button.disabled = true;
                try {
                    const cart = await api('/api/cart/items', { method: 'POST', body: { productId, quantity } });
                    setCartCount(cart.units);
                    toast('Товар добавлен в корзину');
                    if (button && button.classList.contains('add-btn')) {
                        button.classList.add('is-done');
                        setTimeout(() => button.classList.remove('is-done'), 1400);
                    }
                } catch (error) {
                    toast(error.message, 'err');
                } finally {
                    if (button) button.disabled = false;
                }
            });
        });
    }

    /* ---------- Количество товара ---------- */
    function initQty() {
        $$('[data-qty]').forEach((control) => {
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

    /* ---------- Галерея товара ---------- */
    function initGallery() {
        const main = $('#productMainImage');
        if (!main) return;
        $$('[data-gallery-thumb]').forEach((thumb) => {
            thumb.addEventListener('click', () => {
                main.src = thumb.dataset.galleryThumb;
                $$('[data-gallery-thumb]').forEach((t) => t.classList.remove('is-active'));
                thumb.classList.add('is-active');
            });
        });
    }

    /* ---------- Оформление заказа: расчёт доставки ---------- */
    function initCheckout() {
        const form = $('[data-checkout-form]');
        if (!form) return;

        const subtotal = Number(form.dataset.subtotal) || 0;
        const weight = Number(form.dataset.weight) || 1;
        const cityInput = form.querySelector('[name="city"]');
        const deliveryEl = $('#summaryDelivery');
        const totalEl = $('#summaryTotal');
        let timer = null;

        const selectedProvider = () => {
            const checked = form.querySelector('input[name="deliveryProvider"]:checked');
            return checked ? checked.value : 'pickup';
        };

        const applyOptions = (options) => {
            const byId = {};
            options.forEach((o) => { byId[o.id] = o; });
            $$('[data-delivery-option]', form).forEach((card) => {
                const id = card.dataset.deliveryOption;
                const option = byId[id];
                if (!option) return;
                const input = card.querySelector('input');
                const priceEl = card.querySelector('.js-delivery-price');
                const etaEl = card.querySelector('.js-delivery-eta');
                if (option.available) {
                    input.disabled = false;
                    if (priceEl) priceEl.textContent = option.priceText;
                    if (priceEl) priceEl.classList.remove('is-unavailable');
                    if (etaEl) etaEl.textContent = option.eta || '';
                } else {
                    input.disabled = true;
                    if (priceEl) {
                        priceEl.textContent = option.message || 'Недоступно';
                        priceEl.classList.add('is-unavailable');
                    }
                    if (etaEl) etaEl.textContent = '';
                }
            });

            let current = selectedProvider();
            let currentInput = form.querySelector('input[name="deliveryProvider"][value="' + current + '"]');
            if (!currentInput || currentInput.disabled) {
                const fallback = form.querySelector('input[name="deliveryProvider"]:not(:disabled)');
                if (fallback) {
                    fallback.checked = true;
                    current = fallback.value;
                    currentInput = fallback;
                }
            }
            updateSummary(byId[current]);
        };

        const updateSummary = (option) => {
            let delivery = 0;
            let label = 'бесплатно';
            if (option && option.available) {
                delivery = Number(option.price) || 0;
                label = delivery > 0 ? rub(delivery) : 'бесплатно';
            }
            if (deliveryEl) deliveryEl.textContent = label;
            if (totalEl) totalEl.textContent = rubFrom(subtotal + delivery);
        };

        const refresh = async () => {
            const city = cityInput ? cityInput.value.trim() : '';
            try {
                const options = await api('/api/delivery/options?city=' + encodeURIComponent(city)
                    + '&subtotal=' + subtotal + '&weightKg=' + weight);
                applyOptions(options);
            } catch (e) {
                toast('Не удалось пересчитать доставку', 'err');
            }
        };

        form.addEventListener('change', (event) => {
            if (event.target.name === 'deliveryProvider') {
                refresh();
            }
        });
        if (cityInput) {
            cityInput.addEventListener('input', () => {
                clearTimeout(timer);
                timer = setTimeout(refresh, 450);
            });
        }
        refresh();
    }

    /* ---------- Форма заявки на расчёт ---------- */
    function initQuoteForm() {
        const select = $('[data-quote-select]');
        if (!select) return;
        const nameInput = $('#quoteProductName');
        const nameField = $('#quoteProductNameField');
        const sync = () => {
            const hasProduct = select.value !== '';
            if (nameInput) {
                nameInput.disabled = hasProduct;
                if (hasProduct) nameInput.value = '';
            }
            if (nameField) nameField.classList.toggle('d-none', hasProduct);
        };
        select.addEventListener('change', sync);
        sync();
    }

    /* ---------- Админка: превью изображения и подтверждение ---------- */
    function initAdmin() {
        const fileInput = $('[data-image-input]');
        const preview = $('[data-image-preview]');
        if (fileInput && preview) {
            fileInput.addEventListener('change', () => {
                const file = fileInput.files && fileInput.files[0];
                if (!file) return;
                preview.src = URL.createObjectURL(file);
                preview.classList.remove('d-none');
            });
        }
        $$('form[data-confirm]').forEach((form) => {
            form.addEventListener('submit', (event) => {
                if (!window.confirm(form.dataset.confirm)) {
                    event.preventDefault();
                }
            });
        });
    }

    /* ---------- Мобильные фильтры ---------- */
    function initFilters() {
        const toggle = $('[data-filter-toggle]');
        const card = $('#catalogFilters');
        if (!toggle || !card) return;
        toggle.addEventListener('click', () => card.classList.toggle('is-open'));
    }

    document.addEventListener('DOMContentLoaded', () => {
        initNav();
        initSearch();
        initChrome();
        initReveal();
        initSnow();
        initToasts();
        initCartForms();
        initQty();
        initGallery();
        initCheckout();
        initQuoteForm();
        initAdmin();
        initFilters();
    });

    window.shopToast = toast;
    window.shopRub = rub;
})();
