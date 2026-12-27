# Руководство по самостоятельному изменению кода

Проект специально устроен просто: **Spring Boot + Thymeleaf + обычные CSS/JS**, без
сборщиков фронтенда, без Lombok и без кодогенерации. Любой файл можно открыть в
IntelliJ IDEA, VS Code, Notepad++ или любом текстовом редакторе и изменить.

Ниже — карта «что где лежит» и типовые сценарии правок.

---

## 1. Запуск и проверка правок

| Команда | Что делает |
|---|---|
| `run-dev.bat` (Windows) | Собирает JAR (если его нет) и запускает сайт с H2, без установки PostgreSQL |
| `build.bat` (Windows) | Сборка `target/shop-1.0.0.jar` (JDK 21 и Maven берутся из `.tools`, если папка есть) |
| `mvn spring-boot:run -Dspring-boot.run.profiles=dev` | То же вручную (Linux/macOS/Windows с установленными JDK 21 и Maven) |
| `mvn spring-boot:run` | Запуск с PostgreSQL (`localhost:5432`, БД `autokemping`) |
| `mvn -DskipTests package` | Сборка `target/shop-1.0.0.jar` |
| `java -jar target/shop-1.0.0.jar --spring.profiles.active=dev` | Запуск собранного JAR с H2 |
| `docker compose up -d` | Поднять PostgreSQL 16 в Docker |
| `powershell -ExecutionPolicy Bypass -File scripts\verify\verify1.ps1` | Проверка витрины, корзины, заказа, заявки и API (нужен запущенный сайт) |
| `powershell -ExecutionPolicy Bypass -File scripts\verify\verify2.ps1` | Проверка админки (запускать после `verify1` на чистой базе) |
| `powershell -ExecutionPolicy Bypass -File scripts\verify\upload-test.ps1` | Проверка загрузки/отдачи/удаления фото товара |

> `build.bat` и `run-dev.bat` написаны латиницей намеренно: русские буквы в `.bat`-файлах
> ломают разбор команд в `cmd.exe`. Комментарии и подсказки в консоли — на английском.

После правки **Java-файла** перезапустите приложение (`Ctrl+C` и снова `run-dev.bat`).
Правки **HTML-шаблонов, CSS, JS** в dev-режиме подхватываются после обновления страницы
(браузер иногда кеширует CSS/JS — обновите с `Ctrl+F5`).

> **Один HTML-файл без сервера.** В корне проекта лежит `autokemping-site.html` — автономная
> демо-версия всего сайта (все страницы, каталог, корзина, оформление заказа, заявка на расчёт,
> 3D-конфигуратор и демо-панель администратора в одном файле). Он не требует Java, Maven и базы
> данных: достаточно открыть файл двойным кликом в браузере. Демо-админка открывается по ссылке
> «Панель администратора» в подвале или по `#/admin`, логин `admin`, пароль `admin123`.
> Это не исходники, а собранная копия для быстрого показа: корзина, заказы, заявки и правки
> каталога хранятся в `localStorage` браузера (`ak_demo_catalog_v1`, `ak_demo_orders_v1`,
> `ak_demo_quotes_v1`, `ak_demo_cart_v1`), вход в админку — демонстрационная заглушка
> (`sessionStorage`), данные не покидают браузер и не видны другим посетителям.
> Исходники однофайловой версии — в `scripts/single/` (`shell.html`, `app-single.js`, `demo.css`,
> `captured/*.html`, `build.mjs`); после правки пересоберите файл из корня проекта командой
> `node scripts/single/build.mjs` (он встроит CSS, JS, шаблоны, картинки и Three.js в
> `autokemping-site.html`; ручные правки самого HTML при следующей сборке затрутся).

---

## 2. Карта исходников

> Быстрый способ найти нужный файл: откройте в корне проекта `open-code.html` (или запустите `OPEN-CODE.bat`) — там поиск по всем исходникам, кнопки «VS Code» и копирование пути.

### Где менять внешний вид

| Что | Файл |
|---|---|
| Цвета, шрифты, радиусы, тени | `src/main/resources/static/css/app.css`, блок `:root` в начале файла |
| Стили компонентов витрины | `src/main/resources/static/css/app.css` (секции подписаны комментариями) |
| Стили админки | `src/main/resources/static/css/admin.css` |
| Скрипты (корзина AJAX, расчёт доставки, меню, тосты) | `src/main/resources/static/js/app.js` |
| Шапка, подвал, `<head>`, flash-уведомления | `templates/fragments/layout.html` |
| Карточка товара (используется на главной, в каталоге, в «похожих») | `templates/fragments/product.html` |
| Боковое меню и общие блоки админки | `templates/fragments/admin.html` |
| Изображения-заглушки товаров | `src/main/resources/static/img/*.svg` |
| Стили 3D-конфигуратора и промо-блока на главной | `src/main/resources/static/css/app.css`, раздел «3D-конфигуратор» в конце файла |
| Тёмно-зелёная «liquid glass» тема, стекло, снежинки | `src/main/resources/static/css/app.css` (блоки `:root`, «Новогодний снег», `@supports not (backdrop-filter)`), `static/js/app.js` (`initSnow`, `initSearch`, `initChrome`) |
| Плавность: вход страниц, появление блоков при прокрутке, hero | `src/main/resources/static/css/app.css` (блок «Плавность…», переменные `--ease-out` / `--ease-soft` / `--ease-spring`), `static/js/app.js` (`initReveal`), `scripts/single/app-single.js` (`initReveal`, класс `page-enter` в `router`) |
| Однофайловая версия: оболочка, демо-админка, сборка | `scripts/single/shell.html`, `scripts/single/demo.css`, `scripts/single/app-single.js`, `scripts/single/build.mjs` (пересборка: `node scripts/single/build.mjs` из корня проекта) |

**Смена цветовой схемы:** откройте `app.css`, измените значения переменных в начале файла:
`--bg` (фон `#04130E`), `--ink` (текст), `--forest` / `--forest-2` (хвойные тона), `--mint` / `--mint-2` / `--ember` (мятный акцент),
`--amber` (янтарный вторичный), `--sand`, а также группу `--glass-*` (фон, границы, размытие и тени стеклянных поверхностей).
`--paper` оставлен как псевдоним `--bg` для совместимости. Цвета SVG-иллюстраций меняются прямо в `static/img/*.svg`
(градиент `akbg`, штрихи `#8CF2CD`, янтарные акценты `#F6B26B`).

**Снежинки:** `initSnow()` в `static/js/app.js` (и его копия в `scripts/single/app-single.js`) создаёт `<canvas id="snowCanvas" class="snow-canvas">`,
плотность и скорость flakes задаются в `resize()` / `makeFlake()`. Чтобы отключить снег совсем, уберите вызов `initSnow()` или скройте `.snow-canvas` в CSS.
Снег оптимизирован: спрайты `dotSprite` / `starSprite` создаются один раз, кадры ограничены ~30 fps (`FRAME_MS`), canvas рисуется в DPR 1 (1 пиксель = 1 CSS-пиксель), 22–44 снежинки. Не возвращайте `stroke()` на каждый кадр и `dpr = 2` — это главный источник лагов на слабых GPU.

**Производительность (что не сломать при правках):**
- `backdrop-filter` оставлен только у `.site-header`, `.quick-search`, `.mobile-tabbar` и `.admin-side` (плюс fallback в `@supports not`). Новым карточкам, кнопкам и оверлеям blur не добавляйте: «стекло» рисуется полупрозрачными градиентами `--glass-*`. Особенно важно не вешать blur на элементы поверх 3D-сцены (`.stage-btn`, `.constructor-stage-badge`) — он пересчитывается каждый кадр.
- У `html` нет `background-attachment: fixed`, у `body::before` (аврора) нет `filter: blur()` — только `transform` в `@keyframes aurora`.
- 3D-конфигуратор (`constructor.js`): `renderFrame` рисует кадр только если изменилась камера, цвет, анимация снаряжения или пришёл `needsDraw` (его ставят `resizeScene` и `applySceneState`); при `IntersectionObserver` вне экрана рендер на паузе; `setPixelRatio` ≤ 1.5; тень 1024. При добавлении новой анимации в сцену не забывайте про `needsDraw = true` в `applySceneState`.
- Сборка `scripts/single/build.mjs` ищет точные строки `renderer.setAnimationLoop(renderFrame);` и `if (window.ResizeObserver) new ResizeObserver(resizeScene).observe(stageEl);` — не переформатируйте их.

**Цены «от … ₽»:** на витрине точных цен нет. Сервер: `Money.from(...)` и `Product.getPriceFromText()` в шаблонах (`fragments/product.html`, `product.html`, `constructor.html`, `quote.html`, `cart.html`, `checkout.html`, `order-success.html`); в JSON API и админке остаются точные `price` / `priceText`. Однофайловая версия: `rubFrom()` и флаг `PRICE_FROM = true` в `scripts/single/app-single.js` и `static/js/constructor.js` (`false` возвращает точные цены, старые цены и скидки). Захваченные шаблоны `scripts/single/captured/*.html` тоже содержат «от» — при новом захвате проверьте цены.

**Плавность:** скорость и стиль переходов задают переменные `--ease-out`, `--ease-soft`, `--ease-spring` в `:root` (`app.css`).
Какие блоки появляются при прокрутке, перечислено в `REVEAL_SELECTOR` в `initReveal()` (`app.js` и `app-single.js`);
длительность и сдвиг — в правиле `html.ak-reveal [data-reveal]`, задержка каскада — в `--reveal-delay` (шаг 60 мс).
В однофайловой версии смена страницы сопровождается анимацией `#app.page-enter` (класс добавляется в `router()` только при смене пути,
чтобы перерисовка корзины при изменении количества не мигала). При `prefers-reduced-motion: reduce` анимации и плавный скролл отключаются.

**Смена шрифтов:** подключение шрифтов — в `templates/fragments/layout.html` и
`templates/fragments/admin.html` (ссылки Google Fonts), имена — в `--font-body` и
`--font-display` в `app.css`.

### Где менять тексты и контакты

| Что | Файл |
|---|---|
| Телефон, e-mail, адрес, режим работы, ссылки WhatsApp / Telegram / MAX, карта | `src/main/resources/application.yml`, секция `app.contacts` |
| Тексты главной страницы | `templates/home.html` |
| Тексты страниц «Доставка», «Контакты», «Расчёт» | `templates/delivery.html`, `contacts.html`, `quote.html` |
| Заголовки/подписи каталога, корзины, оформления | `templates/catalog.html`, `cart.html`, `checkout.html` |
| Название магазина, слоган | `application.yml` (`brand`, `tagline`) и шаблоны |
| Стартовые категории и товары | `src/main/java/ru/autokemping/shop/config/DataSeeder.java` |

> Важно: `DataSeeder` заполняет базу **только если категорий ещё нет**. Чтобы изменить
> стартовый каталог, удалите файл базы (`data/autokemping.mv.db` для H2) и перезапустите
> приложение. Для работающего магазина ассортимент меняйте через админку.

### Где менять бизнес-логику

| Что | Класс |
|---|---|
| Оформление заказа, списание остатков, номер заказа | `service/OrderService.java` |
| Корзина (сессионная) и пересчёт | `service/Cart.java`, `service/CartService.java` |
| Каталог: поиск, фильтры, сортировки, CRUD товаров | `service/CatalogService.java`, `service/CatalogFilter.java` |
| Заявки на расчёт | `service/QuoteService.java` |
| Загрузка изображений товаров | `service/StorageService.java` |
| Telegram-уведомления | `service/TelegramNotificationService.java` |
| Формулы доставки | `service/delivery/*.java` |
| Способы оплаты | `service/payment/*.java` |
| Валидация форм | `web/dto/*.java` (аннотации `@NotBlank`, `@Size`, `@Min` и т.д.) |
| Статусы заказа/заявки/оплаты | `domain/OrderStatus.java`, `QuoteStatus.java`, `PaymentStatus.java` |
| Безопасность и доступ к `/admin/**` | `config/SecurityConfig.java` |

### 3D-конфигуратор: что где лежит

| Что менять | Где |
|---|---|
| Маршрут `/constructor` и то, какие товары каталога участвуют в комплекте | `web/ConstructorController.java` (сопоставление «опция → slug товара») |
| Названия, описания, цены и старые цены вариантов | `templates/constructor.html` — они выводятся из `Product` через Thymeleaf (`th:text`, `data-price`, `data-old-price`), поэтому меняйте цены в админке, а не в HTML |
| Формы кузова (габариты, колёса, крыша, стёкла) | `static/js/constructor.js`, объект `CAR_SPECS` (`suv`, `offroad`, `wagon`) |
| Цвета кузова | `static/js/constructor.js`, объект `PAINTS` + свотчи в `constructor.html` (`data-opt="color"`) |
| 3D-модели снаряжения | `static/js/constructor.js`: `buildRails`, `buildCrossbars`, `buildPlatform`, `buildTentSky`, `buildTentLite`, `buildAwningShadow`, `buildAwningQuick`, `buildKitchen`, `buildPower`, `buildFridge` |
| Анимации появления и высота установки | `updateEquipmentTransforms()` и `applySceneState()` в `constructor.js` |
| Логика комплекта: правило поперечин, скидка, подсказки, ссылка на заявку | `computeKit()`, `renderKit()`, `kitAsText()` в `constructor.js` |
| Камера, вращение, зум, автоповорот | `initControls()`, `renderFrame()` в `constructor.js` (объект `cam`) |
| Библиотека Three.js | `static/js/vendor/three.module.min.js` (r169, MIT); подключается динамически в `bootScene()` |

**Как добавить свой вариант снаряжения (например, вторую кухню):**
1. Создайте товар в админке и запомните его slug.
2. В `ConstructorController` добавьте `products.put("kitchen2", find("slug-товара"))`.
3. В `constructor.html` скопируйте блок `<label class="cfg-option">` с `data-opt="kitchen2"` и подставьте `products['kitchen2']` (цены и название подтянутся сами).
4. В `constructor.js` добавьте `'kitchen2'` в `EQUIP_KEYS`, при желании нарисуйте модель по образцу `buildKitchen` и учтите её в `updateEquipmentTransforms()`.

**Важно про 3D:** сцена процедурная — внешних моделей, текстур и интернета не требуется. Если браузер без WebGL или модуль Three.js не загрузился, `constructor.js` показывает заглушку, но расчёт комплекта, корзина и заявка продолжают работать. `prefers-reduced-motion` отключает автоповорот и анимации.

---

## 3. Типовые задачи

### Добавить товар вручную в стартовый каталог

В `DataSeeder.java` в вызов `products.saveAll(List.of(...))` добавьте строку:

```java
product("Название товара", "slug-tovara", "AK-XXX-001",
        "Краткое описание для карточки",
        "Полное описание.\n\nВторая строка.",
        "19900", "22900", 10, false, tents, "/img/tent.svg"),
```

Параметры: название, slug (URL), артикул, краткое описание, полное описание,
цена, старая цена (`null` если скидки нет), остаток, показывать ли в «Популярном»,
категория, путь к картинке. После правки удалите `data/autokemping.mv.db` и перезапустите.

### Добавить новую страницу

1. Создайте шаблон `src/main/resources/templates/about.html` (скопируйте структуру
   `contacts.html`, поменяйте содержимое).
2. В `web/PageController.java` добавьте метод:

```java
@GetMapping("/about")
public String about() {
    return "about";
}
```

3. При необходимости добавьте ссылку в меню в `templates/fragments/layout.html`.

### Добавить новый способ доставки

1. Создайте класс в `src/main/java/ru/autokemping/shop/service/delivery/`, реализующий
   `DeliveryProvider` (см. пример `CourierDeliveryProvider.java`).
2. Пометьте класс `@Component`.
3. Реализуйте методы `id()`, `title()`, `description()`, `requiresAddress()`, `quote(...)`.
4. Готово: `DeliveryRegistry` автоматически подхватит провайдера, он появится на
   checkout, на странице «Доставка» и в `/api/delivery/options`.

Пример скелета:

```java
@Component
public class ExpressDeliveryProvider implements DeliveryProvider {
    @Override public String id() { return "express"; }
    @Override public String title() { return "Экспресс-доставка"; }
    @Override public String description() { return "Доставка в течение дня по городу"; }
    @Override public boolean requiresAddress() { return true; }

    @Override
    public DeliveryQuote quote(DeliveryRequest request) {
        BigDecimal price = new BigDecimal("990");
        return DeliveryQuote.available(id(), title(), price, "сегодня", "Курьер приедет в течение дня");
    }
}
```

> Сверьтесь с фактическими сигнатурами `DeliveryQuote` и `DeliveryProvider` в проекте —
> статические фабрики могут называться иначе; используйте тот же способ создания
> результата, что и в `CourierDeliveryProvider`.

### Подключить онлайн-оплату

1. Изучите `service/payment/OnlinePaymentProvider.java` и интерфейс `PaymentProvider`.
2. Реализуйте метод `start(CustomerOrder order)` для вашего провайдера (ЮKassa,
   CloudPayments, Т-Банк и т.д.): создайте платёж через API, верните `PaymentSession`
   со ссылкой на оплату.
3. Включите способ в `application.yml` (`app.payment.online.enabled: true`) или
   зарегистрируйте новый `@Component`.
4. При необходимости добавьте обработчик webhook для подтверждения оплаты и
   обновления `PaymentStatus` заказа.

### Добавить поле в товар

1. Добавьте поле с геттером/сеттером в `domain/Product.java`.
2. Добавьте поле и валидацию в `web/dto/ProductForm.java`, маппинг в `toProduct()` и `from()`.
3. Добавьте поле в `service/CatalogService.java` (create/update), если это не делает маппинг формы.
4. Добавьте `<input>` в `templates/admin/product-form.html` и вывод в `product.html`.
5. Перезапустите приложение — Hibernate добавит колонку (`ddl-auto: update`).

### Изменить формулу доставки курьером / порог бесплатной доставки

- Порог бесплатной доставки: `application.yml` → `app.delivery.free-from`.
- Стоимость курьера: `service/delivery/CourierDeliveryProvider.java`.
- Тариф Почты: `application.yml` → `app.delivery.pochta` (`base-price`, `price-per-kg`).

### Изменить Telegram-уведомления

Шаблон сообщения — в `service/TelegramNotificationService.java`. Токен и chat_id —
переменные окружения `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`. Уведомления отправляются
асинхронно после успешного сохранения заказа; если Telegram недоступен, заказ всё равно
создаётся.

### Подключить другой REST-метод

Создайте/дополните контроллер в `web/api/`. Пример:

```java
@GetMapping("/hello")
public Map<String, String> hello() {
    return Map.of("message", "Привет");
}
```

---

## 4. Полезные детали

- **CSRF.** В `SecurityConfig` стоит `CsrfTokenRequestAttributeHandler` без XOR-маскирования:
  «сырой» токен из cookie `XSRF-TOKEN` (он же в `<meta name="csrf">`) подходит и для
  заголовка `X-XSRF-TOKEN`, и для скрытого поля `_csrf` в формах. В `app.js` уже есть
  функции `api(url, options)` и `csrfHeaders()` — используйте их для новых AJAX-запросов.
  После входа в админку Spring выдаёт новый токен — в JS берите актуальное значение cookie/meta.
- **Загрузка фото.** Файлы сохраняются в `./uploads` (настраивается `UPLOAD_DIR`),
  раздаются по URL `/uploads/...` (см. `config/WebConfig.java`). Допустимы JPG, PNG, WebP
  до 5 МБ. Папка `uploads` не должна попадать в git.
- **Безопасность админки.** Все маршруты `/admin/**` требуют роль `ADMIN`
  (`SecurityConfig`). Пароль администратора хранится в BCrypt-хэше в таблице `admin_users`.
- **База данных.** `spring.jpa.hibernate.ddl-auto: update` — Hibernate сам создаёт и
  обновляет таблицы. Для production со временем стоит перейти на миграции Flyway/Liquibase.
- **Сессия и корзина.** Корзина хранится в HTTP-сессии (`Cart` — session-scoped бин),
  поэтому не требует входа покупателя. Цены и остатки всегда пересчитываются из БД.
- **Остатки.** При оформлении заказа строки товаров блокируются `PESSIMISTIC_WRITE`,
  чтобы два одновременных заказа не продали один и тот же экземпляр.
- **Ошибки.** `web/GlobalExceptionHandler.java` возвращает HTML-страницы для витрины и
  JSON для `/api/**` (404, 400, 405, 409, 500), а `web/AppErrorController.java` рисует
  страницу `error.html` для ошибок контейнера (например, если упал рендеринг шаблона).
- **Сидинг.** `config/DataSeeder.java` — это `SmartInitializingSingleton`: данные создаются
  до старта Tomcat, поэтому первый же запрос видит заполненный каталог.

---

## 5. Идеи для развития

- Онлайн-оплата (ЮKassa / CloudPayments) + webhook подтверждения.
- Личный кабинет покупателя и история заказов.
- Промокоды и скидки.
- Импорт/экспорт каталога (CSV/Excel).
- Миграции БД через Flyway.
- S3-хранилище для изображений вместо локальной папки `uploads`.
- Тесты (JUnit + MockMvc + Testcontainers PostgreSQL).
