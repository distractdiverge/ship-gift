# Project Requirements: ShipGift — Free Marketplace with Shipping-Only Model

## 1. Vision

A **free online marketplace** where all items are listed at no cost. The only payment required is **shipping**, which is handled safely through the platform. The system promotes redistribution, mutual aid, and accessibility while protecting users from scams.

---

## 2. Core Principles

* **Always Free**: Items themselves are never sold. Only shipping costs (or optional tips) are paid.
* **Safe Transactions**: Platform manages shipping labels, funds flow, and tracking. No direct peer-to-peer payments.
* **Mutual-Aid Focus**: Support cause-based discovery (e.g., queer/trans aid, anti-fascist, student needs).
* **Privacy Protection**: Masked addresses, optional anonymity, PO box compatibility.
* **Low Barrier**: Simple flow for listing, claiming, and shipping.

---

## 3. Key Features

### Accounts & Identity

* Email/phone sign-up with verification.
* Optional ID verification for higher trust.
* Reputation score based on successful shipments.

### Item Listings

* Photo, title, description, condition, category.
* Weight/size presets for quick shipping cost estimates.
* Option to “bundle with my other items.”

### Shipping

* Recipient pays shipping cost at checkout.
* Platform generates labels via **EasyPost/Shippo**.
* UPS/USPS QR-code drop-off supported.
* Tracking updates automatically.
* Auto-refund if item not shipped (no scan in N days).

### Payments

* Managed by **Stripe**.
* Buyer pays shipping to platform; platform handles label + disbursement.
* Optional tips.
* Refund flow integrated.

### Trust & Safety

* No off-platform payments.
* Automated content moderation + user reporting.
* Bans for scams, prohibited categories (weapons, meds, etc.).

### Discovery & Search

* Local, regional, and national search.
* Filters for categories, causes, needs.
* Reputation and activity badges.

### Monetization & Sustainability

* Postage rate spread (platform buys wholesale, small margin).
* Optional tips.
* Sponsored shipping pools (e.g., nonprofit or brand covers shipping for flagged causes).

---

## 4. Technical Architecture

### Tech Stack

* **Frontend**: Next.js + TypeScript, TailwindCSS.
* **Backend**: Supabase (Postgres + Auth) or Firebase.
* **Payments**: Stripe (PaymentIntents).
* **Shipping**: EasyPost/Shippo APIs.
* **Storage**: Cloudflare R2 or AWS S3 for images.
* **Search**: Meilisearch/Typesense (or Algolia).
* **Hosting**: Vercel (frontend), Fly/Render/Supabase backend.
* **Monitoring**: Sentry + Logtail.

### Data Model (simplified)

* `users(id, handle, email, phone_verified, reputation_score, roles[])`
* `addresses(id, user_id, masked_token, city, state, country, zip)`
* `items(id, owner_id, title, desc, photos[], category, condition, weight_g, dims, status)`
* `ship_quotes(id, item_id, carrier, service, cost_cents, label_type, expires_at)`
* `shipments(id, item_id, buyer_id, quote_id, label_url, tracking, state)`
* `payments(id, shipment_id, stripe_pi, amount_cents, state, refunded)`
* `flags(id, reporter_id, target_type, target_id, reason, state)`
* `tags(id, name)` + `item_tags(item_id, tag_id)`

---

## 5. User Flows

### Claiming an Item

1. Buyer clicks **Get it**.
2. Enters shipping address.
3. System fetches carrier quotes.
4. Buyer selects and pays via Stripe.
5. Platform issues shipping label/QR.
6. Seller ships; tracking auto-updates.
7. Reputation updated upon delivery.

### Protection Flow

* If no carrier scan within 5 days, auto-refund.
* If shipped successfully, reputation increases.

### Bundled Shipping

* Buyer claims multiple items from same seller.
* System consolidates and recalculates postage.

---

## 6. Backlog & Roadmap

### Phase 1 (MVP)

* Auth & verification.
* Item listing CRUD.
* Shipping label generation.
* Stripe checkout + refunds.
* Search & filtering.
* Content moderation + reporting.

### Phase 2

* Bundled shipping.
* Tips + sponsor shipping pools.
* Masked addressing.
* UPS Access Point pickup.

### Phase 3

* Reputation badges.
* iOS/Android wrapper via Expo.
* Social share cards.
* Carbon offsets & reusable mailers marketplace.

---

## 7. Anti-Scam Safeguards

* Platform handles **all financial flows**.
* Prepaid labels only.
* Rate limits & device checks for mass claiming.
* User reputation tied to successful shipments.
* Automated moderation for prohibited categories.

---

## 8. Licensing & Policy

* Open-source licensing (AGPL or MIT).
* Strict no-resale-of-user-data policy.
* Clear community guidelines and banned-item list.

---

## 9. Working Name

**ShipGift** — “Free stuff, you just pay to ship.”
