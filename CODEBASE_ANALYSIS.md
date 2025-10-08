# ShipGift Codebase Analysis

**Date:** 2025-10-08
**Framework:** Next.js 14 (App Router)
**Language:** TypeScript
**Total Lines of Code:** ~213 (excluding tests)
**Test Files:** 17

---

## 1. Project Structure

### Framework: **Next.js 14 with App Router**

This is **NOT** Express, Fastify, or NestJS. It's a modern **Next.js 14** full-stack application using:
- App Router (not Pages Router)
- Server Components by default
- API Routes with Route Handlers
- Server Actions capability

### Routing Patterns

#### Frontend Routes (File-based)
```
src/app/
├── page.tsx                    # Homepage (/)
├── layout.tsx                  # Root layout
├── browse/
│   └── page.tsx               # Browse items (/browse)
└── [Missing routes]
    ├── /list                  # NOT IMPLEMENTED
    ├── /dashboard             # NOT IMPLEMENTED
    ├── /items/[id]            # NOT IMPLEMENTED
    ├── /auth/signin           # NOT IMPLEMENTED
    └── /auth/signup           # NOT IMPLEMENTED
```

#### API Endpoints (Route Handlers)
```
src/app/api/
├── auth/
│   ├── signin/route.ts        # POST /api/auth/signin
│   ├── signup/route.ts        # POST /api/auth/signup
│   └── signout/route.ts       # POST /api/auth/signout
└── items/
    └── route.ts               # GET /api/items
```

**File References:**
- API Routes: `src/app/api/items/route.ts:4-54`
- Auth Routes: `src/app/api/auth/signin/route.ts:4-32`

### Middleware Chain

**Current State:** No middleware implementation found.

**Expected Middleware (Missing):**
- Rate limiting
- CORS (handled in next.config.js:10-30)
- Authentication middleware
- Request validation
- Error handling middleware

**CORS Configuration:**
- Location: `next.config.js:10-30`
- Development: `http://localhost:3000`
- Production: `https://shipgift.com`

### Authentication/Authorization Approach

#### Current Implementation: **Supabase Auth + React Context**

**Architecture:**
```
Client                    Server
  ↓                         ↓
AuthProvider (Context) → createClient() (Anon Key)
  ↓                         ↓
useAuth() hook         → createServerClient() (Service Role)
                            ↓
                     Supabase RLS Policies
```

**Key Files:**
- Client Auth: `src/components/providers/AuthProvider.tsx:1-142`
- Server Client: `src/lib/supabase.ts:10-20`
- Auth Context: `src/components/providers/AuthProvider.tsx:20-28`

**Authentication Flow:**
1. Client uses `createClient()` with anon key
2. AuthProvider manages session state via React Context
3. Auth state changes trigger `onAuthStateChange` listener (line 49)
4. User profile fetched from `users` table (line 64-80)
5. Server routes use `createServerClient()` with service role key

**Authorization:**
- Database level: Row Level Security (RLS) policies in Supabase
- Application level: `useAuth()` hook exposes user/profile
- Missing: Route-level middleware protection

**Security Concerns:**
- ❌ No server-side session validation
- ❌ API routes don't verify authentication tokens
- ❌ No middleware to protect authenticated routes
- ✅ RLS policies implemented in database (schema file)

---

## 2. React Frontend Patterns

### State Management: **React Context API**

**Pattern:** Single Context Provider Pattern

```typescript
// src/components/providers/AuthProvider.tsx
AuthContext → { user, profile, loading, signUp, signIn, signOut, updateProfile }
```

**No Redux, Zustand, or other state management library**

**State Structure:**
- `user`: Supabase auth user object (Session)
- `profile`: Custom user profile from `users` table
- `loading`: Boolean for auth initialization
- Auth methods: signUp, signIn, signOut, updateProfile

**Files:**
- Provider: `src/components/providers/AuthProvider.tsx:30-137`
- Hook: `src/components/providers/AuthProvider.tsx:139-141`
- Root wrapper: `src/components/providers/Providers.tsx:10-16`

### Component Architecture: **Feature-based + Atomic Design Hybrid**

```
src/components/
├── ui/                        # Atomic components (atoms)
│   ├── Button.tsx            # Reusable button with CVA variants
│   ├── Card.tsx              # Card container components
│   ├── Badge.tsx             # Badge/pill components
│   └── Input.tsx             # Form input components
├── layout/                    # Layout components (organisms)
│   ├── Header.tsx            # App header with nav
│   └── Footer.tsx            # App footer
└── providers/                 # Context providers (utilities)
    ├── AuthProvider.tsx      # Auth state management
    └── Providers.tsx         # Provider composition
```

**Design Pattern:** Composition over inheritance

**Component Patterns:**
1. **Variant-based components** using `class-variance-authority`
   - Example: `src/components/ui/Button.tsx:5-29`
2. **Forwarded refs** for DOM access
   - Example: `src/components/ui/Button.tsx:37-47`
3. **TypeScript generics** for type safety
4. **Client components** marked with `'use client'` directive

### Routing Library: **Next.js App Router (Built-in)**

**Navigation Methods:**
- `<Link>` component from `next/link`
- `useRouter()` hook (not currently used)
- `useSearchParams()` for query params: `src/app/browse/page.tsx:40`

**Search Params Example:**
```typescript
// src/app/browse/page.tsx:42-47
const searchParams = useSearchParams()
const category = searchParams.get('category')
```

### API Communication Patterns

**Pattern:** Direct `fetch()` calls (No Axios, SWR, or React Query)

**Example:**
```typescript
// src/app/browse/page.tsx:50-67
const fetchItems = async () => {
  const params = new URLSearchParams()
  if (selectedCategory) params.append('category', selectedCategory)

  const response = await fetch(`/api/items?${params}`)
  const data = await response.json()

  if (data.items) {
    setItems(data.items)
  }
}
```

**Current Approach:**
- ✅ Simple fetch() in components
- ❌ No error boundaries
- ❌ No loading state standardization
- ❌ No request caching
- ❌ No retry logic
- ❌ No request deduplication

**Recommendation:** Consider adding React Query or SWR for:
- Automatic caching
- Background refetching
- Optimistic updates
- Request deduplication

---

## 3. Data Layer

### Database: **PostgreSQL via Supabase**

**Connection Method:** Supabase client library (`@supabase/supabase-js`)

### Query Pattern: **Supabase Query Builder** (Not Prisma/TypeORM)

**Example Query:**
```typescript
// src/app/api/items/route.ts:14-40
const supabase = createServerClient()

let query = supabase
  .from('items')
  .select(`
    *,
    owner:users(id, handle, reputation_score, avatar_url),
    category:categories(id, name, slug)
  `)
  .eq('status', 'available')
  .order('created_at', { ascending: false })
  .range(offset, offset + limit - 1)
```

**No ORM** - Using Supabase's built-in query builder

### Data Models and Relationships

**Schema Location:** `supabase/migrations/20240101000000_initial_schema.sql`

#### Core Tables:

1. **users** (main user table)
   ```sql
   id uuid PRIMARY KEY → auth.users(id)
   email text NOT NULL
   phone text
   handle text UNIQUE
   reputation_score integer DEFAULT 100
   roles text[]
   ```
   - References: Supabase auth.users table
   - File: `supabase/migrations/20240101000000_initial_schema.sql:5-17`

2. **items** (listings)
   ```sql
   id uuid PRIMARY KEY
   owner_id uuid → users(id)
   title text NOT NULL
   photos text[]
   category_id uuid → categories(id)
   condition text
   status text DEFAULT 'available'
   ```
   - File: `supabase/migrations/20240101000000_initial_schema.sql:44-59`

3. **shipments** (shipping records)
   ```sql
   id uuid PRIMARY KEY
   item_id uuid → items(id)
   buyer_id uuid → users(id)
   tracking_number text
   status text
   ```
   - File: `supabase/migrations/20240101000000_initial_schema.sql:75-89`

4. **payments** (Stripe transactions)
   ```sql
   id uuid PRIMARY KEY
   shipment_id uuid → shipments(id)
   stripe_payment_intent_id text UNIQUE
   amount_cents integer
   status text
   ```
   - File: `supabase/migrations/20240101000000_initial_schema.sql:92-100`

#### Relationships:
```
users ─┬─ items (owner_id)
       ├─ shipments (buyer_id)
       ├─ addresses (user_id)
       └─ flags (reporter_id)

items ─┬─ categories (category_id)
       ├─ shipments (item_id)
       ├─ shipping_quotes (item_id)
       └─ item_tags (item_id)

shipments ─┬─ payments (shipment_id)
           └─ shipping_quotes (quote_id)
```

### TypeScript Types

**Type Generation:** Auto-generated from Supabase schema

**Location:** `src/types/supabase.ts`

**Usage Example:**
```typescript
type Item = Database['public']['Tables']['items']['Row']
type UserProfile = Database['public']['Tables']['users']['Row']
```

**Type Safety:**
- ✅ Full TypeScript support
- ✅ Auto-generated from database
- ✅ Type-safe queries with Supabase client
- Command: `npm run db:generate` (generates types from schema)

### Migration Strategy

**Tool:** Supabase CLI

**Commands:**
```bash
npm run db:generate    # Generate TypeScript types
npm run db:reset       # Reset local database
npm run db:push        # Push migrations to remote
```

**Migration Files:**
- Location: `supabase/migrations/`
- Current: `20240101000000_initial_schema.sql`
- Pattern: Timestamp-based naming

**Migration Features:**
- ✅ Initial schema with RLS policies
- ✅ Indexes for performance
- ✅ Triggers for updated_at timestamps
- ✅ Default categories and tags seeded
- File: `supabase/migrations/20240101000000_initial_schema.sql:224-243`

---

## 4. Key Dependencies

### Critical Production Dependencies

#### Core Framework
```json
"next": "14.1.0"                           # Next.js framework
"react": "18.3.1"                          # React library
"react-dom": "18.3.1"                      # React DOM renderer
"typescript": "5.9.2"                      # TypeScript compiler
```

#### Database & Auth
```json
"@supabase/supabase-js": "2.57.4"          # Supabase client
```
- **Purpose:** PostgreSQL database + Auth + Storage
- **Usage:** All data queries, authentication
- **Config:** `src/lib/supabase.ts`

#### Payments
```json
"stripe": "14.25.0"                        # Stripe Node.js SDK
"@stripe/stripe-js": "2.4.0"               # Stripe client SDK
```
- **Purpose:** Payment processing for shipping costs
- **Status:** ⚠️ NOT IMPLEMENTED YET

#### UI & Styling
```json
"tailwindcss": "3.4.17"                    # Utility-first CSS
"class-variance-authority": "0.7.1"        # CVA for component variants
"clsx": "2.1.1"                            # Conditional classnames
"tailwind-merge": "2.6.0"                  # Tailwind class merging
"lucide-react": "0.344.0"                  # Icon library
"framer-motion": "11.18.2"                 # Animation library (unused)
"@headlessui/react": "1.7.19"              # Headless UI components (unused)
```

**Utility Function:**
```typescript
// src/lib/utils.ts:4-6
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

#### Development Dependencies
```json
"@testing-library/react": "14.3.1"         # React testing utilities
"@testing-library/jest-dom": "6.8.0"       # Jest matchers
"jest": "29.7.0"                           # Test runner
"jest-environment-jsdom": "29.7.0"         # JSDOM for React tests
"eslint": "8.57.1"                         # Code linting
"eslint-config-next": "14.1.0"             # Next.js ESLint config
"supabase": "1.226.4"                      # Supabase CLI
```

### Security Concerns & Outdated Dependencies

#### 🚨 CRITICAL SECURITY ISSUES

**Next.js 14.1.0 has 11 CRITICAL vulnerabilities:**

```
Vulnerabilities found:
├─ Server-Side Request Forgery (SSRF) in Server Actions
├─ Cache Poisoning attacks
├─ Denial of Service (DoS) in image optimization
├─ DoS with Server Actions
├─ Information exposure in dev server
├─ Cache Key Confusion for Image Optimization
├─ Authorization Bypass in Middleware
├─ Authorization bypass vulnerability
├─ Improper Middleware Redirect Handling (SSRF)
├─ Content Injection for Image Optimization
└─ Race Condition leading to Cache Poisoning
```

**FIX REQUIRED:**
```bash
npm audit fix --force  # Updates to Next.js 14.2.33
```

**File:** `package.json:22` - Current: `14.1.0`, Should be: `>=14.2.33`

#### ⚠️ Missing Tailwind Plugins

**Referenced in config but not installed:**
```javascript
// tailwind.config.ts:63-66
plugins: [
  require('@tailwindcss/forms'),      // ❌ NOT INSTALLED
  require('@tailwindcss/typography'), // ❌ NOT INSTALLED
],
```

**Install:**
```bash
npm install -D @tailwindcss/forms @tailwindcss/typography
```

#### 🔒 Environment Variable Security

**Missing:** Environment variable validation

**Recommendation:** Add validation library
```bash
npm install zod
```

**Example validation:**
```typescript
// src/lib/env.ts (create this)
import { z } from 'zod'

const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
})

export const env = envSchema.parse(process.env)
```

---

## 5. Architectural Concerns

### Separation of Concerns

#### Current Structure:
```
❌ Poor Separation
└─ src/app/api/items/route.ts
   ├─ HTTP handling
   ├─ Query building
   ├─ Business logic
   └─ Database access
   ALL IN ONE FILE
```

#### Recommended Structure:
```
✅ Better Separation
├─ src/app/api/items/route.ts         # HTTP layer only
├─ src/services/itemService.ts        # Business logic
├─ src/repositories/itemRepository.ts # Data access
└─ src/validators/itemValidator.ts    # Input validation
```

**Current Issues:**
1. **No service layer** - Business logic in route handlers
2. **No repository pattern** - Database queries in routes
3. **No validators** - Input validation inline
4. **No DTOs** - No data transfer objects

**Example - Current (Poor):**
```typescript
// src/app/api/items/route.ts:4-54
export async function GET(request: NextRequest) {
  // Parsing, validation, query building, error handling all mixed
  const { searchParams } = new URL(request.url)
  const supabase = createServerClient()
  let query = supabase.from('items').select(...)
  // ...
}
```

**Example - Recommended:**
```typescript
// routes/route.ts
export async function GET(request: NextRequest) {
  const params = ItemQuerySchema.parse(searchParams)
  const items = await itemService.listItems(params)
  return NextResponse.json({ items })
}

// services/itemService.ts
export class ItemService {
  async listItems(params: ItemQuery) {
    return itemRepository.findAvailable(params)
  }
}

// repositories/itemRepository.ts
export class ItemRepository {
  async findAvailable(params: ItemQuery) {
    return supabase.from('items').select(...)
  }
}
```

### Error Handling Patterns

#### Current Approach: **Inconsistent and Minimal**

**Issues:**
1. Generic catch-all error messages
2. No error logging
3. No error tracking (Sentry, etc.)
4. Inconsistent error responses
5. No error boundaries in React

**Example - Current Error Handling:**
```typescript
// src/app/api/items/route.ts:48-52
catch (error) {
  return NextResponse.json(
    { error: 'Internal server error' },  // Generic message
    { status: 500 }
  )
}
```

**Problems:**
- ❌ Loses error details
- ❌ No error logging
- ❌ No stack traces
- ❌ Hard to debug

**Recommended Approach:**

```typescript
// src/lib/errors.ts (create this)
export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code: string
  ) {
    super(message)
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(404, `${resource} not found`, 'NOT_FOUND')
  }
}

// src/middleware/errorHandler.ts
export function errorHandler(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.statusCode }
    )
  }

  // Log unexpected errors
  console.error('Unexpected error:', error)

  return NextResponse.json(
    { error: 'Internal server error', code: 'INTERNAL_ERROR' },
    { status: 500 }
  )
}
```

**React Error Boundaries:**
- ❌ Not implemented
- Location needed: `src/app/error.tsx` (Next.js error boundary)

### Testing Coverage

#### Current Coverage: **0%** 🚨

**Coverage Report Summary:**
```
Lines:      0/213 (0%)
Statements: 0/233 (0%)
Functions:  0/38  (0%)
Branches:   0/63  (0%)
```

**Test Files Present:** 17 test files
**Tests Written:** Yes
**Tests Passing:** Unknown (likely failing due to mocks)

**Files with Tests:**
```
✅ src/components/ui/__tests__/Button.test.tsx
✅ src/components/ui/__tests__/Card.test.tsx
✅ src/components/ui/__tests__/Badge.test.tsx
✅ src/components/ui/__tests__/Input.test.tsx
✅ src/components/layout/__tests__/Header.test.tsx
✅ src/components/layout/__tests__/Footer.test.tsx
✅ src/components/providers/__tests__/AuthProvider.test.tsx
✅ src/components/providers/__tests__/AuthProvider.integration.test.tsx
✅ src/components/providers/__tests__/Providers.test.tsx
✅ src/app/api/auth/signin/__tests__/route.test.ts
✅ src/app/api/auth/signup/__tests__/route.test.ts
✅ src/app/api/auth/signout/__tests__/route.test.ts
✅ src/app/api/items/__tests__/route.test.ts
✅ src/app/__tests__/page.test.tsx
✅ src/app/__tests__/page.e2e.test.tsx
✅ src/app/browse/__tests__/page.test.tsx
✅ src/lib/__tests__/utils.test.ts
```

**Coverage Goals (Configured):**
```javascript
// jest.config.js:31-37
coverageThreshold: {
  global: {
    branches: 100,    // 🎯 Target: 100%
    functions: 100,   // 🎯 Target: 100%
    lines: 100,       // 🎯 Target: 100%
    statements: 100   // 🎯 Target: 100%
  }
}
```

**Why 0% Coverage?**
Tests exist but likely:
1. Tests aren't being run
2. Mock setup issues
3. Import/dependency issues
4. Tests are failing

**Action Required:**
```bash
npm test                  # Run tests
npm run test:coverage     # Generate coverage report
```

#### Missing Tests:
- ❌ No E2E tests for complete user flows
- ❌ No API integration tests
- ❌ No database migration tests
- ❌ No performance tests

### Environment Configuration

#### Current Approach: **Basic .env files**

**Files:**
- ✅ `.env.local.example` (template) - Just created
- ❌ `.env.local` (not tracked)
- ❌ `.env.production` (unknown)
- ❌ `.env.development` (unknown)

**Environment Variables:**
```bash
# Database
NEXT_PUBLIC_SUPABASE_URL          # Public
NEXT_PUBLIC_SUPABASE_ANON_KEY     # Public (RLS protected)
SUPABASE_SERVICE_ROLE_KEY         # Secret (server-only)

# Auth
NEXTAUTH_SECRET                   # Not used (NextAuth not installed)

# Payments
STRIPE_PUBLISHABLE_KEY            # Public
STRIPE_SECRET_KEY                 # Secret
STRIPE_WEBHOOK_SECRET             # Secret

# Shipping
EASYPOST_API_KEY                  # Secret (not used)

# Storage
CLOUDFLARE_R2_ACCESS_KEY_ID       # Secret (not used)
CLOUDFLARE_R2_SECRET_ACCESS_KEY   # Secret (not used)
CLOUDFLARE_R2_ACCOUNT_ID          # Secret (not used)
CLOUDFLARE_R2_BUCKET_NAME         # Public (not used)
```

**Issues:**
1. ❌ No validation of env vars
2. ❌ No fallbacks for missing vars
3. ❌ Inconsistent error messages
4. ❌ Type safety not enforced
5. ⚠️ `NEXTAUTH_SECRET` referenced but NextAuth not used

**Current Usage:**
```typescript
// src/lib/supabase.ts:4-5
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
```

**Problem:** Using `!` non-null assertion without validation

**Recommended:**
```typescript
// src/lib/env.ts
import { z } from 'zod'

const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
})

export const env = envSchema.parse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
})

// Usage
import { env } from '@/lib/env'
const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL // ✅ Validated!
```

---

## 6. Additional Issues & Recommendations

### Missing Critical Files

1. **`.gitignore`** ❌
   - No gitignore file exists
   - Risk: Sensitive files could be committed
   - **Action:** Create immediately

2. **`LICENSE`** ❌
   - README mentions AGPL-3.0 but no LICENSE file
   - **Action:** Add LICENSE file

3. **`middleware.ts`** ❌
   - No Next.js middleware for route protection
   - **Location:** `src/middleware.ts` (should create)

4. **Error boundaries** ❌
   - No `src/app/error.tsx`
   - No `src/app/global-error.tsx`

### Missing Pages (Referenced but Not Implemented)

```
❌ /list              # Item listing form
❌ /dashboard         # User dashboard
❌ /items/[id]        # Item detail page
❌ /auth/signin       # Sign in page
❌ /auth/signup       # Sign up page
❌ /favorites         # User favorites (referenced in Header)
```

### Unused Dependencies

**Installed but not used:**
```json
"framer-motion": "11.18.2"      # Animation library - NO USAGE FOUND
"@headlessui/react": "1.7.19"   # Headless components - NO USAGE FOUND
```

**Recommendation:** Remove if not needed
```bash
npm uninstall framer-motion @headlessui/react
```

### Architecture Recommendations

#### 1. **Add Service Layer**
```
src/services/
├── itemService.ts
├── userService.ts
├── shippingService.ts
└── paymentService.ts
```

#### 2. **Add Repository Pattern**
```
src/repositories/
├── itemRepository.ts
├── userRepository.ts
└── shipmentRepository.ts
```

#### 3. **Add Validation Layer**
```
src/validators/
├── itemValidator.ts
├── userValidator.ts
└── authValidator.ts
```

#### 4. **Add Middleware**
```
src/middleware/
├── auth.ts
├── rateLimit.ts
├── errorHandler.ts
└── validation.ts
```

#### 5. **Add Custom Hooks**
```
src/hooks/
├── useItems.ts          # React Query for items
├── useAuth.ts           # Already exists
├── useDebounce.ts       # For search
└── useInfiniteScroll.ts # For pagination
```

### Performance Concerns

1. **No caching strategy**
   - Consider: React Query or SWR
   - Or: Next.js built-in caching with `fetch()`

2. **No pagination**
   - Browse page loads all items
   - File: `src/app/browse/page.tsx:50-67`

3. **No lazy loading**
   - All components eagerly loaded

4. **No image optimization**
   - Using `<img>` instead of Next.js `<Image>`
   - File: `src/app/browse/page.tsx:147-151`

5. **No bundle analysis**
   - Unknown bundle size
   - Add: `@next/bundle-analyzer`

---

## Summary

### Strengths ✅
- Modern Next.js 14 App Router architecture
- TypeScript throughout
- Comprehensive database schema with RLS
- Good component organization
- Test files structure exists
- Type-safe Supabase client

### Critical Issues 🚨
1. **Next.js security vulnerabilities (11 critical)**
2. **0% test coverage**
3. **No .gitignore file**
4. **No separation of concerns**
5. **Weak error handling**
6. **No authentication middleware**
7. **Missing core pages**

### Immediate Actions Required
1. `npm audit fix --force` - Fix Next.js vulnerabilities
2. Create `.gitignore`
3. Add middleware for route protection
4. Fix test setup (current coverage: 0%)
5. Add service layer
6. Implement missing pages
7. Add environment validation

### Long-term Recommendations
1. Refactor to service/repository pattern
2. Add React Query for data fetching
3. Implement proper error boundaries
4. Add logging and monitoring
5. Improve test coverage to >80%
6. Add rate limiting
7. Implement proper caching strategy

---

**Generated:** 2025-10-08
**Analyzer:** Claude Code
**Project Version:** 0.1.0
