# 🤖 Frontend Agent Instructions — Next.js B2B AI SaaS

> **Repo:** `frontend/`  
> **Purpose:** Directives and execution logic for AI coding agents working on this codebase.  
> **Last Updated:** 2026-02-23

---

## ⚠️ Global Constraints

These rules are **non-negotiable** and apply to every code generation task in this repo:

| Constraint | Rule |
|---|---|
| UI Library | Use `shadcn/ui` **exclusively**. No raw HTML elements where a shadcn primitive exists. |
| Component Placement | `/components/shared` for reusable · `/components/dashboard` for feature-specific |
| HTTP Client | Always use `services/api-client.ts`. Never use raw `fetch()` for API calls. |
| Auth Token | Always use the Clerk interceptor. Never manually pass tokens in component code. |
| TypeScript | Strict mode. No `any`. No `@ts-ignore` without a written justification comment. |
| Naming | PascalCase for components · camelCase for hooks/utils · kebab-case for file names |

---

## Global State Reference

Before writing any component, internalize this state map:

```
Global State
├── TanStack Query Cache (server state)
│   ├── ['credits']          → { balance: number, plan: string }
│   ├── ['billing-history']  → BillingEvent[]
│   ├── ['chat-history']     → Message[]
│   └── ['user-profile']     → UserProfile
│
└── Zustand Stores (UI state)
    ├── useSidebarStore      → { isOpen, toggle, close }
    └── useModalStore        → { activeModal, open(id), close() }
```

**When in doubt:** server data → TanStack Query · UI toggle → Zustand · local component state → `useState`.

---

## Step-by-Step Execution Logic

### Task 1 — Create a New Page

```
1. Determine route → place in app/(dashboard)/<route>/page.tsx
2. Add Skeleton component for loading state
3. Wrap in <ErrorBoundary> if page calls AI or Billing APIs
4. Use TanStack Query hooks for all data fetching
5. Use Zustand only for sidebar/modal interactions
6. Run: npm run type-check before marking complete
```

### Task 2 — Create a New Component

```
1. Determine type: shared or dashboard
2. Place in /components/shared/ or /components/dashboard/
3. Use shadcn/ui primitives only (Button, Card, Input, etc.)
4. Define explicit TypeScript interface for props
5. Add loading skeleton variant if component renders async data
6. Export from index.ts in the same directory
```

### Task 3 — Create a New API Integration

```
1. Open services/api-client.ts — add typed function, DO NOT create new axios instances
2. Define request/response types in types/<feature>.types.ts
3. Create a TanStack Query hook in hooks/use<Feature>.ts
4. Handle loading, error, and success states explicitly
5. Invalidate affected cache keys on mutation success
```

### Task 4 — Add Payment Feature

```
1. Call POST /billing/create-order via apiClient to get order details
2. Open Razorpay modal with returned order_id, amount, currency
3. In handler() callback: IMMEDIATELY call POST /billing/verify with payment response
4. On verify success: invalidate ['credits'] and ['billing-history'] query keys
5. Show success toast via shadcn/ui <Toast>
6. Never store payment_id in client state longer than needed for verification
```

---

## Directive: API Client Setup

The `api-client.ts` must be the single source of truth for all HTTP calls.

```typescript
// services/api-client.ts — REFERENCE IMPLEMENTATION
import axios from 'axios';

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach Clerk JWT to every outbound request
apiClient.interceptors.request.use(async (config) => {
  // getToken must be called from within a Clerk context
  // Pass token via a module-level setter from a top-level hook
  const token = await window.__clerkGetToken?.();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Centralized error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.location.href = '/sign-in';
    }
    return Promise.reject(error);
  }
);
```

---

## Directive: Skeleton Loaders

Every page or component that calls an AI or data API **must** render a Skeleton during loading. This is required — no exceptions.

```typescript
// Pattern: use TanStack Query's isLoading flag
const { data, isLoading } = useCredits();

if (isLoading) return <ChatSkeleton />;
```

Skeleton components live in `/components/shared/Skeleton.tsx`. Create page-specific skeletons as named exports from that file.

---

## Directive: Error Boundaries

Wrap **AI Chat** and **Billing** views in `<ErrorBoundary>`:

```tsx
// app/(dashboard)/chat/page.tsx
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { ChatWindow } from '@/components/dashboard/ChatWindow';

export default function ChatPage() {
  return (
    <ErrorBoundary fallback={<ChatErrorFallback />}>
      <ChatWindow />
    </ErrorBoundary>
  );
}
```

Do **not** wrap entire layout files — boundaries should be surgical, scoped to the failing view.

---

## Directive: Razorpay Verification (CRITICAL)

```
⚠️  CRITICAL RULE:
POST /billing/verify MUST be called inside the handler() callback, 
BEFORE any UI update or navigation. If verification is skipped or 
deferred, credits will not be applied and the payment will be lost.
```

```typescript
handler: async (response) => {
  // Step 1: VERIFY FIRST
  await apiClient.post('/billing/verify', {
    razorpay_payment_id: response.razorpay_payment_id,
    razorpay_order_id: response.razorpay_order_id,
    razorpay_signature: response.razorpay_signature,
  });
  
  // Step 2: Only then update UI
  await queryClient.invalidateQueries({ queryKey: ['credits'] });
  toast({ title: 'Payment successful! Credits added.' });
},
```

---

## Directive: SSE Streaming

When implementing the AI chat stream consumer:

1. Use native `EventSource` — do not use a library.
2. Always close the `EventSource` on `[DONE]` signal or `onerror`.
3. Buffer tokens in a `ref`, not state, for performance — batch-set state every 50ms.
4. Show a blinking cursor indicator while `isStreaming === true`.

---

## Anti-Patterns — Never Do These

```
❌ Never use fetch() directly in components — use apiClient
❌ Never import from shadcn/ui and use raw <div> alongside it inconsistently
❌ Never store Clerk tokens in localStorage or sessionStorage
❌ Never call /billing/verify from a useEffect — it must be synchronous in handler()
❌ Never use any — define types explicitly
❌ Never place components outside /components/shared or /components/dashboard
❌ Never open a Razorpay modal without first getting an order_id from the backend
```

---

## Checklist Before Marking a Task Complete

- [ ] `npm run type-check` passes with zero errors
- [ ] Component uses shadcn/ui only
- [ ] All API calls go through `apiClient`
- [ ] Loading states covered with Skeleton
- [ ] Error states handled (ErrorBoundary or inline fallback)
- [ ] No hardcoded API URLs (use `process.env.NEXT_PUBLIC_API_BASE_URL`)
- [ ] New routes protected by Clerk middleware

---

> **See Also:** [ARCHITECTURE.md](./ARCHITECTURE.md) · [Backend INSTRUCTION.md](../backend/INSTRUCTION.md)
