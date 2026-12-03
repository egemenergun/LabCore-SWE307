# Berke Göçü – Value / Finance Analyst

Öğrenci no: 2309111057 · Section 2 · Slaytlar: **7 (Efor tahmini), 8 (karar tablosu kısmı), 12 (Alternatifler ve karar matrisi), 13 (Fizibilite), 14 (Değer: NPV/ROI/payback)**. En çok konuşan üyelerden birisiniz; rakamları ezberleyin.

## 1. Katkı matrisindeki payım (birebir)

- **Rapor bölümleri:** 5.9 Alternative Approaches; 5.10 Feasibility Analysis; 5.11 Value and Benefit Analysis; 5.5.3 Effort Estimation (D. Çalışkan ile); 5.6.5 Decision Tables.
- **Diyagramlar:** karar tabloları (rezervasyon uygunluğu, iade muayenesi).
- **Kod:** `docs/calculations/calculations.py`, `LabCore_Financials.xlsx` (FPA, COCOMO, PERT, NPV/ROI/payback, karar matrisi).
- **Diğer:** varsayım kaydı (assumption register), duyarlılık analizi.

Tüm sayılar `docs/calculations/output.txt` ve `results.json` dosyalarındandır; `python3 docs/calculations/calculations.py` ile yeniden üretilir.

## 2. Konuşma metni (toplam yaklaşık 3 dk, beş slayt)

**Slayt 7 (45 sn):** "Boyutu gerçek tablolar ve uç noktalardan IFPUG fonksiyon puanıyla saydık: 5 iç mantıksal dosya, 14 giriş, 1 çıkış, 9 sorgu; ayarlanmamış puan 131. 14 genel sistem özelliğinin toplamı 39, yani değer ayarlama faktörü 1,04 ve ayarlı puan 136,24. TypeScript için fonksiyon puanı başına 50 satır alınca 6.812 satır, yani 6,8 KLOC. Temel COCOMO organic 18,00 kişi-ay ve 7,5 ay veriyor. Ara COCOMO'da çaba ayar faktörü 1,3184; 31,63 kişi-ay ve 9,29 ay. Ekip kapasitemiz 800 saat, yani 5,26 kişi-ay; model bunun 3,4 ile 6 katı çünkü COCOMO tam zamanlı profesyonel varsayar. Bu yüzden maliyette gerçek 800 saati kullandık." (Deniz son cümleyi ekler: "bu da kritik yoldaki sıkışıklığımızın nedeni.")

**Slayt 8 (20 sn):** "Karar tablosu: dört koşul, C1'den C4'e, 2'nin 4. kuvveti 16 kural. Kod koşulları sırayla kontrol eder, ilk yanlış koşul yanıtı belirler: uygun değil, gecikmiş ödünç, en çok üç rezervasyon, geçersiz son tarih. 16 kuraldan yalnızca biri rezervasyon oluşturur. İade tablosunda 8 kural, sadeleştirmeyle 4'e iner."

**Slayt 12 (35 sn):** "Beş alternatif: A1 ticari SaaS, A2 Snipe-IT artı osTicket, A3 tablo ve e-posta, A4 kendi geliştirdiğimiz sistem, A5 Flask SQLite prototipi. Yedi ağırlıklı kriter: iş akışına uyum yüzde 25; maliyet, KVKK ve süre/risk yüzde 15; kullanılabilirlik, bakım ve ölçeklenebilirlik yüzde 10. A4 4,10 ile birinci; sonra A5 3,60, A2 3,40, A1 3,35, A3 2,65. Eşit ağırlıkta A4 yine 4,00; uyum ağırlığı yüzde 15'e inince 3,98."

**Slayt 13 (30 sn):** "Beş fizibilite boyutu. Operasyonel ve teknik olarak uygun. Hukuki olarak uygun, ama üniversite KVKK sorumlusu dayanağı ve VERBİS durumunu onaylamalı. Takvim yüksek riskli: beklenen süre 49,83 gün, elimizde 50 gün var; zamanında bitirme olasılığı analitik yüzde 54,5, simülasyonda yüzde 31,4. Ekonomik olarak ise nakit tasarrufu sağlayan bir yatırım olarak uygun değil: NPV eksi 438.847 TL. Bu yüzden kararımız: sistemi hizmet kalitesi ve izlenebilirlik için kurmak, tasarruf için değil."

**Slayt 14 (50 sn):** "Tüm tutarlar TL. Başlangıç yatırımı 272.400: 800 saat çarpı 300 TL, yüzde 10 yedek ve eğitim. Yıllık işletme 54.456. Faydaları laboratuvar personeli görüşmesinden hesapladık: laboratuvar başına haftada yaklaşık 7,5 ödünç, dört laboratuvarda yılda 840 ödünç, ödünç başına 3–5 dakika, iadelerin yüzde 3–5'i arızalı. Görüşülen laboratuvarda online rezervasyon zaten var; bu yüzden yalnızca LabCore'un ek faydasını saydık: birinci yıl 5.600 TL. Beş yılda faydaların bugünkü değeri 19.079, maliyetlerin 457.925; NPV eksi 438.847 TL, ROI eksi yüzde 95,8, beş yıl içinde geri ödeme yok. TCMB'nin yüzde 36 politika faiziyle de NPV eksi 425.218. Başabaş için faydanın 24 kat büyük olması gerekir. Sonucu dürüstçe gösteriyoruz: LabCore'un değeri somut değil; bilinen arızalı cihaz tekrar ödünç verilmiyor, onarımlar görünür, rezervasyon ve arıza tek kayıtta, her adım izlenebilir. Anketteki öğrencilerin yüzde 63'ü arızalı cihaz aldığını söyledi; çözdüğümüz sorun bu."

## 3. "Nasıl çalışıyor" – formüller ve rakamlar

### 3.1 Function Point Analysis (IFPUG)
- **ILF (5):** Users, Equipment, Reservations, FaultTickets, AuditLog; her biri düşük karmaşıklık (RET=1, DET 8–13) → 5×7 = **35**. **EIF: 0** (kimlik doğrulama yerel; dış API/rehber yok).
- **EI (14 işlem):** 3 düşük×3 + 10 ortalama×4 + 1 yüksek×6 = **55** (yüksek olan: iade muayenesi `POST /reservations/:id/return`, DET 6, FTR 5).
- **EO (1):** `GET /dashboard/stats`, yüksek = **7**. **EQ (9):** 4 düşük×3 + 4 ortalama×4 + 1 yüksek×6 = **34**.
- **UFP** = 35 + 0 + 55 + 7 + 34 = **131**. Sayılmayanlar: `/health`, `/auth/logout` (teknik), gecikme bayrağı (EQ5/EO1 içinde türetilir).
- **TDI** = 4+1+2+1+2+5+4+4+3+2+3+3+2+3 = **39** (14 GSC, her biri 0–5). **VAF** = 0,65 + 0,01×39 = **1,04**. **AFP** = 131 × 1,04 = **136,24**.

### 3.2 LOC ve COCOMO
- **LOC** = 136,24 × 50 LOC/FP = **6.812** (KLOC 6,812); varsayım: elle yazılmış uygulama kodu (apps/api, apps/web, packages/shared), test/config/SQL/üretilmiş kod hariç; TS/JS için QSM aralığı 47–53, orta nokta 50.
- **Basit COCOMO (organic):** E = 2,4·KLOC^1,05 = 2,4×7,4979 = 17,995 ≈ **18,00 kişi-ay**; D = 2,5·E^0,38 = **7,50 ay**; P = E/D = **2,40** kişi.
- **Ara COCOMO (organic):** E = 3,2·KLOC^1,05 × EAF. **EAF = 1,3184** (15 maliyet etkeni çarpımı; öne çıkanlar: SCED çok düşük 1,23, ACAP düşük 1,19, AEXP 1,13, VEXP 1,10, LEXP 1,07, TURN 0,87, DATA 0,94, MODP/TOOL yüksek 0,91). E_nominal = 23,99 → **E = 31,63 kişi-ay**, **D = 9,29 ay**, **P ≈ 3,40**.
- **Yorum:** ekip kapasitesi = 8 öğrenci × 10 hafta × 10 saat = **800 saat = 5,26 kişi-ay** (152 saat/kişi-ay). Temel model 2.735 saat = kapasitenin **3,42 katı**; ara model 4.808 saat = **6,01 katı** (80 saat/haftayla 60,1 hafta).

### 3.3 Maliyet (TL)
- Geliştirme: 8×10×10 = **800 saat × 300 TL = 240.000**; yedek %10 = **24.000**; donanım/yazılım **0** (açık kaynak, mevcut üniversite ekipmanı); eğitim: 12 kişi×2 sa×250 = **6.000** + eğitmen 2×2×2×300 = **2.400**.
- **Başlangıç yatırımı (Yıl 0) = 272.400.**
- **İşletme (Yıl 1):** VM payı 18.000 + BT bakımı 25.200 + yedekleme 2.400 + elektrik 5.256 + yenileme eğitimi 3.600 = **54.456/yıl**.

### 3.4 Faydalar (Yıl 1 fiyatlarıyla)
**Kanıt:** INT-1 (laboratuvar personeli görüşmesi, araştırma laboratuvarı, katılımcı tahmini): haftada 5–10 ödünç (orta nokta 7,5), ödünç başına 3–5 dk, 30–50 cihaz, filo değeri 3–5 milyon TL, iadelerin %3–5'i arızalı; **online rezervasyon zaten var**, ama arıza durumu rezervasyonla bağlı değil. FF-S1 (öğrenci anketi, n = 27): %74,1 cihazı müsait bulamamış, %63,0 arızalı cihaz almış.

Yıllık ödünç = 4 lab × 7,5 × 28 hafta = **840**. Yalnızca LabCore'un **ek** faydası sayılır:
- **B1** entegre teslim/iade kaydı (sayıldı): (4 − 3) dk × 840 = 14 sa × 250 = **3.500**
- **B4** arızalı cihazın tekrar verilmemesi (sayıldı): 0,04 × 840 = 33,6 arıza × 0,5 = 16,8 vaka × 10 dk = 2,8 sa × 250 = **700**
- **B5** teknisyen koordinasyonu (sayıldı): 33,6 × (15 − 5) dk = 5,6 sa × 250 = **1.400**
- **Toplam (sayılan) = 5.600 TL.**
- Sayılmayanlar (kanıt yok, yalnız senaryo): B2 gecikme takibi 3.360; B3 kayıp/hasar 67.200 (160 cihaz × 30.000 TL; %4 kayıp; %35 azalma); B6 sayım 6.000. Hepsi sayılsaydı potansiyel = **82.160 TL**.
- Cihaz başı değer olarak mühendislik laboratuvarı için temkinli **30.000 TL** kullanıldı; INT-1'in araştırma laboratuvarı değeri (100.000 TL) yalnız S10 senaryosunda.

### 3.5 NPV, ROI, geri ödeme
- Faydalar ve işletme yıllık %25 artar: değer_t = Yıl-1 değeri × 1,25^(t−1). İskonto **r = %32**: DF_t = 1/1,32^t.
- Yıllık nakit akışı (fayda / maliyet / net): Y0 0 / 272.400 / −272.400; Y1 5.600 / 54.456 / −48.856; Y2 7.000 / 68.070 / −61.070; Y3 8.750 / 85.088 / −76.338; Y4 10.938 / 106.359 / −95.422; Y5 13.672 / 132.949 / −119.277.
- **PV faydalar = 19.079; PV maliyetler = 457.925.** **NPV = 19.079 − 457.925 = −438.847 TL.**
- **ROI** = (PV faydalar − PV maliyetler) / PV maliyetler = **−%95,8.**
- **Geri ödeme:** her yılın neti negatif, kümülatif net Y5'te −673.363 → **5 yıl içinde geri ödeme yok** (iskontolu da yok).
- **İskonto duyarlılığı:** r=%25 → NPV −467.824 (ROI −%95,4); r=%32 → −438.847; r=%40 → −413.292 (ROI −%96,2). TCMB %36 → **−425.218** (ROI −%96,0).
- **Senaryolar:** S2 tek lab → −453.155; S3 INT-1 üst sınırlar → −430.102; S4 faydalar −%30 → −444.570; S5 büyüme yok → −386.977; S6 COCOMO-eşdeğer saatler → −1.761.487; S7 mühendislik lablarında rezervasyon yok → −426.922; S8 nakit görünüm (öğrenci saati ücretsiz) → −174.847; S9 B2/B3/B6 da sayılırsa → −178.016; **S10 araştırma lab cihaz değeri 100.000 TL → +356.183** (geri ödeme 1,38 yıl) — tek pozitif senaryo, kanıtı yok.
- **Başabaş:** Yıl-1 faydası **134.412 TL** olmalı = sayılan faydanın **24,0 katı** (nakit görünümde 56.922 TL = 10,2 kat).

### 3.6 Karar matrisi (Bölüm 5.9)
- 5 yıllık TCO (nominal): A1 1.192.364; A2 692.200; A3 139.430; A4 719.322; A5 579.253. Maliyet puanı = 5 − 4×(TCO − TCOmin)/(TCOmax − TCOmin), yarıma yukarı yuvarlama → A1=1, A2=3, A3=5, A4=3, A5=3.
- Ağırlıklar: uyum 25, maliyet 15, KVKK 15, kullanılabilirlik 10, bakım 10, süre/risk 15, ölçeklenebilirlik 10 (toplam 100). Toplamlar: A1 3,35; A2 3,40; A3 2,65; **A4 4,10**; A5 3,60.
- Dayanıklılık: eşit ağırlık → A1 3,57; A2 3,43; A3 2,71; A4 4,00; A5 3,43. Uyum ağırlığı 25→15: A1 3,40; A2 3,45; A3 2,87; A4 3,98; A5 3,55.

### 3.7 Karar tabloları
- **Rezervasyon uygunluğu:** C1 cihaz müsait, C2 gecikmiş ödünç yok, C3 aktif rezervasyon < 3, C4 son tarih gelecekte ve ≤ 7 gün; 2⁴ = 16 kural; yalnız YYYY → rezervasyon oluşturulur (`domain/ReservationEligibilityPolicy.ts`, ilk yanlış koşul kazanır).
- **İade muayenesi:** D1 arızalı, D2 açıklama ≥5 karakter, D3 teknisyen var; 2³ = 8 kural → sadeleştirme sonucu 4 kural (T1 OK: tek başına; T2 arızalı+açıklama yok → 400; T3 arızalı+açıklama+teknisyen → ticket atanır; T4 teknisyen yok → ticket atanmamış).

### 3.8 Fizibilite
Operasyonel: mevcut sırayı korur; Teknik: olgun açık kaynak yığın, riskler (yarış, yarım iş akışı) kısmi unique index ve tek transaction ile; Hukuki: KVKK 6698, veri minimizasyonu, yurt içi barındırma, **DPO/VERBİS onayı gerekir**; Takvim: **yalnızca yüksek riskle**; Ekonomik: **nakit tasarrufu yatırımı olarak uygun değil** (NPV −438.847 TL); değer somut olmayan faydalarda (izlenebilirlik, arıza görünürlüğü, tek kayıt).

## 4. Muhtemel sorular ve kısa cevaplar

1. **Fayda rakamları nereden?** Laboratuvar personeli görüşmesinden (INT-1): haftada 5–10 ödünç, ödünç başına 3–5 dk, %3–5 arızalı iade; aralıkların orta noktası alındı. Dört laboratuvara ölçekleme ve cihaz değeri varsayımdır, raporda öyle etiketli. Görüşme tek bir araştırma laboratuvarından; mühendislik laboratuvarlarında ölçümle doğrulanmalı.
2. **İskonto oranı neden %32?** Nominal TL iskonto oranı, yüksek enflasyon ortamına göre; %25 ve %40 duyarlılığı gösterdik. NPV üç durumda da negatif. TCMB politika faizi 22 Ekim 2026'da %36'ya indirildi (basın duyurusu 2026-45). %32, 5 yıllık ortalama olarak seçildi çünkü faizler düşüş eğiliminde. Güncel %36 ile NPV = −425.218 TL, ROI = −%96,0; sonuç iskonto oranına bağlı değil.
3. **Öğrenci emeği neden ücretlendirildi?** Fırsat maliyetini görmek için 300 TL/sa genç geliştirici eşdeğeri; ücretlendirmeyince (nakit görünüm) NPV yine negatif: −174.847.
4. **COCOMO ile gerçek efor neden bu kadar farklı?** COCOMO tam zamanlı profesyonel ve nominal takvim varsayar; biz kısmi zamanlı, sıkıştırılmış takvimle 800 saatle çıktık. Bu yüzden COCOMO-eşdeğer maliyetle NPV −1.761.487 olur; yalnızca duyarlılık senaryosu.
5. **NPV negatifse proje neden yapıldı?** Ekonomik gerekçe nakit tasarrufu değil. Görüşülen lab zaten online rezervasyon kullanıyor ve haftada yalnızca ~7,5 ödünç var, bu yüzden zaman tasarrufu küçük. LabCore'un değeri somut değil: arızalı cihaz tekrar verilmiyor, onarımlar görünür, rezervasyon ve arıza tek kayıtta, her adım KVKK'ya uygun izlenebilir. Ankette öğrencilerin %63'ü arızalı cihaz aldığını söyledi. Başabaş için 24 kat fayda gerekir; yalnız S10 (cihaz başı 100.000 TL ile kayıp azalması) pozitif, onun da kanıtı yok.
6. **Sonuç sizi zor durumda bırakmıyor mu?** Hayır: rakamları değiştirmek yerine kanıtla tutarlı sonucu gösterdik; karar matrisinde A4 yine 4,10 ile birinci çünkü kriterler yalnız maliyet değil.
7. **Neden A4 kazandı, A1 neden değil?** Otomatik arıza ticket'ı ve KVKK/yerellik ağırlıklı kriterler; SaaS 5 yılda en pahalı (1.192.364 TL) ve veri yurt dışında. Eşit ağırlıkla bile A4 4,00 ile birinci.
8. **Puanlar öznel değil mi?** Kısmen; bu yüzden iki dayanıklılık testi var ve maliyet puanı formülle hesaplanıyor (tek ölçütle yargı yok).
9. **FPA'da neden EIF 0?** Kimlik doğrulama yerel (bcrypt); üniversite rehberi/ERP/dış API okunmuyor. SSO eklenirse 1 EIF (5 FP, düşük) eklenir.

## 5. AI kullanım beyanı

Hesaplama betiğini (`calculations.py`), karar matrisini ve bölüm taslaklarını Claude Code (Sonnet) yazdı; görüşme aralıklarının orta noktalarını Kerem ChatGPT ile hesapladı; **tüm varsayımları ekip belirledi ve siz kontrol ettiniz**, sonuçlar Excel (`LabCore_Financials.xlsx`) ile bağımsız yeniden hesaplandı. Sunumda "AI hesapladı" demeyin: formülü tahtada/yüksek sesle sıfırdan türetebilmelisiniz (UFP → AFP → LOC → COCOMO; yıl yıl nakit akışı → PV → NPV → ROI → geri ödeme).
