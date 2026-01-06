# Nexus Spoke Template

This is a Design-First Spoke Template for Next.js within the Consulting Hub & Spokes architecture.

## 🎯 Objective

Implement a standard Spoke system that integrates with the authoritative Hub.

## 🧩 Canonical Folder Structure

```
src/
├─ app/
│  ├─ api/
│  │  └─ health/route.ts        (local-only health check)
│  ├─ (dashboard)/              (business-owned, empty)
│  └─ layout.tsx
│
├─ modules/
│  ├─ core/                     # BUSINESS-OWNED
│  │  ├─ services/
│  │  ├─ repositories/
│  │  └─ read-models/
│  │
│  └─ hub/                      # TEMPLATE-OWNED (sealed)
│     ├─ client/
│     ├─ kpis/
│     ├─ ledger/
│     └─ hub.config.ts
│
├─ jobs/
│  ├─ monthly-kpi.job.ts
│  └─ index.ts
│
├─ lib/
│  ├─ env.ts
│  └─ date.ts
│
└─ types/
```

## 2️⃣ Enforced Architectural Rules

- **modules/hub must not import from app/**: The Hub module is a standalone integration layer.
- **Business logic must not import hub integration code**: Keep business logic pure.
- **Hub integration may only read from business read models**: Decouple integration from internal domain models.
- **No React components inside modules/hub**: This is a backend integration module.
- **No KPI computation in frontend code**: KPIs are computed in background jobs.
- **No scheduling infrastructure inside Next.js**: Jobs are triggered externally.

## 3️⃣ Hub Integration Design

### Hub Client

- API key attachment
- Typed request handling
- Error normalization

### KPI System

- Explicit KPI registry (opt-in only)
- Snapshot builder (pure, no side effects)
- Snapshot sender (HTTP + retries)

### Ledger Publisher

- Append-only financial event publishing
- Deterministic references
- No updates or deletes

## 4️⃣ Environment Contract

Required environment variables:

- `HUB_BASE_URL`: The URL of the central Hub.
- `HUB_API_KEY`: The machine authentication key for this Spoke.
- `NODE_ENV`: The runtime environment.

**Rules:**

- API key must never be exposed to the browser.
- Server-runtime only.
- No defaults.

## 5️⃣ Explicit Non-Goals

- User authentication (handled by Hub or separate system)
- Business domain entities (implemented in `modules/core`)
- Database schemas (business-owned)
- Dashboards (business-owned)
- Analytics computation (Hub responsibility)
- Client self-registration (Hub responsibility)
- Real-time processing (Snapshot-based)

## Getting Started

1.  Copy `.env.example` to `.env.local` and fill in the values.
2.  Implement your business logic in `src/modules/core`.
3.  Register KPIs in `src/modules/hub/kpis/kpi.registry.ts`.
4.  Run jobs externally.
