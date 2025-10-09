# ADR-001: Architecture Reconstruction and Documentation

**Date:** 2025-10-08
**Status:** Accepted
**Author:** Claude Code (AI Assistant)
**Context:** Reverse-engineering existing codebase

## Context

The ShipGift codebase was analyzed without access to original design documents, architectural decision records, or product requirements. This ADR documents the reverse-engineering process and the architectural understanding derived from code analysis.

## Decision

We have **reverse-engineered and documented** the existing architecture through systematic codebase analysis, creating comprehensive documentation that captures:

1. **Requirements** - Functional and non-functional requirements extracted from code
2. **Architecture** - System design, patterns, and technical decisions
3. **Decisions** - This ADR and future architectural decisions

This documentation represents the **actual implementation** as of 2025-10-08, not the original design intent.

## Analysis Methodology

### 1. Code Structure Analysis
- Examined file organization and naming patterns
- Identified framework (Next.js 14 App Router)
- Mapped routing structure
- Analyzed component hierarchy

### 2. Database Schema Analysis
- Reviewed SQL migration files
- Extracted entity relationships
- Documented constraints and policies
- Identified business rules from schema design

### 3. API Endpoint Discovery
- Catalogued all route handlers
- Documented request/response contracts
- Identified missing but expected endpoints
- Analyzed error handling patterns

### 4. Integration Point Identification
- Discovered external service dependencies
- Documented configured vs. implemented integrations
- Identified missing infrastructure

### 5. Security and Authorization Patterns
- Analyzed RLS policies
- Documented authentication flow
- Identified security gaps

## Architecture Decision Summary

Based on reverse-engineering, the following architectural decisions were **observed** (not chosen by us):

### 1. Full-Stack Next.js Architecture

**Decision:** Use Next.js 14 with App Router for both frontend and backend.

**Rationale (Inferred):**
- Rapid development for MVP
- Reduced complexity (no separate backend service)
- Type-safe client-server integration
- Vercel deployment optimization

**Trade-offs:**
- ✅ Fast time-to-market
- ✅ Simplified deployment
- ❌ Tight coupling to Next.js
- ❌ Limited microservice migration path

### 2. Supabase as Backend-as-a-Service

**Decision:** Use Supabase for database, authentication, and Row Level Security.

**Rationale (Inferred):**
- Built-in auth reduces development time
- PostgreSQL with modern features
- RLS policies for security-by-default
- Type generation for TypeScript

**Trade-offs:**
- ✅ Fast MVP development
- ✅ Database-level security (RLS)
- ❌ Vendor lock-in to Supabase
- ❌ Migration complexity if changing providers

### 3. React Context for State Management

**Decision:** Use React Context API instead of Redux, Zustand, or similar.

**Rationale (Inferred):**
- Simple auth state needs
- Avoid library overhead
- Built-in to React
- Good enough for MVP

**Trade-offs:**
- ✅ No additional dependencies
- ✅ Simple to understand
- ❌ May not scale for complex state
- ❌ No time-travel debugging
- ❌ No devtools

### 4. Row Level Security (RLS) for Authorization

**Decision:** Enforce authorization at the database level via RLS policies.

**Rationale (Inferred):**
- Security cannot be bypassed by application bugs
- Reduces authorization logic in code
- PostgreSQL native feature
- Natural fit with Supabase

**Trade-offs:**
- ✅ Strong security guarantees
- ✅ Centralized authorization logic
- ❌ Debugging RLS policies is harder
- ❌ Performance overhead on queries

### 5. No Service Layer / Repository Pattern

**Decision (by omission):** Business logic directly in API route handlers.

**Rationale (Inferred):**
- Faster initial development
- Fewer abstractions for small codebase
- Team may be solo developer

**Trade-offs:**
- ✅ Simpler file structure
- ✅ Fewer abstractions to learn
- ❌ Difficult to test in isolation
- ❌ Logic duplication likely
- ❌ Tight coupling to Supabase
- ❌ Hard to refactor later

**Recommendation:** Refactor to service layer as codebase grows.

### 6. Serverless Functions for APIs

**Decision:** Use Next.js API Routes (serverless functions) instead of long-running server.

**Rationale (Inferred):**
- Vercel platform natural fit
- Auto-scaling
- Pay-per-use cost model
- Stateless architecture

**Trade-offs:**
- ✅ Auto-scaling
- ✅ No server management
- ❌ Cold start latency
- ❌ Connection pool limits
- ❌ Difficult to run long background jobs

### 7. Platform Manages All Payments

**Decision:** All financial transactions go through the platform (Stripe).

**Rationale:**
- Trust & safety (prevent scams)
- Enable automatic refunds
- Control shipping label generation
- Earn margin on shipping

**This is a BUSINESS decision, not just technical.**

### 8. Free Items Only

**Decision:** No price field in database schema.

**Rationale:**
- Core to mutual aid mission
- Structural enforcement (cannot add prices)
- Simplifies transaction flow

**This is a BUSINESS decision enforced structurally.**

## Architectural Concerns Discovered

### 🚨 Critical Issues

1. **Next.js Security Vulnerabilities**
   - Version 14.1.0 has 11 critical CVEs
   - **Action Required:** Upgrade to >=14.2.33

2. **Zero Test Coverage**
   - Tests exist but not running (0% coverage)
   - **Action Required:** Fix test setup

3. **No Rate Limiting**
   - Vulnerable to abuse and brute force
   - **Action Required:** Add rate limiting middleware

4. **Service Role Key Misuse**
   - Using service role key in API routes bypasses RLS
   - **Action Required:** Use anon key with proper RLS

### ⚠️ Technical Debt

1. **No Separation of Concerns**
   - Business logic in route handlers
   - Recommendation: Add service layer

2. **Missing Infrastructure**
   - No queue system for async jobs
   - No scheduled job runner
   - No background workers

3. **Weak Error Handling**
   - Generic error messages
   - No structured logging
   - No error tracking (Sentry)

4. **Incomplete Features**
   - Many features designed but not implemented
   - Core transaction flow missing
   - Dashboard pages missing

## Documentation Created

As a result of this reverse-engineering effort, we created:

### Architecture Documentation
- `docs/architecture/README.md` - System overview and diagrams
- `docs/architecture/system-context.md` - System context diagram
- `docs/architecture/container-diagram.md` - Container architecture

### Requirements Documentation
- `docs/requirements/README.md` - Requirements overview
- `docs/requirements/user-stories.md` - Functional requirements
- `docs/requirements/business-rules.md` - Business logic
- `docs/requirements/api-contracts.md` - API specifications
- `docs/requirements/data-model.md` - Database entities
- `docs/requirements/non-functional-requirements.md` - Quality attributes
- `docs/requirements/integrations.md` - External services
- `docs/requirements/assumptions.md` - Inferred business context

### Decision Records
- `docs/decisions/ADR-001-architecture-reconstruction.md` - This document

### Onboarding
- `docs/onboarding/developer-guide.md` - Setup and development guide

### Additional Artifacts
- `CODEBASE_ANALYSIS.md` - Detailed technical analysis
- `TASKS.md` - Implementation task list
- `.gitignore` - Critical security file (was missing)
- `.env.local.example` - Environment variable template

## Validation Needed

This documentation was created through **code analysis only**. It should be validated with:

1. **Original Stakeholders**
   - Confirm business requirements
   - Validate feature priorities
   - Clarify unresolved assumptions

2. **Technical Team**
   - Review architectural decisions
   - Confirm inferred rationale
   - Update with missing context

3. **Product Documentation**
   - Compare with any existing specs
   - Reconcile differences
   - Update based on actual intent

## Consequences

### Positive

1. **Documented Knowledge**
   - Architecture is now documented
   - New developers can onboard faster
   - Decisions are explicit

2. **Identified Gaps**
   - Security issues surfaced
   - Missing features catalogued
   - Technical debt visible

3. **Foundation for Planning**
   - Clear picture of current state
   - Roadmap can be prioritized
   - Risk areas identified

### Negative

1. **Documentation May Be Incomplete**
   - Based solely on code analysis
   - Missing business context
   - May misinterpret intent

2. **Assumptions May Be Wrong**
   - Inferred rationale may not match reality
   - Business model assumptions need validation
   - User behavior assumptions untested

3. **Overhead to Maintain**
   - Documentation must be kept up-to-date
   - Requires discipline to update with code changes

## Future ADRs

Additional ADRs should be created for:

1. **ADR-002:** Decision on shipping API provider (EasyPost vs. Shippo)
2. **ADR-003:** Decision on search engine (Meilisearch vs. Typesense)
3. **ADR-004:** Refactoring to service layer pattern
4. **ADR-005:** Rate limiting strategy
5. **ADR-006:** Error handling and logging approach
6. **ADR-007:** Queue system selection for background jobs
7. **ADR-008:** Monitoring and observability strategy
8. **ADR-009:** Mobile app technology decision (Expo vs. native)
9. **ADR-010:** Internationalization approach (if expanding beyond US)

## References

- [Architecture Documentation](../architecture/README.md)
- [Requirements Documentation](../requirements/README.md)
- [Original Requirements](../../requirements.md)
- [Codebase Analysis](../../CODEBASE_ANALYSIS.md)
- [Task List](../../TASKS.md)

---

**Note:** This ADR documents the reverse-engineering effort itself, not an architectural decision made during initial development. Future ADRs should document actual design decisions as they are made going forward.
