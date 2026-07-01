# Frontend Guidelines

Bu dosya KariyerAI web ve mobil arayuzunde menu, navigasyon, layout, animasyon ve erisilebilirlik kurallarini tanimlar. Yeni bir ekran, menu, drawer, tab, dropdown veya animasyon eklemeden once bu dosyayi oku.

## Urun Hissi

KariyerAI is arayan kullanicinin karar yorgunlugunu azaltir. Arayuz sakin, taranabilir ve is odakli olmalidir. Gorsel dil profesyonel SaaS hissi vermeli; gereksiz parlak animasyon, pazarlama tipi hero agirligi veya suslu dashboard kart kalabaligi kullanma.

## Bilgi Mimarisi

Ana uygulama navigasyonunu su is akislari etrafinda kur:

- Dashboard: son analizler, bekleyen aksiyonlar, kota ve hizli baslatma.
- CV: CV yukleme, surumler, analizler ve duzeltme onerileri.
- Jobs: ilan ekleme, ilan-CV eslesmesi ve basvuru hazirligi.
- Roadmap: hedef rol, skill gap ve ogrenme plani.
- Interview: mock mulakat oturumlari ve feedback.
- Settings: profil, guvenlik, plan, veri izinleri.

Top-level navigasyon 5 ana hedefi gecmesin. Daha az kullanilan bolumleri `Settings`, overflow menu veya secondary sidebar altina al.

## Web Navigasyon

- Authenticated app icin desktop'ta sol sidebar kullan.
- Marketing veya public sayfalarda ust nav kullan; app icinde ust nav'i ana navigasyon olarak buyutme.
- Sidebar collapse edilebilir olabilir, fakat ikonlar tooltip ve `aria-label` ile anlasilir kalmali.
- Aktif route'u hem renk hem de sekil/agirlik farkiyla belirt.
- Navigation link'leri normal `<a>`/framework link semantiginde kalmali.
- Site navigasyonu icin ARIA `menu`/`menubar` rollerini kullanma; bu roller uygulama komut menuleri icindir.
- Dropdown navigation gerekiyorsa W3C disclosure pattern kullan: button, `aria-expanded`, `aria-controls`, Escape ile kapanma, focus yonetimi.

## Mobil Web ve Native Navigasyon

- Mobilde ana 3-5 hedef icin bottom tab kullan.
- CV yukleme, ilan ekleme gibi tekil ana aksiyonlari ilgili ekran icinde primary button olarak ver; tab bar'i action button alanina cevirmeme.
- Drawer'i secondary veya seyrek kullanilan hedefler icin kullan: Settings, Billing, Help, Legal.
- Bottom tab + drawer + nested tabs yapisini sinirla. Bir ekranda kullanici ayni anda iki farkli navigasyon modelini ogrenmek zorunda kalmamali.
- React Navigation/Expo Router'da nesting'i minimumda tut. Ayni navigator tipini ic ice koyma.
- Mobilde geri davranisi platform beklentisine uygun olmali; Android hardware back, iOS swipe-back ve deep link senaryolarini test et.

## Menu ve Dropdown Kurallari

- Navigasyon menusu ile aksiyon menusunu karistirma.
- Aksiyon menusunde sadece komutlar bulunur: rename, delete, duplicate, export, share.
- Link listesi iceren acilir bolum icin disclosure kullan.
- Menu sadece hover ile acilmamali; click/tap ve klavye ile calismali.
- Kapanma kosullari net olmalidir: Escape, disari click/tap, route change.
- Tehlikeli aksiyonlari menu icinde tek tikla calistirma; confirm dialog veya undo sun.
- Menu elemanlari en az 44px dokunma hedefi saglamali.

## Animasyon Prensipleri

- Animasyonu bilgi hiyerarsisini anlatmak icin kullan; dikkat dagitmak icin kullanma.
- Kisa UI gecisleri icin 150-250ms araligini hedefle.
- Buyuk panel, drawer veya modal gecisleri 200-300ms olabilir.
- Sadece `opacity` ve `transform` animasyonlarini tercih et; layout thrash uretecek width/height/top/left animasyonlarindan kacin.
- Loading animasyonlari sonsuz bekleme hissi vermemeli; uzun AI islerinde adim ve durum metni goster.
- Skeleton kullanirken gercek layout boyutlarini koru; icerik gelince ziplama olmamali.
- Puan, skor ve progress animasyonlari kullanicinin sonucu anlamasina yardim etmeli; sayisal deger ekranda statik olarak da okunmali.

## Reduced Motion

- Web'de `prefers-reduced-motion` destekle.
- Mobilde React Native `AccessibilityInfo.isReduceMotionEnabled()` veya animasyon kutuphanesinin reduced motion API'sini kullan.
- Reduced motion acikken non-essential animasyonlari kapat veya cross-fade'e indir.
- Animasyon kapandiginda bilgi kaybi olmamali.
- QA'da reduced motion acik ve kapali durumlari test et.

## Erisilebilirlik

- Her form input'unda label kullan.
- Hata mesajini input ile programatik bagla.
- Focus trap gereken modal/drawer icinde focus disari kacmamali.
- Klavye ile temel akislari tamamlanabilir yap.
- Renk tek basina durum anlatmamali.
- Kontrast WCAG AA seviyesini hedeflemeli.
- Icon-only button icin `aria-label` veya native accessibility label zorunludur.

## KariyerAI Ekran Kurallari

- CV analiz sonucunda ilk bakista "en onemli 3 aksiyon" gorunmeli.
- Ilan eslesme ekraninda eksik becerileri oncelik ve kanit ile goster.
- Roadmap ekraninda zaman, oncelik ve hedef rol baglami birlikte gorunmeli.
- Mock mulakat ekraninda soru, kullanici cevabi, AI feedback ve tekrar dene aksiyonu ayni zihinsel akista kalmali.
- AI tarafindan uretilen metinlerde kopyala, duzenle ve yeniden uret aksiyonlari gorunur olmali.

## Frontend QA Checklist

- Desktop, tablet ve mobil viewport kontrol edildi.
- Keyboard navigation calisiyor.
- Screen reader label'lari temel aksiyonlarda var.
- Reduced motion acik durumda UI bozulmuyor.
- Menu/drawer/tab aktif state dogru.
- Loading, empty, error ve success state'leri tamam.
- Text overflow yok.
- Navigation deep link ve back davranisi test edildi.
