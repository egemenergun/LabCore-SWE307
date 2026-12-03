# Bilgi Toplama (Fact-Finding) Rehberi – LabCore v2

Bu klasör, rapordaki **5.4 Fact-Finding and Requirements Analysis** bölümü için gerçek verilerin nasıl toplanacağını anlatır. **Önemli kural: Anket/görüşme verisi asla uydurulmaz.** Rapordaki `[TEAM INPUT REQUIRED]` kutuları yalnızca gerçek veriyle doldurulur. Not sistemi 0/50/100 olduğu için tek bir eksik alt madde bile puanı yarıya düşürür.

## 0. Durum (4 Aralık 2026): ne yapıldı, ne yapılmadı

| Teknik | Durum | Kanıt (`results/`) |
|---|---|---|
| Öğrenci anketi (FF-S1) | **Yapıldı**: 28 gönderim, 27 onaylı (n = 27), yanıtlar 1 Aralık 2026 | `student-survey-results.docx` / `.extract.md`, ham CSV `student-survey-raw.csv`, Google Forms özet ekran görüntüleri `survey-screenshots/` |
| Görüşme (FF-I1) | **Kısmen**: 1 görüşme (Lab Personeli A, araştırma laboratuvarı, 3 Aralık 2026; not tutan Kerem Albayrak; sözlü onay alındı). Teknisyen görüşmesi yapılmadı. Yanıtlar ChatGPT ile İngilizceye çevrildi (rapor 5.14'te beyan edildi) | `interview-lab-staff-A.docx` / `.extract.md` |
| Doküman incelemesi (FF-D1) | **Yapıldı (sınırlı)**: laboratuvar kuralları posteri + dolap ve tezgâh fotoğrafları. Logbook, arıza e-postaları ve envanter listesi alınamadı | `photos/*.jpeg` |
| Personel/teknisyen anketi (FF-S2) | **Yapılmadı** | Yok; form (`survey-staff-technicians.md`) hazırlandı ama kullanılmadı |
| Gözlem (FF-O1) | **Yapılmadı** | Yok; `observation-checklist.md` hazırlandı ama kullanılmadı |

Rapor 5.4.1 yalnızca yapılan teknikleri raporlar; yapılmayanlar "planned but not conducted" olarak belirtilir. **Yapılmayan teknikler için asla sonuç uydurmayın.** Aşağıdaki bölümler (1–6) orijinal planı anlatır; 1. tablodaki hedeflerden FF-S2 ve FF-O1 gerçekleşmemiştir, FF-I1'de 2 yerine 1 görüşme yapılmıştır.

**Son teslim tarihi (veri toplama bitişi): 3 Aralık 2026.** Final rapor teslimi 6 Aralık 2026 23:59. Sonuçları rapora işlemek için en az 2 gün bırakılmıştır, tarihi kaçırmayın.

## 1. Hedef örneklem

| Teknik | Dosya | Minimum hedef | Kim yapar (öneri) |
|---|---|---|---|
| Öğrenci anketi | `survey-students.md` | **≥ 20 öğrenci** | Kerem Albayrak (form kurulumu ve analiz), tüm ekip dağıtım |
| Personel/teknisyen anketi | `survey-staff-technicians.md` | **≥ 3 laboratuvar personeli/teknisyen** | Kerem Albayrak + Ertuğrul Doğan |
| Görüşme | `interview-guide.md` | **2 görüşme** (1 lab personeli + 1 teknisyen; mümkünse 3. olarak lab koordinatörü/öğretim üyesi) | Kerem (görüşmeci), İlyas Güney (not tutucu) |
| Gözlem | `observation-checklist.md` | **1 gözlem** (30 dakika, lab masası) | Ertuğrul Doğan + Berke Göçü |
| Doküman incelemesi | `document-review.md` | Mümkün olan tüm belgeler (logbook, kurallar, arıza e-postaları, envanter) | Berke Göçü + Emin İbrahimoğlu |

Rol dağılımı sadece öneridir; ekip içinde değiştirebilirsiniz, ancak **kim yaptıysa** rapordaki tabloya yazılmalıdır.

## 2. Adım adım yapılacaklar

### Adım 1 – Hazırlık (1–2 Aralık)
1. Laboratuvar sorumlularına (B-Blok Elektronik Lab, A-Blok IoT Lab, C-Blok Dijital Tasarım Lab, C-Blok Medya Stüdyosu) kısa bir e-posta ile gözlem, görüşme ve belge talebi gönderin. Dersin amacını ve verinin yalnızca ders projesinde kullanılacağını belirtin.
2. Google Forms'ta iki form oluşturun (öğrenci ve personel). Her dosyadaki bölüm ve soru tiplerini aynen kopyalayın. Ayarlar:
   - **"E-posta adreslerini topla" kapalı**, ad/numara/e-posta sorusu **yok** (anonim).
   - KVKK bilgilendirme metni formun en başında, onay sorusu zorunlu.
   - İstenirse soruları Türkçeye çevirebilirsiniz; çeviri sırasında soru numaralarını ve ölçekleri (1–5) değiştirmeyin.
3. Formların bağlantılarını `results/form-links.txt` dosyasına yazın (rapordaki "instrument link" için).

### Adım 2 – Anket dağıtımı (2–3 Aralık)
1. Öğrenci anketini sınıf WhatsApp/Telegram gruplarına, ders duyurularına ve lab girişindeki QR kod ile paylaşın. Hedef ≥ 20 geçerli yanıt; mümkünse 30'a çıkın.
2. Personel anketini en az 3 kişiye bire bir iletin (yüz yüze veya e-posta).
3. Aynı kişiye ikinci kez doldurtmayın. Kimseyi isim vererek takip etmeyin (anonimlik).

### Adım 3 – Görüşmeler
1. `interview-guide.md` dosyasındaki giriş metnini okuyun, sözlü onayı not alın. Ses kaydı için ayrıca izin isteyin.
2. Bir kişi sorar, bir kişi `notes template` tablosunu doldurur. Her görüşmeyi 24 saat içinde temize çekin (`INT-1`, `INT-2`, `INT-3`).
3. Kişi adı yerine rol yazın ("Teknisyen A", "Lab personeli A").

### Adım 4 – Gözlem
1. Yoğun bir saatte 30 dakika lab masasında gözlem yapın. Kronometre ile her işlem için süreleri `observation-checklist.md` tablosuna yazın.
2. Kişilerin yüzünü, adını, öğrenci numarasını kaydetmeyin; fotoğraf çekmeyin (ya da yalnızca kişi içermeyen masa/formu çekin).

### Adım 5 – Doküman incelemesi
1. `document-review.md` içindeki tabloyu kullanın. Logbook/Excel sayfalarının fotoğrafını çekerken **isim, öğrenci numarası ve telefon alanlarını kapatın** (kağıtla örtün ya da kırpın).

### Adım 6 – Sonuçların dışa aktarımı
1. Google Forms > **Yanıtlar** > **Özet** sekmesinde ekran görüntüsü alın.
2. Yanıtlar sekmesindeki **Google E-Tablolar'da görüntüle** > **Dosya > İndir > Virgülle ayrılmış değerler (.csv)** ile CSV indirin.
3. CSV'de zaman damgası dışında kişisel veri olmadığını kontrol edin. Serbest metin yanıtlarda isim varsa silin.

## 3. Dosyaların konacağı yer: `docs/fact-finding/results/`

| Dosya adı (öneri) | İçerik |
|---|---|
| `students-survey-responses.csv` | Öğrenci anketi ham yanıtları (anonim) |
| `staff-survey-responses.csv` | Personel/teknisyen anketi ham yanıtları |
| `students-survey-summary.png` | Google Forms özet ekran görüntüsü (öğrenci) |
| `staff-survey-summary.png` | Google Forms özet ekran görüntüsü (personel) |
| `interview-INT-1-notes.md`, `interview-INT-2-notes.md` (`INT-3` varsa) | Anonimleştirilmiş görüşme notları |
| `observation-OBS-1.md` | Doldurulmuş gözlem tablosu ve özeti |
| `document-review-findings.md` | Doldurulmuş bulgu tablosu |
| `logbook-sample-anonymised.jpg` | Kişisel verisi kapatılmış logbook fotoğrafı |
| `form-links.txt` | Form bağlantıları |
| `analysis.md` veya `analysis.xlsx` | Ortalama, yüzde, medyan hesapları |

## 4. Raporda saklanacak kanıtlar
- Anket özet **ekran görüntüleri** (n sayısı görünür olmalı).
- **Anonimleştirilmiş notlar** (görüşme ve gözlem); ses kaydı repoya konmaz.
- **Kişisel veri içermeyen** logbook/belge fotoğrafları.
- Tarih, katılımcı sayısı ve kimin yaptığını gösteren kayıt (rapor 5.4.1 tablosu).

## 5. Raporu doldurma
Dosya `docs/report/sections/04-fact-finding-requirements.md` içinde `> **[TEAM INPUT REQUIRED]**` ile başlayan tüm kutuları bulun (`grep -n "TEAM INPUT REQUIRED" docs/report/sections/*.md`). Her kutuyu gerçek sayı, tarih ve (anonim) alıntıyla değiştirin, kutuyu silin. Ayrıca `02-problem-scope-stakeholders.md` içindeki "baseline" hedeflerini anket sonuçlarıyla güncelleyin.

## 6. KVKK hatırlatması
- Anketlerde ad, numara, e-posta, IP toplanmaz. Görüşmede ad yerine rol kullanılır.
- Veriler yalnızca ders projesi için kullanılır, ders bittikten sonra silinir.
- Ham CSV'lerde herhangi bir kişisel veri fark ederseniz repoya koymadan önce siliniz.
