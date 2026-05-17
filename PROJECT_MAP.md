# PROJECT_MAP.md — InvoiceFlow SaaS

## [TECH_STACK]

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| Frontend Framework | Next.js | 16.x | App Router, SSR/CSR |
| UI Styling | Tailwind CSS | v4 | Utility-first CSS |
| State Management | Zustand | 5.x | Auth state, global state |
| Server State | TanStack Query | 5.x | API data fetching + caching |
| Form Handling | React Hook Form + Zod | 7.x / 3.x | Forms + validation |
| HTTP Client | Axios | 1.x | API calls with interceptors |
| Charts | Recharts | 3.x | Dashboard charts |
| Backend Framework | Express | 5.x | REST API |
| ORM | Prisma | 7.x | Database access |
| Database | PostgreSQL | 14+ | Primary database |
| Auth | JWT (jsonwebtoken) | 9.x | Access + Refresh tokens |
| Password | bcryptjs | 3.x | Password hashing |
| PDF | PDFKit | 0.18 | Invoice PDF generation |
| Email | Resend | latest | Transactional emails |
| Payments | Stripe | latest | Subscriptions + payments |
| AI | OpenAI SDK | 4.x | GPT-4o-mini for suggestions |
| Logging | Winston | 3.x | Structured async logging |
| Validation | Zod | 3.x | Runtime type validation |

---

## [SYSTEM_FLOW]

```
User Browser
    │
    ▼
Next.js Frontend (port 3000)
    │  Auth: JWT in localStorage
    │  API calls via Axios interceptor
    ▼
Express Backend (port 3001)
    │  JWT middleware → user + org extracted
    │  Rate limiting (100 req/15min)
    ▼
    ├── Prisma ORM
    │       ▼
    │   PostgreSQL DB
    │
    ├── PDFKit → Invoice PDF Buffer
    │
    ├── Resend → Email delivery
    │
    ├── Stripe → Payment processing
    │
    └── OpenAI → AI suggestions
```

### Auth Flow
```
Register: orgName+name+email+password → create Org+User → JWT pair → store localStorage
Login: email+password → verify → JWT pair → store localStorage
Request: Authorization: Bearer <accessToken>
Refresh: POST /auth/refresh { refreshToken } → new accessToken
```

### Invoice Lifecycle
```
DRAFT → [send] → SENT → [payment] → PAID
DRAFT → [delete] (only DRAFT deletable)
SENT → [overdue if past dueDate] → OVERDUE
Any → CANCELLED (explicit action)
```

---

## [ARCHITECTURE]

```
freelance-crm/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # Full multi-tenant schema
│   ├── src/
│   │   ├── index.ts               # Express entry point
│   │   ├── types/index.ts         # Express Request type extensions
│   │   ├── lib/
│   │   │   ├── prisma.ts          # Prisma client singleton
│   │   │   ├── logger.ts          # Winston async logger
│   │   │   └── stripe.ts          # Stripe client
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts  # JWT verification + user loading
│   │   │   └── error.middleware.ts # Global error handler
│   │   └── modules/               # Domain-Driven structure
│   │       ├── auth/              # register, login, refresh, logout, me
│   │       ├── clients/           # CRUD, stats per client
│   │       ├── invoices/          # CRUD + PDF + email + status
│   │       │   ├── pdf.service.ts
│   │       │   └── email.service.ts
│   │       ├── quotes/            # CRUD + convert to invoice
│   │       ├── dashboard/         # Stats aggregations
│   │       ├── organization/      # Org profile management
│   │       ├── stripe/            # Webhook + billing portal
│   │       └── ai/                # OpenAI suggestions
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx          # Root: QueryClient + Toast
│   │   │   ├── globals.css         # Tailwind v4 + CSS vars
│   │   │   ├── page.tsx            # Landing page
│   │   │   ├── login/page.tsx
│   │   │   ├── register/page.tsx
│   │   │   └── (dashboard)/        # Protected route group
│   │   │       ├── layout.tsx      # Auth guard + Sidebar + Header
│   │   │       ├── page.tsx        # Dashboard stats
│   │   │       ├── invoices/       # List + New + Detail
│   │   │       ├── clients/        # List + Detail
│   │   │       ├── quotes/         # List + New
│   │   │       ├── reports/
│   │   │       └── settings/
│   │   ├── components/
│   │   │   ├── layout/             # Sidebar, Header
│   │   │   ├── invoices/           # InvoiceForm, InvoiceTable, StatusBadge
│   │   │   ├── clients/            # ClientForm, ClientTable
│   │   │   ├── dashboard/          # StatsCard, RevenueChart
│   │   │   └── ui/                 # Button, Input, Modal, Badge, Card...
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   └── useInvoices.ts
│   │   ├── lib/
│   │   │   ├── api.ts              # Axios + interceptors + token refresh
│   │   │   └── utils.ts            # cn, formatCurrency, formatDate
│   │   ├── store/
│   │   │   └── auth.store.ts       # Zustand: user, org, tokens
│   │   └── types/
│   │       └── index.ts            # Full TypeScript types
│   └── .env.local
│
└── PROJECT_MAP.md (this file)

---

## [MULTI-TENANCY MODEL]

Every resource (Client, Invoice, Quote) belongs to an Organization.
All queries are scoped by organizationId extracted from the JWT.
A User belongs to exactly one Organization with a Role (OWNER/ADMIN/MEMBER).

---

## [SUBSCRIPTION TIERS]

| Plan | Price | Invoices/Month | Features |
|---|---|---|---|
| STARTER | Free | 5 | Basic invoicing |
| PRO | $12/mo | Unlimited | + Reminders, PDF export |
| BUSINESS | $29/mo | Unlimited | + AI, Reports, Multi-user |

Enforced server-side in invoice creation (count check for STARTER).

---

## [API ENDPOINTS]

### Auth
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
POST   /api/auth/refresh
GET    /api/auth/me

### Clients
GET    /api/clients           ?search=&page=&limit=
POST   /api/clients
GET    /api/clients/:id
PUT    /api/clients/:id
DELETE /api/clients/:id

### Invoices
GET    /api/invoices          ?status=&search=&from=&to=&page=&limit=
POST   /api/invoices
GET    /api/invoices/:id
PUT    /api/invoices/:id
DELETE /api/invoices/:id      (DRAFT only)
POST   /api/invoices/:id/send
GET    /api/invoices/:id/pdf
POST   /api/invoices/:id/mark-paid
POST   /api/invoices/:id/mark-sent

### Quotes
GET    /api/quotes
POST   /api/quotes
GET    /api/quotes/:id
PUT    /api/quotes/:id
DELETE /api/quotes/:id
POST   /api/quotes/:id/convert    (→ Invoice)

### Dashboard
GET    /api/dashboard/stats

### Organization
GET    /api/organization/me
PUT    /api/organization/me

### AI
POST   /api/ai/suggest-items      { description: string }

### Stripe
POST   /api/stripe/webhook        (raw body)
POST   /api/stripe/create-portal

### Health
GET    /health

---

## [ENVIRONMENT VARIABLES]

### Backend (.env)
- DATABASE_URL
- JWT_SECRET, JWT_REFRESH_SECRET
- STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET
- STRIPE_STARTER/PRO/BUSINESS_PRICE_ID
- RESEND_API_KEY
- OPENAI_API_KEY
- FRONTEND_URL, PORT, NODE_ENV

### Frontend (.env.local)
- NEXT_PUBLIC_API_URL

---

## [ROADMAP — MILESTONES]

### Phase 1 — Local MVP (Current) ✅
- [x] Project structure
- [x] DB schema (multi-tenant)
- [x] Auth (JWT)
- [x] Client CRUD
- [x] Invoice CRUD + PDF + Email
- [x] Quote CRUD + Convert
- [x] Dashboard stats
- [x] Landing page
- [x] All dashboard pages

### Phase 2 — SaaS Hardening
- [ ] Stripe subscription enforcement (STARTER limits)
- [ ] Email notifications (overdue reminders)
- [ ] File storage (logo, attachments) via S3/R2
- [ ] AI invoice suggestions (OpenAI)
- [ ] Activity audit log
- [ ] Team members (invite user to org)

### Phase 3 — Global Expansion
- [ ] i18n (Arabic RTL + English)
- [ ] Multi-currency (live exchange rates)
- [ ] VAT compliance (Saudi, UAE, Egypt)
- [ ] Xero / QuickBooks integration
- [ ] Mobile app (React Native)
- [ ] White-label support

---

## [ORPHANS & PENDING]

- RefreshToken cleanup job (cron to delete expired tokens) — pending
- Invoice number sequence (currently sequential, needs per-org atomic counter) — pending
- OVERDUE status cron job (mark SENT invoices past dueDate as OVERDUE) — pending
- Password reset flow — pending
- Email verification — pending
- Stripe subscription enforcement in invoice creation — partially implemented
- S3/R2 integration for PDF storage — pending (PDFs currently streamed directly)
- Rate limiting per organization (not just per IP) — pending
