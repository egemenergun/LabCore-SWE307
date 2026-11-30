# Muhammet Aytaç İpekel – System Architect

Öğrenci no: 2509111066 · Section 2 · Slaytlar: **9 (Mimari ve deployment), 10 (Tasarım: sequence, state, pattern'ler)**.

## 1. Katkı matrisindeki payım (birebir)

- **Rapor bölümleri:** 5.7 Software Design; 5.8 Technical Architecture (5.8.1, 5.8.2, 5.8.5).
- **Diyagramlar:** class diagram (domain, services, errors), state machine diyagramları (`state-reservation`, `state-equipment`, `state-ticket`), component diagram, deployment diagram, layered architecture diagram (`architecture-layers`).
- **Kod:** `packages/shared` (domain sözleşmesi, Zod şemaları, geçiş tabloları); `apps/api/src/domain` (state machine'ler, uygunluk politikası, domain event bus, audit subscriber); `apps/api/src/assignment` (Strategy deseni); monorepo, Docker Compose ve ortam yapılandırması.
- **Diğer:** mühendislik sözleşmesi `docs/architecture/CONTRACT.md`, tüm modüllerin mimari ve kod incelemesi, ön yüz ile arka yüzün entegrasyonu.

## 2. Konuşma metni (60–90 sn)

**Slayt 9 (40 sn):** "LabCore üç katmanlı bir web uygulaması; sunucu kendi içinde de katmanlı: sunum katmanında React uygulaması, API katmanında middleware zinciri ve ince route'lar, iş katmanında servisler, durum makineleri ve atama stratejisi, veri erişim katmanında repository'ler, en altta PostgreSQL. Kural basit: bir katman yalnızca hemen altındaki katmanı çağırır; route SQL çalıştırmaz, repository iş kuralı içermez. `@labcore/shared` paketi tipleri, Zod şemalarını ve geçiş tablolarını hem ön hem arka yüze verir; sözleşme birbirinden kopamaz. Teknoloji: Node 22, TypeScript, Express 5, React 19, PostgreSQL 16, Docker Compose. Kurulum yereldir: `full` profili veritabanı, API ve nginx web container'ını 8080 portunda ayağa kaldırır."

**Slayt 10 (45 sn):** "Sequence diyagramı sistemin kalbini gösteriyor: personel iadeyi arızalı işaretler; servis tek transaction açar, rezervasyon ve cihaz satırlarını kilitler, durum makinesi approved'dan returned_faulty'ye geçişe izin verir, atama stratejisi en az yüklü teknisyeni seçer, ticket eklenir, audit olayları yazılır, commit. Hata olursa hepsi geri alınır. Rezervasyonun altı durumu var ve geçiş tablosu shared pakette. Altı tasarım deseni uyguladık: State, Repository, Observer, Strategy, Chain of Responsibility ve Unit of Work; bir de composition root ile dependency injection."

## 3. "Nasıl çalışıyor"

**Katmanlar ve dosyalar** (`docs/report/sections/08-technical-architecture.md`, Tablo 5.8-1):

| Katman | Yer |
|---|---|
| Presentation | `apps/web` |
| API | `apps/api/src/app.ts`, `middleware/`, `routes/` |
| Business | `services/`, `domain/`, `assignment/` |
| Data access | `repositories/`, `db/pool.ts`, `mappers.ts` |
| Data | PostgreSQL 16 |

İstek yaşam döngüsü: tarayıcı `labcore.sid` çerezi ile `/api`'ye gider → `pino-http`, `helmet`, `cors`, `express.json`, oturum middleware'i → `requireAuth` (kullanıcıyı DB'den yükler, pasif hesabı 401 ile reddeder) → `requireRole(...)` → `validate(zodSchema)` → route, servis metodunu çağırır → servis transaction açar, durum makinesine sorar, repository ile yazar, event yayınlar, commit → hata olursa `errorHandler` tek tip zarf üretir.

**Altı desen + DI, dosya adlarıyla:**

1. **State:** `domain/ReservationStateMachine.ts`, `TicketStateMachine.ts`; tablolar `packages/shared/src/index.ts` içinde (`RESERVATION_TRANSITIONS`, `TICKET_TRANSITIONS`, `*_ACTION_ROLES`). Tablo güdümlü: durumlar enum değeri, davranış servislerde.
2. **Repository:** `repositories/*Repository.ts`; tüm SQL burada, parametreli. Her metod `Queryable` alır, böylece transaction içinde ve dışında kullanılır.
3. **Observer:** `domain/events.ts` (`DomainEventBus.subscribe/publish`), `domain/AuditLogSubscriber.ts`; bağlama `container.ts`. Senkron ve aynı transaction'da: audit satırı iş değişikliğiyle birlikte commit/rollback olur.
4. **Strategy:** `assignment/AssignmentStrategy.ts` arayüzü, `LeastLoadedAssignmentStrategy.ts` somut sınıf; bağlam `ReservationService.openFaultTicket`. Gelecekte round-robin eklenebilir.
5. **Chain of Responsibility:** `app.ts`'deki middleware zinciri (helmet → cors → json → session → requireAuth → requireRole → validate → route → errorHandler).
6. **Unit of Work:** `db/pool.ts` `withTransaction` (BEGIN/COMMIT/ROLLBACK, client release).
- **Composition root / DI:** `container.ts` `buildContainer`.

Not: görevde "5 desen" deniyordu; raporumuzda **6 desen + DI** anlatılıyor. Sunumda "altı" deyin, rapora uygun olsun.

Deployment: `docker-compose.yml` — `db` (postgres:16-alpine, host portu 5433), `api` ve `web` yalnızca `--profile full` ile (web nginx :8080). Geliştirmede API 3000, Vite 5173.

## 4. Muhtemel sorular ve kısa cevaplar

1. **Neden katmanlı mimari?** Sorumlulukları ayırır, test edilebilir; route SQL bilmez, repository iş kuralı bilmez. Küçük ama genişleyebilir bir sistem için yeterli; mikroservis gereksiz olurdu.
2. **Neden PostgreSQL, SQLite değil?** Satır kilitleri, kısmi unique index, JSONB ve native enum kullanıyoruz; SQLite tek yazıcılı dosya veritabanı, çok kullanıcılı eşzamanlılık için uygun değil (1. iterasyon prototipiydi).
3. **Strategy'nin tek somut sınıfı var, aşırı mühendislik değil mi?** Hazırlanmış bir uzantı noktası; maliyeti bir arayüz ve küçük bir sınıf. Atama politikası değişebilir (uzmanlık, takvim).
4. **Shared paket neden var?** Tip ve doğrulama tek yerde; ön ve arka yüz aynı Zod şemasını kullanır, sözleşme sapması derleme zamanında yakalanır.
5. **Observer senkron olması sorun değil mi?** Bilinçli: audit ile iş değişikliği aynı transaction'da olsun; denetim günlüğü olmayan bir değişikliği veya olmamış bir değişikliği anlatmasın. Bedeli yavaş handler'ın isteği geciktirmesi.
6. **State pattern klasik halinden farklı mı?** Evet, tablo güdümlü: durum başına sınıf yok, tek tabloda tüm yaşam döngüsü görünür; veritabanı güncellemeleri servislerde kalır.
7. **Ölçeklenebilir mi?** Bu yük için (onlarca kullanıcı, yılda ~4.200 ödünç) fazlasıyla; ölçek için ters vekil, TLS, ek indeksler ve SSO gerekir (bilinen sınırlamalar).
8. **Güvenlik sınırlamaları neler?** TLS yok (yerel HTTP), MFA yok, `SESSION_SECRET` üretimde zorunlu kılınmıyor, bağımlılık taraması yok. Rapor 5.8.5 OWASP Top 10 eşlemesinde açıkça yazıldı.

## 5. AI kullanım beyanı

UML diyagramları gerçekleşmiş koddan Claude Code ile üretildi ve desen açıklamaları taslak olarak AI ile yazıldı; mimari, katman kuralları, desen seçimleri ve `CONTRACT.md` **ekibin ve sizin kararınızdır**, AI üretimi başlamadan yazıldı. Gözden geçiren sizsiniz: bir deseni sorulduğunda dosyayı açıp ilgili metodu gösterebilmelisiniz (örn. `ReservationStateMachine.transition`, `withTransaction`).
