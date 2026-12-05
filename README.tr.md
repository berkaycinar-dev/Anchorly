**🌐 Language / Dil:** [English](README.md) | Türkçe

# Anchorly

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/Tested%20with-Vitest-6E9F18?logo=vitest&logoColor=white)
![Storage](https://img.shields.io/badge/Veri-Taray%C4%B1c%C4%B1da%20saklan%C4%B1r-orange)

Anchorly, React ile geliştirilmiş bir görev ve alışkanlık panosudur. Günlük görevler, rutinler, takvim ve projeler tek yerde toplanır; hesap açılmadan kullanıldığında veriler tarayıcıdan dışarı çıkmaz. Hesapla kullanıldığında veriler sunucuda saklanır ve cihazlar arasında eşitlenir.

**Canlı demo:** https://anchorly-app.vercel.app/

| Panel (açık tema)                                          | Panel (koyu tema)                                               |
| ---------------------------------------------------------- | --------------------------------------------------------------- |
| ![Açık temada panel](docs/screenshots/dashboard-light.png) | ![Koyu temada panel](docs/screenshots/dashboard-dark.png)       |
| **Bugün**                                                  | **Günlük Rutin**                                                |
| ![Bugün sayfası](docs/screenshots/today.png)               | ![Günlük rutin haftalık görünümü](docs/screenshots/routine.png) |
| **Takvim**                                                 | **Projeler**                                                    |
| ![Takvim sayfası](docs/screenshots/calendar.png)           | ![Proje panosu](docs/screenshots/projects.png)                  |

---

## Özellikler

- **7 sayfa:** Panel, Bugün, Günlük Rutin, Takvim, Arşiv, Projeler ve Ayarlar.
- **Panel:** karşılama mesajı, görev sayaçları (bugün, tamamlanan, devam eden, geciken), tamamlanma halkası ve haftalık verimlilik grafiği.
- **Görevler:** her görev için kategori ve tarih, arama, Tümü / Aktif / Tamamlanan filtreleri; açıklama, adımlar ve dosya eki (her biri en fazla 1 MB) içeren görev detay penceresi.
- **Tekrarlayan görevler:** günlük veya haftalık. Gelecek tekrarlar 120 gün ilerisine kadar üretilir. Seri, arşivdeki sayfasından durdurulabilir: bugünden sonraki tamamlanmamış tekrarlar kaldırılır, geçmiş ve tamamlanmış olanlar kalır, yeni tekrar eklenmez.
- **Sürükle-bırak:** aktif görevlerin sırasını fareyle, dokunmatik ekranda uzun basarak ya da klavyeyle değiştirme.
- **Günlük Rutin:** aylık tabloda alışkanlık takibi, ay ay gezinme. Telefonda gün şeridi ve rutin kartları. Her rutinin seçenekler menüsünden adı değiştirilir, yukarı ya da aşağı taşınır.
- **Takvim:** ay ve hafta görünümü, herhangi bir güne hızlı görev ekleme. Telefonda gün seçici ve ajanda listesi.
- **Arşiv:** tüm görevlerin listesi; duruma ve tarih aralığına göre filtreleme.
- **Projeler:** görevleri bir proje altında toplama ve tek sayfadan yönetme.
- **Duyarlı tasarım:** 375 px telefondan masaüstüne kadar her ekranda çalışır: telefonda alt sekme çubuğu, tablette ikonlu kenar çubuğu, masaüstünde tam kenar çubuğu.
- **Yüklenebilir uygulama (PWA):** Anchorly tarayıcıdan ya da Ayarlar > Hakkında bölümünden yüklenebilir. Yüklenen uygulama, önbelleğe alınmış uygulama kabuğu sayesinde çevrimdışı da açılır (API istekleri önbelleğe alınmaz). iOS'ta ayarlar sayfası Ana Ekrana Ekle adımlarını gösterir.
- **Sayfa adresleri:** her sayfanın kendi adresi var; tarayıcının geri tuşu ve yer imleri çalışır.
- **Kişiselleştirme:** 7 tema (gray, purple, blue, red, green, pink, black), Türkçe ve İngilizce, üç yazı tipi (Inter, Poppins, Manrope), haftanın Pazartesi ya da Pazar başlaması.
- **Hesap güvenliği:** hesap sayfasından onay bağlantısıyla e-posta adresi değiştirme; yeni parola bilinen bir veri sızıntısında geçiyorsa açık bir uyarı.
- **Güvenlik başlıkları:** site sıkı bir Content Security Policy ile sunulur (script, stil ve bağlantılar yalnızca sitenin kendisinden), başka sitelerin içine gömülemez, `nosniff` ve dar bir `Permissions-Policy` vardır. Yazı tipleri uygulamayla birlikte gelir; Google Fonts'a istek gitmez.
- **Yasal sayfalar:** `/privacy` ve `/terms` adreslerinde Türkçe ve İngilizce Gizlilik ve KVKK Aydınlatma Metni ile Kullanım Koşulları; herkese açık. Kayıtta onay kutusu zorunludur; koşullar değişince girişli kullanıcıdan yeniden onay istenir.
- **Klavye kısayolu:** yazı alanı dışındayken `n` tuşu Bugün sayfasına gidip yeni görev alanına odaklanır.
- **Doğru yerel tarih:** "bugün" yerel saat dilimine göre belirlenir ve gece yarısı kendiliğinden yenilenir.
- **Veri güvenliği:**
  - `localStorage` içindeki bozuk bir değer uygulamayı çökertmez. Değer `:corrupt` anahtarı altında saklanır ve uygulama varsayılanlara döner.
  - Tarayıcı depolaması dolduğunda ya da kullanılamadığında bir uyarı şeridi gösterilir.
  - Eski sürümlerin kaydettiği veriler (sayısal id'ler) açılışta otomatik olarak UUID'ye dönüştürülür.
- **Demo verisi:** ilk açılışta bugüne göre tarihlenmiş birkaç örnek görev gelir, böylece uygulama boş görünmez.

---

## Kullanılan teknolojiler

- React 19
- Vite 8
- vite-plugin-pwa (Workbox service worker)
- React Router 8
- Sürükle-bırak için dnd-kit
- Vanilla CSS (UI kütüphanesi yok)
- Testler için Vitest ve Testing Library
- ESLint ve Prettier
- GitHub Actions (her push'ta lint, test ve derleme)

---

## Kurulum

Node.js 22 gerektirir (22.22.2 veya üstü önerilir).

```bash
git clone https://github.com/berkaycinar-dev/Anchorly.git
cd Anchorly
npm install
npm run dev
```

### Backend ile çalıştırma (hesaplar, isteğe bağlı)

Hesaplar varsayılan olarak kapalıdır; bayrak açılmadıkça uygulama hiçbir API isteği atmaz ve her şeyi tarayıcıda tutar. Girişi yerelde [anchorly-api](https://github.com/berkaycinar-dev/anchorly-api) ile denemek için adımlar:

1. anchorly-api, `.env` dosyasında `AUTH_COOKIE_PATH=/api/auth` ile `http://localhost:3000` üzerinde başlatılır.
2. `.env.example` dosyası `.env.local` adıyla kopyalanır ve `VITE_AUTH_ENABLED=true` yapılır.
3. `npm run dev` çalıştırılır. Vite `/api/*` isteklerini backend'e iletir (`/api/auth/login` → `/auth/login`); tarayıcı tek bir köken gördüğü için `HttpOnly` refresh cookie'si CORS gerekmeden çalışır.

Access token yalnızca bellekte tutulur. Açılışta oturum yenileme yalnızca bu tarayıcıda daha önce giriş yapılmışsa denenir (`localStorage`'daki `authSessionHint`; içinde token değil yalnızca `"1"` vardır).

---

## Komutlar

| Komut                  | Ne yapar                                  |
| ---------------------- | ----------------------------------------- |
| `npm run dev`          | Geliştirme sunucusunu başlatır            |
| `npm run build`        | `dist/` içinde üretim derlemesi oluşturur |
| `npm run preview`      | Üretim derlemesini yerelde sunar          |
| `npm run lint`         | ESLint çalıştırır                         |
| `npm test`             | Tüm testleri bir kez çalıştırır           |
| `npm run test:watch`   | Testleri izleme modunda çalıştırır        |
| `npm run format`       | Projeyi Prettier ile biçimlendirir        |
| `npm run format:check` | Biçimi değiştirmeden denetler             |

Testler saat dilimi `Europe/Istanbul` olarak sabitlenerek çalışır; böylece tarih mantığı yerel gece yarısı çevresinde test edilir.

---

## Klasör yapısı

```text
src/
├── components/     AddTaskBar, BottomNav, CalendarAgenda, DateField,
│   │               Header, Icon (+ navIcons), Logo, MobileBrandBar,
│   │               RoutineDayView, Sidebar, StorageToasts,
│   │               TaskDetailModal, TaskDetailPanel, TaskList, TimeField
│   ├── dashboard/  panel kartları ve kart düzenleyici
│   ├── account/, archive/, auth/, calendar/, data/, legal/,
│   │   projects/, routine/, settings/, taskDetail/
│   │               sayfa ve bölüm bileşenleri
│   ├── toast/      ToastProvider
│   └── ui/         Alert, Button, Card, TextField
├── constants/      initialData.js (demo veri), settings.js (temalar, varsayılanlar),
│                   dashboardCards.js, legal.js
├── auth/           AuthProvider, useAuth, sekmeler arası kanal
├── data/           DataProvider, useRepository, useRepositorySnapshot
│   ├── api/        API istemcisi (token yenileme), auth API çağrıları
│   ├── contracts/  her repository'nin geçmesi gereken sözleşme testleri
│   ├── local/      localStorage repository'leri, migration'lar, depolama durumu
│   ├── localImport/ tarayıcıdaki verinin hesaba aktarılması
│   └── outbox/     çevrimdışı yapılan değişikliklerin kuyruğu
├── hooks/          useProjects, useRoutines, useSettings, useTasks,
│                   useToday, useDragSensors, useMediaQuery, useSidebar
├── lib/            id.js
├── pages/          Dashboard, Today, DailyRoutine, Calendar, Archive,
│                   Projects, Settings, Account, Legal, giriş ve kayıt sayfaları
├── pwa/            yükleme istemi (useInstallPrompt), useThemeColor
├── styles/         tokens.css (yedi tema), base, layout,
│                   components/, pages/
├── test/           test kurulumu ve örnek veriler
├── utils/          categoryHelpers, dateHelpers, routineStats, taskHelpers
├── App.jsx         Uygulama iskeleti, sayfa geçişi, AuthProvider, DataProvider
├── config.js       Özellik bayrakları (VITE_AUTH_ENABLED)
├── routes.js       Sayfa yolları
├── strings.js      Türkçe ve İngilizce metinler
└── main.jsx        Giriş noktası, render öncesi veri göçlerini çalıştırır
```

---

## Bilinen sınırlamalar

- Hesap olmadan veriler tarayıcıda (`localStorage`) saklanır. Cihazlar veya tarayıcılar arasında senkronize olmaz ve tarayıcı boyutunu sınırlar.
- Backend ücretsiz bir barındırma planında çalışır ve 15 dakika istek almazsa uykuya geçer; bu yüzden duraklamadan sonraki ilk istek bir dakikaya kadar sürebilir.
- E-postalar (doğrulama, parola sıfırlama, e-posta değiştirme) Resend'in test modunda gider; alan adı doğrulanana kadar yalnızca hesap sahibinin adresine ulaşır. Backend ayrı bir depoda: [anchorly-api](https://github.com/berkaycinar-dev/anchorly-api).
- Yasal metinlerdeki iletişim adresi alan adı alınana kadar yer tutucudur (`src/constants/legal.js` içinde `privacy@anchorly.invalid`).

---

## Yol haritası

- [x] React Router ile her sayfa için ayrı adres
- [x] Toast bildirimleri
- [x] GitHub Actions ile sürekli entegrasyon
- [x] Veri erişim katmanı: `DataProvider` arkasında repository'ler
- [x] Mobil görünüm
- [x] Cihazlar arası veri için backend, veritabanı ve kimlik doğrulama ([anchorly-api](https://github.com/berkaycinar-dev/anchorly-api)); çevrimdışı değişiklikler sonra eşitlenir
- [x] Yayına alma: frontend Vercel'de, API Render'da, PostgreSQL Neon'da
- [x] Güvenlik sıkılaştırması: Content Security Policy ve diğer başlıklar, uygulamayla birlikte sunulan (self-host) yazı tipleri, e-posta değiştirme, sızmış parola uyarısı, CI'da bağımlılık taraması ve Dependabot
- [x] Yasal sayfalar: gizlilik metni, kullanım koşulları ve kayıtlı onay
- [ ] Her adrese e-posta gönderimi (doğrulanmış alan adı gerekir)
- [ ] Klavye ve ekran okuyucu erişilebilirliği incelemesi
- [x] Çevrimdışı açılan, yüklenebilir web uygulaması (PWA)
- [ ] Android uygulaması

---

## Lisans

Bu proje kişisel ve portfolyo amaçlı geliştirilmiştir.

---

**Geliştiren:** [berkaycinar-dev](https://github.com/berkaycinar-dev)
