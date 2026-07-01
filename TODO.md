# KariyerAI TODO

Bu dosya `AGENTS.md`, `CLAUDE.md` ve `docs/` altindaki proje dokumanlarina bagli uygulama gorev listesidir. Kodlama bittikce ilgili maddeyi `[ ]` durumundan `[x]` durumuna al.

## Kullanim Kurali

- Her goreve baslamadan once ilgili dokumani oku.
- Gorev kapsam disina tasarsa once ilgili dokumani guncelle.
- Tamamlanan gorevin yanina kisa not, PR/commit veya test sonucunu ekle.
- Security, auth, veri modeli veya deployment etkisi olan gorevleri test yazmadan tamamlanmis sayma.

## 0. Proje Temeli

- [ ] Git reposunu baslat ve ilk dokumantasyon commit'ini hazirla. Ilgili dokuman: `docs/README.md` Not: Git repo baslatildi; commit kullanici onayi bekliyor.
- [x] Monorepo/package manager kararini ver ve ADR yaz. Ilgili dokuman: `docs/adr/README.md` Not: pnpm workspace ve ADR 0001 eklendi.
- [x] Hedef klasor yapisini olustur: `apps/web`, `apps/mobile`, `packages/*`. Ilgili dokuman: `docs/architecture/project-structure.md` Not: Web, mobile, packages ve prisma iskeleti eklendi.
- [x] TypeScript, ESLint, Prettier ve temel config paketlerini kur. Ilgili dokuman: `docs/engineering/coding-standards.md` Not: `corepack pnpm typecheck`, `corepack pnpm lint` ve build gecti.
- [x] `.env.example` dosyasini secret degeri koymadan olustur. Ilgili dokuman: `docs/security/security.md`

## 1. Web Uygulama Iskeleti

- [x] Next.js 15 App Router web uygulamasini kur. Ilgili dokuman: `docs/architecture/architecture.md` Not: `apps/web` build gecti.
- [x] Tailwind ve temel design token yapisini ekle. Ilgili dokuman: `docs/engineering/frontend-guidelines.md`
- [x] Authenticated app layout icin desktop sidebar yapisini kur. Ilgili dokuman: `docs/product/ux-guidelines.md`
- [x] Dashboard, CV, Jobs, Roadmap, Interview ve Settings route'larini olustur. Ilgili dokuman: `docs/engineering/frontend-guidelines.md`
- [x] Loading, empty, error ve success state component'lerini ekle. Ilgili dokuman: `docs/product/ux-guidelines.md`

## 2. Mobil Uygulama Iskeleti

- [x] Expo + React Native uygulama iskeletini kur. Ilgili dokuman: `docs/architecture/architecture.md` Not: Expo 57 + React Native app package/config eklendi; `corepack pnpm typecheck`, `corepack pnpm test` ve `corepack pnpm lint` gecti.
- [x] Expo Router veya React Navigation kararini ADR ile netlestir. Ilgili dokuman: `docs/adr/README.md` Not: ADR 0003 ile Expo Router secildi.
- [x] Mobil bottom tab yapisini Dashboard, CV, Jobs, Roadmap, Interview icin kur. Ilgili dokuman: `docs/engineering/frontend-guidelines.md` Not: `(tabs)` route group ile 5 ana hedef eklendi.
- [x] Settings ve Help gibi ikincil hedefler icin drawer/secondary navigation kararini uygula. Ilgili dokuman: `docs/product/ux-guidelines.md` Not: Settings Stack ekranina alindi; drawer Help/Legal/Billing buyuyunce eklenecek.
- [x] Reduced motion ve accessibility temel kontrollerini ekle. Ilgili dokuman: `docs/engineering/frontend-guidelines.md` Not: Reduced motion hook'u, native accessibilityRole/label ve 44px dokunma hedefleri eklendi; typecheck gecti.

## 3. Auth ve Kullanici Modeli

- [x] Clerk'i web uygulamasina entegre et. Ilgili dokuman: `docs/security/security.md` Not: ClerkProvider, sign-in/sign-up route'lari ve Clerk middleware eklendi.
- [x] Protected/public route listesini tanimla ve test et. Ilgili dokuman: `docs/security/security.md` Not: App route'lari protected, auth ve health route'lari public; unit test eklendi.
- [x] Internal `User` modeli ile Clerk user id mapping yapisini kur. Ilgili dokuman: `docs/architecture/data-model.md` Not: `getOrCreateCurrentUser` Clerk user id ile internal User upsert ediyor.
- [x] Session helper ve authorization helper fonksiyonlarini yaz. Ilgili dokuman: `docs/engineering/coding-standards.md` Not: `requireAuthSession`, `getOptionalAuthSession` ve HTTP error mapping eklendi.
- [x] 401 ve 403 davranislarini test et. Ilgili dokuman: `docs/engineering/testing.md` Not: `toErrorResponse` unit testleri eklendi.

## 4. Database ve Prisma

- [x] PostgreSQL baglantisini ve Prisma kurulumunu yap. Ilgili dokuman: `docs/architecture/data-model.md` Not: Prisma 7 config, Postgres adapter ve generated client eklendi; `corepack pnpm db:validate` gecti.
- [x] Ilk Prisma modellerini ekle: User, Profile, CvDocument, CvVersion. Ilgili dokuman: `docs/architecture/data-model.md`
- [x] Analysis, JobPosting, Roadmap, InterviewSession, AiRun ve UsageLedger modellerini tasarla. Ilgili dokuman: `docs/architecture/data-model.md`
- [x] Ownership pattern'ini repository seviyesinde uygula. Ilgili dokuman: `docs/security/security.md` Not: `getCvVersionForUser` userId filtresi ve forbidden testleri eklendi.
- [x] Migration ve seed stratejisini olustur. Ilgili dokuman: `docs/delivery/deployment.md` Not: Ilk SQL taslagi `prisma/initial-schema.sql`; production migration DB hazir olunca uygulanacak.

## 5. Security Zemini

- [x] Rate limit stratejisini belirle ve AI/upload endpoint'lerine uygula. Ilgili dokuman: `docs/security/security.md` Not: Upstash Redis helper, `auth-sensitive`, `file-upload` ve mock `ai-generation` endpoint entegrasyonlari eklendi.
- [x] Security headers ve CSP taslagini ekle. Ilgili dokuman: `docs/security/security.md` Not: CSP, frame-ancestors, nosniff, referrer, permissions ve frame deny header'lari eklendi; build gecti.
- [x] Secret scanning ve dependency audit'i CI planina ekle. Ilgili dokuman: `docs/delivery/deployment.md` Not: GitHub Actions CI quality gate eklendi; secret scan, `pnpm audit --audit-level high`, typecheck, lint, test, Prisma validate ve build calisiyor.
- [x] Upload guvenlik kontrollerini uygula: extension, MIME, size, timeout, private storage. Ilgili dokuman: `docs/security/security.md` Not: Extension, MIME, size, magic-number, extraction timeout helper'i, private storage key uretimi ve local private storage adapter'i eklendi; `corepack pnpm typecheck`, `corepack pnpm test` ve `corepack pnpm lint` gecti.
- [x] PII logging redaction kurallarini logger seviyesinde uygula. Ilgili dokuman: `docs/security/security.md` Not: `redactLogValue` ve server logger facade eklendi; unit testler PII key, email/telefon ve uzun metin maskelemeyi kapsiyor.

## 6. CV Akisi

- [x] CV yukleme UI'ini web icin olustur. Ilgili dokuman: `docs/product/ux-guidelines.md` Not: CV sayfasina dosya yukleme formu eklendi.
- [x] CV text paste ve file upload seceneklerini destekle. Ilgili dokuman: `docs/product/product-brief.md` Not: Text paste ve TXT upload DB'ye `CvDocument` + `CvVersion` olarak kaydediliyor; PDF/DOCX extraction sonraki adim.
- [x] PDF/DOCX text extraction sinirlarini uygula. Ilgili dokuman: `docs/security/security.md` Not: `mammoth` DOCX raw text, `pdf-parse` PDF text, 20 sayfa/80k karakter/10sn timeout sinirlari ve parser basarisizsa storage yapmama davranisi eklendi; `corepack pnpm typecheck`, `corepack pnpm test`, `corepack pnpm lint`, `corepack pnpm build` gecti.
- [x] `CvVersion` olusturma ve analiz gecmisi yapisini kur. Ilgili dokuman: `docs/architecture/data-model.md` Not: `createCvVersionFromText` transaction ile document ve ilk version olusturuyor.
- [x] CV yukleme icin happy path ve rejection testleri yaz. Ilgili dokuman: `docs/engineering/testing.md` Not: Domain upload validator icin PDF/DOCX happy path, extension, size ve spoof rejection testleri eklendi.

## 7. AI Provider ve Prompt Katmani

- [x] `AiProvider` interface'ini tasarla. Ilgili dokuman: `docs/ai/ai-guidelines.md` Not: Generic provider contract `packages/ai/src/provider.ts` icinde.
- [x] Groq, Claude ve OpenAI adapter dosya yapisini olustur. Ilgili dokuman: `docs/architecture/project-structure.md` Not: Provider adapter stublari ve factory eklendi; gercek API implementasyonu model secimi sonrasi.
- [x] Prompt builder icin sistem, urun ve kullanici verisi ayrimini uygula. Ilgili dokuman: `docs/ai/ai-guidelines.md` Not: CV metni `BEGIN_UNTRUSTED_CV_DATA` delimiter'iyle veri olarak ayriliyor.
- [x] AI output schema validation katmanini ekle. Ilgili dokuman: `docs/ai/ai-guidelines.md` Not: `cvAnalysisResultSchema` ve parser eklendi.
- [x] Prompt injection fixture'lari ve provider mock testlerini yaz. Ilgili dokuman: `docs/engineering/testing.md` Not: Prompt injection delimiter testi ve provider factory testi eklendi.

## 8. CV Analizi

- [x] CV analiz result schema'sini tanimla. Ilgili dokuman: `docs/ai/ai-guidelines.md` Not: Score, summary, strengths, issues, suggestedBullets, nextActions ve assumptions schema'si eklendi.
- [x] Genel skor, guclu yanlar, sorunlar ve onerilen bullet yapisini uygula. Ilgili dokuman: `docs/product/ux-guidelines.md` Not: Mock CV analysis schema-valid result uretiyor; UI skor, ozet ve aksiyonlari gosteriyor.
- [x] Analiz sonuc ekraninda en onemli 3 aksiyonu goster. Ilgili dokuman: `docs/product/ux-guidelines.md`
- [x] AI sonucunu snapshot olarak sakla. Ilgili dokuman: `docs/architecture/data-model.md` Not: `AiRun` + `CvAnalysis` transaction snapshot kaydi eklendi.
- [x] Bos CV, cok uzun CV, provider timeout ve schema fail testlerini yaz. Ilgili dokuman: `docs/engineering/testing.md` Not: `runCvAnalysisWithProvider` bos/uzun input, provider timeout ve schema fail testleri eklendi; `corepack pnpm typecheck`, `corepack pnpm test` ve `corepack pnpm lint` gecti.

## 9. Is Ilani Optimizasyonu

- [x] JobPosting modelini ve ilan ekleme UI'ini tamamla. Ilgili dokuman: `docs/architecture/data-model.md` Not: Domain validation, ownership-aware repository, `/api/jobs` route'u ve Jobs form/list UI eklendi; domain/db testleri ve web typecheck gecti.
- [x] Ilan gereksinimlerini AI ile structured output'a donustur. Ilgili dokuman: `docs/ai/ai-guidelines.md` Not: Job requirements schema, prompt delimiter, mock AI extractor, ownership-aware DB update, `/api/jobs/requirements` route'u ve Jobs UI sonucu eklendi.
- [x] CV-ilan match analysis akisini uygula. Ilgili dokuman: `docs/product/product-brief.md` Not: Job match schema/prompt/mock, snapshot repository, `/api/jobs/match` route'u ve Jobs UI'da CV version id ile match baslatma eklendi.
- [x] Eksik beceri, kanit ve onerilen CV metni bolumlerini goster. Ilgili dokuman: `docs/product/ux-guidelines.md` Not: Jobs match sonucunda eslesen beceri kanitlari, eksik beceriler, oneriler ve kanita dayali CV bullet'lari gosteriliyor.
- [x] Sahte deneyim uretmeme guardrail testini yaz. Ilgili dokuman: `docs/ai/ai-guidelines.md` Not: Job match mock testi eksik AWS/Docker/PostgreSQL/GraphQL becerilerini suggested bullet'a eklemedigini ve learning target olarak tuttugunu dogruluyor; `corepack pnpm typecheck`, `corepack pnpm test` ve `corepack pnpm lint` gecti.

## 10. Roadmap

- [ ] Hedef role gore skill gap modelini tasarla. Ilgili dokuman: `docs/architecture/data-model.md`
- [ ] Roadmap output schema'sini tanimla. Ilgili dokuman: `docs/ai/ai-guidelines.md`
- [ ] Oncelik, sure ve kaynak tipi iceren roadmap UI'ini olustur. Ilgili dokuman: `docs/product/ux-guidelines.md`
- [ ] Roadmap sonucunu kullanici profili ve CV versiyonuna bagla. Ilgili dokuman: `docs/architecture/data-model.md`
- [ ] Roadmap AI eval fixture'larini ekle. Ilgili dokuman: `docs/engineering/testing.md`

## 11. Mock Mulakat

- [ ] InterviewSession ve InterviewMessage modellerini tamamla. Ilgili dokuman: `docs/architecture/data-model.md`
- [ ] Role ve seviyeye gore soru uretme akisini kur. Ilgili dokuman: `docs/ai/ai-guidelines.md`
- [ ] Cevap, feedback ve tekrar dene UI akisini olustur. Ilgili dokuman: `docs/product/ux-guidelines.md`
- [ ] Mulakat cevabi PII kabul edilerek logging redaction uygula. Ilgili dokuman: `docs/security/security.md`
- [ ] Mock mulakat e2e testini yaz. Ilgili dokuman: `docs/engineering/testing.md`

## 12. Billing, Quota ve Usage

- [ ] Plan ve quota kararini ADR ile netlestir. Ilgili dokuman: `docs/adr/README.md`
- [ ] UsageLedger modelini ve pending/success/failure akisini uygula. Ilgili dokuman: `docs/architecture/data-model.md`
- [ ] AI cagrisi oncesi quota kontrolu ekle. Ilgili dokuman: `docs/security/security.md`
- [ ] Dashboard'da kalan analiz/kota bilgisini goster. Ilgili dokuman: `docs/product/ux-guidelines.md`
- [ ] Rate limit ve quota asimi testlerini yaz. Ilgili dokuman: `docs/engineering/testing.md`

## 13. Test ve Kalite

- [x] Unit test altyapisini kur. Ilgili dokuman: `docs/engineering/testing.md` Not: Vitest eklendi; db repository testleri gecti.
- [ ] Integration test altyapisini kur. Ilgili dokuman: `docs/engineering/testing.md`
- [ ] E2E test altyapisini kur. Ilgili dokuman: `docs/engineering/testing.md`
- [ ] Frontend accessibility ve reduced motion kontrollerini test planina ekle. Ilgili dokuman: `docs/engineering/frontend-guidelines.md`
- [ ] CI pipeline'da typecheck, lint, test ve build adimlarini calistir. Ilgili dokuman: `docs/delivery/deployment.md`

## 14. Deployment ve Observability

- [ ] Local, preview, staging ve production env ayrimini kur. Ilgili dokuman: `docs/delivery/deployment.md` Not: Vercel + Neon + Upstash stratejisi dokumante edildi; provider hesap/env kurulumu bekliyor.
- [ ] Migration dry-run/deploy stratejisini belirle. Ilgili dokuman: `docs/delivery/deployment.md`
- [ ] Error monitoring ve PII redaction ayarlarini ekle. Ilgili dokuman: `docs/security/security.md`
- [ ] AI provider latency, token usage ve failure rate metriklerini ekle. Ilgili dokuman: `docs/delivery/deployment.md`
- [x] Deployment platform kararini ADR ile netlestir. Ilgili dokuman: `docs/adr/0002-deployment-platforms.md` Not: MVP icin Vercel + Neon + Upstash, worker ihtiyaci icin Render alternatifi secildi.
- [ ] Production security gates listesini release oncesi tamamla. Ilgili dokuman: `docs/delivery/deployment.md`

## 15. Dokumantasyon Bakimi

- [ ] Her mimari karar icin ADR ekle. Ilgili dokuman: `docs/adr/README.md`
- [ ] Kod davranisi dokumandan farkli hale gelirse ayni degisiklikte dokumani guncelle. Ilgili dokuman: `AGENTS.md`
- [ ] Yeni AI promptlari icin amac, input, output schema, guardrail ve eval bilgisi yaz. Ilgili dokuman: `docs/ai/ai-guidelines.md`
- [ ] Security veya frontend best-practice degisirse `docs/research/sources.md` dosyasini guncelle. Ilgili dokuman: `docs/research/sources.md`
