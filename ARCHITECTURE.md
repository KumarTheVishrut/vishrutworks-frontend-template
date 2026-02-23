# 🏗️ Frontend Architecture — Next.js B2B AI SaaS

> **Repo:** `frontend/`  
> **Stack:** Next.js 14+ · TypeScript · shadcn/ui · Clerk · Razorpay · TanStack Query · Zustand

---

## Table of Contents

1. [System Overview](#system-overview)
2. [Technology Stack](#technology-stack)
3. [Directory Structure](#directory-structure)
4. [State Architecture](#state-architecture)
5. [Auth Layer](#auth-layer)
6. [Payment Bridge](#payment-bridge)
7. [Real-Time AI Streaming](#real-time-ai-streaming)
8. [Component Strategy](#component-strategy)
9. [Error Handling](#error-handling)
10. [Environment Variables](#environment-variables)
11. [Scripts & Commands](#scripts--commands)

---

## System Overview

The frontend is a **decoupled React-based dashboard** optimized for two primary concerns:

1. **Streaming AI responses** — low-latency display of token-by-token LLM output via Server-Sent Events (SSE).
2. **Multi-tenant B2B billing** — per-organization subscription plans and credit quota tracking via Razorpay.

```
┌─────────────────────────────────────────────────────────┐
│                     Browser (Client)                    │
│  ┌─────────────┐   ┌──────────────┐   ┌─────────────┐  │
│  │  Dashboard  │   │  AI Chat UI  │   │  Billing UI │  │
│  └──────┬──────┘   └──────┬───────┘   └──────┬──────┘  │
│         │                 │                  │          │
│  ┌──────▼─────────────────▼──────────────────▼──────┐   │
│  │              Zustand (UI State)                  │   │
│  └──────────────────────┬───────────────────────────┘   │
│                         │                               │
│  ┌──────────────────────▼───────────────────────────┐   │
│  │          TanStack Query (Server State)            │   │
│  └──────────────────────┬───────────────────────────┘   │
│                         │                               │
│  ┌──────────────────────▼───────────────────────────┐   │
│  │         services/api-client.ts (Axios)            │   │
│  │   + Clerk JWT interceptor (Bearer <token>)        │   │
│  └──────────────────────┬───────────────────────────┘   │
└─────────────────────────┼───────────────────────────────┘
                          │ HTTPS / SSE
              ┌───────────▼───────────┐
              │    FastAPI Backend    │
              └───────────────────────┘
```

---

## Technology Stack

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| Framework | Next.js (App Router) | 14+ | SSR, routing, API routes |
| Language | TypeScript | Strict Mode | Type safety |
| UI Components | shadcn/ui | Latest | Accessible, composable primitives |
| Server State | TanStack Query | v5 | Data fetching, caching, invalidation |
| UI State | Zustand | v4 | Sidebar, modals, global toggles |
| Auth | Clerk SDK | Latest | JWT-based multi-tenant auth |
| Payments | Razorpay + `use-razorpay` | Latest | INR checkout & subscription billing |
| Real-time | SSE (native EventSource) | — | Token streaming from AI service |
| HTTP Client | Axios | v1 | API calls with JWT interceptor |
| Styling | Tailwind CSS | v3 | Utility-first styling |

---

## Directory Structure

```
frontend/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Auth group (sign-in, sign-up)
│   │   ├── sign-in/page.tsx
│   │   └── sign-up/page.tsx
│   ├── (dashboard)/              # Protected dashboard group
│   │   ├── layout.tsx            # Sidebar + auth guard
│   │   ├── page.tsx              # Dashboard home
│   │   ├── chat/page.tsx         # AI Chat interface
│   │   └── billing/page.tsx      # Plan + credit management
│   └── layout.tsx                # Root layout (ClerkProvider, QueryProvider)
│
├── components/
│   ├── shared/                   # Reusable cross-feature components
│   │   ├── Skeleton.tsx
│   │   ├── ErrorBoundary.tsx
│   │   └── StreamingText.tsx
│   └── dashboard/                # Dashboard-specific components
│       ├── Sidebar.tsx
│       ├── ChatWindow.tsx
│       ├── MessageBubble.tsx
│       ├── BillingCard.tsx
│       └── CreditMeter.tsx
│
├── services/
│   └── api-client.ts             # Axios instance + Clerk JWT interceptor
│
├── store/
│   ├── sidebar.store.ts          # Zustand: sidebar open/collapsed state
│   └── modal.store.ts            # Zustand: active modal tracking
│
├── hooks/
│   ├── useStreamChat.ts          # SSE-based streaming hook
│   ├── useCredits.ts             # TanStack Query: credit balance
│   └── useBilling.ts             # Razorpay integration hook
│
├── lib/
│   ├── clerk.ts                  # Clerk server helpers
│   └── utils.ts                  # shadcn/ui cn() utility
│
├── middleware.ts                 # Clerk authMiddleware route protection
├── .env.local                    # Local environment variables
├── next.config.js
├── tailwind.config.ts
└── tsconfig.json
```

---

## State Architecture

### Server State — TanStack Query

All API data (user profile, credits, billing history, chat history) is managed by TanStack Query.

```typescript
// hooks/useCredits.ts
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/services/api-client';

export const useCredits = () => {
  return useQuery({
    queryKey: ['credits'],
    queryFn: async () => {
      const { data } = await apiClient.get('/user/credits');
      return data;
    },
    staleTime: 30_000, // 30 seconds
  });
};
```

### UI State — Zustand

Lightweight transient state like sidebar collapse and modal visibility.

```typescript
// store/sidebar.store.ts
import { create } from 'zustand';

interface SidebarStore {
  isOpen: boolean;
  toggle: () => void;
  close: () => void;
}

export const useSidebarStore = create<SidebarStore>((set) => ({
  isOpen: true,
  toggle: () => set((state) => ({ isOpen: !state.isOpen })),
  close: () => set({ isOpen: false }),
}));
```

---

## Auth Layer

Clerk SDK handles all authentication. Route protection is enforced at the middleware level.

```typescript
// middleware.ts
import { authMiddleware } from '@clerk/nextjs';

export default authMiddleware({
  publicRoutes: ['/', '/sign-in', '/sign-up', '/api/webhooks(.*)'],
});

export const config = {
  matcher: ['/((?!.*\\..*|_next).*)', '/', '/(api|trpc)(.*)'],
};
```

The Clerk JWT is automatically attached to all API requests via the Axios interceptor (see [API Client](#api-client)).

---

## Payment Bridge

Razorpay Standard Checkout is integrated via the `use-razorpay` hook. After a successful payment, the frontend **must** immediately call `POST /billing/verify` to validate and credit the user's account server-side.

### Payment Flow

```
User clicks "Upgrade" 
      │
      ▼
POST /billing/create-order  ──→  Backend creates Razorpay order
      │                          Returns { order_id, amount, currency }
      ▼
Razorpay Checkout Modal opens
      │
      ▼
User completes payment
      │
      ▼
handler(response) fires with { payment_id, order_id, signature }
      │
      ▼
POST /billing/verify  ──→  Backend verifies signature + credits account
      │
      ▼
Invalidate TanStack Query ['credits'] cache
```

```typescript
// hooks/useBilling.ts
import { useRazorpay } from 'use-razorpay';
import { apiClient } from '@/services/api-client';
import { useQueryClient } from '@tanstack/react-query';

export const useBilling = () => {
  const { Razorpay } = useRazorpay();
  const queryClient = useQueryClient();

  const initiatePayment = async (planId: string) => {
    const { data: order } = await apiClient.post('/billing/create-order', { planId });

    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
      amount: order.amount,
      currency: order.currency,
      order_id: order.order_id,
      handler: async (response: RazorpayResponse) => {
        await apiClient.post('/billing/verify', response);
        await queryClient.invalidateQueries({ queryKey: ['credits'] });
      },
    };

    const rzp = new Razorpay(options);
    rzp.open();
  };

  return { initiatePayment };
};
```

---

## Real-Time AI Streaming

AI responses are streamed token-by-token using Server-Sent Events (SSE). The backend AI service writes to an SSE stream; the frontend consumes it using the native `EventSource` API.

```typescript
// hooks/useStreamChat.ts
import { useState, useRef } from 'react';
import { useAuth } from '@clerk/nextjs';

export const useStreamChat = () => {
  const [response, setResponse] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const { getToken } = useAuth();

  const sendMessage = async (message: string) => {
    setIsStreaming(true);
    setResponse('');

    const token = await getToken();
    const eventSource = new EventSource(
      `/api/chat/stream?message=${encodeURIComponent(message)}&token=${token}`
    );

    eventSource.onmessage = (event) => {
      if (event.data === '[DONE]') {
        eventSource.close();
        setIsStreaming(false);
        return;
      }
      setResponse((prev) => prev + event.data);
    };

    eventSource.onerror = () => {
      eventSource.close();
      setIsStreaming(false);
    };
  };

  return { response, isStreaming, sendMessage };
};
```

---

## Component Strategy

- **All components** use `shadcn/ui` primitives exclusively.
- **New components** are placed in `/components/shared` (reusable) or `/components/dashboard` (feature-specific).
- **Skeleton Loaders** are required on all AI-heavy pages to prevent layout shift during streaming.

```typescript
// components/shared/Skeleton.tsx — example AI page skeleton
import { Skeleton } from '@/components/ui/skeleton';

export const ChatSkeleton = () => (
  <div className="space-y-3 p-4">
    <Skeleton className="h-4 w-3/4" />
    <Skeleton className="h-4 w-1/2" />
    <Skeleton className="h-4 w-5/6" />
  </div>
);
```

---

## Error Handling

The **AI Chat** and **Billing** views are wrapped in React Error Boundaries to prevent full-page crashes from isolated failures.

```typescript
// components/shared/ErrorBoundary.tsx
'use client';
import React, { Component, ReactNode } from 'react';

interface Props { children: ReactNode; fallback?: ReactNode; }
interface State { hasError: boolean; }

export class ErrorBoundary extends Component<Props, State> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div className="p-6 text-center text-destructive">
          Something went wrong. Please refresh the page.
        </div>
      );
    }
    return this.props.children;
  }
}
```

---

## Environment Variables

```bash
# .env.local

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# Razorpay
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_...

# Backend
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

---

## Scripts & Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Type-check
npm run type-check

# Build for production
npm run build

# Start production server
npm start
```

---

> **Related Docs:** [Backend ARCHITECTURE.md](../backend/ARCHITECTURE.md) · [AI Inference ARCHITECTURE.md](../ai/ARCHITECTURE.md) · [Infra ARCHITECTURE.md](../infra/ARCHITECTURE.md)
