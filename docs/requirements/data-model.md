# Data Model

> **Source:** Reverse-engineered from codebase analysis (2025-10-08)

This document describes all database entities, their business purpose, attributes, relationships, and validation rules implemented in the ShipGift platform.

---

## Overview

The data model is implemented using **PostgreSQL** via **Supabase**, with Row-Level Security (RLS) enabled on all tables for privacy and access control. The schema supports a free marketplace where users list items, recipients pay only for shipping, and the platform manages all transactions.

**Database Migration:** `supabase/migrations/20240101000000_initial_schema.sql`

**Type Definitions:** `src/types/supabase.ts`

---

## Entity Relationship Summary

```
users (1) ──< (many) items
users (1) ──< (many) addresses
users (1) ──< (many) shipments [as buyer]
users (1) ──< (many) flags [as reporter]

items (1) ──< (many) shipping_quotes
items (1) ──< (many) shipments
items (many) ──< (many) tags [via item_tags]

categories (1) ──< (many) items
categories (1) ──< (many) categories [self-referential, parent_id]

shipments (1) ──< (1) payments
shipments (1) ──< (1) shipping_quotes [optional]

flags (1) ──> (polymorphic) user | item | shipment
```

---

## Core Entities

### 1. Users

**Purpose:** Stores user profiles for both item listers and recipients. Linked to Supabase Auth for authentication.

**Table:** `users`

**Source:** `supabase/migrations/20240101000000_initial_schema.sql`, lines 5-17

#### Attributes

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `uuid` | PRIMARY KEY, FK to `auth.users` | - | User ID from Supabase Auth |
| `email` | `text` | NOT NULL | - | User's email address |
| `phone` | `text` | NULLABLE | `null` | Phone number for verification |
| `phone_verified` | `boolean` | - | `false` | Phone verification status |
| `full_name` | `text` | NULLABLE | `null` | User's full name |
| `handle` | `text` | UNIQUE, NULLABLE | `null` | Public username/handle |
| `avatar_url` | `text` | NULLABLE | `null` | Profile picture URL |
| `reputation_score` | `integer` | - | `100` | Trust score (increases with successful shipments) |
| `roles` | `text[]` | - | `'{}'` | User roles (e.g., 'admin', 'moderator') |
| `created_at` | `timestamptz` | NOT NULL | `now()` | Account creation timestamp |
| `updated_at` | `timestamptz` | NOT NULL | `now()` | Last update timestamp |

#### Indexes

```sql
CREATE INDEX users_email_idx ON users(email);
CREATE INDEX users_handle_idx ON users(handle);
```

**Source:** Lines 131-132

#### Business Rules

- **BR-005:** New users start with reputation score of 100
- **BR-006:** Reputation changes based on successful/failed transactions
- **BR-029:** Admin role required for moderation actions

#### Validation Rules

- Email must be valid (enforced by Supabase Auth)
- Handle must be unique if set
- Phone format validation ⚠️ NOT IMPLEMENTED in database

#### RLS Policies

```sql
-- Users can only view their own profile
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);
```

**Source:** Lines 155-156

#### Relationships

- **Has many** `items` (as owner)
- **Has many** `addresses`
- **Has many** `shipments` (as buyer)
- **Has many** `flags` (as reporter)

#### Implementation Notes

- User creation handled by Supabase Auth trigger
- `updated_at` auto-updated via trigger (line 219)
- Phone verification ⚠️ NOT IMPLEMENTED
- Avatar upload ⚠️ NOT IMPLEMENTED

---

### 2. Items

**Purpose:** Represents items listed for giveaway on the platform. All items are free; recipients pay only shipping.

**Table:** `items`

**Source:** `supabase/migrations/20240101000000_initial_schema.sql`, lines 44-59

#### Attributes

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `uuid` | PRIMARY KEY | `uuid_generate_v4()` | Item unique ID |
| `owner_id` | `uuid` | NOT NULL, FK to `users(id)` | - | Item lister/owner |
| `title` | `text` | NOT NULL | - | Item title (searchable) |
| `description` | `text` | NULLABLE | `null` | Item description (searchable) |
| `photos` | `text[]` | - | `'{}'` | Array of photo URLs |
| `category_id` | `uuid` | NULLABLE, FK to `categories(id)` | `null` | Category classification |
| `condition` | `text` | CHECK constraint | `null` | Item condition |
| `weight_grams` | `integer` | NULLABLE | `null` | Weight in grams for shipping quotes |
| `dimensions` | `text` | NULLABLE | `null` | JSON string: `{l, w, h}` in cm |
| `status` | `text` | CHECK constraint | `'available'` | Item lifecycle status |
| `is_bundle_eligible` | `boolean` | - | `true` | Can be bundled with other items |
| `bundle_deadline` | `timestamptz` | NULLABLE | `null` | Deadline for bundling |
| `created_at` | `timestamptz` | NOT NULL | `now()` | Item listing timestamp |
| `updated_at` | `timestamptz` | NOT NULL | `now()` | Last update timestamp |

#### Enums

**Condition Values:**
```sql
CHECK (condition IN ('new', 'like_new', 'good', 'fair', 'poor'))
```

**Source:** Line 51

**Status Values:**
```sql
CHECK (status IN ('available', 'claimed', 'shipped', 'delivered', 'cancelled'))
```

**Source:** Line 54

#### Indexes

```sql
CREATE INDEX items_owner_id_idx ON items(owner_id);
CREATE INDEX items_status_idx ON items(status);
CREATE INDEX items_category_id_idx ON items(category_id);
```

**Source:** Lines 133-135

#### Business Rules

- **BR-001:** Items are always free (no price field exists)
- **BR-014:** Only items with status 'available' appear in search
- **BR-015:** Items transition: available → claimed → shipped → delivered
- **BR-016:** Only owner can update item
- **BR-033:** Bundle deadline enables combined shipping

#### Validation Rules

- Title is required
- Condition must be one of the enum values
- Status must be one of the enum values
- Photos array limited to ⚠️ UNDEFINED (should be max 10)
- Dimensions JSON format ⚠️ NOT VALIDATED at DB level

#### RLS Policies

```sql
-- Anyone can view available items
CREATE POLICY "Anyone can view available items" ON items
  FOR SELECT USING (status = 'available');

-- Users can view their own items
CREATE POLICY "Users can view own items" ON items
  FOR SELECT USING (auth.uid() = owner_id);

-- Users can insert their own items
CREATE POLICY "Users can insert own items" ON items
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

-- Users can update their own items
CREATE POLICY "Users can update own items" ON items
  FOR UPDATE USING (auth.uid() = owner_id);
```

**Source:** Lines 165-168

#### Relationships

- **Belongs to** `users` (owner)
- **Belongs to** `categories` (optional)
- **Has many** `shipping_quotes`
- **Has many** `shipments`
- **Has many** `tags` (via `item_tags`)

#### Implementation Notes

- Search implemented via `ilike` on title/description (`src/app/api/items/route.ts`, line 38)
- Photo upload ⚠️ NOT IMPLEMENTED (no API endpoint)
- Bundle logic ⚠️ NOT IMPLEMENTED
- Status transitions ⚠️ NOT ENFORCED (manual updates allowed)

---

### 3. Addresses

**Purpose:** Stores user shipping addresses with privacy protection via masked tokens. Full street addresses are not stored for privacy.

**Table:** `addresses`

**Source:** `supabase/migrations/20240101000000_initial_schema.sql`, lines 20-30

#### Attributes

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `uuid` | PRIMARY KEY | `uuid_generate_v4()` | Address unique ID |
| `user_id` | `uuid` | NOT NULL, FK to `users(id)` | - | Address owner |
| `masked_token` | `text` | UNIQUE, NOT NULL | - | Hashed/encrypted address token |
| `city` | `text` | NOT NULL | - | City name |
| `state` | `text` | NOT NULL | - | State/province code |
| `country` | `text` | NOT NULL | `'US'` | Country code (ISO) |
| `zip_code` | `text` | NOT NULL | - | Postal/ZIP code |
| `is_default` | `boolean` | - | `false` | User's default shipping address |
| `created_at` | `timestamptz` | NOT NULL | `now()` | Address creation timestamp |

#### Business Rules

- **BR-009:** Full street addresses never stored in database
- **BR-010:** Masked tokens used for shipping label generation
- **BR-030:** One default address per user (not enforced at DB level)

#### Validation Rules

- Masked token must be unique
- Country defaults to 'US'
- ZIP code format ⚠️ NOT VALIDATED

#### RLS Policies

```sql
-- Users can only view their own addresses
CREATE POLICY "Users can view own addresses" ON addresses
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own addresses" ON addresses
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own addresses" ON addresses
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own addresses" ON addresses
  FOR DELETE USING (auth.uid() = user_id);
```

**Source:** Lines 159-162

#### Relationships

- **Belongs to** `users`

#### Implementation Notes

- Address masking/tokenization ⚠️ NOT IMPLEMENTED
- Address validation ⚠️ NOT IMPLEMENTED
- Default address logic ⚠️ NOT IMPLEMENTED
- Full address stored in EasyPost/Shippo only (not in our DB)

---

### 4. Categories

**Purpose:** Hierarchical classification system for items to enable browsing and filtering.

**Table:** `categories`

**Source:** `supabase/migrations/20240101000000_initial_schema.sql`, lines 33-41

#### Attributes

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `uuid` | PRIMARY KEY | `uuid_generate_v4()` | Category unique ID |
| `name` | `text` | UNIQUE, NOT NULL | - | Display name |
| `slug` | `text` | UNIQUE, NOT NULL | - | URL-friendly identifier |
| `description` | `text` | NULLABLE | `null` | Category description |
| `icon` | `text` | NULLABLE | `null` | Icon identifier/URL |
| `parent_id` | `uuid` | NULLABLE, FK to `categories(id)` | `null` | Parent category (for hierarchy) |
| `created_at` | `timestamptz` | NOT NULL | `now()` | Category creation timestamp |

#### Indexes

```sql
CREATE INDEX items_category_id_idx ON items(category_id);
```

**Source:** Line 135

#### Business Rules

- **BR-027:** Categories support hierarchical nesting via `parent_id`
- **BR-028:** Slug must be unique for URL routing

#### Default Categories

```sql
INSERT INTO categories (name, slug, description) VALUES
  ('Electronics', 'electronics', 'Computers, phones, tablets, and accessories'),
  ('Clothing', 'clothing', 'Clothes, shoes, and accessories'),
  ('Books', 'books', 'Books, textbooks, and educational materials'),
  ('Home & Garden', 'home-garden', 'Furniture, decor, tools, and appliances'),
  ('Sports & Outdoors', 'sports-outdoors', 'Sports equipment and outdoor gear'),
  ('Baby & Kids', 'baby-kids', 'Items for children and families'),
  ('Art & Crafts', 'art-crafts', 'Art supplies and craft materials'),
  ('Other', 'other', 'Miscellaneous items');
```

**Source:** Lines 224-231

#### Relationships

- **Has many** `items`
- **Has many** `categories` (children, via `parent_id`)
- **Belongs to** `categories` (parent, via `parent_id`)

#### Implementation Notes

- Categories are public (no RLS restriction)
- Hierarchical queries ⚠️ NOT IMPLEMENTED (no recursive CTEs in API)
- Category filtering implemented in items API (`src/app/api/items/route.ts`, lines 25-34)

---

### 5. Tags

**Purpose:** Flexible labeling system for mutual aid categories and special needs (e.g., "Queer/Trans Aid", "Student Needs").

**Table:** `tags`

**Source:** `supabase/migrations/20240101000000_initial_schema.sql`, lines 115-121

#### Attributes

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `uuid` | PRIMARY KEY | `uuid_generate_v4()` | Tag unique ID |
| `name` | `text` | UNIQUE, NOT NULL | - | Tag display name |
| `category` | `text` | NULLABLE | `null` | Tag grouping/type |
| `color` | `text` | NULLABLE | `null` | Hex color for UI display |
| `created_at` | `timestamptz` | NOT NULL | `now()` | Tag creation timestamp |

#### Default Tags

```sql
INSERT INTO tags (name, category, color) VALUES
  ('Student Needs', 'education', '#3b82f6'),
  ('Queer/Trans Aid', 'community', '#ec4899'),
  ('Anti-Fascist', 'activism', '#ef4444'),
  ('Disability Support', 'accessibility', '#10b981'),
  ('Housing Assistance', 'housing', '#f59e0b'),
  ('Food Security', 'basic-needs', '#8b5cf6'),
  ('Mental Health', 'wellness', '#06b6d4'),
  ('Environmental', 'sustainability', '#84cc16');
```

**Source:** Lines 235-242

#### RLS Policies

```sql
-- Tags are public
CREATE POLICY "Anyone can view tags" ON tags FOR SELECT USING (true);
```

**Source:** Line 204

#### Relationships

- **Has many** `items` (via `item_tags`)

#### Implementation Notes

- Tags are publicly viewable
- Tag creation/management ⚠️ ADMIN ONLY (not implemented)
- Tag filtering ⚠️ NOT IMPLEMENTED in items API

---

### 6. Item Tags (Junction Table)

**Purpose:** Many-to-many relationship between items and tags.

**Table:** `item_tags`

**Source:** `supabase/migrations/20240101000000_initial_schema.sql`, lines 124-128

#### Attributes

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `item_id` | `uuid` | PRIMARY KEY (composite), FK to `items(id)` | Item reference |
| `tag_id` | `uuid` | PRIMARY KEY (composite), FK to `tags(id)` | Tag reference |

#### Indexes

```sql
CREATE INDEX item_tags_item_id_idx ON item_tags(item_id);
```

**Source:** Line 140

#### RLS Policies

```sql
-- Item tags are public
CREATE POLICY "Anyone can view item tags" ON item_tags FOR SELECT USING (true);
```

**Source:** Line 207

#### Cascade Behavior

- Deleting an item removes all its tags (ON DELETE CASCADE)
- Deleting a tag removes all item associations (ON DELETE CASCADE)

---

### 7. Shipping Quotes

**Purpose:** Stores shipping rate quotes from carriers (EasyPost/Shippo) for items. Quotes expire after a period.

**Table:** `shipping_quotes`

**Source:** `supabase/migrations/20240101000000_initial_schema.sql`, lines 62-72

#### Attributes

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `uuid` | PRIMARY KEY | `uuid_generate_v4()` | Quote unique ID |
| `item_id` | `uuid` | NOT NULL, FK to `items(id)` | - | Item being quoted |
| `carrier` | `text` | NOT NULL | - | Carrier name (USPS, UPS, FedEx) |
| `service` | `text` | NOT NULL | - | Service level (Priority, Ground) |
| `cost_cents` | `integer` | NOT NULL | - | Shipping cost in cents |
| `estimated_days` | `integer` | NULLABLE | `null` | Estimated delivery days |
| `label_type` | `text` | NULLABLE | `null` | Label format (PDF, QR) |
| `expires_at` | `timestamptz` | NOT NULL | - | Quote expiration timestamp |
| `created_at` | `timestamptz` | NOT NULL | `now()` | Quote creation timestamp |

#### Business Rules

- **BR-018:** Quotes expire after N hours (typically 24)
- **BR-019:** Buyer selects quote at checkout
- **BR-020:** Platform uses wholesale rates for margin

#### Validation Rules

- Cost must be positive integer (cents)
- Expires_at must be in future

#### RLS Policies

```sql
-- Item participants (owner or buyer after claiming) can view quotes
CREATE POLICY "Item participants can view quotes" ON shipping_quotes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM items
      WHERE items.id = shipping_quotes.item_id
      AND (items.owner_id = auth.uid() OR items.status = 'claimed')
    )
  );
```

**Source:** Lines 171-177

#### Relationships

- **Belongs to** `items`
- **Has many** `shipments` (optional reference)

#### Implementation Notes

- Quote generation ⚠️ NOT IMPLEMENTED (no API endpoint)
- Quote expiration cleanup ⚠️ NOT IMPLEMENTED (no cron job)
- EasyPost/Shippo integration ⚠️ NOT IMPLEMENTED

---

### 8. Shipments

**Purpose:** Tracks the shipping transaction between item owner and buyer, including label generation and tracking.

**Table:** `shipments`

**Source:** `supabase/migrations/20240101000000_initial_schema.sql`, lines 75-89

#### Attributes

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `uuid` | PRIMARY KEY | `uuid_generate_v4()` | Shipment unique ID |
| `item_id` | `uuid` | NOT NULL, FK to `items(id)` | - | Item being shipped |
| `buyer_id` | `uuid` | NOT NULL, FK to `users(id)` | - | Recipient user |
| `quote_id` | `uuid` | NULLABLE, FK to `shipping_quotes(id)` | `null` | Selected shipping quote |
| `tracking_number` | `text` | NULLABLE | `null` | Carrier tracking number |
| `carrier` | `text` | NULLABLE | `null` | Carrier name |
| `service` | `text` | NULLABLE | `null` | Service level |
| `label_url` | `text` | NULLABLE | `null` | PDF/QR label download URL |
| `status` | `text` | CHECK constraint | `'pending'` | Shipment lifecycle status |
| `shipped_at` | `timestamptz` | NULLABLE | `null` | Carrier first scan timestamp |
| `delivered_at` | `timestamptz` | NULLABLE | `null` | Delivery confirmation timestamp |
| `created_at` | `timestamptz` | NOT NULL | `now()` | Shipment creation timestamp |
| `updated_at` | `timestamptz` | NOT NULL | `now()` | Last update timestamp |

#### Enums

**Status Values:**
```sql
CHECK (status IN ('pending', 'label_created', 'shipped', 'in_transit', 'delivered', 'returned', 'refunded'))
```

**Source:** Line 84

#### Indexes

```sql
CREATE INDEX shipments_item_id_idx ON shipments(item_id);
CREATE INDEX shipments_buyer_id_idx ON shipments(buyer_id);
```

**Source:** Lines 136-137

#### Business Rules

- **BR-021:** Status transitions: pending → label_created → shipped → in_transit → delivered
- **BR-022:** If no `shipped_at` within N days, auto-refund (status → refunded)
- **BR-023:** Tracking updates from carrier webhooks

#### Validation Rules

- Buyer cannot be item owner
- Status must be one of enum values

#### RLS Policies

```sql
-- Shipment participants (buyer and item owner) can view shipment
CREATE POLICY "Shipment participants can view shipment" ON shipments
  FOR SELECT USING (
    buyer_id = auth.uid() OR
    EXISTS (SELECT 1 FROM items WHERE items.id = shipments.item_id AND items.owner_id = auth.uid())
  );

-- Buyers can update their own shipments (for address changes?)
CREATE POLICY "Buyers can update own shipments" ON shipments
  FOR UPDATE USING (auth.uid() = buyer_id);
```

**Source:** Lines 180-184

#### Relationships

- **Belongs to** `items`
- **Belongs to** `users` (buyer)
- **Belongs to** `shipping_quotes` (optional)
- **Has one** `payments`

#### Implementation Notes

- Label generation ⚠️ NOT IMPLEMENTED
- Tracking webhook handler ⚠️ NOT IMPLEMENTED
- Auto-refund job ⚠️ NOT IMPLEMENTED
- Status transitions ⚠️ NOT ENFORCED

---

### 9. Payments

**Purpose:** Records payment transactions for shipping costs via Stripe. One payment per shipment.

**Table:** `payments`

**Source:** `supabase/migrations/20240101000000_initial_schema.sql`, lines 92-100

#### Attributes

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `uuid` | PRIMARY KEY | `uuid_generate_v4()` | Payment unique ID |
| `shipment_id` | `uuid` | NOT NULL, FK to `shipments(id)` | - | Associated shipment |
| `stripe_payment_intent_id` | `text` | UNIQUE, NOT NULL | - | Stripe PaymentIntent ID |
| `amount_cents` | `integer` | NOT NULL | - | Payment amount in cents |
| `status` | `text` | CHECK constraint | `'pending'` | Payment status |
| `refunded_at` | `timestamptz` | NULLABLE | `null` | Refund timestamp |
| `created_at` | `timestamptz` | NOT NULL | `now()` | Payment creation timestamp |

#### Enums

**Status Values:**
```sql
CHECK (status IN ('pending', 'succeeded', 'failed', 'refunded'))
```

**Source:** Line 97

#### Indexes

```sql
CREATE INDEX payments_shipment_id_idx ON payments(shipment_id);
```

**Source:** Line 138

#### Business Rules

- **BR-024:** Payment required before label generation
- **BR-025:** Refunds update status and set `refunded_at`
- **BR-026:** Stripe webhook updates payment status

#### Validation Rules

- Amount must be positive integer (cents)
- Stripe Payment Intent ID must be unique
- Status must be one of enum values

#### RLS Policies

```sql
-- Payment participants (buyer and seller) can view payment
CREATE POLICY "Payment participants can view payment" ON payments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM shipments
      WHERE shipments.id = payments.shipment_id
      AND (shipments.buyer_id = auth.uid() OR EXISTS (
        SELECT 1 FROM items WHERE items.id = shipments.item_id AND items.owner_id = auth.uid()
      ))
    )
  );
```

**Source:** Lines 187-195

#### Relationships

- **Belongs to** `shipments`

#### Implementation Notes

- Stripe integration ⚠️ NOT IMPLEMENTED
- Payment webhook handler ⚠️ NOT IMPLEMENTED
- Refund logic ⚠️ NOT IMPLEMENTED

---

### 10. Flags (Moderation)

**Purpose:** User-generated reports for content moderation. Supports flagging users, items, or shipments.

**Table:** `flags`

**Source:** `supabase/migrations/20240101000000_initial_schema.sql`, lines 103-112

#### Attributes

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `uuid` | PRIMARY KEY | `uuid_generate_v4()` | Flag unique ID |
| `reporter_id` | `uuid` | NOT NULL, FK to `users(id)` | - | User who reported |
| `target_type` | `text` | CHECK constraint, NOT NULL | - | Type of entity flagged |
| `target_id` | `uuid` | NOT NULL | - | ID of flagged entity |
| `reason` | `text` | NOT NULL | - | Reason for flagging |
| `description` | `text` | NULLABLE | `null` | Additional details |
| `status` | `text` | CHECK constraint | `'pending'` | Moderation status |
| `created_at` | `timestamptz` | NOT NULL | `now()` | Flag creation timestamp |

#### Enums

**Target Type Values:**
```sql
CHECK (target_type IN ('user', 'item', 'shipment'))
```

**Source:** Line 106

**Status Values:**
```sql
CHECK (status IN ('pending', 'resolved', 'dismissed'))
```

**Source:** Line 110

#### Indexes

```sql
CREATE INDEX flags_target_idx ON flags(target_type, target_id);
```

**Source:** Line 139

#### Business Rules

- **BR-031:** Users cannot flag themselves
- **BR-032:** Admins review flags in moderation queue

#### RLS Policies

```sql
-- Users can view their own flags
CREATE POLICY "Users can view own flags" ON flags
  FOR SELECT USING (auth.uid() = reporter_id);

-- Admins can view all flags
CREATE POLICY "Admins can view all flags" ON flags
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND 'admin' = ANY(users.roles))
  );
```

**Source:** Lines 198-201

#### Relationships

- **Belongs to** `users` (reporter)
- **Polymorphic reference** to `users`, `items`, or `shipments` (via `target_type` + `target_id`)

#### Implementation Notes

- Flagging UI ⚠️ NOT IMPLEMENTED
- Admin moderation queue ⚠️ NOT IMPLEMENTED
- Automated moderation ⚠️ NOT IMPLEMENTED

---

## Database Constraints & Validations

### Foreign Key Constraints

All foreign keys include `ON DELETE CASCADE` to maintain referential integrity:

```sql
users.id → auth.users(id) ON DELETE CASCADE
addresses.user_id → users(id) ON DELETE CASCADE
items.owner_id → users(id) ON DELETE CASCADE
items.category_id → categories(id) [no cascade]
shipping_quotes.item_id → items(id) ON DELETE CASCADE
shipments.item_id → items(id) ON DELETE CASCADE
shipments.buyer_id → users(id) ON DELETE CASCADE
payments.shipment_id → shipments(id) ON DELETE CASCADE
flags.reporter_id → users(id) ON DELETE CASCADE
item_tags.item_id → items(id) ON DELETE CASCADE
item_tags.tag_id → tags(id) ON DELETE CASCADE
```

### Check Constraints

- Item condition: `'new' | 'like_new' | 'good' | 'fair' | 'poor'`
- Item status: `'available' | 'claimed' | 'shipped' | 'delivered' | 'cancelled'`
- Shipment status: `'pending' | 'label_created' | 'shipped' | 'in_transit' | 'delivered' | 'returned' | 'refunded'`
- Payment status: `'pending' | 'succeeded' | 'failed' | 'refunded'`
- Flag target type: `'user' | 'item' | 'shipment'`
- Flag status: `'pending' | 'resolved' | 'dismissed'`

### Unique Constraints

- `users.handle` (nullable unique)
- `users.email` (enforced by Supabase Auth)
- `addresses.masked_token`
- `categories.name`
- `categories.slug`
- `tags.name`
- `payments.stripe_payment_intent_id`
- `item_tags(item_id, tag_id)` (composite primary key)

---

## Triggers & Functions

### Auto-Update Timestamp Trigger

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_items_updated_at
  BEFORE UPDATE ON items
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_shipments_updated_at
  BEFORE UPDATE ON shipments
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
```

**Source:** Lines 210-221

---

## Missing Validations & Features

### Database-Level Validations Needed

- [ ] Email format validation (regex check constraint)
- [ ] Phone format validation (E.164 format)
- [ ] ZIP code format validation (per country)
- [ ] Positive integer constraints on costs, weights
- [ ] JSON schema validation for `dimensions` field
- [ ] URL format validation for `photos`, `avatar_url`, `label_url`
- [ ] Hex color validation for `tags.color`
- [ ] Prevent self-referential `categories.parent_id` cycles
- [ ] Ensure buyer ≠ owner in shipments
- [ ] Unique default address per user

### Application-Level Validations Needed

- [ ] Photo upload size limits (max 10MB per photo)
- [ ] Photo count limits (max 10 photos per item)
- [ ] Title length limits (min 3, max 200 chars)
- [ ] Description length limits (max 5000 chars)
- [ ] Weight range validation (1g - 68kg / 150lbs)
- [ ] Dimension range validation
- [ ] Reputation score bounds (-100 to 1000)
- [ ] Quote expiration validation (must be future)
- [ ] Status transition validation (state machine)

---

## Performance Considerations

### Current Indexes

The schema includes basic indexes on:
- Foreign key columns (for JOIN performance)
- User email and handle (for lookups)
- Item status (for filtering available items)
- Flag targets (for polymorphic lookups)

### Recommended Additional Indexes

```sql
-- Full-text search on items
CREATE INDEX items_title_description_idx ON items
  USING GIN (to_tsvector('english', title || ' ' || COALESCE(description, '')));

-- Shipment tracking lookup
CREATE INDEX shipments_tracking_number_idx ON shipments(tracking_number);

-- Payment intent lookup
CREATE INDEX payments_stripe_pi_idx ON payments(stripe_payment_intent_id);

-- Category hierarchy queries
CREATE INDEX categories_parent_id_idx ON categories(parent_id);

-- Time-based queries
CREATE INDEX items_created_at_idx ON items(created_at DESC);
CREATE INDEX shipments_shipped_at_idx ON shipments(shipped_at) WHERE shipped_at IS NOT NULL;

-- Pending moderation
CREATE INDEX flags_status_created_idx ON flags(status, created_at) WHERE status = 'pending';
```

### Query Optimization Notes

- Item browsing uses pagination (`RANGE` clause in API)
- Search uses `ilike` (inefficient for large datasets) → should use full-text search
- No query result caching implemented
- No materialized views for aggregate queries

---

## Data Migration & Seeding

### Initial Seed Data

The migration includes default categories and tags:
- 8 default categories (Electronics, Clothing, Books, etc.)
- 8 default tags for mutual aid (Student Needs, Queer/Trans Aid, etc.)

**Source:** Lines 224-242

### Future Migration Needs

- [ ] Add prohibited categories table (weapons, meds, etc.)
- [ ] Add reputation change audit log
- [ ] Add shipment tracking events table
- [ ] Add user notification preferences
- [ ] Add saved search/alerts table
- [ ] Add bundle_shipments table for multi-item shipping

---

## Security & Privacy

### Row-Level Security (RLS)

All tables have RLS enabled. Key privacy protections:

- **Users:** Can only view/edit own profile
- **Addresses:** Private to owner (masked tokens only)
- **Items:** Public when available, private otherwise
- **Shipments:** Only visible to buyer and seller
- **Payments:** Only visible to transaction participants
- **Flags:** Reporters see own flags, admins see all

### Data Retention

⚠️ **NOT DEFINED:** No policies for:
- Deleting old shipments after N years
- Anonymizing cancelled transactions
- Purging expired quotes
- Archiving completed flags

### PII Handling

**Stored PII:**
- Email (required for auth)
- Phone (optional, for verification)
- Full name (optional)
- Masked address tokens (not full addresses)

**NOT Stored:**
- Full street addresses (only in EasyPost/Shippo)
- Payment card details (only in Stripe)
- Government IDs (planned for verification)

---

## Type Safety

The schema is fully typed in `src/types/supabase.ts` with TypeScript definitions for:
- `Database.public.Tables` (all table schemas)
- Row types (read operations)
- Insert types (create operations)
- Update types (partial update operations)

**Example:**

```typescript
type User = Database['public']['Tables']['users']['Row']
type NewItem = Database['public']['Tables']['items']['Insert']
type ItemUpdate = Database['public']['Tables']['items']['Update']
```

---

## Summary

The ShipGift data model is **well-structured** for a mutual aid marketplace with strong privacy protections via RLS. The schema supports the core transaction flow (list → claim → pay → ship → deliver) but several features remain unimplemented:

**Strengths:**
- Comprehensive RLS policies
- Proper foreign key relationships
- Separation of concerns (payments, shipping, items)
- Privacy-first address handling
- Extensible tagging system

**Weaknesses:**
- Missing application-level validations
- No audit logging
- Status transitions not enforced
- No full-text search indexes
- Many planned features (bundles, tips) not in schema

**Priority Additions:**
1. Full-text search indexes on items
2. Audit log table for reputation changes
3. Tracking events table for shipment history
4. Prohibited categories table
5. Notification preferences table
