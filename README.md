# 🛡️ AI PhishGuard — Tehdit Yönetim Paneli

Modern Web & Açıklanabilir Sezgisel (Heuristic) URL Risk Analizi ve Tehdit İstihbaratı Yönetim Paneli.

🌐 **Canlı Demo (Live App):** https://ai-phishguard-ulas.netlify.app/

---

## 📌 Proje Özeti
AI PhishGuard; şüpheli bağlantıları, oltalama (phishing) girişimlerini ve zararlı URL yapılarını çok katmanlı kurallarla analiz ederek güvenlik uzmanları için açıklanabilir risk skorlaması, güvenli (defang) paylaşım ve tehdit kayıt yönetimi sunan modern bir frontend uygulamasıdır.

---

## ✨ Temel Özellikler
- 🔍 **Gelişmiş Açıklanabilir URL Analiz Motoru (`urlAnalyzer.js`):** Protokol (HTTP/HTTPS), doğrudan IP, Punycode (`xn--`), `@` yönlendirme, URL kısaltıcılar, şüpheli TLD'ler, **typosquatting / homoglyph tespiti (Levenshtein)**, **Shannon entropi (DGA) analizi**, tehlikeli dosya uzantıları (`.exe`, `.apk` vb.), açık yönlendirme ve güvenilir alan adı allowlist'i ile 15 katmanlı analiz.
- 🤖 **AI Derin Analiz (`netlify/functions/analyze-url.js`):** Netlify üzerinde `GEMINI_API_KEY` tanımlandığında **Gemini API** ile gerçek zamanlı Türkçe SOC analist özeti ve önerileri üretir; yerel/çevrimdışı ortamda otomatik olarak gelişmiş yerel SOC analizine geçer.
- ⚡ **Anlık Risk Ön İzleme & Klavye Kısayolları:** URL yazarken canlı risk ön izlemesi; `/` tuşuyla arama kutusuna hızlı odaklanma.
- ➕ **Tekli ve Toplu Tarama (Create / Bulk Scan):** Tekil URL ekleme/doğrulama veya birden fazla URL'yi alt alta yapıştırarak toplu tarama (mükerrer ve geçersiz satır kontrolüyle).
- ☑️ **Çoklu Seçim ve Toplu İşlemler:** Tabloda birden fazla kaydı seçip tek tıkla yeniden tarama veya silme (Geri Al destekli).
- 📋 **Arama, Filtreleme ve Sıralama (Read):** URL, not veya tetiklenen kurallarda anlık arama; duruma göre (*Tümü, Phishing, Şüpheli, Güvenli*) filtreleme ve risk skoru/tarih/URL sıralaması.
- 🛡️ **Defang Kopyalama:** Zararlı bağlantıları `hxxps://ornek[.]com` biçiminde güvenli kopyalama.
- 📤 **İçe & Dışa Aktarma (Import / Export):** Filtrelenmiş listeyi **CSV** (Excel uyumlu UTF-8 BOM) veya **JSON** olarak indirme; JSON yedek dosyasından kayıt yükleme.
- 🧪 **Birim Testleri:** Sıfır ek bağımlılıkla `node --test` tabanlı analiz motoru test paketi (`npm test`).

---

## 📂 Proje Mimarisi
```text
src/
├── components/
│   ├── FilterBar.jsx         # Arama, durum filtreleri ve sıralama
│   ├── Header.jsx            # İstatistik kartları, dağılım çubuğu, Export & Tümünü Tara
│   ├── StatusBadge.jsx       # Phishing / Şüpheli / Güvenli rozeti
│   ├── ThreatDetailModal.jsx # URL bileşenleri ve tetiklenen risk kuralları raporu
│   ├── ThreatForm.jsx        # Tekli ekleme/güncelleme ve toplu tarama formu
│   ├── ThreatTable.jsx       # Risk çubuğu ve aksiyon butonlu tehdit tablosu
│   └── Toast.jsx             # Geri Al (Undo) destekli bildirim bileşeni
├── hooks/
│   └── useThreats.js         # CRUD, localStorage kalıcılık, toplu tarama ve Undo yönetimi
├── utils/
│   ├── exportUtils.js        # CSV ve JSON dışa aktarma yardımcıları
│   └── urlAnalyzer.js        # URL doğrulama, defang ve sezgisel risk analiz motoru
├── App.jsx
├── index.css
└── main.jsx
```

---

## 🛠️ Kullanılan Teknolojiler
- **Frontend:** React 19, Vite 8
- **Stil & Tasarım:** Tailwind CSS 3, Lucide React
- **Veri Yönetimi:** Custom React Hooks (`useThreats`), LocalStorage
- **Dağıtım (CI/CD):** Netlify & GitHub

---

## 🚀 Yerel Geliştirme Kurulumu

```bash
# Depoyu klonlayın
git clone https://github.com/ulashm1/ai-phishguard.git

# Proje dizinine geçin
cd ai-phishguard

# Bağımlılıkları yükleyin
npm install

# Geliştirici sunucusunu başlatın
npm run dev
```
