# Research Sources

Bu dosya KariyerAI dokumanlarindaki guncel kurallarin hangi kaynaklara dayandigini gosterir. AI ajanlari bu dosyayi karar kaynagi olarak kullanir, fakat teknik uygulamada resmi dokumanlari ve standartlari topluluk yorumlarindan ustte tutar.

## Kaynak Onceligi

1. Resmi framework, platform ve provider dokumanlari.
2. OWASP, W3C/WCAG, MDN, KVKK, GDPR/EDPB, NIST gibi standart veya otorite kaynaklari.
3. Maintainer GitHub issue/discussion mesajlari.
4. Medium, Reddit, StackOverflow ve blog yazilari: yalnizca yaygin hata desenlerini anlamak icin kullanilir; tek basina kural kaynagi sayilmaz.

## Security Kaynaklari

- OWASP Cheat Sheet Series: https://cheatsheetseries.owasp.org/
- OWASP Authentication Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
- OWASP File Upload Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html
- OWASP XSS Prevention Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html
- OWASP CSRF Prevention Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Request_Forgery_Prevention_Cheat_Sheet.html
- OWASP Logging Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
- OWASP LLM Top 10 2025: https://genai.owasp.org/llm-top-10/
- Next.js Authentication Guide: https://nextjs.org/docs/app/guides/authentication
- Next.js Data Security Guide: https://nextjs.org/docs/app/guides/data-security
- Next.js Mutating Data / Server Functions: https://nextjs.org/docs/app/getting-started/mutating-data
- Next.js Content Security Policy Guide: https://nextjs.org/docs/app/guides/content-security-policy
- Next.js Environment Variables Guide: https://nextjs.org/docs/pages/guides/environment-variables
- Clerk Next.js Quickstart: https://clerk.com/docs/nextjs/getting-started/quickstart
- Clerk `clerkMiddleware`: https://clerk.com/docs/reference/nextjs/clerk-middleware
- Prisma Raw Queries: https://www.prisma.io/docs/orm/prisma-client/using-raw-sql/raw-queries
- Mammoth DOCX parser README and security notes: https://github.com/mwilliamson/mammoth.js/
- pdf-parse package and API metadata: https://www.npmjs.com/package/pdf-parse
- Expo SecureStore: https://docs.expo.dev/versions/latest/sdk/securestore/
- React Native Security: https://reactnative.dev/docs/security
- MDN Content Security Policy: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy
- Vercel Rate Limiting: https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting-sdk
- KVKK Personal Data Protection Law: https://www.kvkk.gov.tr/Icerik/6649/Personal-Data-Protection-Law
- GDPR Article 5 principles: https://gdpr-info.eu/art-5-gdpr/
- EDPB AI model opinion: https://www.edpb.europa.eu/news/news/2024/edpb-opinion-ai-models-gdpr-principles-support-responsible-ai_en

## AI Provider Kaynaklari

- OpenAI Enterprise Privacy: https://openai.com/enterprise-privacy/
- OpenAI data usage: https://openai.com/policies/how-your-data-is-used-to-improve-model-performance/
- Anthropic API data retention: https://platform.claude.com/docs/en/manage-claude/api-and-data-retention
- Anthropic commercial data training policy: https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training
- Groq Privacy Policy: https://groq.com/privacy-policy
- Groq Security: https://groq.com/security
- NIST Generative AI Profile: https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence

## Frontend, Menu ve Animasyon Kaynaklari

- W3C APG Disclosure Navigation Menu: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/
- W3C APG Menu and Menubar Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menubar/
- WCAG Animation from Interactions: https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html
- W3C `prefers-reduced-motion` technique: https://www.w3.org/WAI/WCAG22/Techniques/css/C39
- MDN `prefers-reduced-motion`: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-reduced-motion
- Material Design 3 Navigation Bar: https://m3.material.io/components/navigation-bar/overview
- Material Design 3 Navigation Drawer: https://m3.material.io/components/navigation-drawer/overview
- Apple Human Interface Guidelines Navigation: https://developer.apple.com/design/human-interface-guidelines/navigation-and-search
- Apple Human Interface Guidelines Tab Bars: https://developer.apple.com/design/human-interface-guidelines/tab-bars
- Expo Router Navigation Layouts: https://docs.expo.dev/router/basics/navigation-layouts/
- Expo Router Drawer: https://docs.expo.dev/router/advanced/drawer/
- Expo Router Tabs: https://docs.expo.dev/router/advanced/tabs/
- React Navigation Bottom Tabs: https://reactnavigation.org/docs/bottom-tab-navigator/
- React Navigation Nesting Navigators: https://reactnavigation.org/docs/nesting-navigators/
- React Native AccessibilityInfo: https://reactnative.dev/docs/accessibilityinfo
- React Native Reanimated Reduced Motion: https://docs.swmansion.com/react-native-reanimated/docs/device/ReducedMotionConfig/

## Toplulukta Gorulen Yaygin Hata Sinyalleri

Bu kaynaklar dogrudan kural degildir; dokumanlardaki kontrollerin neden gerekli oldugunu gosterir.

- Clerk/Next.js middleware'in route'lari beklenen sekilde korumamasi ve yeni `clerkMiddleware`/`createRouteMatcher` karisikligi StackOverflow'da sik goruluyor.
- Next.js Server Actions icin "UI'den ulasilmiyor, guvenlidir" varsayimi yanlis; Server Functions direct POST ile tetiklenebilir.
- `NEXT_PUBLIC_` env degiskenlerinin build sirasinda client bundle'a girmesi Reddit/StackOverflow tartismalarinda sik hata.
- File upload konusunda extension kontroluyle yetinme Reddit/Medium tartismalarinda sik anti-pattern.
- React Native token saklamada AsyncStorage/SecureStore karisikligi StackOverflow ve Reddit'te sik soruluyor.
- Expo/React Navigation tarafinda asiri nested tabs/drawer yapilari performans ve UX sorunu olarak tartisiliyor.
- Reduced motion ayarlari animasyon kutuphanelerinde beklenmeyen davranis uretebiliyor; mobil animasyon QA'sinda bu ayar test edilmeli.
