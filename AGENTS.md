# KariyerAI Agent Instructions

Bu dosya KariyerAI reposunda calisan tum AI coding ajanlari icin zorunlu calisma sozlesmesidir. Kod yazmadan, dosya silmeden, mimari karar almadan veya paket eklemeden once bu dosyayi ve ilgili `docs/` dosyalarini oku.

Uygulama gorevleri icin `TODO.md` dosyasini takip et. Bir gorev tamamlaninca ilgili checkbox'i `[x]` yap ve gerekiyorsa kisa test/commit notu ekle.

## Proje Ozeti

KariyerAI; yeni mezun, junior ve mid-level yazilim gelistiricilerin CV'lerini AI ile analiz eden, is ilanlarina gore optimize eden, kariyer yol haritasi cikaran ve mock mulakat destegi veren web + mobil SaaS platformudur.

Varsayilan teknoloji yonu:

- Dil: TypeScript.
- Web: Next.js 15 App Router, React, Tailwind.
- Mobil: React Native + Expo.
- Backend: Next.js Route Handlers veya ayrilmis API katmani; karar icin `docs/architecture/architecture.md` oku.
- Veritabani: PostgreSQL + Prisma.
- Auth: Clerk.
- AI: Groq, Claude ve OpenAI icin provider adapter katmani.

## Mutlak Kurallar

1. Kod yazmadan once ilgili dokumani oku.
2. TypeScript kullan. JavaScript dosyasi olusturma; zorunluysa TypeScript'e gecise uygun tut ve gerekcesini yaz.
3. Kucuk, geri alinabilir degisiklikler yap.
4. Kullanici veya baska ajan tarafindan yapilmis degisiklikleri geri alma.
5. Gizli anahtar, token, CV icerigi veya kullanici verisini loglama.
6. AI ciktilarini dogrudan guvenilir kabul etme; validate et, sinirla ve kullaniciya uygun sekilde goster.
7. Yeni dependency eklemeden once mevcut stack ile cozulup cozulemeyecegini kontrol et.
8. Yeni feature icin test stratejisini ayni degisiklikte ele al.
9. UI eklerken erişilebilirlik, responsive davranis ve bos/hata/yukleniyor durumlarini tamamla.
10. Veritabani semasini degistiriyorsan migration, seed etkisi ve geriye donuk uyumlulugu dusun.

## Her Gorevden Once Oku

- Urun davranisi veya kapsam: `docs/product/product-brief.md`
- Kullanici akislari ve UX: `docs/product/ux-guidelines.md`
- Frontend menu, navigasyon ve animasyon: `docs/engineering/frontend-guidelines.md`
- Mimari kararlar: `docs/architecture/architecture.md`
- Klasor yapisi: `docs/architecture/project-structure.md`
- Kod standartlari: `docs/engineering/coding-standards.md`
- Test beklentisi: `docs/engineering/testing.md`
- Auth, veri guvenligi, LLM riskleri: `docs/security/security.md`
- Veri modeli: `docs/architecture/data-model.md`
- AI davranisi ve provider kurallari: `docs/ai/ai-guidelines.md`
- Deployment: `docs/delivery/deployment.md`
- Kaynakli arastirma notlari: `docs/research/sources.md`
- Uygulama gorev listesi: `TODO.md`

## Calisma Akisi

1. Istenen degisikligi tek cumlelik gorev tanimina indir.
2. Etkilenen modulleri ve ilgili dokumanlari belirle.
3. Mevcut kodu oku; repo pattern'ini kopyala.
4. En kucuk calisir parcayi uygula.
5. Tip kontrolu, lint ve ilgili testleri calistir.
6. Degisiklik ozeti, test sonucu ve kalan riskleri bildir.

## Vibecoding Kurallari

- Hedefi netlestir: "Kime, hangi durumda, hangi sonucu verecek?"
- Buyuk feature'i en fazla 1-2 saatlik dilimlere bol.
- Her dilimde calisan bir sonuc uret: UI iskeleti, API kontrati, test veya veri modeli.
- AI promptlarini urun diliyle yaz; belirsiz, sihirli veya kisitlanmamis prompt kullanma.
- Tasarim ve kod arasinda bag kur: UI metinleri, validasyonlar, state'ler ve backend kontratlari ayni akisi anlatmali.
- Feature'a baslamadan once ilgili dokumani oku; feature bittikten sonra dokuman geride kaldiysa guncelle.

## TypeScript Standartlari

- `strict` TypeScript varsay.
- Public fonksiyonlarda input ve output tiplerini acik yaz.
- `any` kullanma. Zorunluysa `unknown` kullan, daralt ve yorumla.
- Domain tiplerini `types` coplugune atma; ilgili feature veya domain klasorunde tut.
- Runtime input icin Zod veya proje standardi olan validator kullan.
- Tarih, para, abonelik, kredi ve kota gibi degerleri primitive string olarak dagitma; domain tipi veya value object kullan.

## Naming Convention

- Dosya ve klasor: `kebab-case`.
- React component: `PascalCase`.
- Hook: `useSomething`.
- Server action: `verbNounAction`.
- API route handler helper: `verbNoun`.
- Test dosyasi: `*.test.ts`, UI icin `*.test.tsx`, e2e icin `*.spec.ts`.
- Environment variable: `UPPER_SNAKE_CASE`.
- Prisma model: singular `PascalCase`; tablo isimlendirmesi icin migration kararini dokumanda belirt.

## Guvenlik Beklentileri

- Clerk identity ile internal user record'unu karistirma; mapping katmani kullan.
- User-owned resource erisiminde ownership check yap.
- CV, ilan, mulakat cevabi ve AI ciktilari PII kabul edilir.
- Prompt injection'a karsi sistem promptu, kullanici girdisi ve dokuman icerigini ayri katmanlarda tut.
- Rate limit ve quota olmadan AI endpoint'i acma.
- Dosya upload icin mime, boyut, virus/malware stratejisi ve text extraction siniri tanimla.
- Next.js Server Action, Route Handler veya API endpoint icinde auth ve authorization kontrolunu tekrar yap; middleware'i tek guvenlik siniri sayma.
- `NEXT_PUBLIC_` prefix'li hicbir degiskene secret, provider key, internal endpoint veya private config koyma.

## Test Beklentileri

- Domain logic icin unit test yaz.
- API ve server action icin authorization, validation ve hata durumlarini test et.
- Kritik kullanici akislari icin e2e test planla: CV yukleme, analiz, ilan optimizasyonu, mock mulakat.
- AI provider adapter'larini mockla; gercek provider'i default testte cagirma.
- Security testleri ekle: baskasinin kaynagina erisim, upload limitleri, prompt injection fixture'lari, rate limit ve schema validation.

## Dokuman Guncelleme Kurali

Kod davranisi dokumandan farkli hale gelirse ayni PR veya ayni degisiklikte dokumani guncelle. Dokuman eskiyse sessizce gecme; final notunda belirt.
