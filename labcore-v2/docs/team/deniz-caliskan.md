# Deniz Çalışkan – Project Manager

Öğrenci no: 2409011057 · **Section 1** · Slaytlar: **6 (Süreç modeli, WBS, Gantt, kritik yol), 17 (Ekip katkısı ve AI kullanımı)**; slayt 7'de Berke'nin ardından kısa bir bağlantı cümlesi.

## 1. Katkı matrisindeki payım (birebir)

- **Rapor bölümleri:** 5.1 Executive Summary; 5.5 Software Process Model and Project Management; 5.13 Team Roles and Contribution Matrix; 5.14 AI Usage Statement.
- **Diyagramlar:** WBS, Gantt şeması, kritik yollu PERT ağı.
- **Kod:** yok.
- **Diğer:** sprint planlama ve takibi, toplantı koordinasyonu, final teslim kontrol listesi, video kurgusu.

## 2. Konuşma metni (60–90 sn)

**Slayt 6 (40 sn):** "Süreç modeli olarak yinelemeli-artımlı yaklaşımı seçtik: Scrum rollerini ve bir haftalık sprintleri alıyoruz, ama WBS, PERT ve maliyet temeli gibi plan odaklı iskeleti koruyoruz. Waterfall ve V-model geç geri bildirim nedeniyle, spiral yük nedeniyle, saf Scrum da ders bir temel plan istediği için tam seçilmedi. WBS 7 faz ve 28 iş paketi; her paketin tek sorumlusu var. PERT beklenen süreyi 49,83 iş günü hesapladı, elimizde 50 gün var, standart sapma 1,48 gün. Kritik yol 14 faaliyetten oluşuyor, proje tüzüğünden rapor birleştirmeye kadar. Cuma 4 Aralık'a kadar bitirme olasılığı analitik olarak yüzde 54,5, Monte Carlo kontrolümüzde yüzde 31,4. Yani takvim riski yüksek ve bunu açıkça söylüyoruz. 1. iterasyonu iş kurallarını erken doğrulamak ve riski erken azaltmak için prototip yaptık."

**Slayt 7 sonu (5 sn):** "Modelin bulduğu efor ile ekip kapasitesi arasındaki fark, bu sıkışık takvimin nedeni."

**Slayt 17 (35 sn):** "Bu katkı matrisi; her üye onayladı ve kendi bölümünü açıklayabilir. Egemen backend ve veritabanı; Aytaç mimari, paylaşılan sözleşme ve tasarım desenleri; Kerem problem analizi, gereksinimler ve use case'ler; İlyas test paketleri; Ertuğrul UX, tasarım sistemi, aktivite diyagramları ve DFD'ler; Berke fizibilite, değer hesapları ve karar tabloları; Emin React sayfaları ve literatür; ben planlama, WBS, PERT ve Gantt, koordinasyon ve bu beyan. Yapay zekâda yalnızca Claude Code kullandık. Tasarım kararlarını ekip, sözleşmeye yazarak, üretimden önce verdi; kod testlerden geçmek zorundaydı; her kaynak DOI ile doğrulandı; anket verisi gerçek katılımcılardan geldi; hesaplar yeniden çalıştırılabilir."

## 3. "Nasıl çalışıyor"

### 3.1 SDLC seçimi (5.5.1)
- **Yinelemeli-artımlı, Scrum'dan esinli.** 1 haftalık sprint (Pazartesi planlama, iki sabit stand-up, Cuma review + retrospektif); PM Scrum Master rolü.
- **İki iterasyon:** (1) Flask/SQLite prototipi, 22 Eki – 18 Kas, iş paketleri 4.1–4.3: iş kurallarını (karar tablosu C1–C4, durum makineleri) personelle doğrulamak ve fonksiyonel riski erken azaltmak; (2) React/Node.js/PostgreSQL sistemi, 19–27 Kas, iş paketleri 5.1–5.6: doğrulanmış kuralların katmanlı, tipli mimaride yeniden yazımı.
- **Karşılaştırma (Tablo 5.5-1):** Waterfall (geç geri bildirim) reddedildi; V-model (ağır test planlama yükü, ardışık) reddedildi, ama test seviyesi eşlemesi test planında kullanıldı; Spiral (döngü yönetimi yükü) reddedildi, risk kaydı tutuldu; Saf Scrum kısmen alındı (temel plan yok); **Seçilen: yinelemeli-artımlı, Scrum'dan esinli.**

### 3.2 WBS (5.5.2)
**7 faz, 28 iş paketi:** 1 Initiation (1.1–1.3), 2 Analysis (2.1–2.4), 3 Design (3.1–3.4), 4 Implementation iteration 1 (4.1–4.3), 5 Implementation iteration 2 (5.1–5.6), 6 Testing (6.1–6.3), 7 Documentation and presentation (7.1–7.5). Her paketin sahibi, öncülü ve (o, m, p) üç noktalı tahmini var (`docs/calculations/output.txt`, bölüm d).

### 3.3 PERT/CPM (5.5.4)
- **Formüller:** te = (o + 4m + p)/6; varyans = ((p − o)/6)². Örnek: 4.2 Flask UI: o=9, m=11, p=14 → te = (9+44+14)/6 = **11,17**, varyans 0,694.
- **İleri/geri geçiş:** ES = öncüllerin en büyük EF'i; EF = ES + te; LF = ardılların en küçük LS'i; LS = LF − te; bolluk = LS − ES. Bolluk 0 olanlar kritik.
- **Kritik yol (14 faaliyet):** 1.1 → 1.3 → 2.1 → 2.3 → 4.1 → 4.2 → 4.3 → 5.1 → 5.3 → 5.4 → 6.2 → 6.3 → 7.3 → 7.4. (7.5 sunum/video paralel sıfır bollukta, eşitlik.)
- **Beklenen süre TE = 49,83 iş günü.** Yol varyansı = 2,194 → **σ = √2,194 = 1,481 gün**.
- **Olasılık:** teslim Cuma 4 Aralık 2026 = iş günü 50; Z = (50 − 49,83)/1,481 = **0,11**; P(T ≤ 50) = Φ(0,11) = **%54,48**. Monte Carlo (üçgen dağılım, 20.000 koşu, tohum 307): ortalama 50,92 gün, P = **%31,4**. Yakın-kritik (bolluk < 3 gün): 5.2 (0,17), 5.6 (0,83), 5.5 (1,83).
- **Gantt:** başlangıç 28 Eylül 2026 (Pzt), plan bitişi Cuma 4 Aralık; Cumartesi–Pazar (5–6 Aralık) planlanmamış tampon; teslim 6 Aralık Pazar 23:59.

### 3.4 Katkı matrisi ve AI beyanı (5.13, 5.14)
Matris biçimi proje yönergesi Bölüm 6'dan. **Eksik/imzasız matris 0 nedenidir:** Tablo 5.13-3'ü her üye imzalayıp ("Approved") tarihlemeden PDF teslim edilmez; **bunu teslim öncesi mutlaka kontrol edin.** AI beyanı Tablo 5.14-1: her bölüm ve yazılım parçası için araç, amaç ve gözden geçiren öğrenci. Yalnızca Claude Code (Claude Opus 5.5 ve Sonnet); başka araç yok.

## 4. Muhtemel sorular ve kısa cevaplar

1. **Neden Waterfall değil?** Personel ilk uygulamayı çok geç görürdü; kural hataları pahalı bulunurdu. Bir haftalık sprint ve ilk iterasyon prototip geri bildirimi sağladı.
2. **Neden saf Scrum değil?** Ders maliyet/takvim temeli (WBS, PERT, tahmin) istiyor; kalıcı ürün sahibi ve açık uçlu kapsam yok, ekip kısmi zamanlı.
3. **Kritik yol nedir, sizin kritik yolunuz hangisi?** Gecikmesi proje bitişini geciktiren, bolluğu 0 olan zincir; bizimki 14 faaliyet, ağırlıkça 4.2 (11,17 gün).
4. **Zamanında bitirme olasılığınız neden bu kadar düşük?** Plan 50 günde 49,83 gün bekliyor, neredeyse hiç tampon yok: analitik %54,5, simülasyon %31,4. Riskimizi biliyoruz; 1. iterasyon prototipi yedek planımızdı.
5. **σ nasıl hesaplandı?** Kritik yol üzerindeki faaliyet varyanslarının toplamının karekökü: √2,194 = 1,48 gün.
6. **Yakın-kritik faaliyetler?** 5.2, 5.6, 5.5; bolluk 3 günden az, gecikirse kritik hale gelir.
7. **Kimin ne yaptığını nasıl takip ettiniz?** Her iş paketinin tek sorumlusu ve gözden geçireni var (CONTRACT §9, katkı matrisi); haftalık sprint planlama/review/retro.
8. **AI'yı nasıl kontrol ettiniz?** Tasarım kararları sözleşmeye önce yazıldı; kod testlerle sınandı; kaynaklar DOI ile doğrulandı; hesaplar yeniden çalıştırılabilir; her öğrenci kendi bölümünü gözden geçirdi ve açıklayabilir.

## 5. AI kullanım beyanı

5.1 Executive Summary, 5.5, 5.13 ve 5.14 Claude Code (Opus 5.5 / Sonnet) ile taslaklandı; WBS, Gantt ve PERT şemaları ve PERT/CPM hesabı betikle üretildi (`docs/calculations/calculations.py`, Berke ile birlikte gözden geçirildi). **Siz** bu bölümlerin gözden geçirenisiniz: kritik yol hesabını (te, ES/EF/LS/LF, bolluk, σ, Z) elle tekrarlayabilmeli ve beyanın her satırını açıklayabilmelisiniz. Ayrıca sunum ve video taslağı AI destekliydi; Ertuğrul ile birlikte siz incelediniz.
