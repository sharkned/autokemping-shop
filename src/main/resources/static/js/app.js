(function () {
    'use strict';

    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

    const money = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
    const rub = (value) => money.format(Number(value) || 0) + ' ₽';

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
    function initNav() {
        const toggle = $('[data-nav-toggle]');
        if (!toggle) return;
        toggle.addEventListener('click', () => {
            const open = document.body.classList.toggle('nav-open');
            toggle.setAttribute('aria-expanded', String(open));
        });
        $$('#mainNav a').forEach((link) => link.addEventListener('click', () => {
            document.body.classList.remove('nav-open');
            toggle.setAttribute('aria-expanded', 'false');
        }));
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
            if (totalEl) totalEl.textContent = rub(subtotal + delivery);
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
