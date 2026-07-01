# Security

Bu dosya KariyerAI icin zorunlu security kurallarini tanimlar. Auth, CV verisi, AI provider cagrilari, dosya upload, rate limit ve deployment davranisi bu dokumandaki kurallara uymadan production'a cikamaz.

Kaynak haritasi: `docs/research/sources.md`. Ana referanslar OWASP Cheat Sheet Series, OWASP LLM Top 10, Next.js security/auth dokumanlari, Clerk, Prisma, Expo/React Native, MDN CSP, KVKK ve GDPR kaynaklaridir.

## Security Ilkeleri

- Varsayilan olarak deny et; izinleri acikca ver.
- Authentication ile authorization'i ayir.
- Her user-owned resource erisiminde ownership kontrolu yap.
- Client tarafindan gelen hicbir veriyi guvenilir kabul etme.
- CV, mulakat cevabi, ilan notu ve AI ciktilarini confidential kabul et.
- Secret, token, provider key veya tam CV metnini loglama.
- AI output'unu validate etmeden UI'ye veya veritabanina yazma.
- Security kuralini sadece middleware'e, sadece UI disable state'ine veya sadece client route guard'a baglama.

## Veri Siniflari

- Public: marketing metinleri, public dokumanlar, fiyat sayfasi.
- Internal: teknik metrik, feature flag, sanitized operational log.
- Confidential: kullanici profili, CV metni, CV dosyasi, ilan metni, mulakat cevabi, roadmap, AI feedback.
- Restricted: billing bilgisi, usage ledger, audit event, auth mapping.
- Secret: Clerk secret, database URL, AI provider key, storage credential, webhook signing secret.

Confidential ve Restricted veriler icin:

- Gerektigi kadar topla.
- Gerektigi kadar sakla.
- UI, log, analytics ve AI provider'a minimum gerekli parcayi gonder.
- Export ve deletion davranisini tasarim asamasinda belirle.

## Threat Model

KariyerAI icin oncelikli riskler:

- Baska kullanicinin CV veya analiz sonucuna erisim.
- Clerk route korumasina guvenip repository seviyesinde ownership kontrolunu atlama.
- `NEXT_PUBLIC_` env ile secret veya internal config sizdirma.
- Dosya upload uzerinden malware, parser exploit, zip bomb veya cok buyuk PDF saldirisi.
- Prompt injection ile sistem talimatlarini bastirma veya CV disi veri sizdirma.
- AI provider'a gereksiz PII gonderme.
- Rate limit eksigi nedeniyle token maliyeti ve abuse.
- Raw SQL veya dynamic query ile SQL injection.
- Markdown/HTML render ederken XSS.
- Mobilde token veya hassas veriyi guvensiz storage'da tutma.

## KVKK/GDPR Gizlilik Taban Cizgisi

Bu proje Turkiye ve global kullanicilari hedefledigi icin KVKK ve GDPR prensipleri tasarim girdisidir.

- Acik ve anlasilir aydinlatma metni hazirla.
- CV analizinde hangi verinin hangi provider'a gidecegini kullaniciya bildir.
- Veri minimizasyonu uygula: mock mulakat icin tam CV gerekmiyorsa gonderme.
- Amac siniri koy: CV verisini model egitimi, marketing veya ucuncu taraf paylasimi icin kullanma.
- Saklama suresi belirle: raw upload, parsed text, analysis result ve AI metadata icin ayri retention planla.
- Kullaniciya export ve deletion yolu sun.
- Uluslararasi veri aktarimi ve AI provider bolgesi belirsizse legal karar olmadan production'a cikma.

## Auth ve Authorization

Clerk authentication saglar; authorization uygulamanin sorumlulugudur.

- Clerk user id ile internal `User.id` arasinda mapping tut.
- Database relation'larinda internal `User.id` kullan.
- Middleware/proxy route koruma uygula, fakat bunu tek guvenlik siniri sayma.
- Route Handler, Server Action ve repository seviyesinde auth kontrolunu tekrar yap.
- User-owned resource sorgularinda `where: { id, userId }` pattern'i kullan.
- Admin, support veya billing role'leri icin RBAC/ABAC kurali yazmadan yetki verme.
- Public route ve protected route listesini test et.
- Session yoksa 401, yetki yoksa 403 don.
- UI'da gizlenen buton backend yetkisi yerine gecmez.

## Next.js Server Actions ve API Guvenligi

Server Actions/Server Functions kullanici tarafindan tetiklenebilir backend endpoint'leri gibi ele alinmalidir.

- Her action icinde `auth()` veya proje auth helper'i ile session kontrolu yap.
- Her action input'unu Zod veya proje validator'u ile parse et.
- Mutasyonlarda ownership kontrolu yap.
- Dosya, AI ve billing gibi maliyetli islemlerde idempotency veya duplicate-call korumasi ekle.
- Cross-origin ve CSRF riskini Next.js ayarlari, same-site cookie davranisi ve action-level validation ile birlikte dusun.
- API response'unda stack trace, raw provider response veya private prompt dondurme.

## Input Validation ve Output Encoding

- Client validation UX icindir; server validation zorunludur.
- Text alanlarinda maksimum uzunluk belirle: CV, ilan, mulakat cevabi ve feedback.
- Enum, role, plan, model id ve provider adini whitelist ile kabul et.
- React'in default escaping'ine guven; `dangerouslySetInnerHTML` kullanma.
- Markdown render edeceksen sanitize et ve izinli tag listesini dar tut.
- URL render edeceksen protocol whitelist uygula: `https:` disinda link verme.
- AI output icindeki HTML, komut, URL veya script onerilerini otomatik calistirma.

## File Upload Guvenligi

CV upload yuksek riskli yuzeydir. PDF/DOCX kabul edilecekse su kurallar zorunludur:

- Sadece izinli extension kabul et: `.pdf`, `.docx`, gerekirse `.txt`.
- MIME type ve magic number/content sniff kontrolu yap.
- Dosya adini kullanma; server-side random object key uret.
- Maksimum dosya boyutu belirle; ilk faz icin 5-10 MB araligi hedefle.
- Maksimum sayfa/karakter extraction siniri belirle.
- Text extraction icin timeout uygula.
- PDF extraction ilk fazda en fazla 20 sayfa, DOCX/PDF text cikisi en fazla 80.000 karakter ve tum extraction isi 10 saniye ile sinirlidir.
- DOCX extraction raw text modunda calisir; DOCX/PDF kaynakli HTML render edilmez.
- Upload dosyasini public bucket veya public webroot altinda tutma.
- Local gelistirmede raw upload dosyalari `.private_uploads` veya `CV_PRIVATE_UPLOAD_DIR` altinda tutulur; production icin S3 uyumlu private bucket veya esdeger private storage zorunludur.
- Dosyayi dogrudan calistirma, render etme veya HTML'e cevirmeden gosterme.
- Malware scanning stratejisi olmadan enterprise/prod upload kapsamimi genisletme.
- Parser hata verirse dosyayi saklama veya AI provider'a gonderme.

## Database ve Prisma

- Prisma Client'i repository/service siniri disina dagitma.
- Dynamic raw SQL kullanma.
- Zorunlu raw query gerekiyorsa parameterized/tagged query kullan; unsafe raw query kullanma.
- Her user-owned query `userId` filtresi icermeli.
- Pagination olmadan liste endpoint'i yazma.
- Transaction kullanman gereken yerler: CV upload + version create + usage record, AI run status update, billing quota decrement.
- Migration veri kaybi riski tasiyorsa ADR veya deployment notu yaz.

## Secrets ve Environment Variables

- Secret'lari git'e commit etme.
- `.env.example` dosyasinda sadece isim ve aciklama tut; gercek deger koyma.
- `NEXT_PUBLIC_` prefix'li degiskenler client bundle'a girer; secret veya private config koyma.
- Provider key'leri sadece server runtime'da kullan.
- Webhook signing secret zorunludur.
- Key rotasyonu planla: Clerk, AI provider, database, storage.
- Local, preview, staging ve production env degerlerini ayir.

## LLM Guvenligi

OWASP LLM Top 10 riskleri bu proje icin dogrudan gecerlidir.

- Prompt injection: CV, ilan ve kullanici cevabini talimat degil veri olarak isaretle.
- Sensitive information disclosure: sistem promptu, secret, diger kullanici verisi veya full internal context'i modele gonderme.
- Supply chain: resmi SDK ve provider API kullan; bilinmeyen proxy veya wrapper ile CV verisi gonderme.
- Data/model poisoning: kullanici verisini evaluation veya prompt fixture'a eklemeden anonimlestir.
- Improper output handling: AI output'unu schema validation, length limit ve policy check'ten gecir.
- Excessive agency: AI'ya otomatik basvuru, mail gonderme, dosya silme veya billing degistirme yetkisi verme.
- System prompt leakage: sistem promptunu UI'da, log'da veya model response'unda gostermemek icin response filtrele.
- Vector/embedding riskleri: ileride RAG eklenirse tenant isolation ve metadata filter zorunlu.
- Misinformation: kariyer tavsiyesinde kesin garanti verme; kanit ve varsayimlari goster.
- Unbounded consumption: token budget, timeout, retry limiti ve quota uygula.

## AI Provider Veri Politikasi

- Sadece onayli provider'lari kullan: Groq, Claude/Anthropic, OpenAI.
- Provider secimini feature koduna dagitma; `AiProvider` adapter katmaninda tut.
- Provider data retention ve training politikasini production oncesi tekrar kontrol et.
- Consumer UI hesabina veya unofficial endpoint'e CV verisi gonderme.
- Prompt'a minimum gerekli veri koy: hedef rol ve ilgili CV bolumleri yeterliyse tam CV gonderme.
- Provider response metadata'sinda token, latency, model ve status sakla; raw prompt/response saklamayi varsayilan yapma.

## Rate Limit, Quota ve Abuse

- AI endpoint'lerinde user, IP, route ve plan bazli rate limit kullan.
- Usage ledger kaydini provider cagrisi baslamadan once `pending` olarak olustur.
- Provider timeout ve retry sayisini sinirla.
- Free plan icin gunluk/aylik analiz kotasi koy.
- Upload, login ve AI generation endpoint'lerine brute-force/abuse korumasi ekle.
- Rate limit hata mesajinda limit mantigini saldirgana detayli aciklama.

## Mobile Security

- Mobilde AI provider key, database URL veya Clerk secret asla bulunmaz.
- Token saklamak gerekiyorsa Expo SecureStore veya platform secure storage kullan.
- AsyncStorage'a refresh token, session secret veya confidential CV metni koyma.
- Logout'ta local cache, SecureStore token ve sensitive in-memory state temizle.
- Offline cache gerekiyorsa PII minimizasyonu ve encryption stratejisi yaz.
- Deep link ve universal link hedeflerinde auth kontrolu yap.

## Security Headers ve Browser Koruma

Production web uygulamasinda security header stratejisi belirle:

- `Content-Security-Policy`: script, connect, img, font ve frame kaynaklarini sinirla.
- `frame-ancestors 'none'` veya ihtiyaca gore dar izin ver.
- `X-Content-Type-Options: nosniff`.
- `Referrer-Policy: strict-origin-when-cross-origin` veya daha dar politika.
- `Permissions-Policy`: kamera, mikrofon, clipboard gibi izinleri daralt.
- `Strict-Transport-Security`: HTTPS production domain'inde kullan.

CSP once report-only modda test edilmeli, sonra enforce edilmelidir. AI provider, Clerk, analytics ve asset domainleri CSP listesine bilerek eklenmelidir.

## Logging, Audit ve Monitoring

- PII, CV full text, prompt, provider key ve session token loglama.
- Security event'leri structured logla: failed auth, forbidden access, rate limit, upload rejection, provider error.
- Kullaniciya donen request id ile server log correlation sagla.
- Audit log'lar admin/support erisimi icin tutulmali.
- Alert kur: authorization denial spike, upload rejection spike, AI cost spike, provider failure spike.

## Dependency ve Supply Chain

- Lockfile commit et.
- Dependency audit'i CI'da calistir.
- Kullanilmayan paketleri sil.
- AI, auth ve file parser paketlerini guncellerken changelog oku.
- Yeni paket eklerken lisans, maintenance, bundle ve mobile uyumunu kontrol et.

## Security Acceptance Checklist

Her feature icin su sorulara evet cevabi ver:

- Auth kontrolu server tarafinda var mi?
- Ownership kontrolu var mi?
- Input validation var mi?
- Output encoding/sanitization gerekli yerde var mi?
- PII loglanmiyor mu?
- Rate limit veya quota gerekli yerde var mi?
- Testte unauthorized access case var mi?
- AI cagrisi varsa prompt injection fixture'i ve schema validation var mi?
- Upload varsa extension, MIME, boyut, timeout ve storage kurali var mi?
- Env veya secret client bundle'a sizmiyor mu?
