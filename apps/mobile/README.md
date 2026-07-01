# KariyerAI Mobile

KariyerAI mobile app uses Expo, React Native, TypeScript, and Expo Router.

## Scripts

- `corepack pnpm --filter @kariyer-ai/mobile start`
- `corepack pnpm --filter @kariyer-ai/mobile ios`
- `corepack pnpm --filter @kariyer-ai/mobile android`
- `corepack pnpm --filter @kariyer-ai/mobile typecheck`

## Navigation

The main app uses a bottom tab navigator for Dashboard, CV, Jobs, Roadmap, and Interview. Settings is a secondary Stack screen, per `docs/adr/0003-mobile-navigation.md`.
