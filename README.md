# 🛡️ AI PhishGuard — Tehdit Yönetim Paneli

Modern Web & Yapay Zeka Destekli Tehdit İstihbaratı ve URL Analiz Paneli.

🌐 **Canlı Demo (Live App):** [https://ai-phishguard-ulas.netlify.app/](https://ai-phishguard-ulas.netlify.app/)

---

## 📌 Proje Özeti
AI PhishGuard; şüpheli bağlantıları, oltalama (phishing) girişimlerini ve zararlı URL yapılarını analiz ederek güvenlik uzmanları için risk skorlaması ve yönetim imkanı sunan modern bir frontend uygulamasıdır.


---

## ✨ Temel Özellikler & CRUD Fonksiyonları
* ➕ **Ekleme (Create):** Yeni hedef URL ve güvenlik notları girilerek otomatik AI risk analiziyle sisteme kaydedilir.
* 📋 **Listeleme & Arama (Read):** Kayıtlı tüm URL'ler listelenir; gerçek zamanlı metin araması ve durum filtreleri (*Tümü, Phishing, Şüpheli, Güvenli*) ile filtrelenebilir.
* ✏️ **Güncelleme (Update):** Mevcut kayıtların URL ve açıklama notları anlık olarak düzenlenebilir.
* 🗑️ **Silme (Delete):** İncelenen veya geçersiz kalan kayıtlar listeden kalıcı olarak kaldırılabilir.
* 💾 **Kalıcı Depolama (LocalStorage):** Sayfa yenilense dahi veriler tarayıcı önbelleğinde saklanır.
* 📊 **Gerçek Zamanlı İstatistikler:** Toplam taranan URL ve tespit edilen tehdit sayıları üst panelde anlık hesaplanır.

---

## 🛠️ Kullanılan Teknolojiler
* **Frontend:** React 18, Vite
* **Stil & Tasarım:** Tailwind CSS, Lucide React (Icons)
* **Veri Yönetimi:** React Hooks (`useState`, `useEffect`), LocalStorage
* **Dağıtım (CI/CD):** Netlify & GitHub

---

## 🚀 Yerel Geliştirme Kurulumu

Projeyi yerel makinenizde çalıştırmak için:

```bash
# Depoyu klonlayın
git clone [https://github.com/ulashm1/ai-phishguard.git](https://github.com/ulashm1/ai-phishguard.git)

# Proje dizinine geçin
cd ai-phishguard

# Bağımlılıkları yükleyin
npm install

# Geliştirici sunucusunu başlatın
npm run dev
