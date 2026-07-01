# ADR 0003: Mobile Navigation

## Status

Accepted

## Context

KariyerAI mobile needs a first implementation that matches the product navigation model without introducing deep nested navigators. The product and frontend guidelines require 3-5 primary mobile destinations in bottom tabs, while Settings, Help, Legal, Billing, and data permissions are secondary destinations.

## Decision

Use Expo Router for the mobile app. The first mobile shell uses one root Stack, a `(tabs)` group for Dashboard, CV, Jobs, Roadmap, and Interview, and a secondary Stack screen for Settings. Drawer navigation is deferred until secondary destinations grow beyond a simple Settings stack.

## Consequences

File-based routing keeps web and mobile route concepts easy to compare, while Expo Router still uses React Navigation primitives under the hood. The initial structure avoids nested tab/drawer complexity and leaves room to add a drawer later for Help, Legal, Billing, and data permissions if those screens become frequent enough.
