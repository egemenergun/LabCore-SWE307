# LabCore v2 — Sistem Tasarım Dokümanı (React + Node.js + PostgreSQL)

**Ders:** SWE307 – Software Systems Analysis and Design (Fall 2026)  
**Grup:** Group 18 (`LabCore`)  
**Durum:** Taslak — mevcut Flask/SQLite prototipinin (v1) yeni teknoloji yığınına taşınması

---

## 1. Amaç ve Kapsam

LabCore, üniversite laboratuvar ekipmanlarının envanterini, öğrenci ödünç alma (rezervasyon) sürecini, lab görevlisinin teslim/iade kontrolünü ve arızalı iadelerde **otomatik arıza kaydı (fault ticket)** oluşturulmasını dijitalleştiren rol tabanlı bir web uygulamasıdır.

v2'nin hedefleri:
1. v1'deki tüm iş akışlarını koruyarak sistemi **React (frontend) + Node.js (backend) + PostgreSQL (veritabanı)** mimarisine taşımak.
2. v1'de tespit edilen eksikleri kapatmak: durum geçişi kontrolü, arıza kaydının teknisyene atanması, güvenli kimlik doğrulama, işlem (transaction) bütünlüğü, denetim kaydı.
3. Frontend ve backend'i bağımsız geliştirilebilir, test edilebilir ve Docker ile tek komutla ayağa kalkabilir hale getirmek.

**Kapsam dışı (v2):** Mobil uygulama, e-posta/SMS bildirimi, üniversite SSO entegrasyonu (ileride eklenebilir, bkz. §12).

---

## 2. Aktörler ve Roller

| Rol | Kod | Yetkiler |
| :--- | :--- | :--- |
| Öğrenci | `student` | Ekipmanları görüntüleme, rezervasyon talebi oluşturma, kendi bekleyen talebini iptal etme, kendi geçmişini görme |
| Lab Görevlisi | `staff` | Talepleri onaylama/reddetme, cihaz teslimi, iade kontrolü (sağlam/arızalı), ekipman ekleme/düzenleme, arıza kaydını teknisyene atama |
| Teknisyen | `technician` | Atanan/açık arıza kayıtlarını işleme alma ve çözme |
| Yönetici *(opsiyonel)* | `admin` | Kullanıcı yönetimi, rol atama, raporlar |

---

## 3. Fonksiyonel Gereksinimler

| ID | Gereksinim | Rol |
| :--- | :--- | :--- |
| FR-01 | Kullanıcı e-posta ve şifre ile giriş/çıkış yapabilmeli; oturum bilgisi `GET /api/auth/me` ile alınabilmeli | Hepsi |
| FR-02 | Her API uç noktası rol bazlı yetkilendirme (RBAC) ile korunmalı | Hepsi |
| FR-03 | Kontrol panelinde istatistikler (toplam, müsait, ödünçte, bakımda) gösterilmeli | Hepsi |
| FR-04 | Ekipman listesi; kategori, lokasyon ve duruma göre filtrelenebilmeli, aranabilmeli | Hepsi |
| FR-05 | Öğrenci yalnızca `available` durumundaki ekipman için amaç belirterek talep oluşturabilmeli; ekipman `reserved` olmalı | Öğrenci |
| FR-06 | Öğrenci kendi `pending` talebini iptal edebilmeli; ekipman tekrar `available` olmalı | Öğrenci |
| FR-07 | Lab görevlisi `pending` talebi onaylayabilmeli (ekipman `checked_out`) veya reddedebilmeli (ekipman `available`) | Staff |
| FR-08 | Lab görevlisi yalnızca `approved` (teslim edilmiş) talepler için iade alabilmeli | Staff |
| FR-09 | İade **sağlam** ise ekipman `available` olmalı | Staff |
| FR-10 | İade **arızalı** ise tek bir veritabanı işlemi içinde: rezervasyon `returned_faulty`, ekipman `under_maintenance`, yeni `open` arıza kaydı oluşturulmalı | Staff (otomatik) |
| FR-11 | Arıza kaydı bir teknisyene atanabilmeli | Staff |
| FR-12 | Teknisyen arıza kaydını `in_progress` yapabilmeli, çözüm notuyla `resolved` yapabilmeli; çözülünce ekipman `available` olmalı | Technician |
| FR-13 | Lab görevlisi ekipman ekleyebilmeli, düzenleyebilmeli, pasife alabilmeli | Staff |
| FR-14 | Tüm durum değişiklikleri kim/ne zaman/eski→yeni durum bilgisiyle denetim kaydına (`audit_logs`) yazılmalı | Sistem |

---

## 4. Fonksiyonel Olmayan Gereksinimler

| ID | Kategori | Gereksinim |
| :--- | :--- | :--- |
| NFR-01 | Güvenlik | Şifreler **argon2id** (veya bcrypt) ile hash'lenmeli; düz SHA-256 kullanılmamalı |
| NFR-02 | Güvenlik | Oturum `httpOnly`, `secure`, `sameSite=lax` çerez ile taşınmalı; gizli anahtarlar koda değil `.env`'e yazılmalı |
| NFR-03 | Güvenlik | Tüm girdiler sunucu tarafında şema ile doğrulanmalı (Zod); SQL yalnızca parametreli sorgularla/ORM ile çalışmalı |
| NFR-04 | Güvenlik | Giriş uç noktasında hız sınırlama (rate limiting), `helmet` ile güvenlik başlıkları, CORS yalnızca frontend origin'ine açık |
| NFR-05 | Bütünlük | Birden fazla tabloyu değiştiren işlemler transaction içinde yapılmalı; aynı ekipman için aynı anda tek aktif rezervasyon olmalı (DB kısıtı ile) |
| NFR-06 | Performans | Liste uç noktaları sayfalama desteklemeli; panel yanıtı < 500 ms |
| NFR-07 | Kullanılabilirlik | Arayüz Türkçe, mobil uyumlu (responsive), WCAG 2.1 AA temel erişilebilirlik |
| NFR-08 | KVKK | Kişisel veriler (ad, e-posta) yalnızca gerekli rollere gösterilmeli; loglarda şifre/oturum bilgisi tutulmamalı |
| NFR-09 | Bakım | TypeScript (strict), ESLint + Prettier, CI'da test ve lint zorunlu |
| NFR-10 | Taşınabilirlik | `docker compose up` ile tüm sistem (web, api, db) ayağa kalkabilmeli |

---

## 5. Teknoloji Yığını

### 5.1 Seçilen teknolojiler

| Katman | Teknoloji | Gerekçe |
| :--- | :--- | :--- |
| Dil | **TypeScript** (frontend + backend) | Tek dil, ortak tipler, derleme zamanında hata yakalama |
| Frontend | **React 18 + Vite** | Hızlı geliştirme sunucusu, basit yapılandırma (CRA artık önerilmiyor) |
| Yönlendirme | **React Router** | Rol bazlı korumalı sayfalar |
| Sunucu durumu | **TanStack Query** | API önbellekleme, otomatik yenileme, yükleniyor/hata durumları |
| Formlar | **React Hook Form + Zod** | Backend ile aynı doğrulama şemaları |
| UI | **Tailwind CSS + shadcn/ui** | Hazır erişilebilir bileşenler; alternatif: MUI |
| Backend | **Node.js 22 LTS + Express 5** | Ekip için öğrenmesi kolay, geniş ekosistem |
| ORM / Migration | **Prisma** | Şema tek dosyada, otomatik migration, tip güvenli sorgular |
| Doğrulama | **Zod** | `packages/shared` içinde frontend ve backend ortak kullanır |
| Kimlik doğrulama | **express-session + connect-pg-simple** (oturum PostgreSQL'de) | Sunucu tarafında iptal edilebilir oturum; JWT'ye göre daha basit ve güvenli |
| Şifre hash | **argon2** | Güncel önerilen algoritma |
| Güvenlik | **helmet, cors, express-rate-limit** | Standart HTTP güvenliği |
| Loglama | **pino** | Yapılandırılmış, hızlı loglama |
| Veritabanı | **PostgreSQL 16** | `ENUM` tipleri, kısmi unique index, güçlü transaction desteği |
| Test | **Vitest**, **Supertest**, **Playwright** | Birim/entegrasyon (API) ve uçtan uca (E2E) testler |
| Paket yönetimi | **pnpm workspaces** (monorepo) | `web`, `api`, `shared` tek depoda |
| Altyapı | **Docker Compose**, **GitHub Actions** | Tek komutla kurulum, otomatik CI |
| API dokümantasyonu | **OpenAPI (Swagger UI)** | `zod-to-openapi` ile şemalardan üretilir |

### 5.2 Alternatifler

| Konu | Alternatif | Ne zaman tercih edilir |
| :--- | :--- | :--- |
| Express | **NestJS** | Ekip katmanlı mimari (controller/service/module) ve dependency injection istiyorsa; UML sınıf diyagramlarıyla birebir eşleşir, öğrenme eğrisi daha dik |
| Express | **Fastify** | Performans ve yerleşik şema doğrulaması önemliyse |
| Prisma | **Drizzle ORM** | SQL'e daha yakın, daha hafif bir ORM isteniyorsa |
| Oturum çerezi | **JWT (access + refresh)** | Mobil istemci veya birden fazla servis eklenecekse |
| Tailwind + shadcn | **MUI** | Hazır, Material tasarımlı bileşen seti isteniyorsa |

---

## 6. Sistem Mimarisi

```
┌────────────────────┐   HTTPS / JSON    ┌──────────────────────────┐    SQL    ┌──────────────┐
│  React SPA (Vite)  │ ────────────────▶ │  Node.js API (Express)   │ ────────▶ │ PostgreSQL 16│
│  - React Router    │ ◀──────────────── │  routes → services →     │ ◀──────── │              │
│  - TanStack Query  │  httpOnly cookie  │  Prisma (transaction)    │           │              │
└────────────────────┘                   └──────────────────────────┘           └──────────────┘
        ▲                                            ▲
        └──────────── packages/shared (Zod şemaları, tipler, enum'lar) ─────────┘
```

Backend katmanları:
- **routes:** HTTP uç noktaları, `requireAuth` ve `requireRole(...)` middleware'leri
- **services:** İş kuralları ve durum makinesi (tüm geçişler burada kontrol edilir)
- **repositories / Prisma:** Veri erişimi, transaction yönetimi

### 6.1 Proje klasör yapısı

```
labcore/
├── apps/
│   ├── web/                  # React + Vite
│   │   └── src/
│   │       ├── pages/        # Login, Dashboard, Equipment, Reservations, Tickets
│   │       ├── components/
│   │       ├── api/          # TanStack Query hook'ları
│   │       └── auth/         # AuthContext, ProtectedRoute
│   └── api/                  # Node.js + Express
│       ├── prisma/
│       │   ├── schema.prisma
│       │   ├── migrations/
│       │   └── seed.ts
│       └── src/
│           ├── routes/
│           ├── services/
│           ├── middleware/   # auth, rbac, error handler, validate
│           └── app.ts
├── packages/
│   └── shared/               # Zod şemaları, enum'lar, DTO tipleri
├── docker-compose.yml
├── .env.example
└── pnpm-workspace.yaml
```

---

## 7. Veritabanı Tasarımı (PostgreSQL)

### 7.1 Enum tipleri

```sql
CREATE TYPE user_role          AS ENUM ('student', 'staff', 'technician', 'admin');
CREATE TYPE equipment_status   AS ENUM ('available', 'reserved', 'checked_out', 'under_maintenance', 'retired');
CREATE TYPE reservation_status AS ENUM ('pending', 'approved', 'rejected', 'cancelled', 'returned_ok', 'returned_faulty');
CREATE TYPE ticket_status      AS ENUM ('open', 'in_progress', 'resolved');
CREATE TYPE ticket_priority    AS ENUM ('low', 'medium', 'high');
```

### 7.2 Tablolar

```sql
CREATE TABLE users (
    id             SERIAL PRIMARY KEY,
    full_name      TEXT NOT NULL,
    email          TEXT NOT NULL UNIQUE,
    password_hash  TEXT NOT NULL,
    role           user_role NOT NULL,
    is_active      BOOLEAN NOT NULL DEFAULT TRUE,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE equipment (
    id             SERIAL PRIMARY KEY,
    asset_code     TEXT NOT NULL UNIQUE,
    name           TEXT NOT NULL,
    category       TEXT NOT NULL,
    lab_location   TEXT NOT NULL,
    status         equipment_status NOT NULL DEFAULT 'available',
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE reservations (
    id               SERIAL PRIMARY KEY,
    user_id          INT NOT NULL REFERENCES users(id),
    equipment_id     INT NOT NULL REFERENCES equipment(id),
    purpose          TEXT NOT NULL,
    status           reservation_status NOT NULL DEFAULT 'pending',
    decided_by       INT REFERENCES users(id),      -- onaylayan/reddeden görevli
    decided_at       TIMESTAMPTZ,
    due_at           TIMESTAMPTZ,                   -- planlanan iade tarihi
    returned_at      TIMESTAMPTZ,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Aynı ekipman için aynı anda yalnızca bir aktif rezervasyon
CREATE UNIQUE INDEX uq_active_reservation
    ON reservations(equipment_id)
    WHERE status IN ('pending', 'approved');

CREATE TABLE fault_tickets (
    id                 SERIAL PRIMARY KEY,
    equipment_id       INT NOT NULL REFERENCES equipment(id),
    reservation_id     INT REFERENCES reservations(id),
    reported_by        INT NOT NULL REFERENCES users(id),
    assigned_to        INT REFERENCES users(id),    -- v1'de eksikti
    issue_description  TEXT NOT NULL,
    priority           ticket_priority NOT NULL DEFAULT 'medium',
    status             ticket_status NOT NULL DEFAULT 'open',
    resolution_note    TEXT,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    started_at         TIMESTAMPTZ,
    resolved_at        TIMESTAMPTZ
);

CREATE TABLE audit_logs (
    id           BIGSERIAL PRIMARY KEY,
    actor_id     INT REFERENCES users(id),
    entity       TEXT NOT NULL,          -- 'equipment' | 'reservation' | 'fault_ticket'
    entity_id    INT NOT NULL,
    action       TEXT NOT NULL,          -- 'approve', 'return_faulty', 'resolve', ...
    from_status  TEXT,
    to_status    TEXT,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_reservations_user   ON reservations(user_id);
CREATE INDEX idx_tickets_status      ON fault_tickets(status);
CREATE INDEX idx_tickets_assigned_to ON fault_tickets(assigned_to);
```

> Not: Bu DDL referans içindir. Uygulamada şema `prisma/schema.prisma` dosyasında tanımlanır ve `prisma migrate` ile oluşturulur.

### 7.3 v1 → v2 şema farkları

| Değişiklik | Neden |
| :--- | :--- |
| `TEXT + CHECK` yerine PostgreSQL `ENUM` | Tip güvenliği, Prisma enum desteği |
| `fault_tickets.assigned_to`, `priority`, `resolution_note`, `started_at` | Teknisyen ataması ve SLA takibi |
| `reservations.decided_by`, `decided_at`, `due_at`, `returned_at`, `cancelled` durumu | Sorumluluk takibi, iptal akışı |
| `uq_active_reservation` kısmi unique index | Eşzamanlı çift rezervasyonu DB seviyesinde engeller |
| `audit_logs` tablosu | Denetlenebilirlik (FR-14) |
| `TIMESTAMPTZ` | Saat dilimi güvenli zaman damgaları |

---

## 8. Durum Makineleri

İzin verilen geçişler `services` katmanında tek bir tabloda tanımlanır; listede olmayan geçiş `409 Conflict` döner.

**Rezervasyon**

| Mevcut | Aksiyon | Yeni | Rol | Ekipman |
| :--- | :--- | :--- | :--- | :--- |
| — | create | `pending` | student | `available → reserved` |
| `pending` | cancel | `cancelled` | student (sahibi) | `reserved → available` |
| `pending` | reject | `rejected` | staff | `reserved → available` |
| `pending` | approve | `approved` | staff | `reserved → checked_out` |
| `approved` | return (ok) | `returned_ok` | staff | `checked_out → available` |
| `approved` | return (faulty) | `returned_faulty` | staff | `checked_out → under_maintenance` + yeni ticket |

**Arıza kaydı**

| Mevcut | Aksiyon | Yeni | Rol | Ekipman |
| :--- | :--- | :--- | :--- | :--- |
| — | (otomatik) | `open` | sistem | — |
| `open` | assign | `open` | staff | — |
| `open` | start | `in_progress` | technician | — |
| `in_progress` | resolve | `resolved` | technician | `under_maintenance → available` |

### 8.1 Otomatik arıza kaydı — transaction örneği

```ts
// apps/api/src/services/reservation.service.ts
export async function returnEquipment(resId: number, staffId: number, input: ReturnInput) {
  return prisma.$transaction(async (tx) => {
    const res = await tx.reservation.findUniqueOrThrow({ where: { id: resId } });
    if (res.status !== 'approved') throw new ConflictError('Yalnızca teslim edilmiş talepler iade alınabilir.');

    if (input.condition === 'ok') {
      await tx.reservation.update({ where: { id: resId }, data: { status: 'returned_ok', returnedAt: new Date() } });
      await tx.equipment.update({ where: { id: res.equipmentId }, data: { status: 'available' } });
      return { ticket: null };
    }

    await tx.reservation.update({ where: { id: resId }, data: { status: 'returned_faulty', returnedAt: new Date() } });
    await tx.equipment.update({ where: { id: res.equipmentId }, data: { status: 'under_maintenance' } });
    const ticket = await tx.faultTicket.create({
      data: {
        equipmentId: res.equipmentId,
        reservationId: resId,
        reportedBy: staffId,
        issueDescription: input.issueDescription || 'İade kontrolünde donanımsal arıza tespit edildi.',
        priority: input.priority ?? 'medium',
      },
    });
    await tx.auditLog.create({
      data: { actorId: staffId, entity: 'reservation', entityId: resId, action: 'return_faulty', fromStatus: 'approved', toStatus: 'returned_faulty' },
    });
    return { ticket };
  });
}
```

---

## 9. REST API Tasarımı

Temel yol: `/api`. Tüm yanıtlar JSON. Hatalar `{ "error": { "code": "...", "message": "..." } }` biçimindedir.

| Metot | Uç nokta | Rol | Açıklama |
| :--- | :--- | :--- | :--- |
| POST | `/auth/login` | — | Giriş, oturum çerezi oluşturur |
| POST | `/auth/logout` | Hepsi | Oturumu sonlandırır |
| GET | `/auth/me` | Hepsi | Aktif kullanıcı bilgisi |
| GET | `/dashboard/stats` | Hepsi | Panel istatistikleri |
| GET | `/equipment?status=&category=&q=&page=` | Hepsi | Ekipman listesi |
| POST | `/equipment` | staff | Ekipman ekle |
| PATCH | `/equipment/:id` | staff | Ekipman güncelle |
| GET | `/reservations` | Hepsi | Öğrenci: kendi talepleri; staff: tümü |
| POST | `/reservations` | student | `{ equipmentId, purpose, dueAt? }` |
| POST | `/reservations/:id/cancel` | student | Kendi bekleyen talebini iptal |
| POST | `/reservations/:id/approve` | staff | Onayla ve teslim et |
| POST | `/reservations/:id/reject` | staff | Reddet |
| POST | `/reservations/:id/return` | staff | `{ condition: 'ok' \| 'faulty', issueDescription?, priority? }` |
| GET | `/tickets?status=&assignedTo=me` | staff, technician | Arıza kayıtları |
| POST | `/tickets/:id/assign` | staff | `{ technicianId }` |
| POST | `/tickets/:id/start` | technician | İşleme al |
| POST | `/tickets/:id/resolve` | technician | `{ resolutionNote }` |

HTTP durum kodları: `200/201` başarı, `400` doğrulama hatası, `401` oturum yok, `403` yetkisiz rol, `404` bulunamadı, `409` geçersiz durum geçişi veya çakışan rezervasyon.

---

## 10. Frontend Sayfaları

| Sayfa | Yol | Roller | İçerik |
| :--- | :--- | :--- | :--- |
| Giriş | `/login` | — | E-posta/şifre formu |
| Kontrol Paneli | `/` | Hepsi | İstatistik kartları + role göre "bekleyen işler" |
| Ekipmanlar | `/equipment` | Hepsi | Filtrelenebilir tablo; öğrenciye "Talep Et", staff'a "Ekle/Düzenle" |
| Rezervasyonlarım | `/my-reservations` | student | Kendi talepleri, iptal butonu |
| Talepler | `/reservations` | staff | Onay/ret, iade (sağlam/arızalı) modalı |
| Arıza Kayıtları | `/tickets` | staff, technician | Atama (staff), işleme alma/çözme (technician) |

`ProtectedRoute` bileşeni hem oturumu hem rolü kontrol eder; asıl yetki kontrolü her zaman backend'dedir.

---

## 11. Test Stratejisi

| Seviye | Araç | Kapsam |
| :--- | :--- | :--- |
| Birim | Vitest | Durum makinesi geçişleri, Zod şemaları |
| Entegrasyon (API) | Vitest + Supertest + test PostgreSQL (Docker) | Her uç nokta için başarılı + yetkisiz (403) + geçersiz geçiş (409) senaryoları |
| Uçtan uca | Playwright | Öğrenci talep → staff onay → arızalı iade → teknisyen çözüm akışı |

v1'deki `test_app.py` senaryoları birebir taşınır:
1. Geçersiz/geçerli giriş
2. Öğrenci rezervasyonu → ekipman `reserved`, talep `pending`
3. Onay + arızalı iade → ekipman `under_maintenance`, `open` ticket
4. Teknisyen çözümü → ticket `resolved`, ekipman `available`

Eklenecek senaryolar: öğrencinin onay uç noktasına erişimi (403), `pending` talep için iade (409), aynı ekipmana çift rezervasyon (409), red ve iptal akışları, sağlam iade.

---

## 12. Kurulum ve Çalıştırma

```bash
cp .env.example .env
docker compose up -d db          # PostgreSQL
pnpm install
pnpm --filter api prisma migrate dev
pnpm --filter api prisma db seed # demo kullanıcılar ve ekipmanlar
pnpm dev                         # web: http://localhost:5173, api: http://localhost:3000
```

`.env.example`:

```env
DATABASE_URL=postgresql://labcore:labcore@localhost:5432/labcore
SESSION_SECRET=change-me
PORT=3000
CORS_ORIGIN=http://localhost:5173
```

Demo hesaplar (seed): `student@istinye.edu.tr`, `staff@istinye.edu.tr`, `tech@istinye.edu.tr` — şifreler yalnızca geliştirme ortamı içindir.

---

## 13. Geçiş Planı (v1 → v2)

| Aşama | İş | Çıktı |
| :--- | :--- | :--- |
| 1 | Monorepo, Docker Compose, Prisma şeması, seed | Boş ama çalışan iskelet |
| 2 | Auth + RBAC middleware, `/auth/*` uç noktaları | Giriş yapılabilir API |
| 3 | Ekipman, rezervasyon, arıza servisleri + durum makinesi + API testleri | v1 iş akışları API'de |
| 4 | React sayfaları, TanStack Query entegrasyonu | Çalışan arayüz |
| 5 | Playwright E2E, GitHub Actions CI, README güncellemesi | Teslim edilebilir sürüm |

**İleride eklenebilecekler:** E-posta bildirimi (iade tarihi yaklaşınca, ticket atanınca), QR kod ile ekipman teslim/iade, üniversite SSO (OIDC), raporlama (en çok arızalanan cihazlar, ortalama çözüm süresi).
