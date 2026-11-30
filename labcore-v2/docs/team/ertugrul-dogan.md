# Ertuğrul Doğan – UX/UI Designer

Öğrenci no: 2309111034 · Section 2 · Slayt: **8 (Analiz modelleri; aktivite diyagramı ve DFD kısmı)**. Ayrıca **sunum slaytlarının görsel tasarımı sizin işiniz**; tasarım kararlarını da anlatabilmelisiniz.

## 1. Katkı matrisindeki payım (birebir)

- **Rapor bölümleri:** 5.6.3 UML Activity Diagrams, 5.6.4 Data Flow Diagrams (metin).
- **Diyagramlar:** aktivite diyagramları (`activity-reservation-request`, `activity-return-inspection`); DFD'ler (`dfd-context`, `dfd-level0`, `dfd-level1`); user flow (`user-flow`); wireframe'ler (`wireframe-dashboard`, `wireframe-equipment`, `wireframe-return-dialog`).
- **Kod:** `apps/web/src/components/ui` (tasarım sistemi: buton, form, rozet, tablo, diyalog, layout token'ları).
- **Diğer:** sunum slaytları ve görsel tasarım, ekranların kullanılabilirlik incelemesi.

## 2. Konuşma metni (30 sn, slayt 8'in ilk kısmı; Berke karar tablosunu devralır)

"Aynı iş akışını üç bakışla modelledik. Sol: UML aktivite diyagramı, iade muayenesini lab personeli, sistem ve teknisyen yüzme şeritleriyle gösteriyor; arızalı yolda fork ve join, transaction içindeki paralel güncellemeleri temsil ediyor. Orta: veri akış diyagramları Gane-Sarson notasyonunda; bağlam diyagramı, altı süreç ve beş veri deposu içeren Seviye 0 ve 'Handle Returns' için Seviye 1 var. Üç seviye birbiriyle dengeli: bir sürecin girdi ve çıktıları, alt seviyedeki açılımının girdi ve çıktılarına eşit. Şimdi Berke karar tablosunu anlatacak."

(Süre kalırsa: "Slaytların tasarım sistemi de uygulamanınkiyle aynı: tek vurgu rengi #0F5E8C, açık gri paneller, Arial, büyük rakamlı çağrı kutuları.")

## 3. "Nasıl çalışıyor" – kendi bölümüm

**Kullanıcı akışları (`user-flow`):** Login → rol bazlı Dashboard → görev → onay. Öğrenci: Equipment → Request → My reservations. Personel: Reservations desk (Pending → Approve; Checked out → Return). Teknisyen: Fault tickets → Start → Resolve. Yönetici: Users. Her rol yalnızca kendi menü öğelerini görür.

**Wireframe'ler:** düşük sadakatli, gri tonlu, numaralı açıklamalı: `wireframe-dashboard` (KPI kartları, dikkat listesi, en arızalı ekipman), `wireframe-equipment` (arama, filtre, durum rozetli tablo, role göre eylemler), `wireframe-return-dialog` (OK/Faulty, açıklama, öncelik, "otomatik atanır" notu).

**Tasarım sistemi kararları (`apps/web/src/components/ui`):** `Button`, `Badge` (durum rozetleri), `Card`, `Dialog`, `ConfirmDialog`, `Field`/`Textarea`/`Select`, `Table`, `Tabs`, `Pagination`, `Skeleton`/`Spinner`/`EmptyState`/`DataState` (yükleme, boş, hata durumları). Marka rengi `--color-brand-600: #0f5e8c` (tek vurgu), metin koyu slate, açık gri paneller. Kararlar: tek vurgu rengi, durumlar için tutarlı rozetler, yıkıcı eylem (arıza bildir) için `danger` buton varyantı, odak halkası ve etiketli formlar (erişilebilirlik), mobilde tek kolon (375 px için hamburger menü, NFR-15).

**Aktivite diyagramı gösterimi:** başlangıç/bitiş düğümleri, karar eşkenar dörtgenleri (C1–C4), fork/join çubukları, yüzme şeritleri: `activity-reservation-request` → Student / System / Lab Staff; `activity-return-inspection` → Lab Staff / System / Technician. Arızalı yol: ticket oluştur, cihazı kilitle, en az yüklü teknisyeni ata, audit yaz.

**DFD notasyonu (Gane-Sarson):** yuvarlak köşeli dikdörtgen = süreç; kare = dış varlık (köşesi koyu olan varlık tekrarlanan kopyadır); açık uçlu dikdörtgen = veri deposu (D1–D5); oklar = veri akışı (F1–F18). Bağlam diyagramı sistemi tek süreç (0) olarak, dört dış varlıkla gösterir. Seviye 0: süreçler 1.0 Authenticate User, 2.0 Manage Equipment, 3.0 Process Reservations, 4.0 Handle Returns, 5.0 Manage Fault Tickets, 6.0 Produce Reports/Dashboard. Seviye 1 (4.0): 4.1 Record Return Inspection, 4.2 Update Equipment Status, 4.3 Create Fault Ticket, 4.4 Assign Technician, 4.5 Write Audit Entry. **Dengeleme:** bağlam akışları (F-numaraları) Seviye 0 süreçlerine, 4.0'ın girdi/çıktıları Seviye 1'e eşleşir (rapor Tablo 5.6-15, 5.6-16).

## 4. Muhtemel sorular ve kısa cevaplar

1. **DFD ile aktivite diyagramı farkı?** DFD veri nerede nasıl akıyor ve hangi depoda duruyor sorusunu yanıtlar; aktivite diyagramı adımların sırasını, kararları, paralelliği ve kimin yaptığını gösterir.
2. **Dengeleme (balancing) nedir?** Üst seviyedeki sürecin girdi ve çıktıları, onun alt seviye açılımının girdi/çıktılarıyla aynı olmalı; bunu tabloyla kontrol ettik.
3. **Neden Gane-Sarson?** Süreç, depo ve dış varlık ayrımı net; ders kaynaklarında (Dennis, Kendall) kullanılan gösterim.
4. **Fork/join neyi gösteriyor?** Arızalı iadede reservation, equipment ve ticket güncellemelerinin tek transaction içinde birlikte olduğunu; birinin başarısız olması hepsini geri alır.
5. **Tasarım sistemini neden böyle kurdunuz?** Tutarlılık ve azaltılmış karar yükü: tek vurgu rengi, yeniden kullanılabilir bileşenler, 4 rol için aynı görsel dil; TAM araştırması (Davis) kolay kullanım ve yararlılığı kabulün belirleyicisi olarak gösteriyor.
6. **Kullanılabilirlik testi yaptınız mı?** Ekranların kullanılabilirlik incelemesi yaptık (katkı matrisi); resmi kullanıcı testi yok, bu sınırlamadır.
7. **Mobil uyumluluk?** Pano 375×812 ekranda tek kolona iner, menü düğmesi çıkar (NFR-15, ekran görüntüsü 15).
8. **Erişilebilirlik?** Etiketli form alanları, odak halkası, aria-label'lı düğmeler, durum bilgisinin yalnızca renkle verilmemesi (rozet metni); NFR-23/NFR-24.

## 5. AI kullanım beyanı

Aktivite diyagramı, DFD üretimi ve UI tasarım sisteminin kodlanması Claude Code (Sonnet) ile yapıldı; UI tasarımı ekibin UX gereksinimlerinden uygulandı. Sunum taslağı ve konuşmacı notları da AI destekli hazırlandı (Ertuğrul ve Deniz inceledi). **Siz notasyonu, renk/tipografi kararlarını ve diyagram içeriğinin doğruluğunu kontrol edip onayladınız.** Bir DFD akışını (örn. F10, F12) ya da bir tasarım kararını sorulduğunda diyagram üzerinde kendiniz gösterebilmelisiniz.
