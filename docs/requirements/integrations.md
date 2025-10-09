# External Integrations

> **Source:** Reverse-engineered from codebase analysis (2025-10-08)

This document describes all third-party services and external APIs integrated (or planned) for the ShipGift platform.

---

## Overview

ShipGift relies on several external services for core functionality:

| Service | Purpose | Status | Priority |
|---------|---------|--------|----------|
| Supabase | Authentication, Database, Storage | ✅ Implemented | Critical |
| Stripe | Payment processing | ⚠️ Configured, not integrated | Critical |
| EasyPost/Shippo | Shipping labels & tracking | ⚠️ Configured, not integrated | Critical |
| Cloudflare R2 | Image storage & CDN | ⚠️ Configured, not integrated | High |
| Meilisearch/Typesense | Full-text search | ❌ Not configured | Medium |
| Vercel | Hosting & deployment | ✅ Platform ready | Critical |
| Email Service | Transactional emails | ❌ Not configured | High |
| SMS Service | Phone verification | ❌ Not configured | Medium |

---

## 1. Supabase (Database + Auth)

### Purpose

- **PostgreSQL Database:** Primary data store
- **Authentication:** User signup, signin, session management
- **Row-Level Security:** Database-level authorization
- **Real-time subscriptions:** (planned for live tracking updates)

### Implementation

**Client Library:** `package.json`, line 19
```json
"@supabase/supabase-js": "^2.39.0"
```

**Client Setup:** `src/lib/supabase.ts`

```typescript
import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/supabase'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Client-side Supabase client
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)

// Server-side client (for API routes)
export const createServerClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

  return createClient<Database>(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  })
}
```

**Source:** `src/lib/supabase.ts`, lines 1-21

### Environment Variables

**Configuration:** `.env.local.example`, lines 2-4

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### Features Used

#### Authentication

**Sign Up:** `src/app/api/auth/signup/route.ts`
```typescript
const { data, error } = await supabase.auth.signUp({
  email,
  password,
  options: {
    data: { full_name: fullName } // Metadata stored in auth.users
  }
})
```

**Sign In:** `src/app/api/auth/signin/route.ts`
```typescript
const { data, error } = await supabase.auth.signInWithPassword({
  email,
  password,
})
```

**Sign Out:** `src/app/api/auth/signout/route.ts`
```typescript
await supabase.auth.signOut()
```

**Session Management:** `src/components/providers/AuthProvider.tsx`
```typescript
useEffect(() => {
  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    async (event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        await fetchProfile(session.user.id)
      } else {
        setProfile(null)
      }
    }
  )
  return () => subscription.unsubscribe()
}, [])
```

**Source:** Lines 35-62

#### Database Queries

**Items API:** `src/app/api/items/route.ts`

```typescript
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

**Source:** Lines 14-23

**Features:**
- Typed queries (via `Database` type)
- Automatic JOIN resolution (foreign keys)
- Row-Level Security (RLS) enforced
- Pagination with `range()`

#### Row-Level Security (RLS)

**Schema:** `supabase/migrations/20240101000000_initial_schema.sql`, lines 143-207

**Example Policies:**
```sql
-- Users can only view their own profile
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

-- Anyone can view available items
CREATE POLICY "Anyone can view available items" ON items
  FOR SELECT USING (status = 'available');

-- Shipment participants can view shipment
CREATE POLICY "Shipment participants can view shipment" ON shipments
  FOR SELECT USING (
    buyer_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM items
      WHERE items.id = shipments.item_id
      AND items.owner_id = auth.uid()
    )
  );
```

**Benefits:**
- Database-level authorization (cannot be bypassed)
- Multi-tenancy support
- Fine-grained access control

### Type Generation

**Script:** `package.json`, line 14
```json
"db:generate": "supabase gen types typescript --local > types/supabase.ts"
```

**Generated Types:** `src/types/supabase.ts`

**Usage:**
```typescript
type User = Database['public']['Tables']['users']['Row']
type NewItem = Database['public']['Tables']['items']['Insert']
```

### Database Migrations

**Migrations Directory:** `supabase/migrations/`

**Current Migrations:**
- `20240101000000_initial_schema.sql` - Initial database schema

**Scripts:** `package.json`, lines 15-16
```json
"db:reset": "supabase db reset",
"db:push": "supabase db push"
```

### Limitations & Considerations

**Free Tier Limits:**
- 500 MB database storage
- 2 GB bandwidth/month
- 50,000 monthly active users
- 7 days point-in-time recovery

**Upgrade Triggers:**
- Database > 400 MB → Upgrade to Pro ($25/month)
- MAU > 40,000 → Upgrade to Pro
- Need read replicas → Upgrade to Pro

**Missing Features:**
- [ ] Real-time subscriptions (for live tracking updates)
- [ ] Storage API (for file uploads)
- [ ] Edge Functions (for webhooks)

---

## 2. Stripe (Payment Processing)

### Purpose

- **Payment collection:** Charge buyers for shipping costs
- **Payment intents:** Secure, SCA-compliant payments
- **Refunds:** Automatic refunds for unshipped items
- **Webhooks:** Payment status updates

### Implementation Status

**Client Library:** `package.json`, lines 20-21
```json
"@stripe/stripe-js": "^2.4.0",
"stripe": "^14.17.0"
```

**Status:** ⚠️ **CONFIGURED BUT NOT INTEGRATED**

### Environment Variables

**Configuration:** `.env.local.example`, lines 10-12

```bash
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_stripe_webhook_secret
```

### Planned Integration

#### Client-Side (Checkout)

**Example: Create Payment Intent**

```typescript
// API: /api/stripe/payment-intent (NOT IMPLEMENTED)
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(request: Request) {
  const { shipment_id, amount_cents } = await request.json()

  const paymentIntent = await stripe.paymentIntents.create({
    amount: amount_cents,
    currency: 'usd',
    metadata: { shipment_id },
    automatic_payment_methods: { enabled: true },
  })

  return Response.json({ clientSecret: paymentIntent.client_secret })
}
```

**Example: Checkout Component**

```typescript
// Component: (NOT IMPLEMENTED)
import { loadStripe } from '@stripe/stripe-js'
import { Elements, PaymentElement } from '@stripe/react-stripe-js'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

export function CheckoutForm({ clientSecret }: { clientSecret: string }) {
  return (
    <Elements stripe={stripePromise} options={{ clientSecret }}>
      <PaymentElement />
      <button type="submit">Pay Shipping</button>
    </Elements>
  )
}
```

#### Server-Side (Webhooks)

**Example: Webhook Handler**

```typescript
// API: /api/stripe/webhook (NOT IMPLEMENTED)
import { NextRequest } from 'next/server'
import Stripe from 'stripe'
import { createServerClient } from '@/lib/supabase'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret)
  } catch (err) {
    return new Response(`Webhook Error: ${err.message}`, { status: 400 })
  }

  const supabase = createServerClient()

  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object as Stripe.PaymentIntent
      const shipmentId = paymentIntent.metadata.shipment_id

      // Update payment status
      await supabase
        .from('payments')
        .update({ status: 'succeeded' })
        .eq('stripe_payment_intent_id', paymentIntent.id)

      // Update shipment status
      await supabase
        .from('shipments')
        .update({ status: 'pending' })
        .eq('id', shipmentId)

      // Trigger label generation (next step)
      break

    case 'payment_intent.payment_failed':
      // Handle failed payment
      break

    case 'charge.refunded':
      const charge = event.data.object as Stripe.Charge
      // Update payment and shipment status
      break
  }

  return new Response(JSON.stringify({ received: true }))
}
```

**Webhook Configuration:** `next.config.js`, lines 31-37

```javascript
async rewrites() {
  return [
    {
      source: '/api/stripe/webhook',
      destination: '/api/stripe/webhook',
    },
  ]
}
```

### Database Schema Integration

**Payments Table:** `supabase/migrations/20240101000000_initial_schema.sql`, lines 92-100

```sql
CREATE TABLE payments (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  shipment_id uuid REFERENCES shipments(id) ON DELETE CASCADE NOT NULL,
  stripe_payment_intent_id text UNIQUE NOT NULL,
  amount_cents integer NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'succeeded', 'failed', 'refunded')),
  refunded_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);
```

### Features to Implement

- [ ] Create Payment Intent API
- [ ] Checkout form component
- [ ] Webhook handler for payment events
- [ ] Refund processing
- [ ] Payment retry logic
- [ ] Receipt generation
- [ ] Invoice emails

### Business Logic

**Payment Flow:**
1. Buyer claims item
2. Buyer enters shipping address
3. Platform generates shipping quote (EasyPost)
4. Platform creates Stripe Payment Intent with quote amount
5. Buyer completes payment (Stripe.js)
6. Stripe webhook confirms payment
7. Platform creates shipping label (EasyPost)
8. Platform updates shipment status

**Refund Flow:**
1. Cron job checks shipments with `created_at > 5 days` and `shipped_at IS NULL`
2. For each eligible shipment, call Stripe refund API
3. Update payment status to 'refunded'
4. Update shipment status to 'refunded'
5. Send email notification to buyer

**Optional Tips:**
- Allow buyers to add tip (5%, 10%, custom)
- Tip goes to platform for operational costs
- ⚠️ NOT IN CURRENT SCHEMA (would need `payments.tip_cents` field)

### Security Considerations

- **PCI Compliance:** SAQ A (Stripe handles all card data)
- **Webhook signature verification:** Required (see example above)
- **Idempotency keys:** Use for payment retries
- **Rate limiting:** Protect payment API endpoints

### Stripe Dashboard Setup

**Required Configuration:**
1. Enable Payment Intents
2. Configure webhook endpoint: `https://shipgift.com/api/stripe/webhook`
3. Subscribe to events:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `charge.refunded`
4. Generate API keys (test & live)
5. Generate webhook signing secret

---

## 3. EasyPost / Shippo (Shipping Labels)

### Purpose

- **Shipping quotes:** Get carrier rates (USPS, UPS, FedEx)
- **Label generation:** Create prepaid shipping labels
- **Tracking:** Track shipment status updates
- **Address validation:** Validate recipient addresses

### Implementation Status

**Status:** ⚠️ **CONFIGURED BUT NOT INTEGRATED**

### Environment Variables

**Configuration:** `.env.local.example`, line 15

```bash
EASYPOST_API_KEY=your_easypost_api_key
```

**Alternative:** Shippo (similar API)

### Planned Integration

#### Get Shipping Quotes

**Example: Quote API**

```typescript
// API: /api/shipping/quotes (NOT IMPLEMENTED)
import EasyPost from '@easypost/api'
import { createServerClient } from '@/lib/supabase'

const easypost = new EasyPost(process.env.EASYPOST_API_KEY!)

export async function POST(request: Request) {
  const { item_id, to_address } = await request.json()

  const supabase = createServerClient()

  // Get item details
  const { data: item } = await supabase
    .from('items')
    .select('weight_grams, dimensions, owner:users(id)')
    .eq('id', item_id)
    .single()

  // Parse dimensions (stored as JSON string)
  const dims = JSON.parse(item.dimensions || '{}')

  // Create shipment (quote only)
  const shipment = await easypost.Shipment.create({
    to_address: {
      street1: to_address.street1,
      city: to_address.city,
      state: to_address.state,
      zip: to_address.zip,
      country: to_address.country || 'US',
    },
    from_address: {
      // Seller address (masked token → full address lookup)
      // This requires storing seller address or using generic warehouse
      city: 'San Francisco',
      state: 'CA',
      zip: '94103',
      country: 'US',
    },
    parcel: {
      length: dims.length || 10,
      width: dims.width || 8,
      height: dims.height || 4,
      weight: item.weight_grams / 28.35, // Convert to ounces
    },
  })

  // Save quotes to database
  const quotes = await Promise.all(
    shipment.rates.map((rate) =>
      supabase.from('shipping_quotes').insert({
        item_id,
        carrier: rate.carrier,
        service: rate.service,
        cost_cents: Math.round(rate.rate * 100),
        estimated_days: rate.delivery_days,
        label_type: 'PDF',
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      })
    )
  )

  return Response.json({ quotes })
}
```

#### Generate Shipping Label

**Example: Label Generation**

```typescript
// API: /api/shipping/label (NOT IMPLEMENTED)
export async function POST(request: Request) {
  const { shipment_id, quote_id } = await request.json()

  const supabase = createServerClient()

  // Get quote and shipment details
  const { data: quote } = await supabase
    .from('shipping_quotes')
    .select('*, item:items(*)')
    .eq('id', quote_id)
    .single()

  // Verify payment succeeded
  const { data: payment } = await supabase
    .from('payments')
    .select('status')
    .eq('shipment_id', shipment_id)
    .single()

  if (payment.status !== 'succeeded') {
    return Response.json({ error: 'Payment not completed' }, { status: 400 })
  }

  // Buy the shipment (creates label)
  const shipment = await easypost.Shipment.retrieve(quote.easypost_shipment_id)
  const boughtShipment = await shipment.buy(quote.easypost_rate_id)

  // Update shipment record
  await supabase
    .from('shipments')
    .update({
      tracking_number: boughtShipment.tracking_code,
      carrier: quote.carrier,
      service: quote.service,
      label_url: boughtShipment.postage_label.label_url,
      status: 'label_created',
    })
    .eq('id', shipment_id)

  // Send email to seller with label
  // (Email integration not implemented)

  return Response.json({
    label_url: boughtShipment.postage_label.label_url,
    tracking_number: boughtShipment.tracking_code,
  })
}
```

#### Tracking Webhooks

**Example: Tracking Update Handler**

```typescript
// API: /api/shipping/webhook (NOT IMPLEMENTED)
export async function POST(request: Request) {
  const event = await request.json()

  const supabase = createServerClient()

  switch (event.description) {
    case 'tracker.created':
    case 'tracker.updated':
      const tracker = event.result

      // Update shipment status
      const statusMap = {
        'pre_transit': 'label_created',
        'in_transit': 'in_transit',
        'out_for_delivery': 'in_transit',
        'delivered': 'delivered',
        'returned': 'returned',
        'failure': 'returned',
      }

      await supabase
        .from('shipments')
        .update({
          status: statusMap[tracker.status] || 'in_transit',
          delivered_at: tracker.status === 'delivered' ? new Date() : null,
        })
        .eq('tracking_number', tracker.tracking_code)

      // Update item status
      if (tracker.status === 'delivered') {
        const { data: shipment } = await supabase
          .from('shipments')
          .select('item_id')
          .eq('tracking_number', tracker.tracking_code)
          .single()

        await supabase
          .from('items')
          .update({ status: 'delivered' })
          .eq('id', shipment.item_id)

        // Update reputation scores (not implemented)
      }

      break
  }

  return Response.json({ received: true })
}
```

### Database Schema Integration

**Shipping Quotes Table:** Lines 62-72
```sql
CREATE TABLE shipping_quotes (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  item_id uuid REFERENCES items(id) ON DELETE CASCADE NOT NULL,
  carrier text NOT NULL,
  service text NOT NULL,
  cost_cents integer NOT NULL,
  estimated_days integer,
  label_type text,
  expires_at timestamp with time zone NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);
```

**Shipments Table:** Lines 75-89
```sql
CREATE TABLE shipments (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  item_id uuid REFERENCES items(id) ON DELETE CASCADE NOT NULL,
  buyer_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  quote_id uuid REFERENCES shipping_quotes(id),
  tracking_number text,
  carrier text,
  service text,
  label_url text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'label_created', 'shipped', 'in_transit', 'delivered', 'returned', 'refunded')),
  shipped_at timestamp with time zone,
  delivered_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);
```

### Features to Implement

- [ ] Get shipping quotes API
- [ ] Create shipping label API
- [ ] Tracking webhook handler
- [ ] Address validation
- [ ] QR code generation (for USPS/UPS drop-off)
- [ ] Batch label printing
- [ ] Insurance options

### Address Privacy

**Challenge:** Seller addresses must be masked

**Solution Options:**

1. **Warehouse Address:**
   - Use single warehouse as "from" address
   - Requires physical location and forwarding service
   - Cost: $200-500/month

2. **Virtual Mailbox:**
   - Use service like Traveling Mailbox
   - Sellers ship to virtual mailbox, platform forwards
   - Cost: $15-30/seller/month

3. **Masked Addresses:**
   - EasyPost Address Verification API
   - Store full address encrypted, decrypt only for label generation
   - Requires encryption key management

**Current Approach:** `addresses.masked_token` field exists but not implemented

### Carrier Selection

**Supported Carriers:**
- USPS (Priority Mail, First Class, Media Mail)
- UPS (Ground, 2nd Day, Next Day)
- FedEx (Ground, Express)

**QR Code Labels:**
- USPS: Supported (drop at any USPS location)
- UPS: Supported (drop at UPS Store)
- FedEx: Not supported (requires account)

**Default Recommendation:**
- Small items (<1 lb): USPS First Class
- Medium items (1-10 lbs): USPS Priority Mail
- Large items (>10 lbs): UPS Ground

### Cost Structure

**Platform Margin:**
- EasyPost/Shippo charges retail rate minus ~10-20% discount
- Platform can charge retail rate and keep margin
- Or pass through discounted rate (no margin)

**Example:**
- EasyPost rate: $5.00 (retail $6.00)
- Platform charges buyer: $6.00
- Platform margin: $1.00 (17%)

### Rate Limits

**EasyPost Free Tier:**
- 1,000 labels/month
- $0.05 per label after

**Upgrade Trigger:**
- >800 labels/month → Upgrade to paid plan ($250/month base)

---

## 4. Cloudflare R2 (Image Storage)

### Purpose

- **Image storage:** Store item photos, user avatars
- **CDN delivery:** Fast image serving via Cloudflare edge network
- **Image optimization:** Automatic WebP/AVIF conversion
- **Uploads:** Direct uploads from client

### Implementation Status

**Status:** ⚠️ **CONFIGURED BUT NOT INTEGRATED**

### Environment Variables

**Configuration:** `.env.local.example`, lines 18-21

```bash
CLOUDFLARE_R2_ACCESS_KEY_ID=your_r2_access_key
CLOUDFLARE_R2_SECRET_ACCESS_KEY=your_r2_secret_key
CLOUDFLARE_R2_ACCOUNT_ID=your_r2_account_id
CLOUDFLARE_R2_BUCKET_NAME=your_r2_bucket_name
```

### Next.js Configuration

**Image Domains:** `next.config.js`, lines 6-9

```javascript
images: {
  domains: ['localhost', 'your-supabase-url.supabase.co', 'cloudflare-r2.com'],
  formats: ['image/webp', 'image/avif'],
},
```

### Planned Integration

#### Upload API

**Example: Presigned URL Upload**

```typescript
// API: /api/upload/presigned-url (NOT IMPLEMENTED)
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

const s3Client = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.CLOUDFLARE_R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY!,
  },
})

export async function POST(request: Request) {
  const { filename, contentType } = await request.json()

  // Generate unique key
  const key = `items/${crypto.randomUUID()}/${filename}`

  // Create presigned URL (valid for 5 minutes)
  const command = new PutObjectCommand({
    Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME!,
    Key: key,
    ContentType: contentType,
  })

  const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 300 })

  return Response.json({
    uploadUrl,
    key,
    publicUrl: `https://cdn.shipgift.com/${key}`,
  })
}
```

#### Client-Side Upload

**Example: Upload Component**

```typescript
// Component: (NOT IMPLEMENTED)
async function uploadImage(file: File) {
  // 1. Get presigned URL
  const res = await fetch('/api/upload/presigned-url', {
    method: 'POST',
    body: JSON.stringify({
      filename: file.name,
      contentType: file.type,
    }),
  })

  const { uploadUrl, publicUrl } = await res.json()

  // 2. Upload directly to R2
  await fetch(uploadUrl, {
    method: 'PUT',
    body: file,
    headers: { 'Content-Type': file.type },
  })

  // 3. Save publicUrl to database
  return publicUrl
}
```

### Features to Implement

- [ ] Presigned URL generation API
- [ ] Direct upload from client
- [ ] Image compression (before upload)
- [ ] Multiple image upload (drag & drop)
- [ ] Image deletion (when item deleted)
- [ ] Avatar upload
- [ ] Thumbnail generation

### Image Optimization

**Client-Side (before upload):**
- Resize to max 1920x1920
- Compress to ~80% quality
- Convert HEIC to JPEG (iOS photos)
- Library: `browser-image-compression`

**Server-Side (R2 + Cloudflare):**
- Automatic WebP/AVIF conversion (via Cloudflare Images or Transform Rules)
- Responsive sizes (via Next.js Image component)
- Lazy loading

### Security

**Upload Restrictions:**
- Max file size: 10 MB (enforce in presigned URL)
- Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`
- Virus scanning: ⚠️ NOT IMPLEMENTED (consider Cloudflare Gateway)

**Access Control:**
- Public read (via CDN)
- Authenticated write (presigned URLs only)
- No direct S3 API access from client

### Cost Structure

**R2 Pricing:**
- Storage: $0.015/GB/month
- Class A operations (PUT): $4.50/million
- Class B operations (GET): $0.36/million
- Egress: FREE (via Cloudflare CDN)

**Free Tier:**
- 10 GB storage/month
- 1M Class A operations/month
- 10M Class B operations/month

**Estimated Costs (1000 active users):**
- Storage: 50 GB × $0.015 = $0.75/month
- Uploads: 10K × $0.0000045 = $0.045/month
- Total: < $1/month

### Alternative: Supabase Storage

**Pros:**
- Already integrated (same Supabase account)
- Built-in RLS policies
- Direct upload from client

**Cons:**
- Slower CDN than Cloudflare
- Limited free tier (1 GB)
- More expensive at scale

**Recommendation:** Use Cloudflare R2 for production

---

## 5. Meilisearch / Typesense (Search Engine)

### Purpose

- **Full-text search:** Fast, typo-tolerant search across items
- **Faceted filtering:** Filter by category, tags, location
- **Geo-search:** Find items near user
- **Instant results:** < 50ms search response

### Implementation Status

**Status:** ❌ **NOT CONFIGURED**

### Current Search Implementation

**Basic Search:** `src/app/api/items/route.ts`, lines 37-39

```typescript
if (search) {
  query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`)
}
```

**Issues:**
- Slow on large datasets (no index)
- No typo tolerance
- No relevance ranking
- No faceted filtering

### Recommended: Meilisearch

**Why Meilisearch:**
- Self-hosted or cloud (Meilisearch Cloud)
- Typo-tolerant by default
- Sub-50ms search
- Simple API
- Good Next.js integration

### Planned Integration

#### Meilisearch Setup

**Installation:**
```bash
npm install meilisearch
```

**Client:**
```typescript
// lib/meilisearch.ts (NOT IMPLEMENTED)
import { MeiliSearch } from 'meilisearch'

export const meiliClient = new MeiliSearch({
  host: process.env.MEILISEARCH_HOST || 'http://localhost:7700',
  apiKey: process.env.MEILISEARCH_API_KEY,
})

export const itemsIndex = meiliClient.index('items')
```

#### Index Configuration

```typescript
// scripts/setup-meilisearch.ts (NOT IMPLEMENTED)
await itemsIndex.updateSettings({
  searchableAttributes: [
    'title',
    'description',
    'category.name',
    'tags.name',
  ],
  filterableAttributes: [
    'category.slug',
    'tags.name',
    'owner.city',
    'owner.state',
    'condition',
    'status',
  ],
  sortableAttributes: [
    'created_at',
    'owner.reputation_score',
  ],
  rankingRules: [
    'words',
    'typo',
    'proximity',
    'attribute',
    'sort',
    'exactness',
  ],
})
```

#### Indexing Items

**Sync on Create/Update:**
```typescript
// API: /api/items (NOT IMPLEMENTED)
export async function POST(request: Request) {
  // ... create item in Supabase

  // Index in Meilisearch
  await itemsIndex.addDocuments([{
    id: item.id,
    title: item.title,
    description: item.description,
    category: item.category,
    tags: item.tags,
    owner: {
      city: item.owner.city,
      state: item.owner.state,
      reputation_score: item.owner.reputation_score,
    },
    condition: item.condition,
    status: item.status,
    created_at: item.created_at,
  }])

  return Response.json({ item })
}
```

**Bulk Sync:**
```typescript
// scripts/sync-meilisearch.ts (NOT IMPLEMENTED)
const { data: items } = await supabase
  .from('items')
  .select(`
    *,
    category:categories(*),
    tags:item_tags(tag:tags(*)),
    owner:users(city, state, reputation_score)
  `)

await itemsIndex.addDocuments(items)
```

#### Search API

```typescript
// API: /api/search (NOT IMPLEMENTED)
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const q = searchParams.get('q') || ''
  const category = searchParams.get('category')
  const tags = searchParams.getAll('tag')
  const state = searchParams.get('state')

  const results = await itemsIndex.search(q, {
    filter: [
      category && `category.slug = "${category}"`,
      tags.length && `tags.name IN [${tags.map(t => `"${t}"`).join(', ')}]`,
      state && `owner.state = "${state}"`,
      'status = "available"',
    ].filter(Boolean).join(' AND '),
    sort: ['created_at:desc'],
    limit: 20,
  })

  return Response.json({ items: results.hits })
}
```

### Features to Implement

- [ ] Meilisearch setup (Docker or Cloud)
- [ ] Index configuration
- [ ] Sync script (initial + incremental)
- [ ] Search API endpoint
- [ ] Search UI component
- [ ] Filters UI (category, tags, location)
- [ ] Search analytics

### Alternative: Typesense

**Similar to Meilisearch:**
- Self-hosted or cloud (Typesense Cloud)
- Typo-tolerant search
- Geo-search built-in
- Slightly more complex API

**Pros:**
- Better geo-search (distance radius)
- More mature

**Cons:**
- More expensive cloud hosting
- More complex setup

### Cost Structure

**Meilisearch Cloud:**
- Free: 100K documents, 10K searches/month
- Starter: $29/month (1M documents, 100K searches/month)

**Self-Hosted:**
- DigitalOcean Droplet: $12/month (2 GB RAM)
- Fly.io: $5/month (1 GB RAM)

**Recommendation:** Start with Meilisearch Cloud free tier

---

## 6. Vercel (Hosting & Deployment)

### Purpose

- **Frontend hosting:** Next.js app deployment
- **Serverless functions:** API routes
- **Edge network:** Global CDN
- **Preview deployments:** Per-branch previews

### Implementation Status

**Status:** ✅ **PLATFORM READY** (not yet deployed)

### Configuration

**Next.js Config:** `next.config.js`

```javascript
const nextConfig = {
  experimental: {
    appDir: true,
  },
  // ... other config
}
```

**Deployment:**
- Automatic deployments on `git push` to `main`
- Preview deployments for PRs
- Environment variables set in Vercel dashboard

### Vercel Features Used

#### Serverless Functions

**All API routes are serverless:**
- `src/app/api/auth/signin/route.ts`
- `src/app/api/auth/signup/route.ts`
- `src/app/api/items/route.ts`
- etc.

**Configuration:**
- Default timeout: 10s (Hobby plan)
- Max timeout: 60s (Pro plan)
- Memory: 1 GB

#### Edge Middleware

**Not yet configured** (planned for rate limiting)

```typescript
// middleware.ts (NOT IMPLEMENTED)
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // Rate limiting logic
  // Authentication checks
  return NextResponse.next()
}

export const config = {
  matcher: '/api/:path*',
}
```

#### Cron Jobs

**Not yet configured** (planned for auto-refunds)

```json
// vercel.json (NOT IMPLEMENTED)
{
  "crons": [
    {
      "path": "/api/cron/refund-unshipped",
      "schedule": "0 0 * * *"
    }
  ]
}
```

### Environment Variables

**Set in Vercel Dashboard:**
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `EASYPOST_API_KEY`
- `CLOUDFLARE_R2_ACCESS_KEY_ID`
- `CLOUDFLARE_R2_SECRET_ACCESS_KEY`

**Per Environment:**
- Preview: Test API keys
- Production: Live API keys

### Analytics

**Vercel Analytics:** ⚠️ NOT ENABLED

```typescript
// app/layout.tsx (NOT IMPLEMENTED)
import { Analytics } from '@vercel/analytics/react'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
```

### Cost Structure

**Hobby Plan (Free):**
- 100 GB bandwidth
- 1,000 serverless function invocations/day
- 100 GB-hours serverless execution

**Pro Plan ($20/month):**
- 1 TB bandwidth
- Unlimited invocations
- Team collaboration

**Upgrade Trigger:**
- Bandwidth > 80 GB/month
- >800 invocations/day

---

## 7. Email Service (Transactional Emails)

### Purpose

- **Email verification:** Confirm user email addresses
- **Notifications:** Item claimed, payment received, shipment tracking
- **Receipts:** Payment confirmations
- **Admin alerts:** Moderation flags, system errors

### Implementation Status

**Status:** ❌ **NOT CONFIGURED**

### Recommended Service: Resend

**Why Resend:**
- Modern API (better DX than SendGrid)
- React Email templates
- Generous free tier (3,000 emails/month)
- Good deliverability

### Planned Integration

#### Client Setup

```typescript
// lib/email.ts (NOT IMPLEMENTED)
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendEmail({
  to,
  subject,
  react,
}: {
  to: string
  subject: string
  react: React.ReactElement
}) {
  await resend.emails.send({
    from: 'ShipGift <no-reply@shipgift.com>',
    to,
    subject,
    react,
  })
}
```

#### Email Templates (React Email)

**Example: Item Claimed**

```typescript
// emails/item-claimed.tsx (NOT IMPLEMENTED)
import { Html, Text, Button } from '@react-email/components'

export function ItemClaimedEmail({
  sellerName,
  itemTitle,
  buyerName,
  labelUrl,
}: {
  sellerName: string
  itemTitle: string
  buyerName: string
  labelUrl: string
}) {
  return (
    <Html>
      <Text>Hi {sellerName},</Text>
      <Text>
        Great news! {buyerName} just claimed your item "{itemTitle}".
      </Text>
      <Text>
        Print your prepaid shipping label and ship within 5 days to maintain your reputation.
      </Text>
      <Button href={labelUrl}>Download Label</Button>
    </Html>
  )
}
```

### Email Types

| Event | Recipient | Priority | Status |
|-------|-----------|----------|--------|
| Email verification | New user | Critical | ❌ |
| Item claimed | Seller | High | ❌ |
| Payment received | Seller | High | ❌ |
| Label ready | Seller | High | ❌ |
| Shipment tracking update | Buyer | Medium | ❌ |
| Delivered | Buyer & Seller | Medium | ❌ |
| Auto-refund | Buyer | High | ❌ |
| Flag submitted | Admins | High | ❌ |

### Cost Structure

**Resend Pricing:**
- Free: 3,000 emails/month
- Pro: $20/month (50,000 emails/month)

**Estimated Usage:**
- 1,000 active users: ~5,000 emails/month
- Need Pro plan at >2,000 active users

### Alternative: Supabase Email (via SendGrid)

**Pros:**
- Already integrated (Auth emails)
- No additional service

**Cons:**
- Limited template customization
- No React Email support
- SendGrid backend (less modern)

---

## 8. SMS Service (Phone Verification)

### Purpose

- **Phone verification:** SMS OTP codes
- **Urgent notifications:** Shipment delivery, refund alerts (optional)

### Implementation Status

**Status:** ❌ **NOT CONFIGURED**

**Database Support:** `users.phone` and `users.phone_verified` fields exist

### Recommended Service: Twilio

**Why Twilio:**
- Industry standard for SMS
- Good deliverability
- International support
- Verify API for OTP

### Planned Integration

```typescript
// lib/sms.ts (NOT IMPLEMENTED)
import twilio from 'twilio'

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
)

export async function sendVerificationCode(phoneNumber: string) {
  await client.verify.v2
    .services(process.env.TWILIO_VERIFY_SERVICE_SID)
    .verifications.create({ to: phoneNumber, channel: 'sms' })
}

export async function checkVerificationCode(phoneNumber: string, code: string) {
  const verification = await client.verify.v2
    .services(process.env.TWILIO_VERIFY_SERVICE_SID)
    .verificationChecks.create({ to: phoneNumber, code })

  return verification.status === 'approved'
}
```

### Cost Structure

**Twilio Pricing:**
- $1.00 per verification (includes send + check)
- US/Canada: $0.0079 per SMS (non-verification)

**Estimated Costs:**
- 100 verifications/month: $100
- Consider making phone verification optional (email-only default)

### Alternative: Supabase Auth (Phone)

**Pros:**
- Already integrated
- No additional service
- Uses Twilio or Messagebird backend

**Cons:**
- Less control
- Limited customization

**Recommendation:** Use Supabase Auth phone feature

---

## 9. Monitoring & Error Tracking

### Sentry (Error Tracking)

**Purpose:** Track runtime errors, exceptions, crashes

**Status:** ❌ NOT CONFIGURED

**Requirements Reference:** `requirements.md`, line 79

**Integration:**
```typescript
// sentry.client.config.ts (NOT IMPLEMENTED)
import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 0.1,
  environment: process.env.NODE_ENV,
})
```

### Logtail (Logging)

**Purpose:** Centralized log aggregation

**Status:** ❌ NOT CONFIGURED

**Requirements Reference:** `requirements.md`, line 79

---

## Summary

### Integration Status Matrix

| Service | Priority | Config | Integration | Testing | Production |
|---------|----------|--------|-------------|---------|------------|
| Supabase | Critical | ✅ | ✅ | ✅ | ⚠️ |
| Stripe | Critical | ✅ | ❌ | ❌ | ❌ |
| EasyPost | Critical | ✅ | ❌ | ❌ | ❌ |
| Cloudflare R2 | High | ✅ | ❌ | ❌ | ❌ |
| Vercel | Critical | ✅ | ✅ | ⚠️ | ❌ |
| Meilisearch | Medium | ❌ | ❌ | ❌ | ❌ |
| Email (Resend) | High | ❌ | ❌ | ❌ | ❌ |
| SMS (Twilio) | Low | ❌ | ❌ | ❌ | ❌ |
| Sentry | Medium | ❌ | ❌ | ❌ | ❌ |

### Next Steps (Priority Order)

1. **Stripe Integration** (Critical)
   - Implement payment intent creation
   - Add checkout form
   - Configure webhook handler

2. **EasyPost Integration** (Critical)
   - Implement shipping quotes API
   - Add label generation
   - Configure tracking webhooks

3. **Cloudflare R2 Integration** (High)
   - Implement presigned URL upload
   - Add image upload UI
   - Configure CDN

4. **Email Service** (High)
   - Set up Resend account
   - Create email templates
   - Implement notification triggers

5. **Meilisearch** (Medium)
   - Set up Meilisearch Cloud
   - Configure index
   - Build search UI

6. **Monitoring** (Medium)
   - Configure Sentry
   - Add Logtail
   - Set up alerts

7. **SMS Verification** (Low)
   - Enable Supabase Auth phone
   - Add verification UI
   - Test OTP flow
