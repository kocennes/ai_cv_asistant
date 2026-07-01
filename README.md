# KariyerAI

KariyerAI, yazilim kariyerinin basinda veya orta seviyeye gecis doneminde olan adaylar icin AI destekli CV analiz, ilan eslestirme, kariyer roadmap ve mock mulakat platformudur.

Proje reposu: https://github.com/kocennes/ai_cv_asistant

## Amac

KariyerAI kullanicinin "CV'm bu rol icin yeterince guclu mu?" sorusuna sadece puanla degil, uygulanabilir aksiyonlarla cevap verir. Platform CV metnini ve hedef is ilanini analiz ederek guclu yanlari, eksik kanitlari, iyilestirme onerilerini ve sonraki kariyer adimlarini gosterir.

## MVP Ozellikleri

- Clerk tabanli auth ve protected app layout.
- CV metni yapistirma ve dosya yukleme akisi.
- CV versiyonlama ve analiz gecmisi altyapisi.
- AI provider adapter katmani: Groq, Claude ve OpenAI icin ortak interface.
- Prompt injection'a karsi veri/talimat ayrimi.
- AI output schema validation.
- Rate limit, security headers ve ownership kontrolleri.
- Dashboard, CV, Jobs, Roadmap, Interview ve Settings route'lari.
- GitHub Actions kalite kapisi: secret scan, dependency audit, typecheck, lint, test, Prisma validate ve build.

## Teknoloji

- TypeScript
- Next.js 15 App Router
- React
- Tailwind CSS
- PostgreSQL + Prisma
- Clerk
- pnpm workspace monorepo
- Vitest
- Vercel + Neon + Upstash Redis deployment stratejisi

## Monorepo Yapisi

```text
apps/
  web/       Next.js web uygulamasi
  mobile/    Expo/React Native iskeleti
packages/
  ai/        AI provider, prompt ve schema katmani
  cache/     Redis/rate limit yardimcilari
  db/        Prisma client ve repository katmani
  domain/    Framework bagimsiz domain logic
  ui/        Ortak UI paketleri icin alan
  config/    Paylasilan config
prisma/      Prisma schema ve migration taslaklari
docs/        Urun, mimari, guvenlik ve deployment dokumanlari
```

## Local Kurulum

```bash
corepack enable
corepack prepare pnpm@11.9.0 --activate
pnpm install
cp .env.example .env
pnpm db:generate
pnpm dev
```

`.env` dosyasina gercek secret yazilabilir, fakat bu dosya git'e girmez. Public ornek icin sadece `.env.example` tutulur.

## Kalite Komutlari

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm db:validate
pnpm build
pnpm audit --audit-level high
```

## Deployment

MVP deployment hedefi:

- Web/API: Vercel
- Database: Neon Postgres
- Redis/rate limit: Upstash Redis
- File storage: private S3 uyumlu bucket
- Auth: Clerk
- AI: Groq, Claude/Anthropic ve OpenAI adapter katmani

Vercel deploy icin kodun GitHub reposuna push edilmesi gerekir. Secret degerleri repo icine yazilmaz; Vercel, Neon, Upstash, Clerk ve AI provider dashboard'larinda environment variable olarak tanimlanir.

## Dokuman ve Gizlilik Politikasi

Bu repoda iki tur dokuman vardir:

- Public proje dokumanlari: `README.md`, `docs/`, `AGENTS.md`, `CLAUDE.md` ve genel proje kararlarini anlatan dosyalar. Bunlar kodla birlikte push edilebilir.
- Private operasyon notlari: gercek musteri/veri, production checklist detaylari, secret ipuclari, hesap bilgileri, deploy incident notlari veya kisilelestirilmis planlar. Bunlar `*.private.md`, `*.local.md`, `TODO.private.md`, `DEPLOY_NOTES.private.md` veya `docs/private/` altinda tutulur ve git'e push edilmez.

CV metni, kullanici verisi, provider key, database URL, storage credential ve auth secret hicbir Markdown dosyasina yazilmaz.

## Guvenlik Ilkeleri

- CV, ilan metni, mulakat cevabi ve AI output confidential kabul edilir.
- User-owned resource erisiminde ownership check zorunludur.
- AI output validate edilmeden UI veya database'e yazilmaz.
- Prompt, kullanici verisi ve sistem talimatlari ayri katmanlarda tutulur.
- Rate limit ve quota olmadan maliyetli AI endpoint'i acilmaz.
- `NEXT_PUBLIC_` prefix'li env degiskenlerine secret konmaz.

## Gelistirme Durumu

Aktif is listesi `TODO.md` dosyasinda tutulur. Her feature ilgili `docs/` dokumanlari okunarak uygulanir; davranis dokumandan farkli hale gelirse ayni degisiklikte dokuman da guncellenir.
