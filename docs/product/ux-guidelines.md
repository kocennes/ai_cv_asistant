# UX Guidelines

Bu dosya KariyerAI urun deneyimi icin karar kaynagidir. Frontend uygulama detaylari icin `docs/engineering/frontend-guidelines.md` dosyasini da oku.

## Deneyim Hedefi

KariyerAI; kaygili is arama surecini sakin, net ve eyleme donuk hale getirmelidir. Kullanici ilk ekranda hangi adimi atacagini anlamalidir: CV yukle, ilan ekle, analiz et, roadmap olustur veya mock mulakata basla.

## Tasarim Prensipleri

- Eylem odakli ol: her ekranda birincil sonraki adim net gorunsun.
- Kanitli tavsiye ver: AI onerisi CV veya ilan metnindeki kanita dayansin.
- Kullaniciya kontrol ver: AI metnini kopyalama, duzenleme, yeniden uretme ve reddetme aksiyonlari sun.
- Stres azalt: yargilayici dil, asiri puan vurgusu ve panik yaratan renk kullanma.
- Progressive disclosure kullan: tum analizi tek seferde yigma; oncelikli 3 aksiyonu once goster.

## Temel Akislar

1. Onboarding: hedef rol, deneyim seviyesi, tercih edilen dil ve lokasyon bilgisi al.
2. CV ekleme: dosya yukleme, kopyala-yapistir veya onceki CV secimi sun.
3. Analiz: ilerleme durumu, beklenen sure ve veri kullanimi bilgisini goster.
4. Sonuc: puan, oncelikli sorunlar, net duzeltme onerileri ve yeniden analiz aksiyonu goster.
5. Ilan optimizasyonu: ilan metni gir, eslesme bosluklarini goster, CV metni oner.
6. Roadmap: eksik becerileri oncelik, sure ve kaynak tipi ile listele.
7. Mock mulakat: soru, cevap, AI feedback ve tekrar deneme dongusu kur.

## Navigasyon ve Menu UX

- Authenticated app icin ana hedefler: Dashboard, CV, Jobs, Roadmap, Interview.
- Settings, Billing, Help ve Legal ikincil navigasyonda yer alir.
- Desktop'ta sol sidebar kullan; mobilde 3-5 ana hedef icin bottom tab tercih et.
- Drawer'i mobilde ikincil hedefler icin kullan; ana gorevlerin uzerine saklama.
- Dropdown'u navigasyon yerine aksiyon listesi icin kullan: export, rename, delete, duplicate.
- Menu sadece hover ile acilmamali; tap/click ve klavye ile calismali.
- Aktif sayfa durumu sadece renk ile degil, ikon/dolgu/kenar/agirlik farkiyla da belli olmali.

## AI Sonuc Ekranlari

Her AI sonucunda su bolumler bulunmali:

- Ozet skor veya durum.
- En onemli 3 aksiyon.
- Kanit: AI bu sonucu hangi CV/ilan parcasina dayandirdi?
- Ornek duzeltme metni.
- Risk veya belirsizlik notu.
- Yeniden uret, duzenle, kopyala ve geri bildirim aksiyonlari.

## Loading, Empty ve Error State

- Loading state bos spinner olmamali; hangi adimin calistigini soyle.
- AI islemi 5 saniyeyi asarsa adim adim ilerleme metni goster: parsing, matching, generating, validating.
- Empty state kullaniciyi ilk aksiyona goturmeli.
- Error state teknik hata kodu yerine cozum onermeli.
- Provider timeout durumunda retry ve daha sonra dene secenekleri sun.

## Animasyon UX

- Animasyon kullanicinin nereden nereye gectigini anlamasina yardim etmeli.
- CV analiz skoru gibi sonuc animasyonlari abartili olmamali; kullaniciyi manipule eden oyunlastirma kullanma.
- Drawer, modal ve tab gecisleri hizli ve sakin olmali.
- Reduced motion acikken deneyim bozulmamali.
- Uzun AI islerinde sonsuz loop animasyon yerine durum ve zaman beklentisi goster.

## Copy Tonu

- Net, destekleyici ve profesyonel yaz.
- "CV'n kotu" deme; "Deneyim etkisini daha net gosterebilirsin" de.
- Ise alim garantisi verme.
- "Bu rol icin daha guclu gorunmeni saglar" gibi olasilikli ve eylem odakli dil kullan.
- AI'nin yanilabilecegini kritik noktalarda belirt.

## Erisilebilirlik

- Form input'larinda label zorunludur.
- Renk tek basina anlam tasimamali.
- Klavye ile temel akislari tamamlanabilir yap.
- Buton metinleri aksiyonu acik anlatmali.
- Menu, drawer ve modal focus davranisi test edilmelidir.

## Kaynakli Not

Navigasyon, menu ve animasyon kurallari W3C APG, WCAG reduced motion, Material Design navigation, Apple HIG, Expo Router ve React Navigation resmi dokumanlari dikkate alinarak yazildi. Kaynak listesi `docs/research/sources.md` dosyasindadir.
