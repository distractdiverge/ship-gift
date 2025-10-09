# Developer Guide

> **Last Updated:** 2025-10-08

Welcome to the ShipGift development team! This guide will help you get started with the codebase.

## Table of Contents

1. [Getting Started](#getting-started)
2. [Project Structure](#project-structure)
3. [Development Workflow](#development-workflow)
4. [Code Conventions](#code-conventions)
5. [Testing](#testing)
6. [Common Tasks](#common-tasks)
7. [Troubleshooting](#troubleshooting)
8. [Resources](#resources)

## Getting Started

### Prerequisites

Ensure you have the following installed:
- **Node.js** 18+ ([Download](https://nodejs.org/))
- **npm** (comes with Node.js)
- **Git** ([Download](https://git-scm.com/))
- **Supabase CLI** (optional, for local database)

### Initial Setup

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd ship-gift
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp .env.local.example .env.local
   ```

   Edit `.env.local` and fill in your credentials:
   - Supabase URL and keys (get from [supabase.com](https://supabase.com))
   - Stripe keys (get from [stripe.com](https://stripe.com))
   - Other API keys as needed

4. **Run database migrations:**
   ```bash
   # If using Supabase CLI locally:
   supabase start
   supabase db push

   # Or link to cloud database:
   supabase link --project-ref your-project-ref
   supabase db push
   ```

5. **Generate TypeScript types:**
   ```bash
   npm run db:generate
   ```

6. **Start the development server:**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Verify Setup

- ✅ Homepage loads without errors
- ✅ Browse page shows (even if empty)
- ✅ No console errors in browser
- ✅ Can sign up (if Supabase configured)

## Project Structure

```
ship-gift/
├── docs/                     # Documentation
│   ├── architecture/         # System design
│   ├── requirements/         # Product requirements
│   ├── decisions/            # ADRs
│   └── onboarding/           # This guide
├── public/                   # Static assets
├── src/
│   ├── app/                  # Next.js App Router
│   │   ├── api/              # API routes
│   │   │   ├── auth/         # Authentication endpoints
│   │   │   └── items/        # Item endpoints
│   │   ├── browse/           # Browse page
│   │   ├── layout.tsx        # Root layout
│   │   ├── page.tsx          # Homepage
│   │   └── globals.css       # Global styles
│   ├── components/           # React components
│   │   ├── layout/           # Layout components (Header, Footer)
│   │   ├── providers/        # Context providers
│   │   └── ui/               # UI components (Button, Card, etc.)
│   ├── lib/                  # Utility functions
│   │   ├── supabase.ts       # Supabase client
│   │   └── utils.ts          # Helper functions
│   └── types/                # TypeScript types
│       └── supabase.ts       # Database types (auto-generated)
├── supabase/                 # Supabase configuration
│   └── migrations/           # Database migrations
├── .env.local                # Environment variables (DO NOT COMMIT)
├── .env.local.example        # Environment variable template
├── .gitignore                # Files to ignore in Git
├── jest.config.js            # Jest configuration
├── jest.setup.js             # Jest setup
├── next.config.js            # Next.js configuration
├── package.json              # Dependencies
├── tailwind.config.ts        # Tailwind configuration
├── tsconfig.json             # TypeScript configuration
├── CODEBASE_ANALYSIS.md      # Technical analysis
├── TASKS.md                  # Task list
├── README.md                 # Project README
└── requirements.md           # Original requirements
```

### Key Files to Know

- **`src/app/page.tsx`** - Homepage (landing page)
- **`src/app/browse/page.tsx`** - Browse items page
- **`src/app/api/items/route.ts`** - Items API endpoint
- **`src/components/layout/Header.tsx`** - Main navigation
- **`src/components/providers/AuthProvider.tsx`** - Auth state management
- **`src/lib/supabase.ts`** - Supabase client configuration
- **`supabase/migrations/20240101000000_initial_schema.sql`** - Database schema

## Development Workflow

### Daily Workflow

1. **Pull latest changes:**
   ```bash
   git pull origin main
   ```

2. **Create a feature branch:**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make changes and test:**
   ```bash
   npm run dev        # Development server
   npm run test       # Run tests
   npm run lint       # Check code style
   npm run type-check # TypeScript checks
   ```

4. **Commit your changes:**
   ```bash
   git add .
   git commit -m "feat: add feature description"
   ```

5. **Push and create PR:**
   ```bash
   git push origin feature/your-feature-name
   ```
   Then create a Pull Request on GitHub.

### Commit Message Convention

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>: <description>

[optional body]
[optional footer]
```

**Types:**
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `style:` Code style changes (formatting)
- `refactor:` Code refactoring
- `test:` Adding or updating tests
- `chore:` Maintenance tasks

**Examples:**
```bash
feat: add item listing form
fix: resolve authentication bug in header
docs: update API documentation
refactor: extract item service from route handler
test: add unit tests for Button component
```

## Code Conventions

### TypeScript

**Use explicit types:**
```typescript
// ✅ Good
const userId: string = user.id
const items: Item[] = await fetchItems()

// ❌ Avoid
const userId = user.id  // Type inferred but not explicit
const items = await fetchItems()
```

**Use interfaces for object shapes:**
```typescript
// ✅ Good
interface ItemCardProps {
  item: Item
  onClaim: (id: string) => void
}

// ❌ Avoid inline types
const ItemCard = (props: { item: Item; onClaim: (id: string) => void }) => {
```

### React Components

**Use functional components:**
```typescript
// ✅ Good
export function ItemCard({ item }: ItemCardProps) {
  return <div>...</div>
}

// ❌ Avoid class components
class ItemCard extends React.Component { }
```

**Use 'use client' directive when needed:**
```typescript
// For components that need interactivity
'use client'

import { useState } from 'react'

export function InteractiveButton() {
  const [count, setCount] = useState(0)
  return <button onClick={() => setCount(count + 1)}>{count}</button>
}
```

**Server Components by default:**
```typescript
// No 'use client' needed for server components
export async function ItemList() {
  const items = await fetchItems()  // Runs on server
  return <div>{items.map(...)}</div>
}
```

### Styling

**Use Tailwind classes:**
```tsx
<div className="flex items-center justify-between p-4 bg-white rounded-lg shadow">
  {/* content */}
</div>
```

**Use `cn()` helper for conditional classes:**
```typescript
import { cn } from '@/lib/utils'

<button
  className={cn(
    'px-4 py-2 rounded',
    isActive && 'bg-blue-500',
    isDisabled && 'opacity-50 cursor-not-allowed'
  )}
>
```

**Use CVA for component variants:**
```typescript
import { cva } from 'class-variance-authority'

const buttonVariants = cva('base-classes', {
  variants: {
    variant: {
      primary: 'bg-blue-500',
      secondary: 'bg-gray-500',
    },
    size: {
      sm: 'text-sm',
      lg: 'text-lg',
    }
  }
})
```

### API Routes

**Structure:**
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    // 1. Parse parameters
    const { searchParams } = new URL(request.url)

    // 2. Validate input (TODO: use Zod)

    // 3. Database query
    const supabase = createServerClient()
    const { data, error } = await supabase
      .from('items')
      .select('*')

    // 4. Handle errors
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // 5. Return response
    return NextResponse.json({ data })
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
```

### Database Queries

**Use Supabase query builder:**
```typescript
// ✅ Good - Type-safe queries
const { data, error } = await supabase
  .from('items')
  .select('*, owner:users(id, handle, reputation_score)')
  .eq('status', 'available')
  .order('created_at', { ascending: false })

// ❌ Avoid raw SQL (unless necessary)
const { data } = await supabase.rpc('custom_function')
```

**Use generated types:**
```typescript
import { Database } from '@/types/supabase'

type Item = Database['public']['Tables']['items']['Row']
type ItemInsert = Database['public']['Tables']['items']['Insert']
```

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run with coverage
npm run test:coverage

# Run specific test file
npm test -- Button.test.tsx
```

### Writing Tests

**Component tests:**
```typescript
import { render, screen } from '@testing-library/react'
import { Button } from './Button'

describe('Button', () => {
  it('renders with text', () => {
    render(<Button>Click me</Button>)
    expect(screen.getByText('Click me')).toBeInTheDocument()
  })

  it('calls onClick when clicked', () => {
    const handleClick = jest.fn()
    render(<Button onClick={handleClick}>Click me</Button>)

    screen.getByText('Click me').click()
    expect(handleClick).toHaveBeenCalledTimes(1)
  })
})
```

**API route tests:**
```typescript
import { GET } from './route'
import { NextRequest } from 'next/server'

describe('GET /api/items', () => {
  it('returns items', async () => {
    const request = new NextRequest('http://localhost/api/items')
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.items).toBeInstanceOf(Array)
  })
})
```

**⚠️ Current Issue:** Tests exist but have 0% coverage. Test setup needs fixing.

## Common Tasks

### Adding a New Page

1. Create file in `src/app/`:
   ```typescript
   // src/app/new-page/page.tsx
   export default function NewPage() {
     return <div>New Page</div>
   }
   ```

2. Page automatically available at `/new-page`

### Adding an API Endpoint

1. Create `route.ts` in `src/app/api/`:
   ```typescript
   // src/app/api/new-endpoint/route.ts
   import { NextResponse } from 'next/server'

   export async function GET() {
     return NextResponse.json({ message: 'Hello' })
   }
   ```

2. Endpoint available at `/api/new-endpoint`

### Adding a Database Migration

1. Create new migration file:
   ```bash
   supabase migration new migration_name
   ```

2. Write SQL in created file:
   ```sql
   -- supabase/migrations/20250108000000_migration_name.sql
   alter table items add column new_field text;
   ```

3. Apply migration:
   ```bash
   supabase db push
   ```

4. Regenerate types:
   ```bash
   npm run db:generate
   ```

### Adding a New Component

1. Create component file:
   ```typescript
   // src/components/ui/NewComponent.tsx
   interface NewComponentProps {
     children: React.ReactNode
   }

   export function NewComponent({ children }: NewComponentProps) {
     return <div>{children}</div>
   }
   ```

2. Create test file:
   ```typescript
   // src/components/ui/__tests__/NewComponent.test.tsx
   import { render, screen } from '@testing-library/react'
   import { NewComponent } from '../NewComponent'

   describe('NewComponent', () => {
     it('renders children', () => {
       render(<NewComponent>Test</NewComponent>)
       expect(screen.getByText('Test')).toBeInTheDocument()
     })
   })
   ```

3. Export from component (if needed):
   ```typescript
   // src/components/ui/index.ts
   export * from './NewComponent'
   ```

### Updating Database Types

After any database changes:

```bash
npm run db:generate
```

This updates `src/types/supabase.ts` with latest schema.

## Troubleshooting

### Development Server Won't Start

**Error:** `Module not found` or dependency issues

**Solution:**
```bash
rm -rf node_modules package-lock.json
npm install
```

### Database Connection Errors

**Error:** `Could not connect to Supabase`

**Solutions:**
1. Check `.env.local` has correct Supabase URL and keys
2. Verify Supabase project is running
3. Check database migrations are applied:
   ```bash
   supabase db push
   ```

### TypeScript Errors

**Error:** Type errors after database changes

**Solution:**
```bash
npm run db:generate  # Regenerate types
npm run type-check   # Verify
```

### Test Failures

**Current Issue:** Tests have 0% coverage

**Solution:** Test setup needs fixing. See `jest.config.js` and `jest.setup.js`.

### Authentication Not Working

**Check:**
1. Supabase anon key in `.env.local`
2. RLS policies enabled in database
3. AuthProvider wraps app in `src/app/layout.tsx`
4. Browser cookies enabled

### Build Errors

**Error:** Build fails with type errors

**Solutions:**
```bash
npm run type-check    # Find type errors
npm run lint          # Find linting errors
npm run build         # Test build locally
```

## Resources

### Documentation
- [Architecture Documentation](../architecture/README.md)
- [Requirements Documentation](../requirements/README.md)
- [ADR-001: Architecture Reconstruction](../decisions/ADR-001-architecture-reconstruction.md)
- [Codebase Analysis](../../CODEBASE_ANALYSIS.md)
- [Task List](../../TASKS.md)

### External Resources
- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [Supabase Documentation](https://supabase.com/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)

### Tools
- [Supabase Dashboard](https://supabase.com/dashboard)
- [Stripe Dashboard](https://dashboard.stripe.com)
- [Vercel Dashboard](https://vercel.com/dashboard)

### Getting Help

- **Code Questions:** Check existing documentation first
- **Bug Reports:** Create issue on GitHub
- **Feature Requests:** Discuss with team lead first
- **Architecture Decisions:** Propose ADR document

## Next Steps

Now that you're set up, recommended reading:

1. **[Architecture README](../architecture/README.md)** - Understand system design
2. **[User Stories](../requirements/user-stories.md)** - Know what we're building
3. **[Task List](../../TASKS.md)** - See what needs to be done
4. **[Codebase Analysis](../../CODEBASE_ANALYSIS.md)** - Deep dive into code

Happy coding! 🚀
