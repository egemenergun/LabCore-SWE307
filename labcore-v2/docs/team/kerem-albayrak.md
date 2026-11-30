# Kerem Albayrak – Business Analyst

Öğrenci no: 2309011086 · Section 2 · Slaytlar: **2 (Problem ve fishbone), 3 (Amaçlar, kapsam, paydaşlar), 5 (Gereksinimler ve use case'ler)**.

## 1. Katkı matrisindeki payım (birebir)

- **Rapor bölümleri:** 5.2 Problem Definition, Scope and Stakeholders; 5.4 Fact-Finding and Requirements Analysis; 5.6.1 Use Cases; 5.6.2 User Stories.
- **Diyagramlar:** fishbone diyagramı (`fishbone`), use case diyagramı (`use-case`).
- **Kod / artefakt:** requirements traceability matrix (bölüm 5.4.5).
- **Diğer:** anket ve görüşme tasarımı, görüşmelerin yapılması, anket analizi (`docs/fact-finding/`).

## 2. Konuşma metni (60–90 sn; üç slayta bölünmüş)

**Slayt 2 (35 sn):** "Dört fakülte laboratuvarı ölçü aletleri, mikrodenetleyici kitleri, VR gözlükleri ve 3D yazıcılar ödünç veriyor. Süreç elle yürüyor: kağıt defter, tablo, e-posta. Üç temel sorun bulduk. Bir: cihazın boş olup olmadığı görülemiyor. İki: kayıp ve geciken ödünçler; kimde ne olduğu belli değil, gecikmiş öğrenci yine ödünç alabiliyor. Üç: arızalı iade takipsiz kalıyor; sözlü haber veriliyor, ticket, sahip ve öncelik yok. Nedenleri Ishikawa diyagramında altı dala ayırdık: süreç, insan, teknoloji, politika, bilgi ve çevre. Her dal gereksinimlere bağlandı."

**Slayt 3 (30 sn):** "Yedi SMART amaç belirledik; en önemlileri canlı müsaitlik ve online rezervasyon, otomatik ödünç kuralları, tek transaction'da arıza yönetimi, pano ve audit log ile hesap verebilirlik. Kapsamda 13 madde var; bulut yayını, üniversite SSO'su, e-posta/SMS, RFID, satın alma ve ceza kapsam dışı çünkü ya anlaşma ya donanım gerekiyor. Dokuz paydaş belirledik ve ilgi/etki derecelendirdik: öğrenciler, personel, teknisyenler, lab koordinatörü, IT, KVKK sorumlusu, satın alma, ders hocası ve ekibimiz."

**Slayt 5 (35 sn):** "29 fonksiyonel ve 24 fonksiyonel olmayan gereksinim çıkardık; MoSCoW ile önceliklendirdik, her birinin kabul kriteri var. Bunları dört aktör için 13 use case olarak modelledik: öğrenci, lab personeli, teknisyen ve yönetici; yönetici personelin özelleşmişi. Merkezdeki use case 'Inspect Return': cihaz arızalıysa 'Create Fault Ticket' ile genişler ve 'Assign Technician' içerir. İzlenebilirlik matrisi her gereksinimi use case'e, API uç noktasına ve test senaryosuna bağlar; test edilmemiş gereksinim kalmaz."

## 3. "Nasıl çalışıyor" – kendi bölümüm

- **Problem tanımı:** Kaynak `docs/report/sections/02-problem-scope-stakeholders.md`. Üç problem: ulaşılamazlık, kayıp/gecikme, takipsiz hasar. Çözüm: *göz at → rezerve et → onayla → teslim et → iadede muayene → arıza ticket'ı → onarım → tekrar müsait* döngüsünün tamamı + audit log.
- **Fishbone (5.4.2):** Etki: "Lab equipment is often unavailable, lost, or returned damaged without follow-up." Altı dal: Process/Methods, People, Technology/Tools, Policies/Rules, Information/Data, Environment/Resources. Her dalın sistemdeki karşılığı tabloda: örn. Process → FR-09, FR-13–17, FR-27 (durum makineleri, iade muayenesi, otomatik ticket); Policies → FR-09 karar tablosu C1–C4. Çevre/kaynak dalı yazılımla tamamen çözülemez; sistem etkisini görünür kılar (müsaitlik, iş yükü, arıza istatistiği).
- **Paydaşlar (5.2.3):** SH-1…SH-9, ilgi/etki Düşük/Orta/Yüksek. Yüksek etkililer: lab koordinatörü, IT, KVKK sorumlusu, ders hocası, ekip.
- **SMART amaçlar O1–O7** (Tablo 5.2-1), kapsam içi IS-1…IS-13, dışı OS-1…OS-9, varsayımlar A1–A5, kısıtlar K1–K5.
- **Gereksinimler (5.4.3–5.4.4):** FR-01…FR-29 (MoSCoW, kaynak, kabul kriteri); NFR-01…NFR-24 (güvenlik, performans, kullanılabilirlik, erişilebilirlik, taşınabilirlik…). Örn. NFR-01 bcrypt cost 12, NFR-03 login limiti 10/15 dk.
- **Use case'ler (5.6.1):** UC-01 Log in … UC-13 View reservations; UC-03 Request reservation «include» Check eligibility (C1–C4); UC-06 Inspect return «extend» Create fault ticket, «include» Assign technician. User story'ler 5.6.2.
- **Fact-finding:** dört teknik: anket (öğrenci FF-S1, personel FF-S2), yarı yapılandırılmış görüşme (FF-I1), gözlem (FF-O1), doküman incelemesi (FF-D1). Araçlar `docs/fact-finding/` içinde. **Önemli:** raporda sonuç tabloları şu an `[TEAM INPUT REQUIRED]` olarak boştur ve `docs/fact-finding/results/` klasörü boştur. Gerçek anket sayılarını (n, yüzde) eldeki CSV'den siz girmeden sunumda **hiçbir yüzde söylemeyin**; "toplama penceresi 1–3 Aralık, sonuçlar rapora işlenecek" deyin. Fishbone nedenleri hipotezdir; veriyle doğrulanır/çürütülür.

## 4. Muhtemel sorular ve kısa cevaplar

1. **Gereksinimleri nasıl topladınız?** Dört teknikle (anket, görüşme, gözlem, doküman) üçgenleme yaptık; ayrıca ders yönergesi ve 1. iterasyon prototipi girdi oldu. Sonuçlar bölüm 5.4.1'de.
2. **Anket kaç kişiye yapıldı, sonuç ne?** Hedef ≥20 öğrenci ve ≥3 personel; kesin n ve yüzdeleri yalnızca CSV'deki verilerle bildiriyoruz. (Veri yoksa dürüst olun: toplama sürüyor/rapora işleniyor.)
3. **Neden bu kapsam, SSO neden yok?** SSO için IT'nin kimlik bilgisi ve onayı gerekir; e-posta/SMS ve RFID donanım/anlaşma ister; hepsi gelecek çalışma olarak bırakıldı.
4. **İş kuralları (3 aktif rezervasyon, 14 gün) nereden geldi?** Ekibin önerdiği makul lab politikası (varsayım A5); personel görüşmesiyle teyit edilmesi gerekiyor.
5. **Fishbone'u nasıl kullandınız?** Kök nedenleri gereksinim gruplarına eşledik; böylece her neden bir FR ile kapsanıyor.
6. **Must/Should/Could nasıl belirlendi?** MoSCoW; çekirdek akış (rezervasyon, onay, iade, otomatik ticket, audit, RBAC) Must; dashboard ayrıntıları daha düşük.
7. **Use case'te «extend» ile «include» farkı?** Include her zaman çalışır (Inspect Return → Assign technician, ticket varsa); extend koşula bağlı (yalnızca arızalıysa Create Fault Ticket).
8. **Yönetici neden personelin genelleştirmesi?** Yönetici personelin her işini yapabilir, ayrıca kullanıcı yönetir; tekrar çizimini önler.

## 5. AI kullanım beyanı

Claude Code (Sonnet) metin taslağı, paydaş tablosu ve gereksinim ifadelerinin taslağı ile anket/görüşme formlarının taslağı için kullanıldı; toplanan cevapların özetinde yardım aldı. **Ham veriyi (anket, görüşme, gözlem) AI üretmedi**, ekip gerçek katılımcılardan topladı. Bölümleri 5.2 ve 5.4'ü gözden geçiren sizsiniz: gereksinim numaralarını, use case'leri ve fishbone-gereksinim eşlemesini AI'ya sormadan anlatabilmelisiniz.
