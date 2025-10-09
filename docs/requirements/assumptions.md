# Assumptions & Inferences

> **Source:** Reverse-engineered from codebase analysis (2025-10-08)

This document captures assumptions, inferences, and unknowns derived from analyzing the codebase. These represent our best understanding of the business context, technical decisions, and strategic direction based on what was implemented (or not implemented) in the code.

---

## 1. Business Model Assumptions

### 1.1 Revenue Model

**Inference:** Platform monetizes through shipping margins and optional tips.

**Evidence:**
- Requirements document mentions "postage rate spread" (`requirements.md`, line 62)
- No subscription or listing fees in database schema
- Optional tips mentioned (`requirements.md`, line 63)

**Assumptions:**
- Platform receives wholesale shipping rates from EasyPost/Shippo (~10-20% below retail)
- Platform charges buyers retail rate
- Margin kept as revenue (est. $0.50-$2.00 per shipment)
- Tips add 5-15% additional revenue (optional)

**Unknowns:**
- Exact margin percentage target
- Tip default amounts or suggestions
- Whether tips are pre-tax or post-tax
- Minimum order value (if any)

**Business Risk:**
- Margin may be insufficient to cover platform costs (hosting, support, refunds)
- Race to bottom on shipping costs reduces revenue
- High refund rate erodes margins

---

### 1.2 Target Audience

**Inference:** Platform targets mutual aid communities and socially-conscious users.

**Evidence:**
- Default tags: "Queer/Trans Aid", "Anti-Fascist", "Disability Support" (`supabase/migrations/20240101000000_initial_schema.sql`, lines 235-242)
- Requirements emphasize "mutual aid" (`requirements.md`, line 13)
- Privacy features (masked addresses, optional anonymity)

**Assumptions:**
- Primary users are young adults (18-35) in urban areas
- Users motivated by values, not profit
- Tech-savvy enough to use web app
- Comfortable with online payments

**Demographics (Assumed):**
- 60% women, 35% men, 5% non-binary
- 40% LGBTQ+
- 70% college-educated
- 50% earn <$50K/year
- 80% in cities >100K population

**Unknowns:**
- Geographic focus (US-only? International?)
- Age restrictions (18+? COPPA compliance for <13?)
- Language support (English-only? Spanish?)

---

### 1.3 Growth Strategy

**Inference:** Organic, word-of-mouth growth within communities.

**Evidence:**
- No marketing features in codebase (referrals, affiliate links)
- No paid advertising budget evident
- Social sharing not implemented (yet mentioned in Phase 3: `requirements.md`, line 140)

**Assumptions:**
- Launch with small pilot community (500-1000 users)
- Rely on trusted networks (queer spaces, activist groups)
- Reputation system builds trust organically
- Social proof (badges, verified users) drives adoption

**Unknowns:**
- Launch date or timeline
- Initial community partners
- Marketing budget (if any)
- Paid acquisition strategy

**Risks:**
- Slow growth without marketing investment
- Network effects slow to materialize
- Competitor launches first

---

### 1.4 Free-Only Model Enforcement

**Inference:** Items must always be free (no price field).

**Evidence:**
- No `price` or `cost` field in `items` table
- Requirements state "Always Free" (`requirements.md`, line 11)
- Business rule BR-001 documents this

**Assumptions:**
- Platform rejects any attempt to charge for items
- Users flagged for requesting money off-platform
- Reputation penalty for violating free-only rule

**Unknowns:**
- How to handle "suggested donations" or "contribution requested"
- How to prevent users coordinating payments via DM
- Enforcement mechanism (automated? manual review?)

**Edge Cases:**
- User lists "iPhone - $200 OBO" in description
- User asks buyer to Venmo for "shipping supplies"
- User lists counterfeit goods for "free"

---

## 2. Technical Architecture Inferences

### 2.1 Stack Selection Rationale

**Inference:** Stack optimized for speed, cost, and developer experience.

**Why Next.js:**
- Server-side rendering for SEO
- API routes eliminate need for separate backend
- Vercel deployment is zero-config
- TypeScript support built-in

**Why Supabase:**
- Faster than building custom auth
- PostgreSQL is robust and familiar
- Row-Level Security (RLS) is elegant solution for multi-tenancy
- Free tier generous for MVP

**Why Stripe:**
- Industry standard for payments
- PCI compliance handled
- Refunds API simplifies auto-refund logic
- Webhook infrastructure mature

**Why TailwindCSS:**
- Rapid prototyping
- Consistent design system
- No CSS-in-JS runtime cost
- Responsive design utilities

**Assumptions:**
- Team is small (1-3 developers)
- Speed to market > perfect architecture
- Serverless > traditional servers (lower ops burden)
- Buy vs. build for non-core features (auth, payments)

**Unknowns:**
- Team composition (frontend/backend/full-stack?)
- Development timeline (MVP in 3 months? 6 months?)
- Technical debt tolerance

---

### 2.2 Database Design Philosophy

**Inference:** Privacy-first, relational design with strong constraints.

**Design Principles:**
- Relational normalization (separate tables for users, items, shipments)
- Foreign keys with CASCADE for data integrity
- Enums via CHECK constraints (type-safe statuses)
- Timestamps on everything (audit trail)
- RLS policies enforce privacy (database-level security)

**Assumptions:**
- PostgreSQL scalability is sufficient (<1M users)
- Read/write patterns are balanced (no heavy analytics)
- Data normalization > denormalization (fewer bugs)
- Privacy is non-negotiable (design constraint)

**Unknowns:**
- Expected data volume (items/day, shipments/day)
- Query performance requirements (P95 latency)
- Analytics needs (reporting, dashboards)

**Tradeoffs:**
- RLS adds query overhead (~10-20ms per query)
- Normalization requires JOINs (more complex queries)
- No analytics-optimized schema (no OLAP)

---

### 2.3 Stateless Architecture

**Inference:** Application is designed to be horizontally scalable.

**Evidence:**
- No server-side session storage (Supabase handles sessions)
- API routes are stateless (no in-memory caching)
- No background jobs in-process (requires external queue)
- File uploads require external storage (R2, not local disk)

**Assumptions:**
- Vercel auto-scales serverless functions
- No single point of failure
- Database is bottleneck, not app servers
- Caching handled by CDN (Cloudflare, Vercel)

**Unknowns:**
- Connection pool size (Supabase pgBouncer config)
- Max concurrent users (load testing needed)
- Database replica strategy (read replicas?)

---

### 2.4 Missing Features Are Intentional MVP Scope

**Inference:** Many "planned" features are post-MVP.

**Implemented:**
- User auth (signup, signin, signout)
- Item browsing (list, filter by category)
- Basic search (title/description)
- Database schema (comprehensive)

**Not Implemented:**
- Item listing form
- Item detail page
- Shipping quotes
- Checkout flow
- Payment processing
- Label generation
- Email notifications
- Image uploads

**Assumptions:**
- MVP = "provable concept" (validate demand)
- Missing features are not blockers for alpha launch
- Beta users provide feedback before building more
- Iterative development (ship fast, iterate)

**Unknowns:**
- Definition of "done" for MVP
- Launch readiness criteria
- Beta user acquisition plan

---

## 3. User Behavior Assumptions

### 3.1 Seller Behavior

**Assumption:** Sellers are motivated by altruism, not profit.

**Behavioral Expectations:**
- Sellers list items they no longer need (decluttering)
- Sellers accept shipping burden as cost of giving
- Sellers respond quickly to claims (within 24 hours)
- Sellers ship within 5 days (or face refund)

**Unknowns:**
- Average time from listing to claim
- Percentage of sellers who abandon after claim
- Seller churn rate (inactive after 1 shipment?)

**Risks:**
- Sellers ghost after item claimed (refund burden)
- Sellers list junk items (low quality)
- Sellers game reputation system

---

### 3.2 Buyer Behavior

**Assumption:** Buyers are price-sensitive but willing to pay shipping.

**Behavioral Expectations:**
- Buyers browse casually (low intent)
- Buyers claim impulsively (low commitment)
- Buyers abandon if shipping > item value
- Buyers expect fast shipping (Amazon-like)

**Unknowns:**
- Browse-to-claim conversion rate (1%? 5%?)
- Claim-to-payment conversion rate (50%? 80%?)
- Average order value (shipping cost)
- Repeat buyer rate

**Risks:**
- Buyers claim then ghost (wasted seller time)
- Buyers abuse refund policy (claim then dispute)
- Buyers leave bad reviews for slow shipping

---

### 3.3 Trust & Safety Behavior

**Assumption:** Platform will face abuse, scams, and spam.

**Expected Abuse Patterns:**
- Sellers list prohibited items (weapons, meds)
- Buyers mass-claim items (resellers)
- Users coordinate off-platform payments (scams)
- Bots scrape listings (competitors)

**Mitigation Strategies (Inferred):**
- Reputation score (prevents serial scammers)
- Auto-refund (protects buyers)
- Rate limiting (prevents mass claiming)
- Flags table (user reporting)
- Admin moderation (manual review)

**Unknowns:**
- Flag response time (SLA for moderation)
- Ban criteria (3 strikes? Instant ban?)
- Appeals process (how to contest ban)

**Assumptions:**
- 1-5% of users will require moderation
- Automated content filtering insufficient (manual review needed)
- Community self-polices (flags = early warning)

---

### 3.4 Geographic Patterns

**Inference:** Platform is US-focused initially, with expansion potential.

**Evidence:**
- Default country is `'US'` (`addresses` table)
- EasyPost supports US carriers (USPS, UPS, FedEx)
- Shipping costs assume US domestic rates

**Assumptions:**
- 90%+ of users in United States
- Urban users (near carrier drop-off points)
- Shipping zones 1-8 (USPS domestic)

**Unknowns:**
- International shipping support (Canada? Mexico?)
- Cost of international shipping (prohibitive?)
- Customs/duties handling (not in scope?)

**Risks:**
- Rural users face limited carrier access
- High shipping costs for remote areas (Alaska, Hawaii)
- International expansion requires new carriers (DHL, etc.)

---

## 4. Gaps & Unknowns

### 4.1 Product Unknowns

**Item Listing:**
- Who can list items? (verified users only? anyone?)
- Item approval workflow? (auto-publish? manual review?)
- Item expiration? (auto-delist after 30 days?)
- Edit/delete restrictions? (after claim?)

**Claiming:**
- Claim limits? (max items per user? per day?)
- Claim holds? (reserved for 24 hours before payment?)
- Bundle claiming? (multi-item checkout?)

**Shipping:**
- Who prints label? (seller? buyer? platform mails label?)
- Label format? (PDF? QR code? both?)
- Packaging requirements? (seller provides? platform sells boxes?)
- Insurance? (optional? required? platform-provided?)

**Payments:**
- Payment methods? (cards only? PayPal? Apple Pay?)
- Currency? (USD only? multi-currency?)
- Refund timing? (instant? 5-7 days?)
- Disputes? (chargeback handling?)

**Reputation:**
- Reputation algorithm? (formula for scoring?)
- Reputation impact? (affects visibility? trust badge?)
- Reputation decay? (old transactions lose weight?)

---

### 4.2 Business Unknowns

**Legal:**
- Business entity? (LLC? C-corp? Nonprofit?)
- Terms of service? (liability, disclaimers?)
- Privacy policy? (GDPR, CCPA compliance?)
- Insurance? (platform liability, seller protection?)

**Operations:**
- Customer support? (email? chat? phone?)
- Support hours? (24/7? business hours?)
- Warehouse? (for returns, undeliverable items?)
- Staffing? (part-time? full-time? contractors?)

**Financials:**
- Funding? (bootstrapped? VC-backed? grants?)
- Burn rate? (monthly costs?)
- Profitability timeline? (breakeven in 12 months? 24?)
- Unit economics? (revenue per shipment, cost per acquisition)

---

### 4.3 Technical Unknowns

**Performance:**
- Load testing results? (max throughput?)
- Database query performance? (slow queries?)
- Image optimization? (CDN cache hit rate?)
- Search latency? (full-text search P95?)

**Security:**
- Penetration testing? (vulnerabilities found?)
- Dependency audits? (critical CVEs?)
- Rate limiting thresholds? (API abuse prevention?)
- DDoS protection? (Cloudflare enabled?)

**Monitoring:**
- Error rate? (baseline acceptable rate?)
- Uptime SLA? (99.9%? 99.99%?)
- Alert thresholds? (when to page on-call?)
- Incident response plan? (runbooks?)

---

## 5. Strategic Inferences

### 5.1 Competitive Positioning

**Inference:** Platform positions as "Craigslist Free Section + Venmo for Shipping."

**Differentiation:**
- Free-only model (vs. Craigslist's mixed free/paid)
- Platform-managed shipping (vs. Craigslist's in-person pickup)
- Trust/safety features (vs. Craigslist's minimal moderation)
- Community focus (vs. Craigslist's generic classifieds)

**Competitors:**
- **Buy Nothing Project:** Hyperlocal, Facebook-based, no shipping
- **Freecycle:** Email-based, clunky UX, local pickup only
- **Craigslist Free:** Scam-prone, no trust system, local only
- **OfferUp Free:** Mobile-first, limited shipping, not free-only
- **Nextdoor Free & For Sale:** Hyperlocal, not free-focused

**Competitive Advantages:**
- Shipping enables national reach (vs. local-only)
- Reputation system builds trust (vs. anonymous)
- Mobile-friendly (vs. Craigslist's desktop UX)
- Community-aligned (vs. generic platforms)

**Competitive Risks:**
- Network effects favor incumbents (Craigslist, Nextdoor)
- Shipping costs deter users (free local pickup preferred)
- Platform fees (shipping margin) reduce appeal vs. true "free"

---

### 5.2 Growth Hypotheses

**Hypothesis 1:** Mutual aid communities will drive adoption.

**Validation:**
- Tags include "Queer/Trans Aid", "Anti-Fascist"
- Requirements mention "cause-based discovery" (`requirements.md`, line 13)

**Risks:**
- Niche communities are small (limited TAM)
- Activist communities may distrust VC-backed platforms
- Platform needs critical mass for network effects

---

**Hypothesis 2:** Students are a key demographic.

**Validation:**
- "Student Needs" is first default tag
- College students move frequently (need to declutter)
- Students are price-sensitive (shipping-only appeals)

**Assumptions:**
- College campuses are growth hubs
- Student orgs promote platform (word-of-mouth)
- Academic calendar drives seasonal spikes (May/August moving)

---

**Hypothesis 3:** Reputation system replaces traditional trust signals.

**Validation:**
- Reputation score prominently displayed
- Requirements mention "reputation badges" (Phase 3)
- Default score of 100 (no negative starting point)

**Assumptions:**
- Users trust high-reputation sellers
- Reputation is hard to fake (anti-gaming measures)
- Bad actors are banned before damaging many users

**Risks:**
- Reputation inflation (everyone has 100 score)
- Gaming via fake transactions
- New users disadvantaged (low score = low visibility)

---

### 5.3 Monetization Roadmap

**Phase 1 (Current):** Shipping margins only.

**Phase 2 (Planned):** Tips + sponsored shipping.

**Evidence:**
- Requirements mention "optional tips" (`requirements.md`, line 63)
- "Sponsored shipping pools" (line 64) for nonprofits/brands

**Assumptions:**
- Tips add 10-20% revenue lift
- Sponsored shipping attracts corporate partners (e.g., Patagonia funds environmental items)
- Platform remains "free to use" (no listing fees)

**Phase 3 (Future):** Premium features?

**Speculation:**
- Verified accounts ($5/month for badge)
- Featured listings ($1 per boost)
- Analytics for power users (dashboard)

**Unknowns:**
- Willingness to pay for premium features
- Impact on free/mutual-aid mission
- Risk of alienating community

---

## 6. Validation Needed

### 6.1 Business Validation

**Questions for Stakeholders:**
1. What is the target launch date?
2. What is the minimum viable transaction volume (shipments/month)?
3. What is the unit economic target (profit per shipment)?
4. Who is the primary target demographic?
5. What is the customer acquisition strategy?
6. What is the acceptable refund rate?
7. What is the plan for customer support?

### 6.2 Technical Validation

**Questions for Engineering Team:**
1. What is the database migration strategy (zero-downtime?)
2. What is the disaster recovery plan (RTO/RPO)?
3. What is the monitoring/alerting strategy?
4. What is the load testing plan (max users)?
5. What is the security audit plan (pentesting?)
6. What is the code review process?
7. What is the deployment pipeline (CI/CD)?

### 6.3 User Research Validation

**Questions for User Research:**
1. Who are the target users (personas)?
2. What is their primary motivation (declutter? altruism? community?)?
3. What is their willingness to pay for shipping?
4. What is their tolerance for shipping delays?
5. What are their trust/safety concerns?
6. What features are must-haves vs. nice-to-haves?

---

## 7. Assumptions Summary

### High-Confidence Assumptions

These are strongly supported by code and requirements:

1. **Items are always free** - No price field exists
2. **Platform manages all payments** - Stripe integration, no peer-to-peer
3. **Privacy is critical** - Masked addresses, RLS policies
4. **US-focused initially** - Default country, USPS/UPS carriers
5. **Mutual aid is core mission** - Tags, community focus
6. **Reputation builds trust** - Reputation score, badges
7. **MVP is intentionally incomplete** - Many features planned but not implemented

### Medium-Confidence Assumptions

These are inferred from context but not explicit:

1. **Shipping margin is primary revenue** - Requirements mention "rate spread"
2. **Target users are young, urban, socially-conscious** - Tag choices, feature set
3. **Organic growth strategy** - No marketing features implemented
4. **Students are key demographic** - "Student Needs" first tag
5. **Platform will face abuse** - Flags table, moderation features
6. **Growth is slow then viral** - Network effects, community-driven

### Low-Confidence Assumptions

These are speculation based on minimal evidence:

1. **Launch within 6 months** - No timeline in code
2. **Team is 1-3 developers** - Inferred from stack choices
3. **Bootstrapped or grant-funded** - No VC signals in code
4. **Nonprofit or B-corp structure** - Mission-driven features
5. **International expansion planned** - Phase 3 mention of mobile app suggests scale

---

## 8. Recommendations for Validation

### Immediate Actions

1. **Conduct stakeholder interviews** to validate business assumptions
2. **Run user research** to validate target demographic and needs
3. **Perform competitive analysis** to validate positioning
4. **Build financial model** to validate unit economics
5. **Create product roadmap** to prioritize features

### Documentation Needed

1. **Product requirements document (PRD)** - Detailed feature specs
2. **Go-to-market strategy** - Launch plan, marketing, partnerships
3. **Business plan** - Financials, growth projections, fundraising
4. **Technical architecture document** - System design, scaling plan
5. **Operational runbook** - Support processes, incident response

### Risks to De-Risk

1. **Shipping costs too high** - Test willingness to pay for various item types
2. **Insufficient liquidity** - Cold-start problem (no items or no buyers)
3. **Abuse/scams** - Pilot with trusted community before public launch
4. **Margins too thin** - Validate profitability at scale
5. **Regulatory issues** - Legal review of terms, privacy policy, insurance

---

## Conclusion

This document captures what we **think** based on the code, but much remains unknown. The codebase provides a strong foundation for a mutual aid marketplace, but many critical business and product decisions are not evident in the implementation.

**Next Steps:**
1. Validate assumptions with stakeholders
2. Fill knowledge gaps through research
3. Document decisions in ADRs (Architecture Decision Records)
4. Update requirements based on findings

**Living Document:**
This assumptions document should be updated as we:
- Interview stakeholders
- Conduct user research
- Build new features
- Learn from data (analytics, metrics)
- Iterate on product-market fit
