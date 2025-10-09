# User Stories (Functional Requirements)

> **Source:** Reverse-engineered from codebase analysis (2025-10-08)

## Authentication & User Management

### US-001: User Registration

As a new user,
I want to create an account with email and password,
So that I can list items or claim items on the platform.

**Acceptance Criteria:**
- [x] User can submit email and password
- [x] Password is securely hashed (handled by Supabase Auth)
- [x] User profile record created in `users` table
- [ ] Email verification sent (NOT IMPLEMENTED)
- [ ] Phone verification option (NOT IMPLEMENTED)

**Implementation Evidence:**
- File: `src/app/api/auth/signup/route.ts`, lines 4-32
- Supabase Auth integration: `src/components/providers/AuthProvider.tsx`, lines 82-92
- Database schema: `supabase/migrations/20240101000000_initial_schema.sql`, lines 5-17

```typescript
// Observed behavior:
const { error } = await supabase.auth.signUp({
  email,
  password,
  options: { data: metadata }
})
```

---

### US-002: User Login

As a registered user,
I want to sign in with my email and password,
So that I can access my account and perform authenticated actions.

**Acceptance Criteria:**
- [x] User can submit credentials
- [x] Session token generated on success
- [x] User profile fetched and cached in context
- [x] Invalid credentials return 401 error
- [x] Session persists across page refreshes

**Implementation Evidence:**
- File: `src/app/api/auth/signin/route.ts`, lines 4-32
- Auth context: `src/components/providers/AuthProvider.tsx`, lines 94-101
- Session management: `src/components/providers/AuthProvider.tsx`, lines 35-62

```typescript
// Observable behavior:
supabase.auth.onAuthStateChange(async (event, session) => {
  setUser(session?.user ?? null)
  if (session?.user) {
    await fetchProfile(session.user.id)
  }
})
```

---

### US-003: User Logout

As a logged-in user,
I want to sign out of my account,
So that my session is terminated and my account is secure.

**Acceptance Criteria:**
- [x] User can click logout button
- [x] Session is invalidated
- [x] User context cleared
- [x] User redirected to public pages

**Implementation Evidence:**
- File: `src/app/api/auth/signout/route.ts`, lines 4-18
- UI trigger: `src/components/layout/Header.tsx`, lines 70-77
- Context method: `src/components/providers/AuthProvider.tsx`, lines 103-107

---

### US-004: Profile Management

As a registered user,
I want to view and update my profile information,
So that other users can see my reputation and contact preferences.

**Acceptance Criteria:**
- [x] User can update profile fields
- [ ] Profile page exists (NOT IMPLEMENTED)
- [ ] Handle/username can be set
- [ ] Avatar can be uploaded (NOT IMPLEMENTED)
- [x] Reputation score is displayed

**Implementation Evidence:**
- File: `src/components/providers/AuthProvider.tsx`, lines 109-122
- Database schema: `supabase/migrations/20240101000000_initial_schema.sql`, lines 5-17
- UI display: `src/components/layout/Header.tsx`, line 67

---

## Item Listing & Discovery

### US-005: Browse Available Items

As any user (authenticated or anonymous),
I want to browse all available items,
So that I can find items I need and only pay shipping.

**Acceptance Criteria:**
- [x] Items displayed in grid layout
- [x] Items show: title, condition, owner, reputation
- [x] Placeholder shown if no photo
- [x] Items filtered to "available" status only
- [x] Pagination supported (limit/offset)
- [ ] Infinite scroll (NOT IMPLEMENTED)

**Implementation Evidence:**
- File: `src/app/browse/page.tsx`, lines 35-204
- API endpoint: `src/app/api/items/route.ts`, lines 14-47
- UI components: `src/app/browse/page.tsx`, lines 142-198

```typescript
// Observable query pattern:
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

---

### US-006: Search Items

As a user browsing items,
I want to search by keyword,
So that I can quickly find specific items I'm looking for.

**Acceptance Criteria:**
- [x] Search input in browse page
- [x] Search queries title and description (case-insensitive)
- [ ] Debounced search input (NOT IMPLEMENTED)
- [ ] Search suggestions (NOT IMPLEMENTED)
- [ ] Full-text search with Meilisearch (NOT IMPLEMENTED)

**Implementation Evidence:**
- File: `src/app/browse/page.tsx`, lines 38, 110-126
- API implementation: `src/app/api/items/route.ts`, lines 37-39

```typescript
// Current implementation (basic):
if (search) {
  query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`)
}
```

---

### US-007: Filter Items by Category

As a user browsing items,
I want to filter by category,
So that I can focus on items relevant to my needs.

**Acceptance Criteria:**
- [x] Category filter in API
- [x] Category query parameter supported
- [ ] Category dropdown UI (NOT IMPLEMENTED)
- [ ] Category badges on items (partial)

**Implementation Evidence:**
- File: `src/app/api/items/route.ts`, lines 25-35
- Categories defined: `supabase/migrations/20240101000000_initial_schema.sql`, lines 224-232

```typescript
// Observable behavior:
if (category) {
  const { data: categoryData } = await supabase
    .from('categories')
    .select('id')
    .eq('slug', category)
    .single()

  if (categoryData) {
    query = query.eq('category_id', categoryData.id)
  }
}
```

---

### US-008: List New Item ⚠️ NOT IMPLEMENTED

As a registered user,
I want to list items I want to give away,
So that others can claim them and I can help my community.

**Acceptance Criteria:**
- [ ] Item listing form page exists (NOT IMPLEMENTED)
- [ ] Required fields: title, description, photos, weight, condition
- [ ] Photo upload to Cloudflare R2 (NOT IMPLEMENTED)
- [ ] Weight/size presets for shipping estimation
- [ ] Item created with "available" status
- [ ] Optional: bundle eligibility flag

**Implementation Evidence:**
- Referenced in UI: `src/components/layout/Header.tsx`, lines 53-56
- Database schema exists: `supabase/migrations/20240101000000_initial_schema.sql`, lines 44-59
- **Missing:** No form implementation found

---

### US-009: View Item Details ⚠️ NOT IMPLEMENTED

As a user interested in an item,
I want to view full item details,
So that I can decide if I want to claim it.

**Acceptance Criteria:**
- [ ] Item detail page exists (NOT IMPLEMENTED)
- [ ] Shows: all photos, full description, dimensions, weight
- [ ] Shows: owner profile, reputation, location (masked)
- [ ] Shows: estimated shipping costs
- [ ] "Claim Item" button present

**Implementation Evidence:**
- Referenced in UI: `src/app/browse/page.tsx`, lines 161-165, 189-194
- Route pattern: `/items/[id]`
- **Missing:** No page implementation found

---

## Shipping & Claims

### US-010: Claim Item and Pay Shipping ⚠️ NOT IMPLEMENTED

As a registered user,
I want to claim an item and pay only for shipping,
So that I can receive the item without paying for the item itself.

**Acceptance Criteria:**
- [ ] User clicks "Claim Item"
- [ ] User enters shipping address
- [ ] System fetches shipping quotes from carrier API
- [ ] User selects shipping option
- [ ] User pays via Stripe checkout
- [ ] Shipping label generated
- [ ] Item status updated to "claimed"
- [ ] Seller notified

**Implementation Evidence:**
- Database schema ready:
  - `shipments` table: `supabase/migrations/20240101000000_initial_schema.sql`, lines 75-89
  - `shipping_quotes` table: lines 62-72
  - `payments` table: lines 92-100
- Stripe dependency installed: `package.json`, lines 20-21
- **Missing:** No claim flow implementation found

---

### US-011: Generate Shipping Label ⚠️ NOT IMPLEMENTED

As the system,
I want to automatically generate shipping labels after payment,
So that sellers can easily ship items without manual work.

**Acceptance Criteria:**
- [ ] Label generated via EasyPost/Shippo API
- [ ] Label URL stored in shipments table
- [ ] QR code generated for UPS drop-off
- [ ] Tracking number captured
- [ ] Seller can download/print label

**Implementation Evidence:**
- EasyPost API key in env template: `.env.local.example`, line 21
- Database fields exist: `supabase/migrations/20240101000000_initial_schema.sql`, lines 80-83
- **Missing:** No API integration code found

---

### US-012: Track Shipment ⚠️ NOT IMPLEMENTED

As a buyer or seller,
I want to track shipment status,
So that I know when the item will arrive or confirm it was sent.

**Acceptance Criteria:**
- [ ] Tracking updates via webhook
- [ ] Status displayed in dashboard
- [ ] Email/SMS notifications on status changes
- [ ] Delivery confirmation recorded

**Implementation Evidence:**
- Database schema ready: `shipments.status` field with states: `pending`, `label_created`, `shipped`, `in_transit`, `delivered`, `returned`, `refunded`
- File: `supabase/migrations/20240101000000_initial_schema.sql`, line 84
- **Missing:** No webhook handler implementation

---

### US-013: Automatic Refund for Non-Shipment ⚠️ NOT IMPLEMENTED

As a buyer,
I want an automatic refund if the seller doesn't ship within 5 days,
So that I'm protected from scams.

**Acceptance Criteria:**
- [ ] System checks for carrier scan within N days
- [ ] If no scan detected, payment refunded
- [ ] Seller reputation decreased
- [ ] Item returned to "available" status
- [ ] Buyer notified of refund

**Implementation Evidence:**
- Business rule documented: `requirements.md`, lines 106-109
- Payment status includes "refunded": `supabase/migrations/20240101000000_initial_schema.sql`, line 97
- **Missing:** No automated job/cron implementation found

---

## User Dashboard

### US-014: View My Items ⚠️ NOT IMPLEMENTED

As a user who has listed items,
I want to see all my listed items and their status,
So that I can manage my listings and fulfill claims.

**Acceptance Criteria:**
- [ ] Dashboard page exists
- [ ] Shows items grouped by status (available, claimed, shipped, delivered)
- [ ] Shows pending actions (items to ship)
- [ ] Can download shipping labels

**Implementation Evidence:**
- Referenced in header: `src/components/layout/Header.tsx`, line 63
- Database query pattern ready (filter by `owner_id`)
- **Missing:** No dashboard implementation found

---

### US-015: View My Claims ⚠️ NOT IMPLEMENTED

As a user who has claimed items,
I want to see items I've claimed and their shipping status,
So that I can track deliveries.

**Acceptance Criteria:**
- [ ] Dashboard shows claimed items
- [ ] Shows tracking information
- [ ] Shows delivery estimates
- [ ] Can contact seller (masked)

**Implementation Evidence:**
- Database schema ready: `shipments` table with `buyer_id`
- **Missing:** No dashboard implementation found

---

## Reputation & Trust

### US-016: Reputation Score Display

As any user,
I want to see reputation scores of item owners,
So that I can assess trustworthiness before claiming.

**Acceptance Criteria:**
- [x] Reputation displayed on item cards
- [x] Default reputation is 100
- [ ] Reputation calculation logic (NOT IMPLEMENTED)
- [ ] Reputation history visible (NOT IMPLEMENTED)

**Implementation Evidence:**
- File: `src/app/browse/page.tsx`, lines 182-185
- Database field: `supabase/migrations/20240101000000_initial_schema.sql`, line 13
- Default value: 100

```typescript
// Current display:
<div className="flex items-center space-x-1">
  <Star className="w-4 h-4" />
  <span>{item.owner?.reputation_score || 100}</span>
</div>
```

---

### US-017: Report Inappropriate Content ⚠️ NOT IMPLEMENTED

As any user,
I want to report suspicious listings or users,
So that the platform remains safe and trustworthy.

**Acceptance Criteria:**
- [ ] Report button on items and profiles
- [ ] User selects report reason
- [ ] Report submitted to moderation queue
- [ ] Reporter can track report status

**Implementation Evidence:**
- Database schema ready: `flags` table
- File: `supabase/migrations/20240101000000_initial_schema.sql`, lines 103-112
- RLS policies: lines 198-201
- **Missing:** No reporting UI or admin moderation queue

---

## Mutual Aid Features

### US-018: Tag Items with Causes

As a user listing an item,
I want to tag items with mutual aid causes,
So that people searching for specific community needs can find them.

**Acceptance Criteria:**
- [ ] User can select multiple tags
- [ ] Tags displayed on item cards
- [ ] Users can filter by tags
- [x] Default tags seeded in database

**Implementation Evidence:**
- Tags table: `supabase/migrations/20240101000000_initial_schema.sql`, lines 115-121
- Item-tag junction: lines 124-128
- Seeded tags: lines 235-243

```sql
-- Available tags:
'Student Needs', 'Queer/Trans Aid', 'Anti-Fascist',
'Disability Support', 'Housing Assistance', 'Food Security',
'Mental Health', 'Environmental'
```

**Missing:** No UI for tag selection or filtering

---

### US-019: Location-Based Search ⚠️ NOT IMPLEMENTED

As a user,
I want to search for items near my location,
So that I can minimize shipping costs and carbon footprint.

**Acceptance Criteria:**
- [ ] User can enter location or use geolocation
- [ ] Items sorted by distance
- [ ] Distance displayed on item cards
- [ ] Filter by radius (local/regional/national)

**Implementation Evidence:**
- Requirements document mentions feature: `requirements.md`, lines 56-58
- Address table has city/state: `supabase/migrations/20240101000000_initial_schema.sql`, lines 23-26
- **Missing:** No geolocation implementation

---

## Summary

**Total User Stories:** 19
**Implemented:** 7 (37%)
**Partially Implemented:** 3 (16%)
**Not Implemented:** 9 (47%)

### Critical Path for MVP
1. US-008: List New Item
2. US-009: View Item Details
3. US-010: Claim Item and Pay Shipping
4. US-011: Generate Shipping Label
5. US-012: Track Shipment

These 5 stories represent the core transaction flow and must be implemented for a functional MVP.
