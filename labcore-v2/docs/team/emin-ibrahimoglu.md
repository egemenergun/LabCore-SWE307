# Emin İbrahimoğlu – Frontend Developer

Öğrenci no: 2309111047 · Section 2 · Slaytlar: **4 (Literatür ve pazar boşluğu), 15 (Çalışan uygulama; ekran görüntüleri, ardından Egemen canlı demoyu yapar)**.

## 1. Katkı matrisindeki payım (birebir)

- **Rapor bölümleri:** 5.3 Academic Literature Review; 5.15 References; 5.12.1 Screenshots.
- **Diyagramlar:** yok.
- **Kod:** `apps/web/src/pages`, `apps/web/src/api` (tipli API istemcisi ve TanStack Query hook'ları), `apps/web/src/auth`, `apps/web/src/components/domain`.
- **Diğer:** kaynak doğrulama (tüm makalelerin DOI kontrolü), ekran görüntüsü alma (`e2e/screenshots.spec.ts`).

## 2. Konuşma metni (60–90 sn; iki slayt)

**Slayt 4 (35 sn):** "12 akademik kaynağı inceledik ve her birini DOI ile Crossref'te doğruladık; doğrulayamadıklarımızı attık. Beş tema var: üniversite laboratuvar varlık yönetimi ve rezervasyon, varlık takibi ve akıllı kampüs, bakım ve ticket atama, kullanılabilirlik ve kabul, rol tabanlı erişim kontrolü. Ayrıca mevcut durumu ve dokuz pazar ürününü altı grupta karşılaştırdık: Snipe-IT, Cheqroom, Jira Service Management, LibreBooking, UpKeep gibi. Desen net: rezervasyon araçları kimde ne olduğunu, varlık yöneticileri saklama zincirini, olay yönetimi araçları onarımı yönetir. İncelediğimiz belgelerde hiçbiri arızalı iadeyi otomatik ticket'a bağlamıyor. LabCore'un doldurduğu boşluk bu. Otomatik atama yeni değil, Jira belgeliyor; bizim katkımız bunu iade olayına bağlamak."

**Slayt 15 (20 sn):** "Bu, seed verisiyle çalışan React uygulaması, 1280×800. Rol bazlı pano, filtreli ekipman kataloğu, talep diyalogu, rezervasyonlarım, rezervasyon masası, arıza kayıtları, audit log ve kullanıcı yönetimi sayfalarını yazdım; arkada tipli API istemcisi ve TanStack Query hook'ları var. Şimdi Egemen yaklaşık üç dakikalık canlı demoyu yapacak."

## 3. "Nasıl çalışıyor"

### 3.1 Ön yüz yapısı (`apps/web/src`)
- `main.tsx` / `App.tsx`: React Router 7 rotaları. `/login` açık; `ProtectedRoute` (`auth/ProtectedRoute.tsx`) oturumu ve rolü kontrol eder. Rotalar: `/` Dashboard, `/equipment`, `/equipment/:id`, `/my-reservations` (öğrenci), `/reservations` ve `/audit` (personel, yönetici), `/tickets` (personel, teknisyen, yönetici), `/users` (yönetici).
- `auth/AuthProvider.tsx`: `GET /auth/me` ile oturum durumunu tutar (login, logout).
- `api/`: `client.ts` (`apiFetch`, hata zarfını ayrıştırır, çerez gönderir), alan dosyaları (`reservations.ts`, `tickets.ts`, `equipment.ts`, `users.ts`, `audit.ts`, `dashboard.ts`) ve `keys.ts`. Sorgu hook'ları `useQuery`, eylemler `useMutation`; başarılı eylemden sonra `invalidateData` ilgili sorguları yeniler (örn. onaydan sonra liste ve pano güncellenir).
- `pages/`: DashboardPage, EquipmentPage, EquipmentDetailPage, MyReservationsPage, ReservationsDeskPage (sekmeler: Pending / Checked out / Overdue / History), TicketsPage, AuditPage, UsersPage, LoginPage.
- `components/domain/`: `RequestDialog`, `ReservationActions` (Approve/Reject/Return, Faulty alanları), `TicketActions` (Start/Resolve/Assign), `EquipmentFormDialog`. Formlar React Hook Form + **`@labcore/shared` Zod şemaları** kullanır; doğrulama sunucuyla aynı şemadır.
- `components/ui/`: Ertuğrul'un tasarım sistemi. `components/layout/AppShell.tsx`: rol bazlı menü, mobilde çekmece menü.
- Eylem görünürlüğü `canReservation`/`canTicket` yardımcılarıyla paylaşılan geçiş tablolarından gelir; ama asıl güvence sunucudadır.

### 3.2 Literatür: 12 doğrulanmış makale ve temalar (`docs/report/sections/03-literature-review.md`, `docs/report/verified-sources.md`)
1. **Laboratuvar ekipman yönetimi ve rezervasyon:** Luo vd. 2022 (üniversite lab ekipman varlık yönetimi, 6 modül, bakım yaşam döngüsü aşaması); Wang vd. 2019 (ekipman randevu sistemi; mevcut sistemlerin işlev/genişleyebilirlik eksikliği); Ma 2016 (açık lab rezervasyonu, mobil).
2. **Varlık tanıma ve akıllı kampüs:** Liu vd. 2010 (UHF RFID ile cihaz yönetimi, bakım kaydı); Alghamdi ve Shetty 2016 (IoT akıllı kampüs araştırması).
3. **Bakım ve ticket atama:** Carvalho vd. 2019 (öngörücü bakım ML SLR); Punyateera vd. 2014 (ITIL v3 olay yönetimi); Moreno vd. 2022 (help-desk ticket atama, yığın topluluk modeli).
4. **Kullanılabilirlik ve kabul:** Davis 1989 (TAM: algılanan fayda ve kullanım kolaylığı); Raman 2011 (üniversite MIS kabulü, genişletilmiş TAM).
5. **RBAC:** Sandhu vd. 1996; Ferraiolo vd. 2001 (NIST RBAC önerisi).
- **Boşluk:** İncelenen özetlerin hiçbirinde iade, bir bakım iş akışına bağlanmıyor; bakım yaşam döngüsü aşaması olarak geçiyor.
- **Pazar karşılaştırması (5.3.2, Tablo 5.3-2):** kağıt/Excel/e-posta, Snipe-IT, Cheqroom, Sortly, Jira SM / ServiceNow, Booked / LibreBooking, UpKeep / Fiix. "Not doc." ifadesi satıcı sayfalarında (1 Aralık 2026) belgelenmemiş demektir; özelliğin olmadığını kanıtlamaz.
- **LabCore farkı (5.3.3):** (1) incelemeden ticket'a tek transaction, (2) üniversite lab politikasına uyum (3 aktif rezervasyon, ≤ 7 gün, 4 rol), (3) kendi sunucusunda, KVKK dostu, (4) ücretsiz ve açık. Sınırlar: RFID/QR yok, öngörücü bakım yok, basit atama kuralı (öğrenilmiş model değil).
- **Doğrulama süreci:** her kaynak `https://api.crossref.org/works/<DOI>` ile başlık, yazar, yayın yeri, yıl ve sayfalar açısından kontrol edildi; tam doğrulanamayanlar çıkarıldı.

## 4. Muhtemel sorular ve kısa cevaplar

1. **Kaynaklar güvenilir mi?** 12'si hakemli; hepsi Crossref/DOI ile doğrulandı; doğrulanamayanlar atıldı (`verified-sources.md`).
2. **Neden bu kaynaklar, daha yeni makale yok mu?** Lab rezervasyonu ve varlık yönetimi konularında doğrulanabilir hakemli çalışmaları seçtik; TAM ve RBAC kuramsal temel olduğu için klasikler kullanıldı.
3. **LabCore'u mevcut ürünlerden ayıran ne?** İade muayenesini otomatik arıza ticket'ına ve teknisyen atamasına tek transaction'da bağlaması ve KVKK için yerel barındırma.
4. **Otomatik atama yeni bir fikir mi?** Hayır; Jira Service Management "en az açık ticket" kuralını belgeliyor. Katkımız bunu iade olayına bağlamak.
5. **React tercihinin gerekçesi?** Role bağlı arayüzler için bileşen modeli; TanStack Query önbellek ve eylem sonrası yenilemeyi çözüyor; React Hook Form + paylaşılan Zod şeması ile çift doğrulama kodu yok.
6. **Yetki kontrolü ön yüzde mi?** Ön yüz yalnızca düğmeleri gizler; asıl yetki sunucuda `requireRole` ve servislerde.
7. **Mobilde çalışıyor mu?** Evet; 375×812'de tek kolon ve menü düğmesi (ekran görüntüsü 15, NFR-15).
8. **Ekran görüntüleri nasıl alındı?** `npx playwright test e2e/screenshots.spec.ts` ile, taze seed verisinde 1280×800 ve ölçek 2; yeniden üretilebilir.

## 5. AI kullanım beyanı

Literatür taraması, DOI doğrulaması ve pazar karşılaştırma taslağı Claude Code (Sonnet) ile yapıldı; **siz her kaynağın DOI'sini doğruladığınızı ve sentezi gözden geçirdiğinizi** söyleyebilmelisiniz. Ön yüz kodu sözleşmeden Claude Code ile üretildi; web kodunun gözden geçireni sizsiniz. Bir sayfayı açıp veri akışını (hook → `apiFetch` → API → önbellek yenileme) anlatabilin ve en az üç makalenin bulgusunu ezbere söyleyebilin.
