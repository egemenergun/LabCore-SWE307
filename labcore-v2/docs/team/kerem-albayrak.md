# Kerem Albayrak – Business Analyst

Öğrenci no: 2309011086 · Section 2 · Slaytlar: **2 (Problem ve fishbone), 3 (Amaçlar, kapsam, paydaşlar), 5 (Gereksinimler ve use case'ler)**.

## 1. Katkı matrisindeki payım (birebir)

- **Rapor bölümleri:** 5.2 Problem Definition, Scope and Stakeholders; 5.4 Fact-Finding and Requirements Analysis; 5.6.1 Use Cases; 5.6.2 User Stories.
- **Diyagramlar:** fishbone diyagramı (`fishbone`), use case diyagramı (`use-case`).
- **Kod / artefakt:** requirements traceability matrix (bölüm 5.4.5).
- **Diğer:** anket ve görüşme tasarımı, öğrenci anketi (form ve analiz), personel görüşmesi, anket analizi (`docs/fact-finding/`).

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
- **Fact-finding (gerçek sonuçlar, rapor 5.4.1):** Yapılan üç teknik: öğrenci anketi (FF-S1), 1 lab personeli görüşmesi (FF-I1), doküman incelemesi (FF-D1: lab kuralları posteri + dolap/tezgâh fotoğrafları). **Yapılmayan:** personel/teknisyen anketi (FF-S2) ve gözlem (FF-O1); bunlar için hiçbir sonuç yoktur ve "planlandı ama yapılmadı" diye söylenmelidir.
- **Öğrenci anketi (Google Forms, yanıtlar 1 Aralık 2026):** 28 gönderim, 27 onaylı, **n = 27** (1 kişi onay vermedi, hariç). Altı kişi hiç ödünç almıyor, tanımlayıcı sonuçlarda tutuldu. Sonuçlar öz-bildirimdir, üniversiteyi temsil etmez; envanter, arıza oranı veya personel süresi kanıtlamaz.
  - **Müsait değil (Q5):** en az bir kez 20/27 = **%74,1** (3–5 kez 11 kişi %40,7).
  - **Arızalı cihaz (Q6):** en az bir kez 17/27 = **%63,0** (2–3 kez 11 kişi %40,7; daha sık 3 kişi %11,1).
  - **Bekleme (Q4):** 15–60 dk 13 kişi **%48,1**; birkaç saat 3 kişi %11,1; 5–15 dk %22,2; 5 dk altı %18,5. 15 dk veya daha uzun toplam 16/27 = %59,3.
  - **Talep kanalı (Q3):** lab masası %25,9; mesajlaşma, e-posta, hoca/asistan her biri %22,2; kağıt/defter %7,4.
  - **Arıza sonrası geri bildirim (Q7, n = 26):** hızlı %38,5; yavaş %30,8; geri bildirim yok %15,4; bildirmedi %11,5; uygulanamaz %3,8.
  - **Likert ortalamaları (1–5):** Q8 cihazları bulmak kolay 3,92 (n = 26); Q9 müsaitliği görmek kolay 3,89; Q10 süreç yeterince hızlı 3,70; Q11 online sistem kullanırım **4,00**; Q12 online talep durumu istiyorum **4,04**. Q11 ve Q12'de 4–5 verenler 17/27 = %63,0.
  - **Q13 en yararlı özellikler (en çok 3):** canlı müsaitlik 12 (%44,4); online rezervasyon 11 (%40,7); kendi rezervasyonunu iptal 11 (%40,7); geçmiş/güncel ödünçler 9 (%33,3); son tarih hatırlatması 8 (%29,6); onarım durumu 4 (%14,8); arama/filtre 4 (%14,8). Hepsi mevcut FR'lere eşlendi (Tablo 5.4-6); hatırlatma yalnızca ekranda gecikme göstergesi olarak kısmen, onarımın beklenen dönüş tarihi modellenmediği için kısmen karşılanıyor.
  - **Açık uçlu (Q14):** 5 yanıt, 3'ü anlamlı; ikisi çevrimiçi rezervasyon ve gerçek zamanlı müsaitlik istiyor, biri "ürünün müsaitliğini görememek" diyor.
- **Görüşme (INT-1, Lab Personeli A, araştırma laboratuvarı, 3 Aralık 2026, notları siz tuttunuz, sözlü onay alındı; rakamlar katılımcı tahmini):** ödünç başına 3–5 dk; haftada 5–10 ödünç; 30–50 cihaz; TRY 3–5 milyon; iade edilenlerin %3–5'i arızalı; öğrenci başına 2–3 cihaz; azami süre 3–7 gün; arıza önce lab sorumlusuna bildirilir (cihaz adı, envanter no, tarih, açıklama), cihaz onarılana dek servis dışı; gecikmede önce hatırlatma, sonra sorumluya bildirim, gerekirse kısıtlama. **En önemli bulgu:** görüşülen laboratuvarda online rezervasyon ve müsaitlik görünümü zaten var; eksik olan, rezervasyonun arıza/bakım/kalibrasyon takibi ve iade muayenesiyle entegrasyonu. Bu yüzden LabCore'un değeri "rezervasyon" değil, **entegrasyon** (arızalı iade → ticket → rezervasyon engeli → onarım sonrası tekrar müsait). Bakım ve kalibrasyon tarihi takibi gelecek çalışma. Görüşme tek kişi ve araştırma laboratuvarı; mühendislik laboratuvarlarına genellenemez.
- **Doküman incelemesi:** Poster yalnızca giriş izni ve güvenlik kurallarını içerir; ödünç süresi, cihaz sayısı, gecikme veya hasar kuralı **yoktur**: bu kurallar bir boşluktur ve LabCore C1–C4 ile biçimlendirir. Dolap fotoğrafında görünür etiket/durum bilgisi yok.
- **Sunumda nasıl anlatılır:** Her zaman "n = 27, öz-bildirim, tek görüşme" deyin. Örnek cümle: "27 öğrencinin %74'ü en az bir kez cihazı müsait bulamadı, %63'ü arızalı cihaz aldı; görüşülen laboratuvarda online rezervasyon zaten var, bu yüzden biz entegrasyona, yani arıza ve iade takibine odaklandık." Yüzdeleri tüm üniversiteye genellemeyin; personel anketi veya gözlem yapılmış gibi konuşmayın.

## 4. Muhtemel sorular ve kısa cevaplar

1. **Gereksinimleri nasıl topladınız?** Üç teknikle: öğrenci anketi, bir personel görüşmesi ve doküman incelemesi (poster ve fotoğraflar); ayrıca ders yönergesi ve 1. iterasyon prototipi girdi oldu. Personel anketi ve gözlem planlandı ama yapılmadı; bunu açıkça söyleyin. Sonuçlar bölüm 5.4.1'de.
2. **Anket kaç kişiye yapıldı, sonuç ne?** 27 onaylı öğrenci yanıtı (28 gönderim, 1 ret); %74,1 müsait olmayan cihaz yaşadı, %63,0 arızalı cihaz aldı, %48,1 15–60 dk bekliyor. Personel anketi yapılmadı; 1 personel görüşmesi var.
3. **Neden bu kapsam, SSO neden yok?** SSO için IT'nin kimlik bilgisi ve onayı gerekir; e-posta/SMS ve RFID donanım/anlaşma ister; hepsi gelecek çalışma olarak bırakıldı.
4. **İş kuralları (3 aktif rezervasyon, 7 gün) nereden geldi?** Personel görüşmesinden (INT-1): katılımcı öğrenci başına en çok 2–3 cihaz ve 3–7 gün önerdi. Biz üst sınırları aldık: 3 aktif rezervasyon, en çok 7 gün (önceki 14 gün bu yüzden 7'ye indirildi).
5. **Fishbone'u nasıl kullandınız?** Kök nedenleri gereksinim gruplarına eşledik; böylece her neden bir FR ile kapsanıyor.
6. **Must/Should/Could nasıl belirlendi?** MoSCoW; çekirdek akış (rezervasyon, onay, iade, otomatik ticket, audit, RBAC) Must; dashboard ayrıntıları daha düşük.
7. **Use case'te «extend» ile «include» farkı?** Include her zaman çalışır (Inspect Return → Assign technician, ticket varsa); extend koşula bağlı (yalnızca arızalıysa Create Fault Ticket).
8. **Yönetici neden personelin genelleştirmesi?** Yönetici personelin her işini yapabilir, ayrıca kullanıcı yönetir; tekrar çizimini önler.

## 5. AI kullanım beyanı

Claude Code (Sonnet) metin taslağı, paydaş tablosu ve gereksinim ifadelerinin taslağı ile anket/görüşme formlarının taslağı için kullanıldı; toplanan cevapların özetinde yardım aldı. **ChatGPT'yi siz kullandınız:** görüşme cevaplarının İngilizceye çevirisi, akademik düzenleme, gereksinim eşleme ve orta nokta hesapları (rapor 5.14'te beyan edildi). Çeviriyi Türkçe cevaplarla karşılaştırıp doğrulamak sizin sorumluluğunuzdur. **Ham veriyi (anket, görüşme, gözlem) AI üretmedi**, ekip gerçek katılımcılardan topladı. Bölümleri 5.2 ve 5.4'ü gözden geçiren sizsiniz: gereksinim numaralarını, use case'leri ve fishbone-gereksinim eşlemesini AI'ya sormadan anlatabilmelisiniz.
