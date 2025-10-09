# Non-Functional Requirements

> **Source:** Reverse-engineered from codebase analysis (2025-10-08)

Non-functional requirements define the quality attributes, system constraints, and operational characteristics of the ShipGift platform.

---

## Overview

This document covers:
- **Performance** - Response times, throughput, scalability
- **Security** - Authentication, authorization, data protection
- **Reliability** - Error handling, logging, backups, uptime
- **Scalability** - Horizontal scaling, caching, CDN
- **Usability** - Accessibility, browser support, mobile responsiveness
- **Testing** - Coverage, test types, quality assurance
- **Maintainability** - Code quality, documentation, monitoring

---

## 1. Performance Requirements

### 1.1 Response Time

| Operation | Target | Maximum | Status |
|-----------|--------|---------|--------|
| Page load (initial) | < 1.5s | 3s | ⚠️ NOT MEASURED |
| Page load (subsequent) | < 500ms | 1s | ⚠️ NOT MEASURED |
| API response (simple query) | < 200ms | 500ms | ⚠️ NOT MEASURED |
| API response (complex query) | < 500ms | 1s | ⚠️ NOT MEASURED |
| Search results | < 300ms | 800ms | ⚠️ NOT MEASURED |
| Image upload | < 3s | 10s | ❌ NOT IMPLEMENTED |
| Checkout flow | < 2s per step | 5s | ❌ NOT IMPLEMENTED |

**Implementation:**
- Next.js App Router with streaming SSR
- Image optimization via Next.js Image component (`next.config.js`, lines 6-9)
- No performance monitoring configured ⚠️

### 1.2 Pagination

**Requirement:** List endpoints must paginate to prevent large data transfers.

**Implementation:**
- Items API: `src/app/api/items/route.ts`, lines 9-10, 23
  ```typescript
  const limit = parseInt(searchParams.get('limit') || '20')
  const offset = parseInt(searchParams.get('offset') || '0')
  query.range(offset, offset + limit - 1)
  ```

**Limits:**
- Default page size: 20 items
- Maximum page size: ⚠️ UNLIMITED (should cap at 100)
- Cursor-based pagination: ❌ NOT IMPLEMENTED

**Performance Impact:**
- Offset-based pagination inefficient for large offsets (>1000)
- Recommend cursor-based pagination for infinite scroll

### 1.3 Database Indexing

**Current Indexes:** `supabase/migrations/20240101000000_initial_schema.sql`, lines 131-141

```sql
-- User lookups
CREATE INDEX users_email_idx ON users(email);
CREATE INDEX users_handle_idx ON users(handle);

-- Item queries
CREATE INDEX items_owner_id_idx ON items(owner_id);
CREATE INDEX items_status_idx ON items(status);
CREATE INDEX items_category_id_idx ON items(category_id);

-- Shipment lookups
CREATE INDEX shipments_item_id_idx ON shipments(item_id);
CREATE INDEX shipments_buyer_id_idx ON shipments(buyer_id);

-- Payment lookups
CREATE INDEX payments_shipment_id_idx ON payments(shipment_id);

-- Moderation
CREATE INDEX flags_target_idx ON flags(target_type, target_id);

-- Item tags
CREATE INDEX item_tags_item_id_idx ON item_tags(item_id);
```

**Missing Indexes (Recommended):**
```sql
-- Full-text search
CREATE INDEX items_search_idx ON items USING GIN (to_tsvector('english', title || ' ' || COALESCE(description, '')));

-- Time-based queries
CREATE INDEX items_created_at_idx ON items(created_at DESC);
CREATE INDEX shipments_shipped_at_idx ON shipments(shipped_at) WHERE shipped_at IS NOT NULL;

-- Tracking lookups
CREATE INDEX shipments_tracking_number_idx ON shipments(tracking_number);

-- Stripe payment lookups
CREATE INDEX payments_stripe_pi_idx ON payments(stripe_payment_intent_id);

-- Category hierarchy
CREATE INDEX categories_parent_id_idx ON categories(parent_id);

-- Pending moderation queue
CREATE INDEX flags_status_created_idx ON flags(status, created_at) WHERE status = 'pending';
```

### 1.4 Caching

**Status:** ❌ NOT IMPLEMENTED

**Recommended Caching Strategy:**

1. **Client-Side (React Query / SWR):**
   - Cache API responses in-memory
   - Stale-while-revalidate pattern
   - Optimistic updates for mutations

2. **Server-Side (Next.js):**
   - Static generation for public pages
   - Incremental Static Regeneration (ISR) for item listings
   - API route caching with `revalidate`

3. **Database (Supabase):**
   - Connection pooling (pgBouncer)
   - Query result caching (15-minute TTL for categories/tags)

4. **CDN (Cloudflare/Vercel):**
   - Cache static assets (images, CSS, JS)
   - Cache public API responses (categories, tags)
   - Edge caching for search results by location

**Configuration:**
```typescript
// Example: next.config.js (not implemented)
export const revalidate = 60 // ISR every 60 seconds for item lists

// Example: API route caching (not implemented)
export const dynamic = 'force-static'
export const revalidate = 300 // 5 minutes
```

### 1.5 Image Optimization

**Current Configuration:** `next.config.js`, lines 6-9

```javascript
images: {
  domains: ['localhost', 'your-supabase-url.supabase.co', 'cloudflare-r2.com'],
  formats: ['image/webp', 'image/avif'],
},
```

**Requirements:**
- **Max upload size:** 10 MB per image (⚠️ not enforced)
- **Max images per item:** 10 (⚠️ not enforced)
- **Supported formats:** JPEG, PNG, WebP, AVIF
- **Optimization:** Auto-convert to WebP/AVIF, responsive sizes
- **CDN delivery:** Cloudflare R2 with edge caching

**Status:** ❌ Upload flow not implemented

### 1.6 Search Performance

**Current Implementation:** `src/app/api/items/route.ts`, lines 37-39

```typescript
if (search) {
  query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`)
}
```

**Issues:**
- `ILIKE` queries are slow on large datasets (no index support)
- Case-insensitive search inefficient
- No typo tolerance
- No relevance ranking

**Recommended Solution:** Integrate Meilisearch or Typesense

**Target Performance:**
- Search response time: < 50ms
- Index update latency: < 1s
- Typo tolerance: 1-2 characters
- Faceted filtering: categories, tags, location

**Configuration:** `.env.local.example` references Meilisearch (⚠️ NOT CONFIGURED)

---

## 2. Security Requirements

### 2.1 Authentication

**Provider:** Supabase Auth

**Implementation:** `src/lib/supabase.ts`, `src/components/providers/AuthProvider.tsx`

**Supported Methods:**
- [x] Email + Password
- [ ] Magic Link (email OTP) - ⚠️ NOT IMPLEMENTED
- [ ] Phone + SMS OTP - ⚠️ NOT IMPLEMENTED
- [ ] OAuth (Google, Apple) - ⚠️ NOT IMPLEMENTED

**Session Management:**
- JWT-based sessions via Supabase
- Auto-refresh token rotation
- Session persistence in localStorage
- Session timeout: ⚠️ NOT CONFIGURED (default 1 hour)

**Password Requirements:**
- Minimum length: ⚠️ NOT ENFORCED (Supabase default: 6 chars)
- Complexity requirements: ❌ NOT IMPLEMENTED
- Password reset flow: ⚠️ NOT IMPLEMENTED

**Email Verification:**
- Status: ❌ NOT IMPLEMENTED
- Required for: Posting items (planned)

**Phone Verification:**
- Database field: `users.phone_verified` exists
- Implementation: ❌ NOT IMPLEMENTED
- Required for: High-value items, reputation boost

### 2.2 Authorization

**Model:** Role-Based Access Control (RBAC)

**Roles:** `users.roles` (text array)
- `user` - Default (implicit)
- `admin` - Platform administrators
- `moderator` - Content moderators (⚠️ not used)

**Database-Level:** Row-Level Security (RLS)

**RLS Policies:** `supabase/migrations/20240101000000_initial_schema.sql`, lines 143-207

**Key Access Rules:**

| Resource | Public | Owner | Admin |
|----------|--------|-------|-------|
| Users | ❌ | View/Edit | View All |
| Addresses | ❌ | CRUD | ❌ |
| Items (available) | View | CRUD | View All |
| Items (claimed) | ❌ | View/Edit | View All |
| Shipping Quotes | ❌ | View (participants) | ❌ |
| Shipments | ❌ | View (buyer/seller) | View All |
| Payments | ❌ | View (participants) | View All |
| Flags | ❌ | View (reporter) | View/Manage All |
| Categories | View | ❌ | Edit |
| Tags | View | ❌ | Edit |

**Application-Level Authorization:**
- API routes: ⚠️ Minimal checks (rely on RLS)
- Admin pages: ❌ NOT IMPLEMENTED
- Role checks in UI: ⚠️ NOT IMPLEMENTED

**Recommendation:** Add explicit role checks in API routes for sensitive operations.

### 2.3 Data Protection

**Encryption:**
- **In Transit:** HTTPS enforced (Vercel/Supabase)
- **At Rest:** Supabase encrypts database storage
- **Sensitive Fields:** Addresses masked (⚠️ NOT IMPLEMENTED)

**PII Handling:**
- Email: Stored in `auth.users` and `users.email`
- Phone: Stored in `users.phone` (optional)
- Full Name: Stored in `users.full_name` (optional)
- Addresses: ⚠️ Full addresses NOT stored (token-based design)
- Payment Info: NOT stored (Stripe only)

**Data Minimization:**
- No credit card storage
- No government ID storage (planned for verification)
- No IP address logging (⚠️ should add for fraud detection)

**GDPR Considerations:**
- Right to access: ⚠️ NOT IMPLEMENTED (export user data)
- Right to deletion: ⚠️ NOT IMPLEMENTED (cascade deletes exist, but no UI)
- Data portability: ❌ NOT IMPLEMENTED
- Privacy policy: ❌ NOT IMPLEMENTED

### 2.4 Input Validation

**Client-Side:**
- Form validation: ⚠️ MINIMAL (basic HTML5 required attributes)
- Type checking: ✅ TypeScript enforced

**Server-Side:**
- Email validation: ✅ Supabase Auth enforces
- Password validation: ⚠️ Default Supabase rules (6 chars min)
- SQL injection: ✅ Prevented by Supabase client (parameterized queries)
- XSS protection: ✅ React auto-escapes JSX
- CSRF protection: ⚠️ NOT IMPLEMENTED (Next.js 14 App Router lacks built-in CSRF)

**API Input Validation:** `src/app/api/auth/signin/route.ts`, lines 8-13

```typescript
if (!email || !password) {
  return NextResponse.json(
    { error: 'Email and password are required' },
    { status: 400 }
  )
}
```

**Missing Validations:**
- No schema validation library (Zod, Yup, Joi)
- No sanitization of user-generated content
- No file upload validation (size, type, malware)
- No rate limiting on inputs

### 2.5 Rate Limiting

**Status:** ❌ NOT IMPLEMENTED

**Recommended Limits:**

| Endpoint | Limit | Window | Status |
|----------|-------|--------|--------|
| POST /api/auth/signup | 5 requests | 1 hour | ❌ |
| POST /api/auth/signin | 10 requests | 15 min | ❌ |
| GET /api/items | 100 requests | 1 min | ❌ |
| POST /api/items | 10 requests | 1 hour | ❌ |
| POST /api/shipments | 5 requests | 1 hour | ❌ |
| POST /api/flags | 10 requests | 1 day | ❌ |

**Recommended Implementation:**
- Upstash Redis for distributed rate limiting
- Middleware at API route level
- IP-based + user-based limits
- Progressive delays (exponential backoff)

**Example:**
```typescript
// Not implemented
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '15 m'),
})
```

### 2.6 Content Security Policy (CSP)

**Status:** ⚠️ PARTIAL

**Current Headers:** `next.config.js`, lines 10-30

```javascript
async headers() {
  return [
    {
      source: '/api/(.*)',
      headers: [
        {
          key: 'Access-Control-Allow-Origin',
          value: process.env.NODE_ENV === 'production'
            ? 'https://shipgift.com'
            : 'http://localhost:3000',
        },
        {
          key: 'Access-Control-Allow-Methods',
          value: 'GET,POST,PUT,DELETE,OPTIONS',
        },
        {
          key: 'Access-Control-Allow-Headers',
          value: 'Content-Type, Authorization',
        },
      ],
    },
  ]
},
```

**Missing Security Headers:**
```javascript
// Recommended additions
{
  key: 'Content-Security-Policy',
  value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://your-supabase-url.supabase.co https://api.stripe.com;"
},
{
  key: 'X-Frame-Options',
  value: 'DENY'
},
{
  key: 'X-Content-Type-Options',
  value: 'nosniff'
},
{
  key: 'Referrer-Policy',
  value: 'strict-origin-when-cross-origin'
},
{
  key: 'Permissions-Policy',
  value: 'camera=(), microphone=(), geolocation=()'
}
```

### 2.7 Dependency Security

**Current Status:**

**Dependencies:** `package.json`, lines 18-30

```json
"@supabase/supabase-js": "^2.39.0",
"@stripe/stripe-js": "^2.4.0",
"stripe": "^14.17.0",
"next": "14.1.0",
"react": "^18.2.0"
```

**Security Practices:**
- [ ] Automated dependency scanning (Dependabot, Snyk) - ❌ NOT CONFIGURED
- [ ] Regular updates - ⚠️ MANUAL
- [ ] Security audit: `npm audit` - ⚠️ NOT RUN
- [ ] Lock file: ⚠️ NOT COMMITTED (package-lock.json missing)

**Recommendations:**
1. Enable GitHub Dependabot
2. Run `npm audit fix` regularly
3. Commit `package-lock.json`
4. Use `npm ci` in production builds

---

## 3. Reliability Requirements

### 3.1 Error Handling

**Client-Side:**

**Error Boundaries:** ⚠️ NOT IMPLEMENTED

```typescript
// Recommended: Global error boundary
// app/error.tsx (not present)
'use client'

export default function Error({
  error,
  reset,
}: {
  error: Error
  reset: () => void
}) {
  return (
    <div>
      <h2>Something went wrong!</h2>
      <button onClick={() => reset()}>Try again</button>
    </div>
  )
}
```

**API Error Handling:** `src/app/api/auth/signin/route.ts`, lines 21-31

```typescript
if (error) {
  return NextResponse.json({ error: error.message }, { status: 401 })
}

// Generic catch-all
catch (error) {
  return NextResponse.json(
    { error: 'Internal server error' },
    { status: 500 }
  )
}
```

**Issues:**
- No structured error responses (missing error codes)
- No error logging to external service
- No retry logic for transient failures
- No user-friendly error messages

### 3.2 Logging

**Status:** ❌ NOT IMPLEMENTED

**Current Logging:**
- No centralized logging service
- No request logging middleware
- No error tracking (Sentry)
- Console.log only (development)

**Recommended Implementation:**

```typescript
// Example: Structured logging with Pino
import pino from 'pino'

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: {
    target: 'pino-pretty',
    options: { colorize: true }
  }
})

// Log levels: trace, debug, info, warn, error, fatal
logger.info({ userId: user.id, action: 'item_created' }, 'Item created successfully')
logger.error({ err: error, userId: user.id }, 'Failed to create shipment')
```

**Monitoring Service:** Requirements mention Sentry + Logtail (`requirements.md`, line 79)

**Log Retention:**
- Development: 7 days
- Production: 30 days (errors), 7 days (info)

### 3.3 Uptime & Availability

**Target SLA:**
- **Uptime:** 99.9% (8.76 hours downtime/year)
- **Planned maintenance:** < 4 hours/month, off-peak hours

**Hosting:**
- **Frontend:** Vercel (99.99% SLA)
- **Database:** Supabase (99.9% SLA)
- **Payments:** Stripe (99.99% SLA)

**Monitoring:**
- ❌ NOT IMPLEMENTED
- Recommended: Uptime monitoring (UptimeRobot, Pingdom)
- Health check endpoint: `/api/health` ❌ NOT IMPLEMENTED

### 3.4 Backup & Recovery

**Database Backups:**
- Supabase automated daily backups (retained 7 days)
- Point-in-time recovery: ⚠️ NOT CONFIGURED (requires Supabase Pro plan)

**File Storage Backups:**
- Cloudflare R2: ⚠️ NOT CONFIGURED
- Recommended: Versioning enabled, lifecycle policies

**Disaster Recovery:**
- RTO (Recovery Time Objective): ⚠️ NOT DEFINED
- RPO (Recovery Point Objective): ⚠️ NOT DEFINED
- DR plan: ❌ NOT DOCUMENTED

### 3.5 Data Integrity

**Database Constraints:**
- Foreign keys with CASCADE: ✅ Implemented
- Check constraints: ✅ Implemented (status enums)
- Unique constraints: ✅ Implemented
- NOT NULL constraints: ✅ Implemented

**Transaction Handling:**
- Atomic operations: ✅ Supabase/Postgres ACID compliant
- Application-level transactions: ⚠️ NOT USED (should wrap multi-step operations)

**Example (not implemented):**
```typescript
// Multi-step transaction: claim item + create shipment + charge payment
const { data, error } = await supabase.rpc('claim_item_transaction', {
  item_id: itemId,
  buyer_id: userId,
  payment_intent_id: piId
})
```

---

## 4. Scalability Requirements

### 4.1 Horizontal Scaling

**Architecture:** Stateless design

**Implementation:**
- Next.js serverless functions (Vercel) - auto-scales
- Supabase connection pooling (pgBouncer)
- No server-side session state

**Limitations:**
- File uploads require temporary storage ⚠️
- Background jobs need external queue (not in-process)

### 4.2 Database Scaling

**Current Approach:**
- Single PostgreSQL instance (Supabase)
- Read replicas: ⚠️ NOT CONFIGURED (Supabase Pro feature)

**Optimization Strategies:**
1. **Query Optimization:**
   - Use indexes (implemented)
   - Avoid N+1 queries (use `select` with joins)
   - Paginate results (implemented)

2. **Connection Pooling:**
   - Supabase pgBouncer enabled
   - Max connections: ⚠️ NOT TUNED

3. **Read Replicas:**
   - ⚠️ NOT IMPLEMENTED
   - Use for analytics, reporting
   - Use for search (offload primary DB)

4. **Database Sharding:**
   - ❌ NOT NEEDED (premature optimization)
   - Consider if >1M users

### 4.3 CDN & Edge Caching

**Hosting:** Vercel (global edge network)

**Cached Resources:**
- Static assets (JS, CSS, images)
- Public pages (SSG/ISR)
- API responses (⚠️ NOT CONFIGURED)

**Configuration:** `next.config.js`

**Image CDN:**
- Cloudflare R2 with Cloudflare CDN
- Environment variables: `.env.local.example`, lines 18-21
- Status: ❌ NOT IMPLEMENTED

**Purging Strategy:**
- On-demand purging for item updates
- TTL-based for categories/tags (5 min)

### 4.4 Background Jobs & Queues

**Status:** ❌ NOT IMPLEMENTED

**Required Jobs:**
1. **Auto-refund unshipped items** (daily)
   - Check shipments with `created_at > 5 days` and `shipped_at IS NULL`
   - Refund payment via Stripe
   - Update status to 'refunded'

2. **Expire shipping quotes** (hourly)
   - Delete quotes where `expires_at < NOW()`

3. **Send email notifications** (real-time)
   - Item claimed
   - Payment received
   - Shipment tracking updates

4. **Update tracking status** (webhooks)
   - EasyPost/Shippo webhook handler
   - Update shipment status in DB

**Recommended Queue:**
- **Vercel Cron Jobs** (for scheduled tasks)
- **Inngest / Trigger.dev** (for event-driven workflows)
- **Supabase Edge Functions** (for webhooks)

**Configuration:**
```typescript
// vercel.json (not present)
{
  "crons": [
    {
      "path": "/api/cron/refund-unshipped",
      "schedule": "0 0 * * *" // Daily at midnight
    },
    {
      "path": "/api/cron/expire-quotes",
      "schedule": "0 * * * *" // Hourly
    }
  ]
}
```

### 4.5 Third-Party Service Limits

| Service | Plan | Limit | Usage | Status |
|---------|------|-------|-------|--------|
| Supabase | Free | 500MB DB, 2GB bandwidth, 50K auth users | Unknown | ⚠️ MONITOR |
| Stripe | Standard | Unlimited | N/A | ❌ NOT INTEGRATED |
| Vercel | Hobby | 100GB bandwidth, 1000 serverless invocations/day | Unknown | ⚠️ MONITOR |
| Cloudflare R2 | Free | 10GB storage, 1M Class A ops/month | Unknown | ❌ NOT INTEGRATED |
| EasyPost | Pay-as-you-go | Unlimited | N/A | ❌ NOT INTEGRATED |

**Upgrade Triggers:**
- Supabase: When DB > 400MB or users > 40K
- Vercel: When bandwidth > 80GB/month
- Cloudflare R2: When storage > 8GB

---

## 5. Usability Requirements

### 5.1 Accessibility (WCAG 2.1)

**Target:** Level AA compliance

**Status:** ⚠️ PARTIAL

**Implemented:**
- Semantic HTML (React components)
- Alt text for images: ⚠️ NOT ENFORCED
- Keyboard navigation: ⚠️ NOT TESTED
- Focus indicators: ⚠️ DEFAULT BROWSER STYLES

**Missing:**
- ARIA labels for interactive elements
- Screen reader testing
- Color contrast validation (WCAG AA: 4.5:1)
- Skip navigation links
- Form field labels (some missing)

**Testing:**
- Automated: ❌ NOT IMPLEMENTED (axe-core, WAVE)
- Manual: ❌ NOT PERFORMED

### 5.2 Browser Support

**Target Browsers:**
- Chrome (last 2 versions)
- Firefox (last 2 versions)
- Safari (last 2 versions)
- Edge (last 2 versions)

**Mobile Browsers:**
- iOS Safari (last 2 versions)
- Chrome Android (last 2 versions)

**Configuration:** `package.json` (browserslist ⚠️ NOT CONFIGURED)

**Status:** ⚠️ NOT TESTED (manual testing only)

### 5.3 Mobile Responsiveness

**Framework:** TailwindCSS with responsive utilities

**Breakpoints:**
```css
sm: 640px
md: 768px
lg: 1024px
xl: 1280px
2xl: 1536px
```

**Status:** ✅ Implemented in components

**Testing:**
- Real device testing: ⚠️ NOT PERFORMED
- Responsive design tools: ⚠️ NOT TESTED

### 5.4 Progressive Web App (PWA)

**Status:** ❌ NOT IMPLEMENTED

**Planned Features:**
- Offline support (service worker)
- Add to Home Screen
- Push notifications

**Requirements:** `requirements.md`, Phase 3 (line 139)

---

## 6. Testing Requirements

### 6.1 Test Coverage

**Current Coverage:** ⚠️ UNKNOWN

**Target Coverage:**
- Unit tests: 80% line coverage
- Integration tests: Critical paths
- E2E tests: Core user flows

**Testing Framework:** Jest + React Testing Library

**Configuration:** `jest.config.js`

**Scripts:** `package.json`, lines 11-13
```json
"test": "jest",
"test:watch": "jest --watch",
"test:coverage": "jest --coverage"
```

### 6.2 Existing Tests

**API Routes:**
- `src/app/api/auth/signin/__tests__/route.test.ts`
- `src/app/api/auth/signup/__tests__/route.test.ts`
- `src/app/api/auth/signout/__tests__/route.test.ts`
- `src/app/api/items/__tests__/route.test.ts`

**Components:**
- `src/components/ui/__tests__/Button.test.tsx`
- `src/components/ui/__tests__/Card.test.tsx`
- `src/components/ui/__tests__/Badge.test.tsx`
- `src/components/ui/__tests__/Input.test.tsx`
- `src/components/layout/__tests__/Header.test.tsx`
- `src/components/layout/__tests__/Footer.test.tsx`
- `src/components/providers/__tests__/AuthProvider.test.tsx`
- `src/components/providers/__tests__/Providers.test.tsx`
- `src/components/providers/__tests__/AuthProvider.integration.test.tsx`

**Utils:**
- `src/lib/__tests__/utils.test.ts`

**Status:** ✅ Tests exist, ⚠️ coverage unknown

### 6.3 E2E Testing

**Status:** ❌ NOT IMPLEMENTED

**Recommended Framework:** Playwright or Cypress

**Critical Flows to Test:**
1. User signup → email verification → profile setup
2. List item → upload photos → publish
3. Browse items → filter by category → view item
4. Claim item → enter address → get shipping quote → checkout
5. Seller receives notification → prints label → ships item
6. Buyer tracks shipment → receives item → updates reputation

### 6.4 Load Testing

**Status:** ❌ NOT IMPLEMENTED

**Recommended Tools:** k6, Artillery, Locust

**Scenarios:**
1. **Browse Items:** 100 concurrent users, 1000 req/min
2. **Search:** 50 concurrent users, 500 req/min
3. **Checkout:** 10 concurrent users, 50 req/min
4. **API stress test:** Ramp up to 1000 req/s

**Acceptance Criteria:**
- P95 latency < 500ms
- Error rate < 0.1%
- No database connection exhaustion

### 6.5 Security Testing

**Status:** ❌ NOT IMPLEMENTED

**Recommended Tests:**
1. **SQL Injection:** Automated scanner (SQLMap)
2. **XSS:** Manual testing + automated (OWASP ZAP)
3. **CSRF:** Token validation testing
4. **Authentication:** Brute force, session hijacking
5. **Authorization:** Privilege escalation, IDOR
6. **Rate Limiting:** Bypass attempts

**Penetration Testing:**
- Frequency: Annually (minimum)
- Scope: Full application + API

---

## 7. Maintainability Requirements

### 7.1 Code Quality

**TypeScript:**
- Strict mode: ✅ Enabled
- Type coverage: ⚠️ NOT MEASURED
- Any types: ⚠️ NOT LINTED

**Linting:** ESLint

**Configuration:** `package.json`, line 40
```json
"eslint": "^8.56.0",
"eslint-config-next": "14.1.0"
```

**Scripts:** `package.json`, line 9
```json
"lint": "next lint"
```

**Formatting:** ❌ NOT CONFIGURED (Prettier recommended)

**Code Style Guide:** ⚠️ NOT DOCUMENTED

### 7.2 Documentation

**Current Documentation:**
- Requirements: ✅ `requirements.md`
- API docs: ⚠️ REVERSE-ENGINEERED (`docs/requirements/api-contracts.md`)
- Component docs: ❌ NOT DOCUMENTED (Storybook recommended)
- Inline code comments: ⚠️ MINIMAL

**Recommended Additions:**
1. API reference (OpenAPI/Swagger)
2. Component library (Storybook)
3. Architecture diagrams (C4 model)
4. Deployment guide
5. Contributing guide

### 7.3 Monitoring & Observability

**Status:** ❌ NOT IMPLEMENTED

**Recommended Tools:**
- **Application Monitoring:** Vercel Analytics
- **Error Tracking:** Sentry
- **Logging:** Logtail / Axiom
- **APM:** New Relic / DataDog

**Metrics to Track:**
1. **Performance:**
   - Page load times (P50, P95, P99)
   - API response times
   - Database query times

2. **Business:**
   - Items listed per day
   - Items claimed per day
   - Conversion rate (browse → claim)
   - Average shipping cost
   - Refund rate

3. **Technical:**
   - Error rate by endpoint
   - Database connection pool usage
   - Cache hit rate
   - API rate limit violations

4. **User:**
   - Active users (DAU, MAU)
   - Session duration
   - Bounce rate
   - User retention (D1, D7, D30)

**Alerting:**
- Error rate > 1%
- P95 latency > 2s
- Database CPU > 80%
- Failed payment rate > 5%

---

## 8. Deployment & DevOps

### 8.1 Environments

**Current Environments:**
- Development: `localhost:3000`
- Production: ⚠️ NOT DEPLOYED

**Recommended Environments:**
- Development: `localhost:3000`
- Staging: `staging.shipgift.com` (⚠️ NOT CONFIGURED)
- Production: `shipgift.com` (⚠️ NOT DEPLOYED)

### 8.2 CI/CD Pipeline

**Status:** ⚠️ PARTIAL (Vercel auto-deploy on push)

**Recommended Pipeline:**
1. **On Pull Request:**
   - Run linter (`npm run lint`)
   - Run type check (`npm run type-check`)
   - Run tests (`npm test`)
   - Deploy preview environment (Vercel)

2. **On Merge to Main:**
   - Run full test suite
   - Build production bundle
   - Deploy to staging
   - Run E2E tests on staging
   - Deploy to production (manual approval)

**GitHub Actions:** ❌ NOT CONFIGURED

### 8.3 Environment Variables

**Configuration:** `.env.local.example`

**Security:**
- Secrets stored in Vercel Environment Variables
- No secrets in git repository
- Separate keys per environment

**Validation:** ⚠️ NOT IMPLEMENTED (recommend `t3-env`)

```typescript
// Recommended: src/env.mjs (not present)
import { createEnv } from "@t3-oss/env-nextjs"
import { z } from "zod"

export const env = createEnv({
  server: {
    SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
    STRIPE_SECRET_KEY: z.string().startsWith("sk_"),
  },
  client: {
    NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  },
  runtimeEnv: process.env,
})
```

---

## 9. Compliance & Legal

### 9.1 Data Privacy

**Regulations:**
- GDPR (EU) - ⚠️ NOT COMPLIANT
- CCPA (California) - ⚠️ NOT COMPLIANT
- COPPA (children < 13) - ⚠️ NOT ADDRESSED

**Required:**
- Privacy policy: ❌ NOT CREATED
- Terms of service: ❌ NOT CREATED
- Cookie consent: ❌ NOT IMPLEMENTED
- Data processing agreement: ❌ NOT CREATED

### 9.2 Payment Compliance

**PCI DSS:**
- Level: ✅ SAQ A (Stripe handles all card data)
- No card data stored on our servers

### 9.3 Content Moderation

**Prohibited Items:** `requirements.md`, line 52
- Weapons
- Medications
- Illegal items

**Implementation:**
- Prohibited categories table: ❌ NOT IMPLEMENTED
- Automated content filtering: ❌ NOT IMPLEMENTED
- User reporting: ⚠️ DATABASE SCHEMA EXISTS, UI NOT IMPLEMENTED

### 9.4 Accessibility Compliance

**ADA (Americans with Disabilities Act):**
- WCAG 2.1 Level AA: ⚠️ NOT TESTED
- Remediation plan: ❌ NOT CREATED

---

## Summary

### Implementation Status

| Category | Status |
|----------|--------|
| Performance | ⚠️ Basic pagination, no caching |
| Security | ⚠️ Auth implemented, no rate limiting |
| Reliability | ❌ No logging, monitoring, or error tracking |
| Scalability | ✅ Stateless architecture |
| Usability | ⚠️ Responsive design, accessibility not tested |
| Testing | ⚠️ Unit tests exist, no E2E or load tests |
| Maintainability | ⚠️ TypeScript, minimal docs |
| Compliance | ❌ No policies or legal docs |

### Priority Improvements

**Critical (P0):**
1. Add error tracking (Sentry)
2. Add logging (Logtail / Pino)
3. Implement rate limiting
4. Add input validation (Zod)
5. Create privacy policy & ToS

**High Priority (P1):**
6. Add security headers (CSP, etc.)
7. Implement caching strategy
8. Add monitoring & alerts
9. Configure E2E tests (Playwright)
10. Add full-text search indexes

**Medium Priority (P2):**
11. Add load testing
12. Configure staging environment
13. Add API documentation (OpenAPI)
14. Improve accessibility (WCAG AA)
15. Add dependency scanning (Dependabot)

**Low Priority (P3):**
16. Add PWA features
17. Add internationalization (i18n)
18. Add component documentation (Storybook)
19. Configure read replicas
20. Add performance budgets
