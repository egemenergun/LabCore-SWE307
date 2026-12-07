# LabCore v2 – Sunum Rehberi (Grup 18)

Bu klasör, SWE307 dönem projesi sunumu için her üyenin konuşma notlarını içerir. Dönem proje yönergesine göre **her üye kendi bölümünü anlatabilmelidir; kendi katkısını açıklayamayan öğrenci bireysel olarak 0 alabilir.** Bu yüzden her üyenin dosyasını yalnızca okumayın: sesli prova yapın.

Slayt dosyası: `docs/slides/LabCore_Group18_Presentation.pptx` (18 slayt, konuşmacı notları her slaytta İngilizce olarak mevcut; PowerPoint'te "Notes" bölümünde). Slaytları yeniden üretmek için: `node docs/slides/build-slides.mjs` (repo kökünden).

## 1. Üye dosyaları

| Üye | Rol | Dosya | Slaytlar |
|---|---|---|---|
| Egemen Efe Ergün (Grup Lideri) | Backend Developer | `egemen-efe-ergun.md` | 1, 11, canlı demo |
| Muhammet Aytaç İpekel | System Architect | `muhammet-aytac-ipekel.md` | 9, 10 |
| Kerem Albayrak | Business Analyst | `kerem-albayrak.md` | 2, 3, 5 |
| İlyas Güney | QA / Test Engineer | `ilyas-guney.md` | 16 |
| Ertuğrul Doğan | UX/UI Designer | `ertugrul-dogan.md` | 8 (aktivite + DFD kısmı) |
| Berke Göçü | Value / Finance Analyst | `berke-gocu.md` | 7, 8 (karar tablosu), 12, 13, 14 |
| Emin İbrahimoğlu | Frontend Developer | `emin-ibrahimoglu.md` | 4, 15 (ekranlar) |
| Deniz Çalışkan | Project Manager | `deniz-caliskan.md` | 6, 7 (son cümle), 17 |

## 2. Sunum sırası ve süre planı

Hedef: **yaklaşık 13,5 dakika** (10,5 dk anlatım + 3 dk canlı demo). Süre sınırı farklıysa 3, 4, 13 numaralı slaytlar kısaltılabilir.

| # | Slayt | Konuşmacı | Süre |
|---|---|---|---|
| 1 | Başlık ve ekip | Egemen | 0:20 |
| 2 | Problem ve fishbone | Kerem | 0:35 |
| 3 | Amaçlar, kapsam, paydaşlar | Kerem | 0:30 |
| 4 | Literatür ve pazar boşluğu | Emin | 0:35 |
| 5 | Gereksinimler ve use case | Kerem | 0:35 |
| 6 | Süreç modeli, WBS, Gantt, kritik yol | Deniz | 0:40 |
| 7 | Efor tahmini: FPA + COCOMO | Berke (Deniz son cümle) | 0:45 |
| 8 | Analiz modelleri: aktivite, DFD, karar tablosu | Ertuğrul (0:30) + Berke (0:20) | 0:50 |
| 9 | Mimari ve deployment | Aytaç | 0:40 |
| 10 | Tasarım: sequence, state, pattern'ler | Aytaç | 0:45 |
| 11 | Veri modeli, API, güvenlik/KVKK | Egemen | 0:45 |
| 12 | Alternatifler ve karar matrisi | Berke | 0:35 |
| 13 | Fizibilite | Berke | 0:25 |
| 14 | Değer: maliyet, fayda, NPV/ROI/payback | Berke | 0:50 |
| 15 | Çalışan uygulama (ekranlar) + CANLI DEMO | Emin (0:20) → Egemen (3:00) | 3:20 |
| 16 | Test ve kalite | İlyas | 0:40 |
| 17 | Ekip katkısı ve AI kullanımı | Deniz | 0:35 |
| 18 | Teşekkür / Soru-cevap | Hepsi | 0:10 + sorular |

Berke 5 slaytta (7, 8, 12, 13, 14) konuşuyor. Geçişleri kısa tutun: bir önceki konuşmacı "Devamını X anlatacak" desin.

Kural: soru geldiğinde **kendi bölümünüzle ilgili soruyu siz cevaplayın**; başka bir üyenin bölümü sorulursa "Bu bölümü X yaptı" diyerek ona yönlendirin, ama genel mimariyi herkes bir cümleyle özetleyebilmeli (aşağıdaki "ortak 30 saniyelik özet").

**Ortak 30 saniyelik özet (herkes ezberlesin):** "LabCore, laboratuvar ekipmanı ödünç verme sürecini dijitalleştirir: öğrenci talep eder, personel onaylar ve teslim eder, iade sırasında muayene edilir. Cihaz arızalı dönerse sistem tek bir veritabanı transaction'ı içinde cihazı bakıma kilitler, arıza kaydı (ticket) açar ve en az açık işi olan teknisyene otomatik atar. Her durum değişikliği audit log'a yazılır. Mimari React + Express/TypeScript + PostgreSQL, 92 API/unit ve 46 E2E testin hepsi geçiyor."

## 3. Canlı demo senaryosu (3 dakika, Egemen anlatır ve kullanır)

Ortam: tarayıcı zoom %100, pencere 1280×800, tek sekme, bildirimleri kapat. Giriş sayfasında demo hesapları tek tıkla formu doldurur; şifre hepsinde `LabCore!2026`. Seed verisi: LAB-107 (Arduino Uno R4 WiFi Kit) müsait; Ali'nin zaten 1 bekleyen (LAB-105) ve 1 aktif ödünç (LAB-104) kaydı var, yani yeni talep 3. aktif rezervasyon olur ve limit içinde kalır.

| Süre | Kim / Ekran | Tıklamalar | Söylenecek |
|---|---|---|---|
| 0:00 | `student@labcore.test` (Ali Demir) | Login sayfasında hesabı seç → **Sign in**. Sol menüden **Equipment**. LAB-107 "Arduino Uno R4 WiFi Kit" satırında **Request** → Purpose alanına örn. "Demo for SWE307 presentation" yaz → gönder | "Öğrenci yalnızca müsait cihazlar için Request görür. Kurallar C1–C4 sunucuda kontrol edilir." Toast: "Request sent for …" |
| 0:40 | Aynı öğrenci | Menüden **My reservations** → yeni talep Pending görünür. **Sign out** | "Öğrenci kendi talebini ve durumunu görür." |
| 0:55 | `staff@labcore.test` (Ayşe Yılmaz) | Giriş → **Reservations desk** → **Pending** sekmesi → LAB-107 satırında **Approve** → diyalogda onayla ("Approve and hand over?") | "Onay aynı zamanda fiziksel teslimdir; cihaz Checked out olur." |
| 1:20 | Aynı personel | **Checked out** sekmesi → LAB-107 satırında **Return** → "Condition on return": **Faulty** seç → Issue description: örn. "Board resets when USB cable moves" → Priority: **High** → **Report fault & return** | "Tek transaction: rezervasyon returned_faulty, cihaz under_maintenance, ticket oluşur, teknisyen otomatik atanır." |
| 1:50 | Aynı personel | Çıkan **toast**'ı göster: ticket numarası ve atanan teknisyen adı. Toast'ta atanan kişiyi yüksek sesle söyle | Seed'de Mehmet Kaya'nın 1 açık ticket'ı, Can Öztürk'ün 0 açık ticket'ı var; bu yüzden **Can Öztürk (tech2@labcore.test)** atanır. Gerçek adı toast'tan okuyun. |
| 2:05 | Teknisyen | **Sign out** → toast'ta kim yazıyorsa onunla giriş: Can ise `tech2@labcore.test`, Mehmet ise `tech@labcore.test` → **Fault tickets** (varsayılan filtre "assigned to me") → yeni ticket'ta **Start** → ardından **Resolve** → Resolution note (en az 5 karakter): "Replaced USB cable, tested stable." → onayla | Toast: "Ticket #… resolved – … is available again." |
| 2:35 | Personel (`staff@labcore.test`) | **Equipment** → LAB-107 artık Available. Menüden **Audit log** → en üstte tüm adımlar (ReservationCreated, Approved, ReturnedFaulty, TicketCreated/Assigned/Started/Resolved) | "Hiçbir adım atlanmadı; audit kaydı iş değişikliğiyle aynı transaction'da yazılır." |
| 3:00 | Bitiş | Slayt 16'ya geç | |

**Yedek plan:** Demo çökerse `docs/screenshots/` içindeki 15 ekran görüntüsünü sırayla gösterin (01 login → 04 request → 06 desk → 07 return dialog → 08 toast → 09 tickets → 10 resolve → 12 audit). Önceden kaydedilmiş demo videosu da hazır tutulmalı.

**Kural testi için opsiyonel (süre kalırsa):** öğrenci ile 4. talep denemesi "Maximum of 3 active reservations reached" (409) hatasını gösterir.

## 4. Demo öncesi kontrol listesi

- [ ] Repo kökünde: `npm run db:up` (PostgreSQL container, host port 5433) ve `docker ps` ile container'ın çalıştığını doğrula.
- [ ] `npm run db:migrate` (şema güncel), ardından **`npm run db:reset`** (demo verisini sıfırdan yükler; demo her denemeden sonra yeniden resetlenmeli).
- [ ] Uygulamayı başlat: iki terminalde `npm run dev:api` (port 3000) ve `npm run dev:web` (port 5173); tarayıcıda `http://localhost:5173`. (Alternatif: `docker compose --profile full up -d --build` ve `http://localhost:8080`.)
- [ ] Tarayıcı **zoom %100**, pencere **1280×800**, yer imi çubuğu ve diğer sekmeler kapalı, bildirimler (Do Not Disturb) açık.
- [ ] Giriş sayfasında 6 demo hesabın göründüğünü kontrol et; şifre `LabCore!2026`.
- [ ] Bir kez tam demo provası yap, sonra tekrar `npm run db:reset`. (Seed'de LAB-107 müsait olmalı; prova sonrası reset unutulursa LAB-107 farklı durumda kalır.)
- [ ] Slayt dosyasını aç, sunum modunda ekran paylaşımını test et; notlar yazıcıda/telefonda hazır.
- [ ] Yedek: ekran görüntüleri klasörü ve demo videosu açık sekmede/masaüstünde.
- [ ] İnternet gerekmez (her şey yerel); yine de Docker Desktop'ın açık olduğundan emin ol.

## 5. AI kullanım beyanı hatırlatması (herkes için zorunlu)

Raporun 5.14 bölümünde Claude Code (Opus ve Sonnet modelleri) ve ChatGPT (yalnızca Kerem: görüşme çevirisi, akademik düzenleme, gereksinim eşleme ve orta nokta hesapları) kullanımı beyan edilmiştir; başka AI aracı kullanılmamıştır. Beyanın son cümlesi: *"Her öğrenci projenin AI destekli kısımlarını anlıyor ve açıklayabilir."* Bu nedenle:

- Kendi bölümünüzde AI'nin neyi üretmiş olabileceğini (kod, metin, diyagram, hesaplama betiği) ve **sizin neyi karar verdiğinizi, neyi kontrol ettiğinizi** açıkça söyleyebilmelisiniz.
- "AI yazdı, bilmiyorum" cevabı kabul edilmez. Kendi dosyalarınızı açıp satır satır okuyun.
- Karar sahibi ekiptir: kapsam, roller, iş kuralları (3 aktif rezervasyon, en çok 7 gün, otomatik teknisyen ataması) ve teknoloji yığını `docs/architecture/CONTRACT.md` içinde AI üretimi başlamadan yazılmıştır.
- Doğrulama: kod testlerden geçmek zorundaydı; literatür kaynaklarının hepsi DOI ile Crossref'te doğrulandı; hesaplamalar `docs/calculations/calculations.py` ile yeniden çalıştırılabilir.

## 6. Dürüstlük notu (soru gelirse)

- Fact-finding sonuçları artık raporda (5.4.1). **Yapılanlar:** öğrenci anketi (**yapıldı**, Google Forms, n = 27, 1 Aralık 2026), 1 lab personeli görüşmesi (araştırma laboratuvarı, 3 Aralık 2026; görüşmedeki sayılar katılımcının kendi tahminidir, ölçüm değildir) ve doküman incelemesi (poster ve fotoğraflar). **Yapılmayanlar:** ayrı olarak planlanan lab personeli/teknisyen anketi ve gözlem; sunumda bunları yapılmış gibi anlatmayın. Fayda hesaplarındaki girdiler (görüşme aralıklarının orta noktaları dahil) **senaryo varsayımıdır**, ölçüm değildir; slaytta/hesapta böyle etiketlidir. Ayrıntı için `kerem-albayrak.md`.
- Güvenlik/KVKK değerlendirmesi ekibin teknik öz değerlendirmesidir, hukuki görüş değildir.
- Dağıtım yereldir (Docker); TLS, SSO, e-posta bildirimi, RFID kapsam dışıdır.
