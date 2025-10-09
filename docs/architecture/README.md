# System Architecture

> **Note**: This documentation was reverse-engineered from the codebase on **2025-10-08** by **Claude Code**.
> It represents the **actual** implementation, not necessarily the original design intent.

## Overview

ShipGift is a mutual aid marketplace platform where items are given away for free, with recipients paying only for shipping costs. The platform is built using modern web technologies with a focus on simplicity, rapid development, and trust & safety features.

**Current Status:** Early MVP development - core infrastructure implemented, transaction flow incomplete.

The architecture follows a **full-stack serverless pattern** using Next.js 14 App Router, eliminating the need for separate backend services. Database operations, authentication, and API routes are all integrated into a single deployable unit.

## Technology Stack

### Frontend
- **Framework**: Next.js 14.1.0 (App Router pattern)
- **Language**: TypeScript 5.9.2
- **UI Library**: React 18.3.1
- **Styling**: TailwindCSS 3.4.17 with utility-first approach
- **Component Variants**: class-variance-authority (CVA pattern)
- **Icons**: lucide-react 0.344.0
- **State Management**: React Context API (no Redux/Zustand)
- **Routing**: Next.js App Router (file-based)

### Backend
- **Runtime**: Node.js (via Next.js API Routes)
- **API Pattern**: RESTful endpoints using Route Handlers
- **Database**: PostgreSQL via Supabase
- **Query Builder**: Supabase client (not ORM)
- **Authentication**: Supabase Auth (JWT-based)
- **Authorization**: Row Level Security (RLS) policies

### Infrastructure
- **Hosting**: Vercel (inferred from Next.js setup)
- **Database Hosting**: Supabase Cloud
- **Image Storage**: Cloudflare R2 (planned, not integrated)
- **Search**: Meilisearch/Typesense (planned, not integrated)
- **Payments**: Stripe (configured, not implemented)
- **Shipping**: EasyPost or Shippo (planned, not integrated)

### Key Dependencies
- `@supabase/supabase-js@2.57.4` - Database & auth client
- `stripe@14.25.0` - Payment processing
- `@stripe/stripe-js@2.4.0` - Client-side Stripe
- `tailwind-merge@2.6.0` - CSS class merging
- `clsx@2.1.1` - Conditional classnames

### Development Tools
- **Testing**: Jest 29.7.0 + React Testing Library
- **Type Generation**: Supabase CLI for TypeScript types
- **Linting**: ESLint with Next.js config
- **Package Manager**: npm

## Architecture Diagrams

### System Context

```mermaid
graph TB
    User[User<br/>Browser/Mobile]

    subgraph "ShipGift Platform"
        NextJS[Next.js Application<br/>Frontend + API Routes]
    end

    subgraph "External Services"
        Supabase[(Supabase<br/>Database + Auth)]
        Stripe[Stripe<br/>Payments]
        Shipping[EasyPost/Shippo<br/>Shipping Labels]
        R2[Cloudflare R2<br/>Image Storage]
        Search[Meilisearch<br/>Search Engine]
    end

    User -->|HTTPS| NextJS
    NextJS -->|SQL Queries| Supabase
    NextJS -->|Auth JWT| Supabase
    NextJS -->|Payment API| Stripe
    NextJS -->|Shipping API| Shipping
    NextJS -->|Image Upload| R2
    NextJS -->|Search Queries| Search

    Stripe -.->|Webhooks| NextJS
    Shipping -.->|Tracking Updates| NextJS

    style NextJS fill:#2eb054
    style Supabase fill:#3b82f6
    style Stripe fill:#635bff
    style User fill:#8ad3a3
```

**Key Interactions:**
1. Users interact with Next.js frontend (Server + Client Components)
2. API routes handle business logic and external service communication
3. Supabase provides database and authentication
4. External services (Stripe, shipping, storage) handle specialized functions
5. Webhooks enable async event processing

### Container Diagram

```mermaid
graph TB
    subgraph "User's Device"
        Browser[Web Browser<br/>React Components]
    end

    subgraph "Vercel Platform"
        subgraph "Next.js Application"
            Pages[Pages/Routes<br/>React Server Components]
            API[API Routes<br/>Next.js Route Handlers]
            Auth[Auth Provider<br/>React Context]
        end
    end

    subgraph "Supabase Cloud"
        AuthService[Auth Service<br/>JWT Management]
        Database[(PostgreSQL<br/>with RLS)]
    end

    subgraph "Third-Party Services"
        StripeAPI[Stripe API]
        ShippingAPI[Shipping API]
        R2Storage[R2 Storage]
    end

    Browser -->|Navigate| Pages
    Browser -->|Fetch| API
    Browser -->|Context| Auth

    Pages -->|Server Actions| API
    API -->|Queries| Database
    Auth -->|Login/Signup| AuthService
    AuthService -->|Verify| Database

    API -->|Charge| StripeAPI
    API -->|Get Quotes| ShippingAPI
    API -->|Upload| R2Storage

    style Pages fill:#2eb054
    style API fill:#2eb054
    style Database fill:#3b82f6
    style Browser fill:#8ad3a3
```

**Component Breakdown:**

1. **Browser (Client-Side)**
   - React components with interactivity
   - Auth context for session management
   - Client-side routing

2. **Pages/Routes (Server-Side)**
   - Server Components for initial render
   - SEO-friendly static generation
   - Data fetching at request time

3. **API Routes**
   - RESTful endpoints
   - Business logic layer
   - External service orchestration

4. **Auth Provider**
   - Session management
   - Token refresh
   - User profile caching

5. **Database**
   - PostgreSQL with RLS
   - Automatic type generation
   - Migration management

### Data Flow: Item Claim Flow

```mermaid
sequenceDiagram
    actor User
    participant Browser
    participant API
    participant Supabase
    participant ShippingAPI
    participant Stripe

    User->>Browser: Click "Claim Item"
    Browser->>API: POST /api/items/:id/claim
    API->>Supabase: Verify item available
    API->>ShippingAPI: Get shipping quotes
    ShippingAPI-->>API: Return quotes
    API-->>Browser: Show shipping options

    User->>Browser: Select shipping & pay
    Browser->>API: POST /api/payments
    API->>Stripe: Create PaymentIntent
    Stripe-->>Browser: Return client_secret
    Browser->>Stripe: Confirm payment
    Stripe->>API: Webhook: payment_succeeded

    API->>ShippingAPI: Create shipment & label
    ShippingAPI-->>API: Label URL + tracking
    API->>Supabase: Update shipment record
    API->>Supabase: Update item status
    API-->>Browser: Success + label URL
    Browser-->>User: Show success page

    Note over API,Supabase: Automatic refund job<br/>runs if no carrier scan in 5 days
```

**Status:** ⚠️ This flow is designed but NOT YET IMPLEMENTED

### Component Diagram: Frontend

See: [frontend.md](./component-diagrams/frontend.md)

### Component Diagram: API Service

See: [api-service.md](./component-diagrams/api-service.md)

### Component Diagram: Auth Service

See: [auth-service.md](./component-diagrams/auth-service.md)

## Key Workflows

Detailed sequence diagrams for critical user flows:

- [User Authentication](./diagrams/sequences/user-auth.mmd)
- [Item Listing](./diagrams/sequences/item-listing.mmd) ⚠️ Not implemented
- [Item Claim & Checkout](./diagrams/sequences/checkout-flow.mmd) ⚠️ Not implemented
- [Shipping Label Generation](./diagrams/sequences/shipping-label.mmd) ⚠️ Not implemented
- [Automatic Refund](./diagrams/sequences/automatic-refund.mmd) ⚠️ Not implemented

## Architectural Patterns

### 1. Server-Side Rendering (SSR) with App Router

Next.js 14 App Router enables:
- Server Components by default (better performance)
- Client Components only where interactivity needed
- Automatic code splitting
- Streaming HTML for faster perceived load times

**Example:**
```typescript
// Server Component (default)
export default async function ItemsPage() {
  const items = await fetchItems() // Runs on server
  return <ItemGrid items={items} />
}

// Client Component (when needed)
'use client'
export function InteractiveButton() {
  const [clicked, setClicked] = useState(false)
  return <button onClick={() => setClicked(true)}>...</button>
}
```

### 2. Row Level Security (RLS) for Data Isolation

Database-level security ensures users can only access authorized data:

```sql
-- Example: Users can only see their own profile
create policy "Users can view own profile"
  on users for select
  using (auth.uid() = id);
```

Benefits:
- Security enforced at database layer
- Cannot be bypassed by application bugs
- Reduces need for authorization logic in code

### 3. Type-Safe Database Queries

Auto-generated TypeScript types from database schema:

```typescript
import { Database } from '@/types/supabase'

type Item = Database['public']['Tables']['items']['Row']
// Fully typed!

const { data } = await supabase
  .from('items')
  .select('*')
  .eq('status', 'available') // Type-checked!
```

### 4. React Context for Auth State

Lightweight state management without external libraries:

```typescript
// Provider wraps entire app
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // ... auth logic
  return <AuthContext.Provider value={{ user }}>
}

// Consume anywhere
function MyComponent() {
  const { user } = useAuth()
}
```

### 5. API Route Handlers (RESTful)

Serverless functions colocated with frontend:

```typescript
// app/api/items/route.ts
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  // ... query logic
  return NextResponse.json({ items })
}
```

Benefits:
- No separate backend server needed
- Automatic API routes from file structure
- TypeScript shared between frontend/backend

## Architectural Concerns

### ✅ Strengths

1. **Rapid Development**
   - Next.js + Supabase enables fast prototyping
   - No backend boilerplate needed
   - Automatic API generation

2. **Type Safety**
   - End-to-end TypeScript
   - Database types auto-generated
   - Compile-time error catching

3. **Security by Default**
   - RLS policies at database layer
   - JWT-based authentication
   - No direct database access from client

4. **Developer Experience**
   - Hot reload in development
   - Integrated testing setup
   - Clear folder structure

5. **Scalability Foundation**
   - Stateless architecture
   - Serverless functions auto-scale
   - Database connection pooling (Supabase)

### ⚠️ Technical Debt

1. **No Separation of Concerns**
   - Business logic in route handlers
   - No service layer
   - No repository pattern
   - Tight coupling to Supabase

2. **Weak Error Handling**
   - Generic error messages
   - No structured logging
   - No error tracking (Sentry)

3. **Security Gaps**
   - No rate limiting
   - No input validation library
   - Service role key misuse in API routes
   - Missing authentication middleware

4. **Missing Infrastructure**
   - No queue system for async jobs
   - No cron jobs for scheduled tasks
   - No CDN for images
   - No caching layer

5. **Test Coverage**
   - Currently 0% coverage
   - Tests exist but not passing
   - No E2E tests
   - No performance tests

### 🚧 Missing Elements

**Critical for MVP:**
- [ ] Shipping API integration (EasyPost/Shippo)
- [ ] Stripe payment flow implementation
- [ ] Image upload to Cloudflare R2
- [ ] Item listing form pages
- [ ] Item detail pages
- [ ] User dashboard
- [ ] Email notifications

**Important for Production:**
- [ ] Rate limiting middleware
- [ ] Request validation (Zod schemas)
- [ ] Error tracking (Sentry)
- [ ] Logging infrastructure
- [ ] Monitoring/alerting
- [ ] Automated refund job
- [ ] Webhook handlers

**Nice to Have:**
- [ ] Full-text search (Meilisearch)
- [ ] Redis caching layer
- [ ] Background job queue (Bull)
- [ ] Admin dashboard
- [ ] Analytics tracking

## Deployment Architecture

### Vercel Platform

```
┌─────────────────────────────────────┐
│         Vercel Edge Network         │
│  (Global CDN + Edge Functions)      │
└──────────────┬──────────────────────┘
               │
               ↓
┌─────────────────────────────────────┐
│      Next.js Application            │
│  ┌─────────────────────────────┐   │
│  │  Static Assets (CSS/JS/Images)  │
│  └─────────────────────────────┘   │
│  ┌─────────────────────────────┐   │
│  │  API Routes (Serverless)    │   │
│  └─────────────────────────────┘   │
│  ┌─────────────────────────────┐   │
│  │  Server Components (SSR)    │   │
│  └─────────────────────────────┘   │
└──────────────┬──────────────────────┘
               │
               ↓
┌─────────────────────────────────────┐
│    Supabase Cloud (US-East-1)       │
│  ┌─────────────────────────────┐   │
│  │  PostgreSQL Database        │   │
│  │  (with connection pooling)  │   │
│  └─────────────────────────────┘   │
└─────────────────────────────────────┘
```

**Characteristics:**
- **Regions:** Auto-deployed globally
- **Scaling:** Automatic horizontal scaling
- **Cold Starts:** Minimal (<50ms typical)
- **Database:** Single region (Supabase)
- **CDN:** Cloudflare for static assets

**Deployment Process:**
1. Push to GitHub main branch
2. Vercel detects changes
3. Builds Next.js app
4. Deploys to edge network
5. Updates environment variables from dashboard

## Data Architecture

### Database Schema Overview

See detailed documentation: [docs/requirements/data-model.md](../requirements/data-model.md)

**Core Tables:**
- `users` - User accounts and profiles
- `items` - Item listings
- `shipments` - Shipping records
- `payments` - Payment transactions
- `addresses` - User addresses (masked)
- `categories` - Item categories
- `tags` - Mutual aid tags
- `shipping_quotes` - Carrier rate quotes
- `flags` - Content moderation reports
- `item_tags` - Many-to-many junction

**Relationships:**
```
users ──┬── items (as owner)
        ├── shipments (as buyer)
        ├── addresses
        └── flags (as reporter)

items ──┬── categories
        ├── shipments
        ├── shipping_quotes
        └── tags (via item_tags)

shipments ──┬── payments
            └── shipping_quotes
```

**Key Design Decisions:**
1. No price field (items always free)
2. Masked addresses for privacy
3. Enum types for status/condition
4. RLS policies for data isolation
5. Triggers for updated_at timestamps
6. Indexes on foreign keys and filters

## Security Architecture

### Authentication Flow

```mermaid
sequenceDiagram
    actor User
    participant Browser
    participant NextJS
    participant Supabase

    User->>Browser: Enter credentials
    Browser->>NextJS: POST /api/auth/signin
    NextJS->>Supabase: signInWithPassword()
    Supabase->>Supabase: Verify credentials
    Supabase-->>NextJS: JWT tokens
    NextJS-->>Browser: Set cookies + return tokens
    Browser->>Browser: Store in AuthContext

    Note over Browser,Supabase: All subsequent requests include JWT

    Browser->>NextJS: GET /api/items (with JWT)
    NextJS->>Supabase: Query (auth.uid() in RLS)
    Supabase->>Supabase: Verify JWT + apply RLS
    Supabase-->>NextJS: Filtered data
    NextJS-->>Browser: Response
```

**Security Layers:**
1. **Transport:** HTTPS only
2. **Authentication:** JWT tokens (Supabase)
3. **Authorization:** RLS policies (database)
4. **Session:** Cookie-based storage
5. **CORS:** Configured in next.config.js

**Known Vulnerabilities:**
- 🚨 Next.js 14.1.0 has 11 critical CVEs (UPDATE REQUIRED)
- ⚠️ No rate limiting
- ⚠️ No input validation
- ⚠️ Service role key exposed in API routes

## Performance Considerations

### Current Performance Profile

**Good:**
- ✅ Database indexes on common queries
- ✅ Pagination support (limit/offset)
- ✅ Server Components reduce client JS

**Needs Improvement:**
- ⚠️ No caching (Redis/Next.js cache)
- ⚠️ ILIKE search not scalable
- ⚠️ No image optimization (using `<img>` not `<Image>`)
- ⚠️ No lazy loading
- ⚠️ No code splitting optimization

**Expected Bottlenecks:**
1. **Search at scale:** ILIKE won't handle >10k items
2. **Image loading:** No CDN or optimization
3. **Database connections:** May hit Supabase limits
4. **API rate limits:** No protection against abuse

### Scaling Plan

**Phase 1 (0-1k users):**
- Current architecture sufficient
- Add basic monitoring

**Phase 2 (1k-10k users):**
- Add Redis caching
- Implement Meilisearch
- Add CDN for images
- Optimize database queries

**Phase 3 (10k+ users):**
- Read replicas for database
- Queue system for async jobs
- Consider microservices for payments/shipping
- Edge caching strategy

## Next Steps

### Immediate Actions (Critical for MVP)

1. **Fix Security Vulnerabilities**
   ```bash
   npm audit fix --force  # Update Next.js
   ```

2. **Implement Core Transaction Flow**
   - Build item listing form
   - Build item detail page
   - Integrate shipping API
   - Integrate Stripe payments
   - Build checkout flow

3. **Add Missing Infrastructure**
   - Rate limiting middleware
   - Request validation (Zod)
   - Error tracking (Sentry)
   - Basic logging

4. **Fix Tests**
   - Achieve >50% coverage
   - Fix failing tests
   - Add E2E tests for critical flows

### Short-term Improvements (1-2 months)

1. **Refactor Architecture**
   - Add service layer
   - Add repository pattern
   - Extract business logic from routes
   - Improve error handling

2. **Performance Optimization**
   - Add Redis caching
   - Integrate Meilisearch
   - Optimize images (Next.js Image)
   - Add bundle analysis

3. **Developer Experience**
   - API documentation (OpenAPI)
   - Improve test coverage (>80%)
   - Add Storybook for components
   - Add commit hooks (husky)

### Long-term Vision (3-6 months)

1. **Feature Completion**
   - Admin dashboard
   - Advanced search/filters
   - Location-based search
   - Mobile app (Expo)

2. **Operational Excellence**
   - Monitoring/alerting (Datadog)
   - Log aggregation (Logtail)
   - Performance testing
   - Disaster recovery plan

3. **Scale Preparation**
   - Database optimization
   - CDN strategy
   - Queue system (Bull)
   - Microservices evaluation

---

## Related Documentation

- [Requirements Overview](../requirements/README.md)
- [User Stories](../requirements/user-stories.md)
- [Business Rules](../requirements/business-rules.md)
- [API Contracts](../requirements/api-contracts.md)
- [Data Model](../requirements/data-model.md)
- [Developer Guide](../onboarding/developer-guide.md)
- [ADR-001: Architecture Reconstruction](../decisions/ADR-001-architecture-reconstruction.md)
