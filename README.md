# saas-frontend

> Next.js dashboard for a B2B AI SaaS — streaming AI responses, multi-tenant billing, and Clerk-based auth.

![Next.js](https://img.shields.io/badge/Next.js-14+-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue?logo=typescript)
![Clerk](https://img.shields.io/badge/Auth-Clerk-purple)
![Razorpay](https://img.shields.io/badge/Payments-Razorpay-blue)

---

## What this is

The frontend is a React dashboard that does two things well:

1. **Streams AI responses** token-by-token from the backend via Server-Sent Events (SSE)
2. **Handles B2B billing** — per-org subscription plans and credit quotas via Razorpay

It talks to `saas-backend` for all data. It never calls the AI inference service directly.

---

## Tech stack

| Concern | Tool |
|---|---|
| Framework | Next.js 14+ (App Router) |
| Language | TypeScript (strict mode) |
| UI | shadcn/ui + Tailwind CSS |
| Server state | TanStack Query v5 |
| UI state | Zustand |
| Auth | Clerk SDK |
| Payments | Razorpay + `use-razorpay` |
| HTTP | Axios with JWT interceptor |
| Real-time | Server-Sent Events (native `EventSource`) |

---

## Prerequisites

- Node.js 20+
- A running instance of [saas-backend](../backend)
- A [Clerk](https://clerk.com) application
- A [Razorpay](https://razorpay.com) account

---

## Getting started

```bash
# 1. Clone
git clone https://github.com/your-org/saas-frontend.git
cd saas-frontend

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.local.example .env.local
# Fill in values — see Environment Variables below

# 4. Run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment variables

```bash
# .env.local

# Clerk — get from clerk.com dashboard
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# Razorpay — public key only (secret stays on backend)
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_...

# Backend
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

---

## Project structure

```
app/
├── (auth)/              # Sign-in, sign-up pages
└── (dashboard)/         # Protected pages
    ├── chat/            # AI chat interface
    └── billing/         # Plans + credits

components/
├── shared/              # Reusable components (Skeleton, ErrorBoundary, etc.)
└── dashboard/           # Feature-specific components

services/
└── api-client.ts        # Axios instance — all API calls go through here

hooks/
├── useStreamChat.ts     # SSE streaming
├── useCredits.ts        # Credit balance query
└── useBilling.ts        # Razorpay checkout

store/
├── sidebar.store.ts     # Zustand: sidebar state
└── modal.store.ts       # Zustand: active modal
```

---

## Key conventions

**All API calls go through `services/api-client.ts`** — never use raw `fetch()` in components. The client automatically attaches the Clerk JWT as `Authorization: Bearer <token>` on every request.

**All UI components use shadcn/ui** — no raw HTML elements where a shadcn primitive exists. New components go in `/components/shared` (reusable) or `/components/dashboard` (feature-specific).

**AI and Billing views are wrapped in Error Boundaries** — so a crash in one doesn't take down the whole dashboard.

**Payment verification happens server-side** — after Razorpay's `handler()` callback fires, the frontend immediately calls `POST /billing/verify` on the backend before updating any UI state.

---

## Scripts

```bash
npm run dev          # Development server (localhost:3000)
npm run build        # Production build
npm run start        # Start production server
npm run type-check   # Run TypeScript compiler check
npm run lint         # ESLint
```

---

## Related repos

| Repo | Role |
|---|---|
| [saas-backend](../backend) | API — auth, billing, AI proxy |
| [saas-ai](../ai) | AI inference — multi-LLM model router |
| [saas-infra](../infra) | Docker Compose, Nginx, deployment |

---

## Docs

- [ARCHITECTURE.md](./ARCHITECTURE.md) — system design, data flow diagrams, component strategy
- [INSTRUCTION.md](./INSTRUCTION.md) — agent directives, coding conventions, anti-patterns
