# Architecture

## Mimari Yaklasim

KariyerAI ilk fazda moduler monolith olarak gelistirilir. Web, API, domain logic, AI adapter'lari ve database erisimi net sinirlarla ayrilir. Trafik, ekip veya mobil ihtiyaci buyudugunde paketler servislesmeye uygun tutulur.

## Varsayilan Stack

- Next.js 15 App Router: web, server components, route handlers.
- React Native + Expo: mobil istemci.
- TypeScript: tum uygulama kodu.
- PostgreSQL + Prisma: ana veritabani ve ORM.
- Clerk: authentication ve session.
- Tailwind: web UI styling.
- AI provider adapter: Groq, Claude ve OpenAI icin ortak interface.

## Modul Sinirlari

- `auth`: Clerk session okuma, internal user mapping, role/plan bilgisi.
- `cv`: CV parse, normalize, version ve analiz gecmisi.
- `jobs`: ilan metni, rol bilgisi ve gereksinim cikarma.
- `analysis`: CV kalite skoru, ATS ve ilan eslesmesi.
- `roadmap`: skill gap ve ogrenme plani.
- `interview`: mock mulakat oturumu, soru, cevap ve feedback.
- `billing`: plan, kota ve usage kaydi.
- `ai`: provider secimi, prompt template, schema validation, logging sanitization.

## Server/Client Boundary

Server component default kullan. Client component'i yalnizca interaktif state, browser API, drag-drop upload veya mobil benzeri local interaction gerekiyorsa sec. Secret, provider key veya privileged DB isini client'a tasima.

## API Kurallari

- Tum mutasyonlar auth kontrolu yapmali.
- Request input runtime validate edilmeli.
- User-owned resource icin ownership check zorunludur.
- AI endpoint'lerinde rate limit ve usage kaydi olmalidir.
- API response'lari UI'nin ihtiyaci kadar veri dondurmelidir.
- Server Actions backend endpoint'i gibi ele alinmali; UI'dan gizlemek guvenlik sayilmaz.
- Public route, protected route ve organization/admin route ayrimi testle dogrulanmalidir.

## Cross-Platform Paylasim Kurallari

- `packages/domain` framework bagimsiz kalmali.
- `packages/ai` sadece server runtime'da kullanilacak provider adapter'larini icermeli; client bundle'a provider SDK veya key sizmamali.
- `packages/ui` web ve native uyumluluguna gore ayrilmali; DOM API kullanan component native pakete girmemeli.
- Mobil istemci API ile konusmali; database veya AI provider'a dogrudan baglanmamali.

## Guncel Best-Practice Notlari

- Next.js App Router'da server actions ve route handlers yetkilendirme siniri olarak gorulmemeli; her handler kendi auth ve authorization kontrolunu yapmalidir.
- Clerk middleware/proxy katmani route koruma icin kullanilir, fakat domain-level ownership kontrolunun yerine gecmez.
- Expo mobilde hassas token saklama icin platform secure storage tercih edilir; uzun omurlu secret istemciye konmaz.
- LLM tabanli akislarda prompt injection, data leakage, excessive agency ve output validation riskleri tasarim seviyesinde ele alinmalidir.
- Frontend navigasyon ve animasyon kararlari `docs/engineering/frontend-guidelines.md` ile uyumlu olmalidir.
