package ru.autokemping.shop.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.SmartInitializingSingleton;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import ru.autokemping.shop.domain.AdminUser;
import ru.autokemping.shop.domain.Category;
import ru.autokemping.shop.domain.Product;
import ru.autokemping.shop.repository.AdminUserRepository;
import ru.autokemping.shop.repository.CategoryRepository;
import ru.autokemping.shop.repository.ProductRepository;

import java.math.BigDecimal;
import java.util.List;

/**
 * Первичное наполнение базы: администратор, категории и демонстрационный каталог.
 * Повторный запуск ничего не дублирует.
 */
@Configuration
public class DataSeeder {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    /**
     * SmartInitializingSingleton (а не ApplicationRunner) — сидинг выполняется до старта Tomcat,
     * поэтому самый первый запрос после запуска уже видит заполненный каталог.
     */
    @Bean
    SmartInitializingSingleton seedData(AdminUserRepository admins, CategoryRepository categories,
                                        ProductRepository products, PasswordEncoder encoder,
                                        AppProperties properties) {
        return () -> {
            if (!admins.existsByUsername(properties.getAdmin().getUsername())) {
                AdminUser admin = new AdminUser();
                admin.setUsername(properties.getAdmin().getUsername());
                admin.setPasswordHash(encoder.encode(properties.getAdmin().getPassword()));
                admin.setRole("ADMIN");
                admins.save(admin);
                log.info("Создан администратор '{}'. Смените пароль в production!", admin.getUsername());
            }

            if (categories.count() > 0) {
                return;
            }

            Category tents = category("avtopalatki", "Автопалатки",
                    "Палатки на крышу автомобиля: быстрый лагерь без палатки на земле.", "tent", 10);
            Category awnings = category("markizy", "Маркизы и навесы",
                    "Тень и защита от дождя для лагеря, кухни и багажника.", "awning", 20);
            Category kitchen = category("kuhnya", "Кемпинговая кухня",
                    "Выдвижные кухни, модули и всё для готовки на улице.", "kitchen", 30);
            Category racks = category("krepleniya", "Крепления и багаж",
                    "Платформы, поперечины и крепёж под конкретный автомобиль.", "rack", 40);
            Category energy = category("energiya", "Энергия и вода",
                    "Питание, свет, канистры и душевые наборы для автономности.", "power", 50);
            categories.saveAll(List.of(tents, awnings, kitchen, racks, energy));

            products.saveAll(List.of(
                    product("Палатка на крышу SkyCamp 2.0", "skycamp-2", "AK-T-201",
                            "Двухместная палатка на крышу с жёстким корпусом и монтажом за 30 секунд.",
                            "Жёсткий корпус из армированного пластика, алюминиевый каркас, матрас 6 см, "
                                    + "съёмный тент-тамбур. В комплекте лестница, крепёж и чехол.\n\n"
                                    + "Внутренние размеры: 210 × 140 × 110 см. Вес: 58 кг. "
                                    + "Подходит для большинства внедорожников и кроссоверов с рейлингами.",
                            "289000", "319000", 4, true, tents, "/img/tent.svg"),
                    product("Палатка на крышу Lite Nomad 140", "lite-nomad-140", "AK-T-140",
                            "Лёгкая палатка-ракушка для двоих: 38 кг и чехол в комплекте.",
                            "Мягкий корпус из Oxford 600D, москитные сетки на всех окнах, "
                                    + "матрас 5 см, алюминиевая лестница.\n\n"
                                    + "Размеры в разложенном виде: 200 × 140 × 105 см. Вес: 38 кг.",
                            "169000", null, 6, true, tents, "/img/tent.svg"),
                    product("Маркиза 270° Shadow Wing", "shadow-wing-270", "AK-A-270",
                            "Поворотная маркиза на 270 градусов: укрывает кухню и вход в палатку.",
                            "Каркас из анодированного алюминия, тент 420D с водостойкостью 3000 мм, "
                                    + "боковые стенки в комплекте. Монтаж на рейлинги через кронштейны.\n\n"
                                    + "Вылет 2,5 м, дуга 270°. Вес: 21 кг.",
                            "78000", "86000", 3, true, awnings, "/img/awning.svg"),
                    product("Маркиза-зонт QuickShade 2.5", "quickshade-2-5", "AK-A-250",
                            "Быстрая маркиза для пикника: раскрывается одним движением.",
                            "Тент с UV-защитой 50+, стальные дуги, чехол для перевозки. "
                                    + "Крепление на поперечины или на землю.",
                            "32900", null, 9, false, awnings, "/img/awning.svg"),
                    product("Выдвижная кухня CampKit 90", "campkit-90", "AK-K-090",
                            "Кухонный ящик с плитой, мойкой и местом под посуду.",
                            "Выдвигается из багажника на направляющих, корпус из берёзовой фанеры, "
                                    + "столешница из нержавеющей стали, газовая плита на 2 конфорки, "
                                    + "рукомойник с насосом.\n\n"
                                    + "Габариты: 90 × 50 × 32 см. Вес: 26 кг.",
                            "54500", null, 5, true, kitchen, "/img/kitchen.svg"),
                    product("Кухонный модуль BaseCamp", "basecamp-module", "AK-K-060",
                            "Компактный модуль для готовки: плита, стол и органайзер.",
                            "Складной алюминиевый корпус, ветрозащита, регулируемые ножки. "
                                    + "Плита покупается отдельно или в комплекте.",
                            "39900", "42900", 7, false, kitchen, "/img/kitchen.svg"),
                    product("Автохолодильник 45 л", "fridge-45", "AK-E-045",
                            "Компрессорный холодильник с питанием 12/220 В.",
                            "Охлаждение до −18 °C, режим заморозки, цифровой дисплей, "
                                    + "защита аккумулятора от разряда.\n\n"
                                    + "Объём 45 л, потребление 45 Вт. Вес: 14 кг.",
                            "42000", null, 8, false, energy, "/img/fridge.svg"),
                    product("Багажник-платформа Trail 160", "trail-platform-160", "AK-R-160",
                            "Платформа 160 × 125 см под палатку, ящики и запас.",
                            "Алюминиевый профиль, порошковая окраска, динамическая нагрузка 75 кг. "
                                    + "Крепление к штатным точкам автомобиля.",
                            "46800", "49900", 4, true, racks, "/img/rack.svg"),
                    product("Поперечины аэродинамические 130 см", "crossbars-130", "AK-R-130",
                            "Тихие поперечины с замками и резиновым профилем.",
                            "Алюминий, нагрузка до 75 кг, комплект ключей. "
                                    + "Подбор крепления под конкретную модель автомобиля — бесплатно.",
                            "12400", null, 15, false, racks, "/img/rack.svg"),
                    product("Портативная станция 1000 Вт·ч", "power-station-1000", "AK-E-1000",
                            "Питание для холодильника, света и ноутбука в лагере.",
                            "LiFePO4, выход 1000 Вт, зарядка от солнца, 12 В и 220 В, "
                                    + "пять портов USB. Вес: 11 кг.",
                            "74900", null, 6, true, energy, "/img/power.svg"),
                    product("Канистра для воды 20 л", "water-canister-20", "AK-E-020",
                            "Пищевая канистра с краном и широкой горловиной.",
                            "Пластик HDPE, удобная ручка, кран в комплекте. "
                                    + "Подходит для питьевой воды.",
                            "3900", null, 24, true, energy, "/img/water.svg"),
                    product("Душевой набор с насосом 12 В", "shower-kit-12v", "AK-E-012",
                            "Походный душ: насос, шланг и насадка в одном чехле.",
                            "Погружной насос 12 В, кабель 3 м с крокодилами, "
                                    + "регулируемая насадка, чехол для переноски.",
                            "8700", "9400", 11, false, energy, "/img/water.svg")
            ));

            log.info("Каталог заполнен: {} категорий, {} товаров", categories.count(), products.count());
        };
    }

    private Category category(String slug, String name, String description, String icon, int order) {
        Category category = new Category();
        category.setSlug(slug);
        category.setName(name);
        category.setDescription(description);
        category.setIcon(icon);
        category.setSortOrder(order);
        return category;
    }

    private Product product(String name, String slug, String sku, String shortDescription,
                            String description, String price, String oldPrice, int stock,
                            boolean featured, Category category, String image) {
        Product product = new Product();
        product.setName(name);
        product.setSlug(slug);
        product.setSku(sku);
        product.setShortDescription(shortDescription);
        product.setDescription(description);
        product.setPrice(new BigDecimal(price));
        product.setOldPrice(oldPrice == null ? null : new BigDecimal(oldPrice));
        product.setStock(stock);
        product.setFeatured(featured);
        product.setActive(true);
        product.setCategory(category);
        product.setImageUrl(image);
        return product;
    }
}
