# Data Model

## Temel Entity'ler

- `User`: internal kullanici kaydi; Clerk user id ile map edilir.
- `Profile`: hedef rol, deneyim seviyesi, lokasyon, tercih edilen dil.
- `CvDocument`: yuklenen veya metin olarak girilen CV'nin metadata kaydi.
- `CvVersion`: normalize edilmis CV metni ve surum gecmisi.
- `JobPosting`: kullanicinin ekledigi ilan metni ve cikarilmis gereksinimler.
- `CvAnalysis`: genel CV analizi, puanlar ve oneriler.
- `JobMatchAnalysis`: CV ile ilan eslesme sonucu.
- `Roadmap`: hedef role gore skill gap ve ogrenme adimlari.
- `InterviewSession`: mock mulakat oturumu.
- `InterviewMessage`: soru, cevap, feedback kayitlari.
- `AiRun`: provider, model, token usage, latency ve sanitized metadata.
- `UsageLedger`: plan/kota tuketim kaydi.

## Ownership

Her user-owned tabloda `userId` bulunmalidir. API, server action ve repository seviyesinde kullanici ownership kontrolu yap. Clerk id yerine internal `User.id` ile relation kur.

## PII ve Saklama

CV metni, mulakat cevaplari ve ilan notlari hassas veri kabul edilir. Gereksiz ham prompt saklama. AI log'larinda CV tam metni veya secret bulunmamalidir. Silme talebi icin kullaniciya ait CV, analiz ve mulakat verilerini silmeye uygun relation tasarla.

## Retention Taslagi

- `CvDocument`: kullanici silene kadar saklanir; raw dosya retention ayri belirlenir.
- `CvVersion`: analiz gecmisi icin saklanir; kullanici CV silerse ilgili version'lar silinir.
- `CvAnalysis` ve `JobMatchAnalysis`: snapshot olarak saklanir; kullanici export/deletion taleplerine dahil edilir.
- `InterviewMessage`: kullanici tarafindan silinebilir olmali; PII icerme ihtimali yuksektir.
- `AiRun`: raw prompt/response degil, sanitized metadata saklar.
- `UsageLedger`: billing ve abuse korumasi icin gerekli minimum sure saklanir.

## Veri Minimizasyonu

- Mock mulakat icin tam CV yerine rol, skill ozeti ve hedef ilan yeterliyse tam metin gonderme.
- Roadmap icin telefon, email, adres gibi contact bilgilerini kullanma.
- AI provider'a giden payload'da gereksiz PII'yi redakte et.
- Analytics event'lerine user content koyma; event sadece aksiyon ve durum bilgisini icersin.

## Prisma Kurallari

- Migration isimleri amaci anlatmali.
- Nullable alan eklerken UI ve backfill davranisini belirle.
- Enum eklerken gelecekteki provider/model degisimlerini dusun.
- JSON alanlari sadece semasi degisebilen AI ciktilari icin kullan; kritik sorgu alanlarini kolon yap.

## Ilk Faz Veri Kararlari

- CV analiz sonuclari immutable snapshot olarak saklanir.
- Kullanici CV'yi duzeltirse yeni `CvVersion` olusturulur.
- AI provider cevabi typed output'a parse edilir; raw response varsayilan olarak saklanmaz.
- Usage kaydi AI cagrisi baslamadan once pending, tamamlaninca success/failure olarak tutulur.
- Kullanici silme akisi icin cascade veya soft-delete karari ADR ile netlestirilir.
