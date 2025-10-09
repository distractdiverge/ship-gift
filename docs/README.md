# ShipGift Documentation

> **Documentation created:** 2025-10-08 via reverse-engineering by Claude Code
> **Codebase version analyzed:** As of 2025-10-08
> **Status:** Early MVP development

Welcome to the ShipGift documentation! This directory contains comprehensive documentation reverse-engineered from the codebase.

## 📚 Documentation Structure

```
docs/
├── README.md                          # This file - documentation overview
├── architecture/                      # System design and architecture
│   ├── README.md                      # Architecture overview
│   ├── system-context.md              # System context diagram (TODO)
│   ├── container-diagram.md           # Container architecture (TODO)
│   ├── component-diagrams/            # Component-level diagrams
│   │   ├── api-service.md            # (TODO)
│   │   ├── auth-service.md           # (TODO)
│   │   └── frontend.md               # (TODO)
│   └── diagrams/                      # Mermaid diagram source files
│       └── sequences/                 # Sequence diagrams
│           ├── user-auth.mmd         # ✅ User authentication flow
│           └── checkout-flow.mmd     # ⚠️ Checkout flow (not implemented)
├── requirements/                      # Product requirements
│   ├── README.md                      # Requirements overview
│   ├── user-stories.md                # ✅ Functional requirements (19 stories)
│   ├── business-rules.md              # ✅ Business logic (15 rules)
│   ├── api-contracts.md               # ✅ API specifications (4 endpoints + 15 planned)
│   ├── data-model.md                  # ✅ Database entities (10 tables)
│   ├── non-functional-requirements.md # ✅ Quality attributes
│   ├── integrations.md                # ✅ External services (9 integrations)
│   └── assumptions.md                 # ✅ Business context inferences
├── decisions/                         # Architectural Decision Records (ADRs)
│   └── ADR-001-architecture-reconstruction.md  # ✅ This reverse-engineering effort
└── onboarding/                        # Developer resources
    └── developer-guide.md             # ✅ Setup and development guide
```

## 🚀 Quick Start

**New to the project?**
1. Start with [Developer Guide](./onboarding/developer-guide.md) - Get set up
2. Read [Architecture Overview](./architecture/README.md) - Understand system design
3. Review [User Stories](./requirements/user-stories.md) - Know what we're building

**Looking for specific information?**
- **How does auth work?** → [User Auth Sequence Diagram](./architecture/diagrams/sequences/user-auth.mmd)
- **What's the database schema?** → [Data Model](./requirements/data-model.md)
- **What APIs exist?** → [API Contracts](./requirements/api-contracts.md)
- **What needs to be built?** → [User Stories](./requirements/user-stories.md) (look for ⚠️ NOT IMPLEMENTED)
- **What are the business rules?** → [Business Rules](./requirements/business-rules.md)

## 📖 Documentation Guides

### For Developers

**First Time Setup:**
1. [Developer Guide](./onboarding/developer-guide.md) - Installation and setup
2. [Architecture README](./architecture/README.md) - System overview
3. [Task List](../TASKS.md) - What needs to be done

**Understanding the Codebase:**
1. [Codebase Analysis](../CODEBASE_ANALYSIS.md) - Detailed technical analysis
2. [Data Model](./requirements/data-model.md) - Database structure
3. [API Contracts](./requirements/api-contracts.md) - Endpoint specifications

**Making Changes:**
1. [Business Rules](./requirements/business-rules.md) - Don't break these!
2. [User Stories](./requirements/user-stories.md) - Feature requirements
3. [ADR-001](./decisions/ADR-001-architecture-reconstruction.md) - Architectural context

### For Product/Business

**Understanding the Product:**
1. [Requirements Overview](./requirements/README.md)
2. [User Stories](./requirements/user-stories.md) - What users can do
3. [Business Rules](./requirements/business-rules.md) - How the business works
4. [Assumptions](./requirements/assumptions.md) - Business model inferences

**Planning Features:**
1. [User Stories](./requirements/user-stories.md) - See what's implemented vs. planned
2. [Task List](../TASKS.md) - Prioritized work items
3. [Non-Functional Requirements](./requirements/non-functional-requirements.md) - Quality attributes

### For Architects

**System Design:**
1. [Architecture README](./architecture/README.md) - Complete architecture overview
2. [ADR-001](./decisions/ADR-001-architecture-reconstruction.md) - Key decisions
3. [Integrations](./requirements/integrations.md) - External dependencies

**Technical Deep Dive:**
1. [Codebase Analysis](../CODEBASE_ANALYSIS.md) - 900+ line analysis
2. [Data Model](./requirements/data-model.md) - Database design
3. [Non-Functional Requirements](./requirements/non-functional-requirements.md) - Performance, security, etc.

## 🎯 Project Overview

### What is ShipGift?

ShipGift is a **free online marketplace** where items are given away at no cost. Recipients only pay for shipping. The platform focuses on **mutual aid** and **community support**.

**Key Principles:**
- Items are **always free** (no selling)
- Users **only pay for shipping**
- Platform **manages all payments** (trust & safety)
- Focus on **vulnerable communities** (mutual aid)

### Current Status

**✅ Implemented (37% of features):**
- User authentication (signup, signin, signout)
- Browse items with pagination
- Basic search and category filtering
- Reputation display
- Database schema with RLS policies

**⚠️ Partially Implemented (16%):**
- Profile management (no UI)
- Category filtering (API only)
- Masked addresses (schema only)

**❌ Not Implemented (47%):**
- Item listing form
- Item detail pages
- Claim & checkout flow
- Stripe payment integration
- Shipping label generation
- Dashboard pages
- Email/SMS notifications
- Full-text search

**Critical for MVP:**
1. Item listing form (`/list`)
2. Item detail page (`/items/[id]`)
3. Shipping API integration (EasyPost/Shippo)
4. Stripe checkout flow
5. Shipping label generation

### Technology Stack

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, TailwindCSS
- **Backend:** Next.js API Routes (serverless)
- **Database:** PostgreSQL via Supabase
- **Auth:** Supabase Auth (JWT-based)
- **Payments:** Stripe (configured, not integrated)
- **Shipping:** EasyPost/Shippo (planned)
- **Storage:** Cloudflare R2 (planned)
- **Search:** Meilisearch (planned)
- **Hosting:** Vercel

## 📊 Documentation Stats

**Total Documentation:** ~200KB across 20+ files

| Category | Files | Status | Coverage |
|----------|-------|--------|----------|
| Requirements | 8 files | ✅ Complete | 100% |
| Architecture | 3 files | ⚠️ Partial | 40% |
| Decisions | 1 ADR | ✅ Complete | N/A |
| Onboarding | 1 guide | ✅ Complete | 100% |
| Root Docs | 4 files | ✅ Complete | 100% |

**Line Counts:**
- User Stories: ~400 lines (19 stories)
- Business Rules: ~350 lines (15 rules)
- API Contracts: ~450 lines (4 implemented, 15 planned)
- Data Model: ~1000 lines (10 entities)
- Non-Functional Requirements: ~1200 lines
- Integrations: ~1200 lines (9 services)
- Assumptions: ~600 lines
- Architecture README: ~800 lines
- Developer Guide: ~600 lines

## 🔍 Key Findings

### Architectural Strengths ✅
1. Modern stack (Next.js 14, TypeScript, Supabase)
2. Type-safe database queries
3. Row Level Security (RLS) for authorization
4. Serverless architecture (scalable)
5. Good component organization

### Critical Issues 🚨
1. **Next.js 14.1.0 has 11 critical CVEs** - Must upgrade
2. **0% test coverage** - Tests exist but not passing
3. **No .gitignore** - Now created
4. **No rate limiting** - Vulnerable to abuse
5. **Service role key misuse** - Security issue

### Technical Debt ⚠️
1. No separation of concerns (no service layer)
2. Weak error handling
3. Missing authentication middleware
4. No input validation library
5. Many features designed but not implemented

### Missing Infrastructure
- Queue system for background jobs
- Scheduled job runner (cron)
- Error tracking (Sentry)
- Monitoring/alerting
- CDN for images
- Email service integration

## 📝 How This Documentation Was Created

This documentation was **reverse-engineered** from the codebase on 2025-10-08 through:

1. **Code Structure Analysis** - File organization, naming patterns, framework identification
2. **Database Schema Analysis** - SQL migrations, entity relationships, RLS policies
3. **API Endpoint Discovery** - Route handlers, request/response patterns
4. **Integration Point Identification** - External service dependencies
5. **Security Pattern Analysis** - Authentication, authorization, RLS

**Methodology documented in:** [ADR-001](./decisions/ADR-001-architecture-reconstruction.md)

**Limitations:**
- Based on code only (no access to original specs)
- Business context is inferred
- User behavior assumptions need validation
- Some architectural decisions may be misinterpreted

**Validation Needed:**
- [ ] Review with original stakeholders
- [ ] Confirm business requirements
- [ ] Validate technical assumptions
- [ ] Update with missing context

## 🔄 Keeping Documentation Updated

### When to Update Documentation

**Always update when:**
- Adding new features → Update [User Stories](./requirements/user-stories.md)
- Changing API → Update [API Contracts](./requirements/api-contracts.md)
- Modifying database → Update [Data Model](./requirements/data-model.md)
- Making architectural decisions → Create new ADR

**Guidelines:**
1. Update docs in the same PR as code changes
2. Keep code and docs in sync
3. Use clear commit messages
4. Reference documentation in code reviews

### Documentation Maintainers

- **Requirements:** Product/Engineering collaboration
- **Architecture:** Technical leads
- **ADRs:** Whoever makes the decision
- **Developer Guide:** Engineering team

## 🎓 Learning Resources

### Internal Resources
- [Original Requirements](../requirements.md) - Initial project spec
- [Task List](../TASKS.md) - What needs to be done
- [Codebase Analysis](../CODEBASE_ANALYSIS.md) - Deep technical dive

### External Resources
- [Next.js Docs](https://nextjs.org/docs) - Framework documentation
- [Supabase Docs](https://supabase.com/docs) - Database & auth
- [Tailwind Docs](https://tailwindcss.com/docs) - Styling
- [TypeScript Docs](https://www.typescriptlang.org/docs) - Language

## 🤝 Contributing to Documentation

### Proposing Changes

1. **Small fixes:** Submit PR directly
2. **New sections:** Discuss with team first
3. **Major restructuring:** Create ADR proposal

### Documentation Standards

- Use **Markdown** for all docs
- Use **Mermaid** for diagrams
- Include **code examples** where helpful
- Reference **specific files and line numbers**
- Mark **missing features** with ⚠️ or ❌
- Keep **consistent formatting**

### File Naming

- Use kebab-case: `user-stories.md`
- Date ADRs: `ADR-001-title.md`
- Sequence diagrams: `feature-name.mmd`

## 📮 Feedback

Found an error? Something unclear? Missing information?

- Create an issue on GitHub
- Submit a PR with corrections
- Ask in team chat

---

**Last updated:** 2025-10-08
**Maintained by:** Development Team
**Generated by:** Claude Code (AI Assistant)
