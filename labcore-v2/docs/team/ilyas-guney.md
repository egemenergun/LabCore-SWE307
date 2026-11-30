# İlyas Güney – QA / Test Engineer

Öğrenci no: 2309111030 · Section 2 · Slayt: **16 (Test ve kalite)**.

## 1. Katkı matrisindeki payım (birebir)

- **Rapor bölümleri:** 5.12.2 Test Strategy, 5.12.3 Test Cases and Test Results, 5.12.4 Repository and Running Instructions.
- **Diyagramlar:** yok.
- **Kod:** `apps/api/tests` (API entegrasyon ve domain unit testleri), `e2e/` (Playwright uçtan uca paketi), `playwright.config.ts`.
- **Diğer:** test planı, test yürütme, hata raporlama ve doğrulama, kurulum rehberi.

## 2. Konuşma metni (60–90 sn)

"Üç seviyede test yapıyoruz. Beş unit test saf domain kurallarını kapsıyor: durum makineleri ve uygunluk politikası. 87 API entegrasyon testi Vitest ve Supertest ile middleware, servisler ve gerçek bir PostgreSQL test veritabanı üzerinden çalışıyor; kimlik doğrulama, rol yetkisi, doğrulama, iş kuralları, transaction'lar ve audit'i kapsıyor. 46 Playwright uçtan uca testi gerçek React arayüzünü dört rol için sürüyor. Yani 92 artı 46, toplam 138 test ve hepsi 1 Aralık 2026 koşusunda geçti. FR-01'den FR-29'a her fonksiyonel gereksinim API seviyesinde kapsanıyor; her Must gereksinimin en az bir testi var. İki önemli test: arızalı iade transaction'ı içinde hata zorlayınca hiçbir yarım durum kalmadığını kanıtlıyoruz; ve eşzamanlılık testi, aynı cihaz için iki eşzamanlı talebin birini 409 ile reddettiğini gösteriyor. Veritabanını mock'lamadık, çünkü kilitler ve kısıtlar tasarımımızın özü."

## 3. "Nasıl çalışıyor" – testleri çalıştırma ve kapsam

**Çalıştırma** (repo kökünden, Docker açık):

```bash
npm run db:up          # PostgreSQL 16 (host port 5433)
npm run typecheck      # TypeScript, tüm workspace'ler
npm test               # 92 test: unit + API entegrasyon (labcore_test veritabanı)
npm run test:e2e       # 46 Playwright testi; API ve web'i kendisi başlatır, demo verisini resetler
npx playwright test e2e/screenshots.spec.ts   # docs/screenshots/*.png'yi yeniden üretir
```

**Ortam:** `apps/api/tests/globalSetup.ts` test veritabanı `labcore_test` şemasını günceller; test dosyaları `resetDatabase()` ile demo verisini yeniler. E2E: `workers: 1`, `baseURL http://localhost:5173`, Chromium. E2E sonrası geliştirme veritabanı demo verisiyle yeniden yüklenmiş olur.

**Dosya bazında sayılar (92 API/unit):** `auth.test.ts` 12, `domain.test.ts` 5, `equipment.test.ts` 14, `rbac.test.ts` 8, `reservations.test.ts` 22, `returns.test.ts` 8, `tickets.test.ts` 15, `users-dashboard-audit.test.ts` 8.
**E2E (46):** `01-auth` 10, `02-student` 11, `03-staff` 11, `04-technician` 4, `05-admin` 5, `06-dashboard` 5. (`screenshots.spec.ts` ekran görüntüsü üretir, 46'ya dahil değildir.)

**TC / E2E numaralandırma:** TC-01…TC-92 unit + API; TC-93…TC-138 = E2E-01…E2E-46. Rapordaki Tablo 5.12-3'te her testin ilgili FR'si, adımı, beklenen ve gerçek sonucu var; Tablo 5.12-2 gereksinim–test eşlemesidir.

**Neleri kapsıyor (örnekler):**
- TC-02…TC-06: login başarı/başarısız, genel 401 mesajı, doğrulama hataları, pasif kullanıcı.
- TC-16/17, TC-40…TC-48: karar tablosu C1–C4 (her kural için bir test + değerlendirme sırası).
- TC-50: eşzamanlılık (FR-29, NFR-17), kısmi unique index; iki aynı anlı talepten biri 409.
- TC-62…TC-68: arızalı iade, otomatik atama, **TC-65/TC-66 atomiklik** (transaction içinde hata zorlanır, ticket/audit yok).
- TC-70…TC-83: ticket start/resolve/assign ve yetki kuralları.
- TC-84, TC-92 / E2E-32, E2E-41: audit log.
- E2E: öğrenci talebi, personel onay/ret/iade, teknisyen çözümü, yönetici kullanıcı yönetimi, dashboard.

**Giriş/çıkış kriterleri:** Giriş: `npm run typecheck` temiz, veritabanı container'ı ayakta ve migrate edilmiş, seed yüklü. Çıkış: 92/92 ve 46/46 geçer, açık blocker/major hata yok, her Must gereksinim en az bir testle kapsanır.

## 4. Muhtemel sorular ve kısa cevaplar

1. **Neden veritabanını mock'lamadınız?** Satır kilitleri, advisory lock, kısmi unique index ve transaction rollback davranışını yalnızca gerçek PostgreSQL gösterir; in-memory/mock bunları üretmez.
2. **Atomiklik nasıl test edildi?** Ticket oluşturma adımında hata zorlanır; sonra rezervasyonun hâlâ `approved`, cihazın `checked_out` olduğu ve ticket/audit satırı olmadığı doğrulanır (TC-65/TC-66).
3. **Eşzamanlılık testi ne yapıyor?** Aynı cihaza iki talebi paralel gönderir; yalnızca biri başarılı olur, diğeri 409 alır (TC-50).
4. **E2E ile API testi farkı?** API testleri HTTP'den veritabanına tüm kuralları hızlı doğrular; E2E gerçek arayüzde kullanıcı yolculuklarını (4 rol) doğrular.
5. **Kapsam yüzdesi?** Satır kapsamı raporlamıyoruz; ölçüt gereksinim kapsamı: FR-01…FR-29'un hepsi API seviyesinde en az bir testle eşlendi (Tablo 5.12-2).
6. **Hiç hata bulundu mu?** Defect raporlama ve doğrulama sürecimiz vardı; bulunan hatalar düzeltilip yeniden doğrulandı. (Rapor 5.12.3'teki tabloya bakarak somut örnek hazırlayın.)
7. **Test verisi nasıl yönetiliyor?** `resetDatabase()` demo verisini yeniden yükler; testler birbirinden bağımsız çalışır, ayrı `labcore_test` veritabanı geliştirme verisine dokunmaz.
8. **Neleri test etmediniz?** Yük/performans testi (yük küçük), erişilebilirlik otomasyonu ve güvenlik taraması (`npm audit`) yok; bunlar bilinen sınırlamalar.

## 5. AI kullanım beyanı

Testlerin yazımında ve test-vaka tablosunun gerçek koşulardan taslaklanmasında Claude Code (Sonnet) kullanıldı. **Testlerin gereksinimleri doğru kapsadığını, koşturup geçtiğini ve sonuçları gözden geçirdiğinizi** siz onayladınız. Sunumda: bir testi açıp ne yaptığını, neden geçtiğini ve neyi kanıtladığını kendi cümlelerinizle anlatabilmelisiniz. Canlıda `npm test` komutunu çalıştırıp çıktıyı gösterebilmeye hazır olun.
