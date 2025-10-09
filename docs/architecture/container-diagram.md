# Container Diagram

> **C4 Model - Level 2: Container Diagram**
> Shows the high-level technology choices and how containers communicate

## Overview

This diagram zooms into the ShipGift system, showing the major containers (applications/services) that make it up, the technology choices, and how they interact.

## Diagram

```mermaid
C4Container
    title Container Diagram for ShipGift Platform

    Person(buyer, "Buyer", "User claiming items")
    Person(seller, "Seller", "User listing items")
    Person(admin, "Admin", "Platform moderator")

    Container_Boundary(shipgift, "ShipGift Platform") {
        Container(web, "Web Application", "Next.js 14, React 18, TypeScript", "Delivers static content and interactive UI components")
        Container(api, "API Routes", "Next.js Route Handlers, TypeScript", "Handles business logic, orchestrates external services")
        Container(auth, "Auth Provider", "React Context, Supabase Auth", "Manages user sessions and authentication state")
    }

    System_Ext(supabase_auth, "Supabase Auth", "JWT authentication service")
    ContainerDb(postgres, "Database", "PostgreSQL 15", "Stores users, items, shipments, payments with RLS policies")

    System_Ext(stripe_api, "Stripe API", "Payment processing")
    System_Ext(shipping_api, "Shipping API", "EasyPost/Shippo")
    System_Ext(r2, "Cloudflare R2", "Object storage")
    System_Ext(search_api, "Meilisearch API", "Search engine")

    Rel(buyer, web, "Visits using", "HTTPS")
    Rel(seller, web, "Visits using", "HTTPS")
    Rel(admin, web, "Visits using", "HTTPS")

    Rel(web, auth, "Uses for session management", "React Context")
    Rel(web, api, "Makes API calls to", "Fetch/HTTPS")

    Rel(auth, supabase_auth, "Authenticates with", "Supabase JS SDK")
    Rel(api, postgres, "Reads from and writes to", "Supabase Client/PostgreSQL")

    Rel(api, stripe_api, "Processes payments via", "Stripe SDK")
    Rel(api, shipping_api, "Gets quotes, generates labels", "REST API")
    Rel(api, r2, "Uploads/retrieves images", "S3 SDK")
    Rel(api, search_api, "Indexes and searches items", "REST API")

    Rel(stripe_api, api, "Sends payment events", "Webhooks")
    Rel(shipping_api, api, "Sends tracking updates", "Webhooks")

    UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
```

## Container Details

### Web Application
**Technology:** Next.js 14 (App Router), React 18, TypeScript
**Purpose:** Frontend user interface
**Status:** ✅ Implemented (partially)

**Responsibilities:**
- Render server components (SSR)
- Deliver client components for interactivity
- Route-based code splitting
- Static asset serving
- SEO optimization

**Architecture Pattern:**
- **Server Components (default):** Fetch data, render on server
- **Client Components ('use client'):** Interactive UI, state management
- **Hybrid approach:** Server for initial render, client for interactivity

**Key Pages:**
- ✅ `/` - Homepage (landing page)
- ✅ `/browse` - Browse items
- ❌ `/items/[id]` - Item details (NOT IMPLEMENTED)
- ❌ `/list` - List new item (NOT IMPLEMENTED)
- ❌ `/dashboard` - User dashboard (NOT IMPLEMENTED)
- ❌ `/auth/signin` - Sign in page (NOT IMPLEMENTED)
- ❌ `/auth/signup` - Sign up page (NOT IMPLEMENTED)

**Components:**
- `src/components/layout/` - Header, Footer
- `src/components/ui/` - Button, Card, Input, Badge
- `src/components/providers/` - Auth context

**Files:** `src/app/`, `src/components/`

---

### API Routes
**Technology:** Next.js Route Handlers (Serverless Functions)
**Purpose:** Backend business logic and orchestration
**Status:** ⚠️ Partial implementation

**Responsibilities:**
- Handle HTTP requests
- Validate input
- Orchestrate database operations
- Call external APIs
- Process webhooks
- Return JSON responses

**Implemented Endpoints:**
- ✅ `POST /api/auth/signup` - User registration
- ✅ `POST /api/auth/signin` - User login
- ✅ `POST /api/auth/signout` - User logout
- ✅ `GET /api/items` - Browse items (with search/filter)

**Missing Endpoints (Critical):**
- ❌ `POST /api/items` - Create item listing
- ❌ `GET /api/items/:id` - Get item details
- ❌ `POST /api/items/:id/claim` - Claim item
- ❌ `POST /api/shipping/quotes` - Get shipping quotes
- ❌ `POST /api/payments` - Process payment
- ❌ `POST /api/webhooks/stripe` - Stripe events
- ❌ `POST /api/webhooks/shipping` - Tracking events

**Architecture Issues:**
- ⚠️ Business logic in route handlers (no service layer)
- ⚠️ No input validation (Zod needed)
- ⚠️ Weak error handling
- ⚠️ No rate limiting

**Files:** `src/app/api/`

---

### Auth Provider
**Technology:** React Context API + Supabase Auth
**Purpose:** Client-side authentication state management
**Status:** ✅ Implemented

**Responsibilities:**
- Maintain user session state
- Provide auth methods (signUp, signIn, signOut)
- Listen for auth state changes
- Fetch and cache user profile
- Expose user context to components

**Context Shape:**
```typescript
interface AuthContextType {
  user: User | null
  profile: UserProfile | null
  loading: boolean
  signUp: (email, password, metadata) => Promise<void>
  signIn: (email, password) => Promise<void>
  signOut: () => Promise<void>
  updateProfile: (updates) => Promise<void>
}
```

**State Flow:**
1. Component mounts → Check session
2. Session exists → Fetch profile from DB
3. Auth state changes → Update context
4. Components consume via `useAuth()` hook

**Files:** `src/components/providers/AuthProvider.tsx`

---

### PostgreSQL Database
**Technology:** PostgreSQL 15 via Supabase
**Purpose:** Primary data store
**Status:** ✅ Schema implemented

**Tables (10 total):**
- `users` - User accounts and profiles
- `items` - Item listings
- `addresses` - Shipping addresses (masked)
- `categories` - Item categories
- `tags` - Mutual aid tags
- `item_tags` - Junction table
- `shipping_quotes` - Carrier rate quotes
- `shipments` - Shipping records
- `payments` - Payment transactions
- `flags` - Content moderation reports

**Security:**
- ✅ Row Level Security (RLS) policies on all tables
- ✅ Foreign key constraints
- ✅ Check constraints on enums
- ✅ Indexes on common queries
- ✅ Triggers for `updated_at` timestamps

**Files:** `supabase/migrations/20240101000000_initial_schema.sql`

---

## Data Flow Patterns

### Read Operations (Browse Items)
```
Browser → Web App → API Route → Supabase Client → PostgreSQL
                                       ↓
                                  Apply RLS Policies
                                       ↓
                                Return Filtered Data
```

### Write Operations (Create Item)
```
Browser → Web App → API Route → Validate Input
                                       ↓
                                  Upload Photos → R2
                                       ↓
                              Insert to PostgreSQL
                                       ↓
                              Index in Meilisearch
                                       ↓
                                Return Created Item
```

### Payment Flow
```
Browser → API Route → Create PaymentIntent (Stripe)
                            ↓
            Return client_secret to Browser
                            ↓
Browser → Stripe Elements → Confirm Payment
                            ↓
Stripe → Webhook → API Route → Update Payment Status
                                      ↓
                          Generate Shipping Label (EasyPost)
                                      ↓
                              Update Shipment Record
                                      ↓
                          Notify Seller (Email/SMS)
```

---

## Technology Choices

### Why Next.js 14?
**Rationale:**
- ✅ Full-stack in one framework (no separate backend)
- ✅ Server Components reduce client JS
- ✅ File-based routing
- ✅ Built-in API routes
- ✅ Optimized for Vercel deployment
- ✅ Great developer experience

**Trade-offs:**
- ❌ Tight coupling to Next.js
- ❌ Limited microservice migration path
- ❌ Cold starts on serverless

---

### Why Supabase?
**Rationale:**
- ✅ PostgreSQL with modern features
- ✅ Built-in auth (JWT-based)
- ✅ Row Level Security (RLS)
- ✅ Auto-generated TypeScript types
- ✅ Generous free tier

**Trade-offs:**
- ❌ Vendor lock-in
- ❌ Migration complexity
- ❌ Limited customization of auth

---

### Why React Context (not Redux)?
**Rationale:**
- ✅ Simple auth state needs
- ✅ Built-in to React
- ✅ No additional dependencies
- ✅ Good enough for MVP

**Trade-offs:**
- ❌ May not scale for complex state
- ❌ No time-travel debugging
- ❌ No devtools
- ❌ Performance issues with many consumers

**Future:** Consider React Query for server state

---

### Why Serverless (not Long-Running Server)?
**Rationale:**
- ✅ Auto-scaling
- ✅ Pay-per-use
- ✅ No server management
- ✅ Vercel platform optimization

**Trade-offs:**
- ❌ Cold start latency
- ❌ Connection pool limits
- ❌ Difficult to run long jobs
- ❌ Webhook processing challenges

**Mitigation:** Use queue system for background jobs (planned)

---

## Communication Patterns

### Client → Server
- **Protocol:** HTTPS
- **Format:** JSON
- **Auth:** JWT in cookies
- **CORS:** Configured in `next.config.js`

### Server → Database
- **Protocol:** PostgreSQL wire protocol
- **Auth:** Service role key (⚠️ security issue)
- **Pooling:** Supabase connection pooler
- **ORM:** None (Supabase query builder)

### Server → External APIs
- **Stripe:** REST API (Stripe SDK)
- **Shipping:** REST API (EasyPost/Shippo SDK)
- **R2:** S3-compatible (AWS SDK)
- **Meilisearch:** REST API (Meilisearch SDK)

### External → Server (Webhooks)
- **Stripe:** POST to `/api/webhooks/stripe`
- **Shipping:** POST to `/api/webhooks/shipping`
- **Auth:** Webhook signature verification required

---

## Deployment Architecture

### Vercel Deployment

```mermaid
graph TB
    subgraph "Vercel Edge Network"
        Edge[Edge Functions<br/>Global CDN]
    end

    subgraph "Vercel Serverless"
        WebApp[Web Application<br/>Next.js SSR]
        API1[API Function 1<br/>/api/items]
        API2[API Function 2<br/>/api/auth/*]
        API3[API Function 3<br/>/api/payments]
    end

    subgraph "External Services"
        Supabase[(Supabase<br/>US-East-1)]
        Stripe[Stripe API]
        Shipping[Shipping API]
        R2[Cloudflare R2]
    end

    Edge --> WebApp
    Edge --> API1
    Edge --> API2
    Edge --> API3

    WebApp --> Supabase
    API1 --> Supabase
    API2 --> Supabase
    API3 --> Supabase

    API3 --> Stripe
    API3 --> Shipping
    WebApp --> R2

    style Edge fill:#2eb054
    style WebApp fill:#3b82f6
    style Supabase fill:#8ad3a3
```

**Characteristics:**
- **Regions:** Auto-deployed globally (Edge)
- **Scaling:** Automatic horizontal scaling
- **Cold Starts:** ~50-100ms typical
- **Database:** Single region (adds latency globally)
- **Static Assets:** Cached on Edge

---

## Security Architecture

### Authentication Flow
1. User submits credentials
2. API calls Supabase Auth
3. Supabase returns JWT tokens
4. Tokens stored in HTTP-only cookies
5. Subsequent requests include JWT
6. RLS policies use `auth.uid()` from JWT

### Authorization Layers
1. **Transport:** HTTPS only
2. **Authentication:** JWT verification
3. **Authorization:** RLS policies (database)
4. **Validation:** Input validation (planned)

**Issues:**
- ⚠️ Service role key used in API routes (bypasses RLS)
- ⚠️ No API middleware for auth checking
- ⚠️ No rate limiting

---

## Performance Considerations

### Optimizations
- ✅ Server Components (less client JS)
- ✅ Database indexes on common queries
- ✅ Pagination (limit/offset)
- ✅ Code splitting (automatic)

### Missing Optimizations
- ❌ Caching (Redis/Next.js cache)
- ❌ Image optimization (using `<img>` not `<Image>`)
- ❌ Query optimization (N+1 problems possible)
- ❌ CDN for images

### Expected Bottlenecks
1. Database queries (no caching)
2. ILIKE search (doesn't scale)
3. Image loading (no CDN)
4. External API rate limits

---

## Scalability Strategy

**Current (0-1k users):**
- Serverless functions handle load
- Supabase free tier sufficient

**Phase 2 (1k-10k users):**
- Add Redis caching
- Implement Meilisearch
- Add CDN for images
- Optimize queries

**Phase 3 (10k+ users):**
- Read replicas for database
- Queue system (Bull/BullMQ)
- Consider microservices for payments/shipping
- Edge caching strategy

---

## Related Documentation

- [System Context](./system-context.md) - Higher level view
- [Component Diagrams](./component-diagrams/) - Deeper technical details
- [Sequence Diagrams](./diagrams/sequences/) - Interaction flows
- [Architecture README](./README.md) - Complete overview
