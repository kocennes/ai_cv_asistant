# Project Structure

## Hedef Monorepo Yapisi

```text
.
├── apps/
│   ├── web/
│   └── mobile/
├── packages/
│   ├── config/
│   ├── db/
│   ├── domain/
│   ├── ai/
│   ├── cache/
│   ├── ui/
│   └── test-utils/
├── prisma/
├── docs/
├── AGENTS.md
└── CLAUDE.md
```

## Yerlesim Kurallari

- Web'e ozel kod `apps/web` altinda kalir.
- Mobil'e ozel kod `apps/mobile` altinda kalir.
- Ortak domain logic `packages/domain` altinda tutulur.
- Prisma client ve migration yardimcilari `packages/db` veya `prisma` altinda tutulur.
- Provider bagimsiz AI interface `packages/ai` altinda tutulur.
- UI component'leri platform uyumuna gore ayrilir; web-only component mobil paketine sizmaz.
- Frontend navigasyon ve animasyon kurallari `docs/engineering/frontend-guidelines.md` dosyasinda tutulur.
- Security karar kaynaklari `docs/security/security.md` ve `docs/research/sources.md` dosyalarinda tutulur.

## Feature Klasoru Kurali

Feature icinde su dosya tipleri birlikte bulunabilir:

- `schema.ts`: runtime validation.
- `types.ts`: domain tipleri.
- `service.ts`: business logic.
- `repository.ts`: database erisim siniri.
- `actions.ts`: server action veya mutation facade.
- `components/`: feature UI.
- `*.test.ts`: unit/integration test.

## Shared Paket Sinirlari

- `packages/domain`: TypeScript domain logic, validation schema, scoring, pure utilities.
- `packages/db`: Prisma client, repositories, migrations helpers; client bundle'a import edilmez.
- `packages/ai`: provider adapter, prompt builder, output parser; sadece server runtime.
- `packages/cache`: Upstash Redis, rate limit ve kisa omurlu cache helper'lari; sadece server runtime.
- `packages/ui`: platforma uygun component'ler; web ve native API'leri karistirma.
- `packages/config`: ESLint, TypeScript, Tailwind ve test config.

## Yasaklar

- Her seyi global `utils` klasorune atma.
- UI component icinden dogrudan Prisma cagirma.
- Client component icinden secret veya privileged API kullanma.
- Web ve mobile ortak olmayan bagimliliklari shared pakete koyma.
- AI provider SDK'sini web client veya mobile app bundle'ina ekleme.
- Redis token veya cache helper'larini client bundle'a ekleme.
- Security veya UX kuralini dokumandan kopuk feature klasorune gomup birakma.
