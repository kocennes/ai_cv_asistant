# KariyerAI Documentation

Bu klasor KariyerAI icin urun, mimari, guvenlik, AI, test ve deployment kararlarinin tek kaynak yeridir. Kod yazan insan gelistiriciler ve AI ajanlari ayni kurallari buradan takip eder.

## Dokuman Haritasi

- `product/product-brief.md`: Urun vizyonu, hedef kullanici, kapsam ve MVP.
- `product/ux-guidelines.md`: Web ve mobil UX kurallari, temel akislari ve copy tonu.
- `architecture/architecture.md`: Sistem mimarisi, modul sinirlari ve teknoloji karar varsayimlari.
- `architecture/project-structure.md`: Monorepo/klasor yapisi ve dosya yerlestirme kurallari.
- `architecture/data-model.md`: PostgreSQL + Prisma domain modeli, ownership ve veri yasam dongusu.
- `engineering/coding-standards.md`: TypeScript, React, API, naming ve kalite standartlari.
- `engineering/frontend-guidelines.md`: Menu, navigasyon, responsive davranis, erisilebilirlik ve animasyon kurallari.
- `engineering/testing.md`: Unit, integration, e2e, AI eval ve test data kurallari.
- `security/security.md`: Auth, PII, LLM, rate limit, upload ve secrets guvenligi.
- `ai/ai-guidelines.md`: AI provider adapter, prompt, cikti semasi ve guardrail kurallari.
- `delivery/deployment.md`: Ortamlar, CI/CD, migration, monitoring ve release kontrol listesi.
- `adr/0002-deployment-platforms.md`: Vercel, Neon, Upstash Redis ve Render stratejisi.
- `research/sources.md`: Internet arastirmasinda kullanilan resmi kaynaklar ve topluluk sinyalleri.
- `adr/README.md`: Architecture Decision Record kurallari.

## Dokuman Kullanma Kurali

Her feature once dokumandan baslar. Ilgili dokuman yoksa once kisa bir karar kaydi ekle veya mevcut dokumani guncelle. Kod ile dokuman celisirse dokumani guncellemeden isi bitmis sayma.

## Public ve Private Dokuman Ayrimi

Bu repoda `README.md`, `docs/`, `AGENTS.md`, `CLAUDE.md` ve genel proje kararlarini anlatan Markdown dosyalari public proje dokumani kabul edilir ve GitHub'a push edilebilir.

Gizlilik riski tasiyan operasyon notlari, gercek kullanici/CV verisi, hesap bilgileri, production incident notlari, secret ipuclari veya kisiye ozel deploy checklist'leri public dokumanlara yazilmaz. Bu tur notlar gerekirse `docs/private/`, `*.private.md`, `*.local.md`, `TODO.private.md` veya `DEPLOY_NOTES.private.md` olarak tutulur; bu desenler `.gitignore` ile push disinda birakilir.

Deploy icin kodun GitHub reposuna push edilmesi gerekir, fakat secret degerleri ve private Markdown notlari repo ile paylasilmaz. Secret'lar sadece ilgili platformlarin environment variable alanlarinda saklanir.
