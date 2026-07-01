# ADR 0002: Deployment Platforms

## Status

Accepted

## Context

KariyerAI is a Next.js + Expo SaaS with PostgreSQL, Clerk auth, AI provider calls, file uploads, rate limiting and future background jobs. The MVP needs fast preview deployments and low operational overhead, but must keep a path open for workers and queues.

## Decision

Use the following MVP deployment stack:

- Vercel for Next.js web/API deployment.
- Neon Postgres for production, staging and preview databases.
- Upstash Redis for rate limiting, short-lived idempotency keys and small TTL caches.
- Clerk for authentication.
- S3-compatible private object storage for CV files until a final storage provider ADR is written.

Render remains an alternative or complementary worker platform when long-running AI jobs, document extraction workers or queue consumers become necessary.

## Consequences

Vercel keeps the Next.js deployment path simple and preview-friendly. Neon reduces Postgres operations and supports branching. Upstash avoids managing Redis servers and works well with serverless runtimes through HTTP APIs.

The tradeoff is that long-running workloads must not be forced into Vercel request handlers. If AI analysis or file extraction exceeds request limits, introduce a queue and worker architecture through a separate ADR.
