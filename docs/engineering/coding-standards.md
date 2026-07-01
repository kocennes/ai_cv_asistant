# Coding Standards

## Genel

TypeScript varsayilan dildir. Kod sade, test edilebilir ve domain odakli olmalidir. Framework ozelliklerini kullan, fakat business logic'i framework'e kilitleme.

## TypeScript

- `strict` modda derlenebilir kod yaz.
- `any` kullanma; `unknown` kullan ve daralt.
- Input validation icin Zod veya proje standardi validator kullan.
- Dis dunyadan gelen veri typed kabul edilmez.
- Domain seviyesinde string literal union veya enum kullan; magic string dagitma.

## React ve Next.js

- Server component defaulttur.
- Client component dosyasina sadece gerekli yerde `"use client"` ekle.
- Data fetching'i server tarafinda yap.
- Form mutasyonlarinda validation, auth, optimistic state ve hata gosterimini birlikte dusun.
- Route segmentlerini urun akislariyla hizala: `dashboard`, `cv`, `jobs`, `roadmap`, `interview`.
- Server Action yaziyorsan auth, authorization ve validation ayni action icinde bulunmalidir.
- Secret kullanan kodu client component'e veya shared client bundle'a tasima.

## API ve Backend

- Handler basinda auth kontrolu yap.
- Input'u validate etmeden domain service'e gecme.
- Repository katmani disinda Prisma dagitma.
- Hata mesajlarinda secret, prompt veya stack trace dondurme.
- Idempotency gereken islemlerde tekrar cagrilari guvenli tasarla.
- Raw SQL kullanman gerekiyorsa parameterized/tagged query kullan; unsafe dynamic raw query yazma.
- Upload ve AI endpoint'lerinde rate limit, timeout ve kota kontrolu yap.

## Frontend Implementation

- Menu, drawer, tab ve animasyon kurallari icin `docs/engineering/frontend-guidelines.md` dosyasini uygula.
- Site navigasyonu icin semantic nav/link kullan; ARIA `menu` rolunu sadece uygulama komut menusu icin kullan.
- Icon-only button'larda accessible label zorunludur.
- Animasyonlarda `opacity` ve `transform` tercih et; reduced motion destekle.
- Loading, empty, error ve success state'leri olmadan UI teslim etme.

## Naming

- Klasor ve dosya: `kebab-case`.
- Component: `PascalCase`.
- Fonksiyon ve degisken: `camelCase`.
- Constant: `UPPER_SNAKE_CASE` veya module-scope `camelCase`, baglama gore sec.
- Prisma model: singular `PascalCase`.

## Formatting

Prettier ve ESLint proje standardi kabul edilir. Manuel format tartismasi yapma; araclari calistir.

## Dependency Politikasi

Yeni paket eklemeden once:

1. Mevcut stack ile cozum var mi kontrol et.
2. Paket aktif bakimli mi kontrol et.
3. Bundle, mobil uyum ve lisans etkisini dusun.
4. Gerekceyi PR veya final notunda belirt.
