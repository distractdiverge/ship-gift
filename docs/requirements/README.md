# Requirements Documentation

> **Note**: This documentation was reverse-engineered from the codebase on **2025-10-08** by **Claude Code**.
> It represents the **actual** implementation discovered in the code, not necessarily the original design intent.

## Overview

ShipGift is a free online marketplace where items are given away at no cost. Recipients only pay for shipping. The platform focuses on mutual aid and community support, with built-in trust and safety features.

**Status:** ⚠️ MVP in early development - many features designed but not implemented

## Documentation Structure

This directory contains the functional and non-functional requirements reverse-engineered from the codebase:

- **[user-stories.md](./user-stories.md)** - Functional requirements as user stories with acceptance criteria
- **[business-rules.md](./business-rules.md)** - Business logic and constraints enforced by the system
- **[api-contracts.md](./api-contracts.md)** - API endpoint specifications and contracts
- **[data-model.md](./data-model.md)** - Database entities, relationships, and validation rules
- **[non-functional-requirements.md](./non-functional-requirements.md)** - Performance, security, reliability, scalability
- **[integrations.md](./integrations.md)** - External system integrations
- **[assumptions.md](./assumptions.md)** - Business context and inferences from code

## Key Findings

### Implemented Features ✅
- User authentication (signup, signin, signout)
- Item browsing with pagination
- Basic search (title/description)
- Category filtering
- Reputation display
- Comprehensive database schema with RLS

### Missing Features ❌
- Item listing form
- Item detail pages
- Claim/checkout flow
- Stripe payment integration
- Shipping label generation
- Dashboard pages
- Email/phone verification
- Search with Meilisearch/Typesense
- Image upload to Cloudflare R2

### Core Business Rules
1. **Items are always free** - Users only pay shipping
2. **Platform manages all payments** - No direct peer-to-peer transactions
3. **Automatic refunds** - If seller doesn't ship within N days
4. **Reputation-based trust** - Users build reputation through successful transactions
5. **Privacy-first** - Masked addresses, optional anonymity

## Next Steps

To complete the MVP, the following features need implementation:

1. **Critical Path:**
   - Item listing form (`/list`)
   - Item detail page (`/items/[id]`)
   - Shipping quote API integration
   - Stripe checkout flow
   - Shipping label generation

2. **User Management:**
   - Email verification
   - Dashboard pages
   - Profile editing

3. **Trust & Safety:**
   - Admin moderation queue
   - Automated refund job
   - Content reporting UI

See [TASKS.md](../../TASKS.md) in the root directory for detailed implementation tasks.

## Source Files

The requirements were extracted from analyzing:
- Database migrations: `supabase/migrations/`
- API routes: `src/app/api/`
- React components: `src/components/`
- Type definitions: `src/types/supabase.ts`
- Configuration: `package.json`, `next.config.js`
- Original requirements: `requirements.md` (root directory)

## Validation

These requirements should be validated with:
- [ ] Product owner / stakeholders
- [ ] Original design documents (if available)
- [ ] Business goals and metrics
- [ ] User research findings

## Related Documentation

- [Architecture Overview](../architecture/README.md)
- [System Context Diagram](../architecture/system-context.md)
- [Developer Guide](../onboarding/developer-guide.md)
- [ADR-001: Architecture Reconstruction](../decisions/ADR-001-architecture-reconstruction.md)
