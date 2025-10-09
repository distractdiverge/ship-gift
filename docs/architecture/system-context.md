# System Context Diagram

> **C4 Model - Level 1: System Context**
> Shows how ShipGift fits into the world around it

## Overview

This diagram shows the ShipGift system at the highest level, illustrating the actors who interact with it and the external systems it depends on.

## Diagram

```mermaid
C4Context
    title System Context for ShipGift - Mutual Aid Marketplace

    Person(buyer, "Buyer", "User claiming free items and paying for shipping")
    Person(seller, "Seller", "User listing items to give away")
    Person(admin, "Admin", "Platform moderator managing content and users")

    System(shipgift, "ShipGift Platform", "Next.js web application enabling free item exchange with shipping-only payments")

    System_Ext(supabase, "Supabase", "PostgreSQL database with authentication and Row Level Security")
    System_Ext(stripe, "Stripe", "Payment processing for shipping costs and refunds")
    System_Ext(shipping, "EasyPost/Shippo", "Shipping API for rate quotes, label generation, and tracking")
    System_Ext(storage, "Cloudflare R2", "Object storage for item photos and user avatars")
    System_Ext(search, "Meilisearch", "Full-text search engine for item discovery")
    System_Ext(email, "Email Service", "Transactional emails (Resend/SendGrid)")
    System_Ext(sms, "SMS Service", "Phone verification and notifications (Twilio)")

    Rel(buyer, shipgift, "Browses items, claims items, pays shipping", "HTTPS")
    Rel(seller, shipgift, "Lists items, ships items, downloads labels", "HTTPS")
    Rel(admin, shipgift, "Moderates content, manages users, reviews flags", "HTTPS")

    Rel(shipgift, supabase, "Stores data, authenticates users", "PostgreSQL Protocol")
    Rel(shipgift, stripe, "Processes payments, handles refunds", "REST API")
    Rel(shipgift, shipping, "Gets quotes, generates labels, tracks shipments", "REST API")
    Rel(shipgift, storage, "Uploads/retrieves images", "S3-compatible API")
    Rel(shipgift, search, "Indexes/searches items", "REST API")
    Rel(shipgift, email, "Sends notifications", "SMTP/API")
    Rel(shipgift, sms, "Sends verification codes", "REST API")

    Rel(stripe, shipgift, "Sends payment webhooks", "HTTPS Webhook")
    Rel(shipping, shipgift, "Sends tracking updates", "HTTPS Webhook")

    UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="2")
```

## Key Actors

### Buyers (Recipients)
**Who:** Users who claim free items
**Goals:**
- Find items they need
- Pay only for shipping
- Track shipments
- Build reputation

**Key Interactions:**
- Browse and search items
- View item details
- Claim items and select shipping
- Pay shipping costs via Stripe
- Track deliveries
- Rate sellers (planned)

---

### Sellers (Givers)
**Who:** Users who list items to give away
**Goals:**
- Help their community
- Declutter responsibly
- Build reputation
- Easy shipping process

**Key Interactions:**
- List items with photos
- Respond to claims
- Download shipping labels
- Ship items
- Track completion
- Earn reputation points

---

### Admins (Moderators)
**Who:** Platform staff managing trust & safety
**Goals:**
- Maintain platform integrity
- Prevent scams
- Resolve disputes
- Ban bad actors

**Key Interactions:**
- Review flagged content
- Moderate user reports
- Ban users/items
- View all transactions
- Manage categories/tags

---

## External Systems

### Supabase (Database & Auth)
**Purpose:** Primary data store and authentication provider
**Status:** ✅ Implemented

**Capabilities Used:**
- PostgreSQL database with Row Level Security (RLS)
- JWT-based authentication
- User management
- Real-time subscriptions (auth state)
- Auto-generated TypeScript types

**Data Stored:**
- User profiles and reputation
- Item listings
- Shipments and tracking
- Payments records
- Addresses (masked)
- Categories and tags
- Content flags

**Files:** `src/lib/supabase.ts`, `supabase/migrations/`

---

### Stripe (Payment Processing)
**Purpose:** Handle shipping payments and automatic refunds
**Status:** ⚠️ Configured but not integrated

**Capabilities:**
- PaymentIntents for shipping costs
- Automatic refunds for unfulfilled shipments
- Webhook events for payment status
- Platform fee collection (margin on shipping)
- Optional tips to sellers

**Payment Flow:**
1. User selects shipping option
2. PaymentIntent created with shipping cost
3. User pays via Stripe Elements
4. Webhook confirms payment
5. Shipping label generated
6. If not shipped in 5 days → automatic refund

**Files:** None yet (needs implementation)

---

### EasyPost/Shippo (Shipping API)
**Purpose:** Shipping label generation, rate quotes, tracking
**Status:** ⚠️ Configured but not integrated

**Capabilities:**
- Multi-carrier rate quotes (USPS, UPS, FedEx)
- Shipping label generation (PDF or QR code)
- Tracking number provisioning
- Tracking webhook updates
- Delivery confirmation

**Integration Points:**
- Get quotes when user claims item
- Create shipment after payment
- Receive tracking updates via webhook
- Calculate delivery estimates

**Files:** None yet (needs implementation)

---

### Cloudflare R2 (Object Storage)
**Purpose:** Store item photos and user avatars
**Status:** ⚠️ Configured but not integrated

**Capabilities:**
- S3-compatible object storage
- CDN delivery via Cloudflare network
- Presigned URL uploads (direct from browser)
- Automatic image optimization (planned)
- Cost-effective storage

**Storage Structure (Planned):**
```
/items/{item_id}/{photo_index}.jpg
/avatars/{user_id}.jpg
/labels/{shipment_id}.pdf
```

**Files:** None yet (needs implementation)

---

### Meilisearch (Search Engine)
**Purpose:** Fast, typo-tolerant item search
**Status:** ⚠️ Planned, not configured

**Why Not Database Search:**
- Current ILIKE queries won't scale beyond ~10k items
- No typo tolerance
- No relevance ranking
- No faceted filtering

**Planned Capabilities:**
- Full-text search on title/description
- Faceted search (category, tags, location)
- Typo tolerance ("loptop" → "laptop")
- Search-as-you-type
- Relevance ranking

**Files:** None yet (needs implementation)

---

### Email Service (Transactional Emails)
**Purpose:** Send notifications to users
**Status:** ❌ Not configured

**Planned Provider:** Resend or SendGrid

**Email Types:**
- Email verification (signup)
- Password reset
- Item claimed (to seller)
- Shipment updates (to buyer)
- Delivery confirmation
- Automatic refund notification
- Admin alerts

**Files:** None yet (needs implementation)

---

### SMS Service (Phone Verification)
**Purpose:** Verify phone numbers, send urgent notifications
**Status:** ❌ Not configured

**Planned Provider:** Twilio or Supabase Auth Phone

**SMS Types:**
- Phone verification code
- Shipment shipped alert (optional)
- Urgent notifications (flagged account)

**Database Fields:** `users.phone`, `users.phone_verified`

**Files:** None yet (needs implementation)

---

## System Boundaries

### What's Inside ShipGift
- Web frontend (Next.js React)
- API endpoints (Next.js Route Handlers)
- Business logic
- Authentication flow
- Shipping orchestration
- Payment orchestration

### What's Outside ShipGift
- Database storage (Supabase)
- Payment processing (Stripe)
- Shipping logistics (EasyPost/Shippo)
- File storage (Cloudflare R2)
- Search indexing (Meilisearch)
- Email/SMS delivery

## Trust & Safety

**Anti-Scam Measures:**
- Platform controls all payments (BR-002)
- Automatic refunds if not shipped (BR-004)
- Reputation system (BR-005)
- Content moderation (flags table)
- Rate limiting (planned)
- Device fingerprinting (planned)

**Privacy Protection:**
- Masked addresses (BR-008)
- Optional anonymity (handles)
- RLS policies (BR-003)
- No data sharing with third parties

## Business Model

**Revenue Sources:**
1. **Shipping Margin:** Buy wholesale shipping, charge retail (15-25% spread)
2. **Optional Tips:** Users can tip sellers or platform
3. **Sponsored Shipping:** Nonprofits/brands cover shipping for causes

**Not Allowed:**
- Item sales (items are always free - BR-001)
- Direct peer-to-peer payments (BR-002)
- Data sales (privacy-first policy)

## Deployment Model

**Hosting:** Vercel (serverless)
**Regions:** Global edge network
**Database:** Single region (Supabase)
**CDN:** Cloudflare (via R2)

**Scaling:**
- Auto-scaling serverless functions
- Database connection pooling
- Read replicas (future)
- Edge caching (planned)

## Related Documentation

- [Container Diagram](./container-diagram.md) - Zoom into ShipGift system
- [API Contracts](../requirements/api-contracts.md) - External API details
- [Integrations](../requirements/integrations.md) - Integration specifications
- [Architecture README](./README.md) - Complete architecture overview
