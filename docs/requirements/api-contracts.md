# API Contracts

> **Source:** Reverse-engineered from codebase analysis (2025-10-08)

This document defines the API contracts for all endpoints discovered in the codebase.

---

## Authentication Endpoints

### POST /api/auth/signup

**Purpose:** Register new user account

**Request Schema:**
```typescript
{
  email: string,        // Required, valid email format
  password: string,     // Required, min length enforced by Supabase
  full_name?: string,   // Optional
  phone?: string        // Optional
}
```

**Response Schema:**
```typescript
// Success (201):
{
  user: {
    id: string,
    email: string,
    created_at: string
  }
}

// Error (400):
{
  error: "Email and password are required"
}

// Error (500):
{
  error: string // Supabase error message
}
```

**Business Logic:**
1. Validates email/password presence
2. Creates auth user via Supabase
3. Automatically creates user profile record (via trigger or application)
4. Returns user object

**Security:**
- ⚠️ No rate limiting
- ✅ Password hashing by Supabase
- ❌ No CAPTCHA protection

**File Reference:** `src/app/api/auth/signup/route.ts`, lines 4-32

---

### POST /api/auth/signin

**Purpose:** Authenticate existing user

**Request Schema:**
```typescript
{
  email: string,     // Required
  password: string   // Required
}
```

**Response Schema:**
```typescript
// Success (200):
{
  user: {
    id: string,
    email: string,
    // ... other user fields
  },
  session: {
    access_token: string,
    refresh_token: string,
    expires_at: number
  }
}

// Error (400):
{ error: "Email and password are required" }

// Error (401):
{ error: "Invalid credentials" } // From Supabase

// Error (500):
{ error: "Internal server error" }
```

**Business Logic:**
1. Validates credentials presence
2. Calls Supabase auth
3. Returns session tokens
4. Client stores tokens for subsequent requests

**Security:**
- ⚠️ No rate limiting (vulnerable to brute force)
- ⚠️ No account lockout after failed attempts
- ✅ Generic error messages (doesn't reveal if email exists)

**File Reference:** `src/app/api/auth/signin/route.ts`, lines 4-32

---

### POST /api/auth/signout

**Purpose:** End user session

**Request Schema:**
```typescript
{} // No body required
```

**Response Schema:**
```typescript
// Success (200):
{ message: "Signed out successfully" }

// Error (500):
{ error: "Internal server error" }
```

**Business Logic:**
1. Invalidates current session via Supabase
2. Clears auth cookies
3. Returns success message

**File Reference:** `src/app/api/auth/signout/route.ts`, lines 4-18

---

## Item Endpoints

### GET /api/items

**Purpose:** Browse and search available items

**Query Parameters:**
```typescript
{
  category?: string,  // Category slug (e.g., "electronics")
  search?: string,    // Search term for title/description
  limit?: number,     // Results per page (default: 20)
  offset?: number     // Pagination offset (default: 0)
}
```

**Response Schema:**
```typescript
// Success (200):
{
  items: Array<{
    id: string,
    owner_id: string,
    title: string,
    description: string | null,
    photos: string[],
    category_id: string | null,
    condition: 'new' | 'like_new' | 'good' | 'fair' | 'poor',
    weight_grams: number | null,
    dimensions: string | null,
    status: 'available' | 'claimed' | 'shipped' | 'delivered' | 'cancelled',
    created_at: string,
    updated_at: string,
    owner: {
      id: string,
      handle: string | null,
      reputation_score: number,
      avatar_url: string | null
    } | null,
    category: {
      id: string,
      name: string,
      slug: string
    } | null
  }>
}

// Error (500):
{ error: "Internal server error" }
```

**Business Logic:**
1. Builds query with joins to users and categories
2. Filters to only "available" status items
3. Applies category filter if provided (by slug lookup)
4. Applies search filter on title/description (case-insensitive ILIKE)
5. Orders by created_at descending (newest first)
6. Applies pagination with limit/offset

**Performance:**
- ✅ Indexed fields: `status`, `category_id`, `owner_id`
- ⚠️ ILIKE search not scalable beyond ~10k items
- ⚠️ No caching

**Security:**
- ✅ Only shows available items (via RLS)
- ✅ User profile exposed only for item owners
- ⚠️ No rate limiting
- ⚠️ No maximum limit enforcement (client could request limit=999999)

**File Reference:** `src/app/api/items/route.ts`, lines 4-54

**Example Requests:**
```bash
# Browse all items
GET /api/items

# Search for "laptop"
GET /api/items?search=laptop

# Filter by electronics category
GET /api/items?category=electronics

# Pagination (page 2)
GET /api/items?limit=20&offset=20

# Combined
GET /api/items?category=books&search=textbook&limit=10
```

---

## Missing API Endpoints

Based on user stories and database schema, these endpoints are expected but NOT IMPLEMENTED:

### POST /api/items ❌
**Purpose:** Create new item listing
**Expected Request:**
```typescript
{
  title: string,
  description?: string,
  photos: string[],      // URLs after upload to R2
  category_id: string,
  condition: 'new' | 'like_new' | 'good' | 'fair' | 'poor',
  weight_grams: number,
  dimensions?: {
    length_cm: number,
    width_cm: number,
    height_cm: number
  },
  is_bundle_eligible?: boolean,
  bundle_deadline?: string,
  tags?: string[]        // Tag IDs
}
```

---

### GET /api/items/:id ❌
**Purpose:** Get single item details
**Expected Response:** Item object with full details + related tags

---

### PUT /api/items/:id ❌
**Purpose:** Update item listing (owner only)
**Expected Request:** Same as POST, all fields optional

---

### DELETE /api/items/:id ❌
**Purpose:** Remove item listing (owner only)
**Expected Behavior:** Soft delete (status → cancelled) or hard delete

---

### POST /api/items/:id/claim ❌
**Purpose:** Initiate claim flow
**Expected Request:**
```typescript
{
  shipping_address_id: string,  // User's address
  // OR
  shipping_address: {
    street: string,
    city: string,
    state: string,
    zip_code: string,
    country: string
  }
}
```
**Expected Response:**
```typescript
{
  quotes: Array<{
    id: string,
    carrier: string,
    service: string,
    cost_cents: number,
    estimated_days: number,
    label_type: string
  }>
}
```

---

### POST /api/shipping/quotes ❌
**Purpose:** Get shipping quotes without committing to claim
**Expected Request:**
```typescript
{
  item_id: string,
  from_zip: string,      // Seller's zip (from item owner)
  to_zip: string,        // Buyer's zip
  weight_grams: number,
  dimensions: {
    length_cm: number,
    width_cm: number,
    height_cm: number
  }
}
```

---

### POST /api/payments ❌
**Purpose:** Process shipping payment
**Expected Request:**
```typescript
{
  quote_id: string,
  payment_method: string,  // Stripe payment method ID
}
```
**Expected Response:**
```typescript
{
  payment_intent: {
    id: string,
    status: string,
    client_secret: string
  },
  shipment: {
    id: string,
    label_url: string,
    tracking_number: string
  }
}
```

---

### POST /api/webhooks/stripe ❌
**Purpose:** Handle Stripe payment events
**Expected Webhook Events:**
- `payment_intent.succeeded`
- `payment_intent.payment_failed`
- `charge.refunded`

**Implementation Note:** Must verify webhook signature

---

### POST /api/webhooks/shipping ❌
**Purpose:** Handle carrier tracking events
**Expected Events:**
- First scan (package accepted)
- In transit
- Out for delivery
- Delivered
- Exception/returned

---

### GET /api/users/:id/items ❌
**Purpose:** Get user's listed items
**Expected Query Params:**
```typescript
{
  status?: 'available' | 'claimed' | 'shipped' | 'delivered' | 'cancelled'
}
```

---

### GET /api/users/:id/shipments ❌
**Purpose:** Get user's claimed items (as buyer)
**Expected Response:** Array of shipments with item details

---

### POST /api/flags ❌
**Purpose:** Report content
**Expected Request:**
```typescript
{
  target_type: 'user' | 'item' | 'shipment',
  target_id: string,
  reason: string,
  description?: string
}
```

---

### GET /api/categories ❌
**Purpose:** List all categories
**Expected Response:**
```typescript
{
  categories: Array<{
    id: string,
    name: string,
    slug: string,
    description: string | null,
    icon: string | null,
    parent_id: string | null
  }>
}
```

---

### GET /api/tags ❌
**Purpose:** List mutual aid tags
**Expected Response:**
```typescript
{
  tags: Array<{
    id: string,
    name: string,
    category: string | null,
    color: string | null
  }>
}
```

---

### POST /api/uploads/presign ❌
**Purpose:** Get presigned URL for image upload to R2
**Expected Request:**
```typescript
{
  filename: string,
  content_type: string,
  size_bytes: number
}
```
**Expected Response:**
```typescript
{
  upload_url: string,
  file_url: string,    // Final public URL
  expires_at: string
}
```

---

## API Design Patterns

### Common Patterns Observed

1. **Error Handling:**
```typescript
try {
  // ... business logic
} catch (error) {
  return NextResponse.json(
    { error: 'Internal server error' },
    { status: 500 }
  )
}
```
**Issue:** Loses error details, no logging

2. **Query Building:**
```typescript
let query = supabase.from('table').select('...')
if (filter) {
  query = query.eq('field', filter)
}
const { data, error } = await query
```
**Pattern:** Supabase query builder with conditional filters

3. **Response Format:**
```typescript
// Success: { data: ... }
// Error: { error: "message" }
```
**Inconsistency:** Items endpoint returns `{ items: [...] }` not `{ data: [...] }`

---

## API Improvements Needed

### Security
- [ ] Add rate limiting middleware
- [ ] Add request validation with Zod
- [ ] Add authentication middleware
- [ ] Add CSRF protection
- [ ] Verify Supabase JWT on protected routes

### Performance
- [ ] Add response caching (Redis or Next.js cache)
- [ ] Add pagination cursor support (better than offset)
- [ ] Add ETags for conditional requests
- [ ] Add compression

### Developer Experience
- [ ] Add OpenAPI/Swagger documentation
- [ ] Standardize response format
- [ ] Add request/response TypeScript types
- [ ] Add API versioning (/api/v1/)

### Reliability
- [ ] Add structured logging
- [ ] Add error tracking (Sentry)
- [ ] Add health check endpoint
- [ ] Add API metrics/monitoring

---

## API Testing

**Current State:** API routes have test files but 0% coverage

**Test Files:**
- `src/app/api/auth/signin/__tests__/route.test.ts`
- `src/app/api/auth/signup/__tests__/route.test.ts`
- `src/app/api/auth/signout/__tests__/route.test.ts`
- `src/app/api/items/__tests__/route.test.ts`

**Recommendation:** Fix test setup and achieve >80% coverage before production.
