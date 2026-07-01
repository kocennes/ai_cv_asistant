# Deployment

Bu dosya KariyerAI icin production deployment stratejisini tanimlar. MVP icin ana strateji: **Vercel + Neon Postgres + Upstash Redis**. Render, uzun calisan worker veya tek platformda backend/worker ihtiyaci belirginlestiginde alternatif veya ikinci faz olarak degerlendirilir.

## Ana Karar

MVP deployment:

- Web/API: Vercel
- Database: Neon Postgres
- Redis/rate limit/cache: Upstash Redis
- File storage: S3 uyumlu private bucket veya Vercel Blob private access stratejisi netlestirilene kadar S3 uyumlu storage
- Auth: Clerk
- AI providers: Groq, Anthropic/Claude, OpenAI
- Monitoring: Vercel logs + Sentry veya benzeri error monitoring

Bu karar serverless Next.js, hizli preview deployment, Postgres branching, connection pooling ve HTTP tabanli Redis erisimi icin secildi.

## Neden Vercel?

- Next.js App Router icin en dusuk operasyon yuku.
- Preview deployment ve branch bazli test akisi hizli.
- Route Handler ve Server Action tabanli ilk backend icin yeterli.
- Edge/Serverless fonksiyon modeli MVP icin uygun.

Dikkat:

- Uzun calisan AI job'larini request-response icinde sonsuza kadar tutma.
- Background job ihtiyaci artarsa queue + worker stratejisine gec.
- Serverless ortamda TCP connection sayisini kontrol et; Neon pooling kullan.

## Neden Neon?

- Serverless Postgres modeli Vercel ile uyumlu.
- Branching sayesinde preview/staging database stratejisi kurulabilir.
- Connection pooling serverless fonksiyonlar icin kritiktir.
- Prisma ile Postgres schema ve migration yonetimi net kalir.

Kurallar:

- Production `DATABASE_URL` pooled connection kullanmali.
- Migration icin gerekiyorsa direct/non-pooled URL ayri tutulmali.
- Preview ortamlar icin Neon branch veya ayrilmis preview database kullan.
- Migration production'a dogrudan elle uygulanmaz; once staging/preview dogrulanir.

## Redis Gerekli mi?

Evet, ilk production surumu icin Redis gerekir; fakat her sey icin degil.

Redis kullan:

- AI endpoint rate limit.
- Upload rate limit.
- Auth-sensitive route abuse control.
- Kisa omurlu idempotency key.
- Kisa omurlu AI result/status cache.

Redis kullanma:

- Kalici CV verisi.
- Kullanici profili.
- Billing ledger ana kaydi.
- Audit log ana kaydi.
- Uzun vadeli analiz sonucu.

Bu kalici veriler PostgreSQL'de tutulur.

## Neden Upstash Redis?

- HTTP tabanli oldugu icin Vercel serverless/edge ortamlarina uyumludur.
- Rate limit icin hazir SDK ve sliding window stratejisi vardir.
- Ayrica Redis server yonetmeye gerek kalmaz.
- MVP'de operasyon yuku dusuktur.

Kurallar:

- `UPSTASH_REDIS_REST_URL` ve `UPSTASH_REDIS_REST_TOKEN` server-only env'dir.
- Bu degerler `NEXT_PUBLIC_` prefix'i alamaz.
- Redis key prefix'i `kariyer-ai:<purpose>` formatinda olmalidir.
- PII veya CV full text Redis'e yazilmaz.
- Cache TTL olmadan Redis key'i yazma.

## Render Ne Zaman?

Render su durumlarda ana veya tamamlayici platform olabilir:

- Uzun calisan background worker gerekiyor.
- AI analizleri queue ile asenkron calisacak.
- PDF/DOCX extraction serverless limitlere takiliyor.
- Tek platformda web service + worker + private Redis/Postgres isteniyor.
- Scheduled jobs veya internal worker network ihtiyaci artiyor.

Render stratejisi:

- Web hala Vercel'de kalabilir, worker Render'da calisabilir.
- Worker Render'daysa queue Redis Upstash veya Render Key Value olabilir.
- Tum backend Render'a tasinacaksa Next.js SSR/standalone deployment ve worker ayrimi tekrar ADR ile karara baglanir.

## Ortamlar

- `local`: gelistirme; local Postgres veya Neon dev branch.
- `preview`: her PR/branch icin Vercel preview + Neon preview branch.
- `staging`: production'a yakin test ortami; staging Neon DB ve staging Upstash Redis.
- `production`: gercek kullanici verisi; production Neon DB ve production Upstash Redis.

## Region Stratejisi

- Vercel, Neon ve Upstash region'lari birbirine yakin secilmelidir.
- Turkiye ve Avrupa kullanicilari icin ilk tercih Avrupa region'laridir.
- AI provider region/data policy production oncesi tekrar kontrol edilir.
- Cross-region latency AI islemlerinde kabul edilebilir olabilir, fakat DB/Redis latency dusuk tutulmalidir.

## Environment Variables

Tum env degiskenleri dokumante edilmeli. Secret degerleri dokumana yazilmaz; sadece isim, amac ve kullanildigi ortam belirtilir.

Beklenen kategoriler:

- Database: `DATABASE_URL`.
- Auth: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SIGNING_SECRET`.
- AI: `GROQ_API_KEY`, `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`.
- Redis: `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`.
- Storage: private CV upload bucket bilgileri; local/dev fallback icin `CV_PRIVATE_UPLOAD_DIR`.
- Observability: log, tracing ve error monitoring key'leri.

Kurallar:

- Client bundle'a sadece public Clerk key girer.
- AI, Redis, database ve storage secret'lari sadece server runtime'da kullanilir.
- Preview/staging/production secret'lari ayridir.

## CI/CD Kontrol Listesi

1. Install.
2. Typecheck.
3. Lint.
4. Unit/integration test.
5. Prisma schema validate.
6. Prisma client generate.
7. Build.
8. Migration dry-run veya deploy stratejisi.
9. Preview deployment.
10. Dependency audit.
11. Secret scanning.
12. Security header smoke test.
13. AI provider env presence check.
14. Redis env presence check.

## Migration Kurallari

- Production migration geri donus plani olmadan calistirilmaz.
- Veri kaybi riski olan migration once staging'de test edilir.
- Kolon silme iki fazda yapilir: once kod kullanimi kaldirilir, sonra migration ile silinir.
- Prisma migration komutu production'da CI/CD kontrollu calismalidir.
- Neon branching ile migration preview'da dogrulanmalidir.

## Cache ve Queue Stratejisi

Ilk faz:

- Rate limit ve kisa omurlu idempotency icin Upstash Redis.
- AI sonucu kalici olarak Postgres snapshot tablosuna yazilir.
- Redis cache optional kullanilir ve TTL zorunludur.

Ikinci faz:

- AI job'lari 15-30 saniyeyi asarsa queue ekle.
- Queue icin Upstash QStash, Inngest veya Render worker + Redis degerlendir.
- Queue karari ADR ile yazilir.

## Monitoring

Izlenecek metrikler:

- API latency ve error rate.
- AI provider latency, token usage ve failure rate.
- CV analysis completion rate.
- Upload failure rate.
- Auth failure ve authorization denial sayilari.
- Rate limit hit sayilari.
- Redis latency ve error rate.
- Neon connection count, query latency ve pool saturation.
- Upload rejection ve parser failure sayilari.
- Security header ve CSP violation report'lari.

## Production Security Gates

- CSP report-only staging'de test edildi.
- Clerk protected route listesi test edildi.
- Unauthorized resource access e2e testi gecti.
- AI quota ve rate limit production env'de aktif.
- Upstash Redis production env'de aktif ve server-only.
- Upload bucket public degil.
- Provider key'leri server-only env olarak tanimli.
- Error monitoring PII redaction ile calisiyor.
- Neon production DB backup/branching stratejisi net.

## Release Kurali

Release notunda kullanici etkisi, migration etkisi, AI provider degisikligi, Redis/cache etkisi ve rollback plani kisa yazilir.

## GitHub Push ve Gizlilik Kurali

Deployment platformu GitHub reposunu kaynak aldigi icin release ve preview deploy oncesinde kodun `origin` remote'una push edilmesi gerekir.

Current origin:

```text
https://github.com/kocennes/ai_cv_asistant.git
```

Push edilebilir dosyalar:

- Uygulama kodu.
- Prisma schema ve migration taslaklari.
- Public dokumanlar: `README.md`, `docs/`, `AGENTS.md`, `CLAUDE.md`.
- `.env.example` gibi secret icermeyen ornek konfig dosyalari.

Push edilmemesi gerekenler:

- `.env`, `.env.*` gercek ortam dosyalari.
- Gercek CV, ilan, mulakat cevabi veya kullanici verisi.
- Provider key, database URL, Clerk secret, Redis token, storage credential.
- Private operasyon dokumanlari: `docs/private/`, `*.private.md`, `*.local.md`, `TODO.private.md`, `DEPLOY_NOTES.private.md`.

Deploy sirasinda gerekli secret'lar GitHub'a yazilmaz. Vercel, Neon, Upstash, Clerk ve AI provider panellerinde environment variable olarak tanimlanir.
