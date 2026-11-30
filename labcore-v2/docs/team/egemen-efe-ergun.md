# Egemen Efe Ergün – Backend Developer, Grup Lideri

Öğrenci no: 2309111072 · Section 2 · Slaytlar: **1 (Başlık), 11 (Veri modeli, API, güvenlik/KVKK), canlı demo** (slayt 15'ten sonra).

## 1. Katkı matrisindeki payım (birebir)

- **Rapor bölümleri:** 5.8.3 Data Model and Database Design, 5.8.4 API and Interface Design (M. A. İpekel ile birlikte); 5.12.4 çalıştırma talimatları (gözden geçirme).
- **Diyagramlar:** `er-diagram`; `sequence-reservation-approval`; `sequence-faulty-return`.
- **Kod:** `apps/api` içinde servisler (`ReservationService`, `FaultTicketService`, `EquipmentService`, `UserService`, `DashboardService`, `AuthService`), repository'ler, route'lar, SQL migration `apps/api/db/migrations/001_init.sql`, seed verisi (`apps/api/src/db/seed.ts`); 1. iterasyon Flask/SQLite prototipi.
- **Diğer:** grup kaydı, ekip koordinasyonu (PM ile), backend kod incelemeleri, arıza (fault-ticket) iş akışının canlı demosu.

## 2. Konuşma metni (60–90 sn)

**Slayt 1 (20 sn):** "Merhaba, biz Grup 18'iz; SWE307'nin 1. ve 2. şubesinden sekiz kişiyiz. Projemiz LabCore: İstinye Üniversitesi laboratuvarları için akıllı ekipman ödünç ve otomatik arıza yönetim sistemi. Tek cümleyle: cihaz bozuk dönerse sistem kendisi arıza kaydı açar, cihazı kilitler ve teknisyene atar; hepsi tek veritabanı transaction'ında. Mimariyi, analiz ve tasarım modellerini, alternatifleri, değer hesaplarını ve çalışan uygulamayı göstereceğiz; her arkadaşımız kendi bölümünü anlatacak."

**Slayt 11 (45 sn):** "Veritabanı PostgreSQL 16; beş iş tablosu var: users, equipment, reservations, fault_tickets, audit_logs, bir de oturum tablosu. Durumlar native enum olarak veritabanında kısıtlı. En önemli tasarım: `uq_active_reservation_per_equipment` adlı kısmi unique index; aynı cihaz için en fazla bir pending veya approved rezervasyon olabilir, iki öğrenci aynı anda isterse ikincisini veritabanı reddeder ve API 409 döner. API `/api` altında REST, JSON, Zod şemaları ön yüzle paylaşılıyor, tek tip hata zarfı var: 400, 401, 403, 404, 409, 429. Güvenlikte bcrypt cost 12, sunucu tarafı httpOnly oturum, rota ve nesne bazlı rol kontrolü, login'de 15 dakikada 10 deneme limiti, helmet ve parametreli SQL. KVKK için asgari veri tutuyoruz ve veriyi üniversite altyapısında barındırıyoruz."

**Canlı demo (3 dk):** README'deki demo senaryosunu izle (`docs/team/README.md` bölüm 3). Anlatırken her adımda "hangi katman ne yapıyor" söyle.

## 3. "Nasıl çalışıyor" – arızalı iade, adım adım

İstek: `POST /api/reservations/:id/return` gövde `{ condition: "faulty", issueDescription, priority }`.

1. `routes/reservation.routes.ts`: `requireRole('staff','admin')` ve `validate(returnReservationSchema)` çalışır. Açıklama 5 karakterden kısaysa istek DB'ye hiç gitmeden 400 döner.
2. `services/ReservationService.ts` → `returnItem`: `withTransaction` (`db/pool.ts`) ile `BEGIN`. Rezervasyon satırı `SELECT … FOR UPDATE` ile kilitlenir (`ReservationRepository.findByIdForUpdate`).
3. `domain/ReservationStateMachine.ts`: `transition(status, 'return_faulty', role)` yalnızca `approved` durumundan `returned_faulty` döndürür; aksi halde `ConflictError` (409) ve tüm transaction geri alınır. Aynı rezervasyonu ikinci kez iade etmek bu yüzden ikinci ticket üretmez.
4. Cihaz satırı kilitlenir; rezervasyon `returned_faulty` olur, cihaz `under_maintenance` olur.
5. `domain/events.ts` (`DomainEventBus`) üzerinden `EquipmentReturnedFaulty` yayınlanır; `domain/AuditLogSubscriber.ts` aynı transaction içinde audit satırı yazar (Observer).
6. `openFaultTicket` → `assignment/LeastLoadedAssignmentStrategy.ts` → `UserRepository.findLeastLoadedTechnicianId`: önce `pg_advisory_xact_lock` alır (iki eşzamanlı iade aynı teknisyeni seçmesin), sonra açık + in_progress ticket sayısı en az olan aktif teknisyeni seçer (eşitlikte en düşük id).
7. `FaultTicketRepository.insert` ticket'ı `open` olarak ekler; `FaultTicketCreated` ve `FaultTicketAssigned` (`automatic: true`) olayları yayınlanır.
8. `COMMIT`; yanıt `{ reservation, ticket }`. Herhangi bir adımda hata olursa `ROLLBACK`: rezervasyon approved, cihaz checked_out kalır, ticket ve audit satırı oluşmaz (test: "a failure while creating the ticket rolls the whole return back").

Veri modeli kısa notu: kaynak `apps/api/db/migrations/001_init.sql`; `migrate.ts` dosyaları sırayla uygular ve `schema_migrations` tablosuna kaydeder. Seed: `npm run db:reset`.

## 4. Muhtemel sorular ve kısa cevaplar

1. **Neden ORM yok?** Kilitleme (`FOR UPDATE`), advisory lock ve kısmi index davranışını göstermek istedik; ORM bunları gizler. Tüm SQL repository klasöründe, hepsi bağlı parametreli.
2. **İki kişi aynı anda aynı cihazı isterse ne olur?** Uygulama önce uygunluğu kontrol eder, ama asıl güvence kısmi unique index: ikinci INSERT 23505 hatası alır, API bunu 409 `CONFLICT`'e çevirir.
3. **Arızalı iade yarıda kalırsa?** Tek transaction (Unit of Work); hata olursa ROLLBACK, kısmi durum kalmaz. Testle kanıtlandı.
4. **Teknisyen nasıl seçiliyor?** En az açık + devam eden ticket'ı olan aktif teknisyen. Demo seed'inde Mehmet'in 1, Can'ın 0 işi var, o yüzden Can seçilir. Teknisyen yoksa ticket atanmamış kalır, personel elle atar (karar tablosu B3).
5. **Parolalar nasıl saklanıyor?** bcrypt, cost 12; hash hiçbir DTO'da dönmez; bilinmeyen e-posta için bile sahte hash ile karşılaştırma yapılır, hata mesajı aynıdır.
6. **Neden JWT değil session?** Sunucu tarafı oturum anında iptal edilebilir, localStorage XSS riski yok; oturum tablosu zaten PostgreSQL'de (`connect-pg-simple`).
7. **KVKK uyumlu mu?** Teknik öz değerlendirme: veri minimizasyonu, rol bazlı erişim, audit, yurt içi barındırma. Hukuki onay üniversitenin veri sorumlusuna ait; silme/saklama süreleri öneri olarak yazıldı, henüz uygulanmadı.
8. **Eşzamanlılıkta deadlock riski?** Kilitler hep aynı sırayla alınır (önce işlem yapılan varlık, sonra cihaz).

## 5. AI kullanım beyanı

Kaynak kodun büyük kısmı Claude Code ile ekibin `CONTRACT.md` sözleşmesinden üretildi; API kodunun gözden geçirenı **sizsiniz**. Şunu söyleyebilmelisiniz: servis/route yapısını, transaction sınırlarını ve kilit sırasını sözleşmeye göre kontrol ettim, testleri çalıştırdım; kararlar (kurallar, durum makineleri, teknisyen atama kuralı) ekibindir. "Kodu AI yazdı" yerine yukarıdaki 8 adımı kendi kelimelerinizle anlatın ve `ReservationService.returnItem` dosyasını açıp gösterebilin.
