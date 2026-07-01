# ADR 0001: Monorepo and Package Manager

## Status

Accepted

## Context

KariyerAI web, mobile, AI adapter, domain logic, database and shared UI code will evolve together. The project needs a structure that keeps app-specific code separated while allowing shared TypeScript packages.

## Decision

Use a pnpm workspace monorepo:

- `apps/web` for Next.js App Router.
- `apps/mobile` for Expo/React Native.
- `packages/domain` for framework-independent business logic.
- `packages/ai` for server-only AI provider contracts and prompt/output helpers.
- `packages/db` for database access boundaries.
- `packages/ui` for shared UI primitives when platform-safe.
- `packages/config` for shared config.
- `packages/test-utils` for synthetic test fixtures and helpers.

## Consequences

This keeps the initial product simple while leaving room to split packages later. Shared packages must not leak server-only dependencies into client or mobile bundles. AI provider SDKs and Prisma must stay out of frontend bundles.
