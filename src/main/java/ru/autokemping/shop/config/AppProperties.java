package ru.autokemping.shop.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.math.BigDecimal;

@ConfigurationProperties(prefix = "app")
public class AppProperties {

    private String publicUrl = "http://localhost:8080";
    private String uploadDir = "./uploads";
    private final Admin admin = new Admin();
    private final Contacts contacts = new Contacts();
    private final Telegram telegram = new Telegram();
    private final Delivery delivery = new Delivery();
    private final Payment payment = new Payment();

    public String getPublicUrl() { return publicUrl; }
    public void setPublicUrl(String publicUrl) { this.publicUrl = publicUrl; }

    public String getUploadDir() { return uploadDir; }
    public void setUploadDir(String uploadDir) { this.uploadDir = uploadDir; }

    public Admin getAdmin() { return admin; }
    public Contacts getContacts() { return contacts; }
    public Telegram getTelegram() { return telegram; }
    public Delivery getDelivery() { return delivery; }
    public Payment getPayment() { return payment; }

    public static class Admin {
        private String username = "admin";
        private String password = "admin123";

        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    public static class Contacts {
        private String brand = "АВТОКЕМПИНГ";
        private String tagline = "Снаряжение для свободы";
        private String phone = "+7 (912) 530-95-93";
        private String phoneHref = "+79125309593";
        private String email = "hello@autokemping.ru";
        private String city = "Новосибирск";
        private String address = "ул. Фабричная, 31";
        private String workHours = "Ежедневно 10:00 — 20:00";
        private String whatsapp = "https://wa.me/79125309593";
        private String telegram = "";
        private String max = "";
        private String mapUrl = "";

        public String getBrand() { return brand; }
        public void setBrand(String brand) { this.brand = brand; }
        public String getTagline() { return tagline; }
        public void setTagline(String tagline) { this.tagline = tagline; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getPhoneHref() { return phoneHref; }
        public void setPhoneHref(String phoneHref) { this.phoneHref = phoneHref; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
        public String getWorkHours() { return workHours; }
        public void setWorkHours(String workHours) { this.workHours = workHours; }
        public String getWhatsapp() { return whatsapp; }
        public void setWhatsapp(String whatsapp) { this.whatsapp = whatsapp; }
        public String getTelegram() { return telegram; }
        public void setTelegram(String telegram) { this.telegram = telegram; }
        public String getMax() { return max; }
        public void setMax(String max) { this.max = max; }
        public String getMapUrl() { return mapUrl; }
        public void setMapUrl(String mapUrl) { this.mapUrl = mapUrl; }
    }

    public static class Telegram {
        private String botToken = "";
        private String chatId = "";

        public boolean isConfigured() {
            return botToken != null && !botToken.isBlank() && chatId != null && !chatId.isBlank();
        }
        public String getBotToken() { return botToken; }
        public void setBotToken(String botToken) { this.botToken = botToken; }
        public String getChatId() { return chatId; }
        public void setChatId(String chatId) { this.chatId = chatId; }
    }

    public static class Delivery {
        private BigDecimal freeFrom = new BigDecimal("50000");
        private final Cdek cdek = new Cdek();
        private final Pochta pochta = new Pochta();

        public BigDecimal getFreeFrom() { return freeFrom; }
        public void setFreeFrom(BigDecimal freeFrom) { this.freeFrom = freeFrom; }
        public Cdek getCdek() { return cdek; }
        public Pochta getPochta() { return pochta; }
    }

    public static class Cdek {
        private boolean enabled = false;
        private String account = "";
        private String securePassword = "";
        private int fromCityCode = 270;
        private int tariffCode = 137;

        public boolean isConfigured() {
            return enabled && account != null && !account.isBlank()
                    && securePassword != null && !securePassword.isBlank();
        }
        public boolean isEnabled() { return enabled; }
        public void setEnabled(boolean enabled) { this.enabled = enabled; }
        public String getAccount() { return account; }
        public void setAccount(String account) { this.account = account; }
        public String getSecurePassword() { return securePassword; }
        public void setSecurePassword(String securePassword) { this.securePassword = securePassword; }
        public int getFromCityCode() { return fromCityCode; }
        public void setFromCityCode(int fromCityCode) { this.fromCityCode = fromCityCode; }
        public int getTariffCode() { return tariffCode; }
        public void setTariffCode(int tariffCode) { this.tariffCode = tariffCode; }
    }

    public static class Pochta {
        private boolean enabled = true;
        private BigDecimal basePrice = new BigDecimal("450");
        private BigDecimal pricePerKg = new BigDecimal("120");

        public boolean isEnabled() { return enabled; }
        public void setEnabled(boolean enabled) { this.enabled = enabled; }
        public BigDecimal getBasePrice() { return basePrice; }
        public void setBasePrice(BigDecimal basePrice) { this.basePrice = basePrice; }
        public BigDecimal getPricePerKg() { return pricePerKg; }
        public void setPricePerKg(BigDecimal pricePerKg) { this.pricePerKg = pricePerKg; }
    }

    public static class Payment {
        private final Online online = new Online();

        public Online getOnline() { return online; }
    }

    public static class Online {
        private boolean enabled = false;
        private String provider = "yookassa";
        private String shopId = "";
        private String secretKey = "";

        public boolean isConfigured() {
            return enabled && shopId != null && !shopId.isBlank()
                    && secretKey != null && !secretKey.isBlank();
        }
        public boolean isEnabled() { return enabled; }
        public void setEnabled(boolean enabled) { this.enabled = enabled; }
        public String getProvider() { return provider; }
        public void setProvider(String provider) { this.provider = provider; }
        public String getShopId() { return shopId; }
        public void setShopId(String shopId) { this.shopId = shopId; }
        public String getSecretKey() { return secretKey; }
        public void setSecretKey(String secretKey) { this.secretKey = secretKey; }
    }
}
