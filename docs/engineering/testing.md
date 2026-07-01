# Testing Strategy

## Test Piramidi

- Unit test: domain logic, scoring, schema transform, prompt output parser.
- Integration test: API handler, repository, auth/ownership, Prisma query.
- E2E test: kritik kullanici akislari.
- AI eval: prompt cikti kalitesi ve schema uyumu.

## Kritik Test Akislari

1. Kullanici CV yukler ve analiz alir.
2. Kullanici ilan metni ekler ve match analizi gorur.
3. Kullanici roadmap olusturur.
4. Kullanici mock mulakat sorusuna cevap verir ve feedback alir.
5. Yetkisiz kullanici baskasinin CV analizine erisemez.
6. Upload limitini asan veya gecersiz MIME tipli dosya reddedilir.
7. Prompt injection iceren CV metni sistem talimatlarini degistiremez.
8. Rate limit asildiginda provider cagrisi yapilmaz.

## AI Test Kurallari

- Default testlerde gercek AI provider cagrisi yapma.
- Provider adapter'larini mockla.
- Prompt output'larini JSON schema ile validate et.
- Failure case test et: bos CV, cok uzun CV, injection denemesi, provider timeout.

## Frontend Test Kurallari

- Menu, drawer ve modal klavye ile acilip kapanabilmelidir.
- Aktif route state'i test edilmelidir.
- Reduced motion acikken animasyonlar kritik bilgi kaybina yol acmamalidir.
- Mobile viewport'ta bottom tab, drawer ve back davranisi test edilmelidir.
- Loading, empty, error ve success state'leri screenshot veya component test ile kapsanmalidir.

## Security Test Kurallari

- 401 ve 403 case'lerini ayri test et.
- Repository query'lerinde `userId` filtresini test et.
- Upload icin extension, MIME, boyut ve extraction timeout case'leri ekle.
- XSS fixture'i ekle: Markdown/HTML render edilen tum AI output'lari sanitize edilmelidir.
- Env leak testi veya build kontrolu ile server-only secret'in client bundle'a girmedigini dogrula.

## Test Data

Gercek kullanici CV'si test fixture olarak kullanma. Sentetik CV ve ilan metinleri olustur. Fixture'larda telefon, email veya adres gibi gercek PII bulundurma.

## Kabul Kriteri

Her feature icin en az bir mutlu yol ve bir hata/authorization yolu test edilmelidir. Test yazilmadiysa final notunda nedenini ve kalan riski belirt.
