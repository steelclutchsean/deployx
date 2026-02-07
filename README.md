# DeployX — Adult AI Companion Chat Platform

A premium adult AI companion chat platform powered by Anthropic's Claude Haiku. Users interact with AI companions in unrestricted adult conversations, billed by token usage.

## Tech Stack

- **Framework**: Next.js 15 (App Router, TypeScript)
- **Database**: SQLite via Prisma ORM
- **AI**: Anthropic Claude Haiku
- **Payments**: Stripe (usage-based billing)
- **Auth**: JWT-based sessions with bcrypt password hashing
- **Styling**: Tailwind CSS v4

## Getting Started

### Prerequisites

- Node.js 18+
- Anthropic API key
- Stripe account (for billing)

### Setup

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Edit .env with your API keys

# Set up the database
npx prisma generate
npx prisma db push

# Seed companion profiles
npm run db:seed

# Start development server
npm run dev
```

Visit `http://localhost:3000`

## Architecture

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/                # API routes
│   │   ├── auth/           # Login, signup, session
│   │   ├── chat/           # Chat send/stream endpoint
│   │   ├── companions/     # List companions
│   │   ├── conversations/  # CRUD conversations
│   │   ├── billing/        # Usage & balance endpoints
│   │   └── webhooks/       # Stripe webhooks
│   ├── chat/               # Chat page
│   ├── companions/         # Companion browser
│   ├── dashboard/          # User dashboard / billing
│   ├── login/              # Login page
│   ├── signup/             # Signup page
│   └── verify-age/         # Age verification gate
├── components/             # React components
├── lib/                    # Shared utilities
│   ├── auth.ts             # JWT helpers
│   ├── anthropic.ts        # Anthropic client
│   ├── prisma.ts           # Prisma client singleton
│   └── stripe.ts           # Stripe client
└── middleware.ts           # Auth + age-verification middleware
```

## Billing Model

Users are billed per-token based on Anthropic API usage:
- **Input tokens**: $0.03 / 1K tokens
- **Output tokens**: $0.15 / 1K tokens

Users pre-load credits via Stripe. Token costs are deducted in real-time from their balance.

## Age Verification

All users must confirm they are 18+ before accessing any chat functionality. This gate is enforced via middleware on all protected routes.
