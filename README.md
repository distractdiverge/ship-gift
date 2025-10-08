# ShipGift - Free Marketplace with Shipping-Only Model

ShipGift is a free online marketplace where all items are listed at no cost. Recipients pay only for shipping, making it a mutual-aid focused platform that promotes redistribution and community support while protecting users from scams.

## 🚀 Features

- **Always Free**: Items are never sold - only shipping costs are paid
- **Safe Transactions**: Platform manages all financial flows and shipping logistics
- **Mutual-Aid Focus**: Support for cause-based discovery and community needs
- **Privacy Protection**: Masked addresses and optional anonymity
- **Reputation System**: Trust built through successful shipments
- **Easy Shipping**: Automatic label generation, tracking, and refunds

## 🛠 Tech Stack

- **Frontend**: Next.js 14 + TypeScript + TailwindCSS
- **Backend**: Supabase (PostgreSQL + Auth)
- **Payments**: Stripe
- **Shipping**: EasyPost/Shippo APIs
- **Storage**: Cloudflare R2
- **Search**: Meilisearch
- **Hosting**: Vercel

## 📋 Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- Stripe account
- EasyPost/Shippo account

## 🏗 Setup Instructions

### 1. Clone and Install

```bash
git clone <repository-url>
cd shipgift
npm install
```

### 2. Environment Variables

Copy `.env.local.example` to `.env.local` and fill in your credentials:

```bash
# Database
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Authentication
NEXTAUTH_SECRET=your_nextauth_secret

# Payments
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_stripe_webhook_secret

# Shipping
EASYPOST_API_KEY=your_easypost_api_key

# Storage
CLOUDFLARE_R2_ACCESS_KEY_ID=your_r2_access_key
CLOUDFLARE_R2_SECRET_ACCESS_KEY=your_r2_secret_key
CLOUDFLARE_R2_ACCOUNT_ID=your_r2_account_id
CLOUDFLARE_R2_BUCKET_NAME=your_r2_bucket_name
```

### 3. Database Setup

1. Install Supabase CLI: `npm install -g supabase`
2. Initialize Supabase: `supabase init`
3. Link to your project: `supabase link --project-ref your-project-ref`
4. Push database schema: `supabase db push`

### 5. Run Tests

ShipGift includes comprehensive unit tests for components and API routes:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

The testing setup includes:
- **Jest** with **jsdom** environment
- **React Testing Library** for component testing
- **Custom test utilities** and mocks for Supabase
- **API route testing** with mocked dependencies

### 6. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── browse/            # Browse items page
│   ├── dashboard/         # User dashboard
│   ├── items/             # Individual item pages
│   └── list/              # List item page
├── components/            # Reusable UI components
│   ├── layout/           # Layout components (Header, Footer)
│   ├── providers/        # React context providers
│   └── ui/               # Base UI components
├── lib/                  # Utility functions and configurations
├── types/               # TypeScript type definitions
└── hooks/               # Custom React hooks
```

## 🔄 User Flow

### Claiming an Item
1. User browses available items
2. Selects item and enters shipping address
3. System fetches carrier quotes
4. User pays shipping via Stripe
5. Platform generates shipping label
6. Seller ships item with tracking
7. Reputation updated upon delivery

### Protection Features
- Automatic refunds if no carrier scan within 5 days
- Platform handles all financial flows
- Rate limits and device checks
- User reputation tied to successful shipments

## 🚀 Deployment

### Vercel Deployment

1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Production Checklist

- [ ] Set up production Supabase database
- [ ] Configure Stripe webhooks
- [ ] Set up domain and SSL
- [ ] Configure monitoring (Sentry)
- [ ] Set up email notifications
- [ ] Configure backups

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the AGPL-3.0 License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: [Link to docs]
- **Issues**: [Link to GitHub issues]
- **Discussions**: [Link to GitHub discussions]

## 🙏 Acknowledgments

- Built for mutual aid and community support
- Open source and community-driven
- Focused on accessibility and privacy

---

**ShipGift** - "Free stuff, you just pay to ship."
