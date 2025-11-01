# InterviewPrep.ai - AI-Powered Interview Preparation SaaS

A comprehensive SaaS platform that helps job seekers prepare for interviews using AI-powered mock interviews, personalized tips, and real-time feedback.

## Features

### Core Features
- **AI-Powered Interview Questions**: Generate personalized interview questions based on company, job description, and resume
- **Mock Interviews**: Practice with AI-generated questions and receive real-time feedback
- **Intelligent Feedback**: Get detailed evaluations with scores, strengths, improvements, and suggested answers
- **Interview Tips**: Receive company-specific preparation tips and strategies
- **Progress Tracking**: Monitor your interview performance with scores and history

### User Management
- **Authentication**: Secure email/password authentication with NextAuth.js
- **User Profiles**: Manage personal information and default resume
- **Dashboard**: View interview history and subscription status

### Subscription Plans
- **Free Plan**: 1 mock interview to try the platform
- **Pro Monthly**: Unlimited interviews for $19/month
- **Pro Yearly**: Unlimited interviews for $149/year (35% savings)

## Tech Stack

### Frontend
- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **Shadcn/ui**: Beautiful, accessible UI components
- **React Markdown**: Render formatted content

### Backend
- **Next.js API Routes**: Serverless API endpoints
- **Prisma**: Type-safe database ORM
- **PostgreSQL**: Relational database
- **NextAuth.js**: Authentication solution

### Third-Party Services
- **OpenAI GPT-4**: AI-powered question generation and evaluation
- **Stripe**: Payment processing and subscription management

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL database
- OpenAI API key
- Stripe account (for payments)

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd JobPrep
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Required environment variables:
```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/interview_prep"

# NextAuth
NEXTAUTH_SECRET="your-secret-key-change-this-in-production"
NEXTAUTH_URL="http://localhost:3000"

# OpenAI
OPENAI_API_KEY="sk-your-openai-api-key"

# Stripe
STRIPE_SECRET_KEY="sk_test_your-stripe-secret-key"
STRIPE_PUBLISHABLE_KEY="pk_test_your-stripe-publishable-key"
STRIPE_WEBHOOK_SECRET="whsec_your-webhook-secret"
STRIPE_PRICE_ID_MONTHLY="price_monthly_plan_id"
STRIPE_PRICE_ID_YEARLY="price_yearly_plan_id"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

4. **Set up the database**
```bash
npx prisma generate
npx prisma db push
```

5. **Run the development server**
```bash
npm run dev
```

6. **Open your browser**
Navigate to [http://localhost:3000](http://localhost:3000)

## Database Schema

### User
- Authentication and profile information
- Subscription details (tier, status, Stripe IDs)
- Default resume storage

### Interview
- Interview preparation sessions
- Job details (company, title, description)
- AI-generated questions and tips
- User responses and evaluations
- Scores and completion status

### Account, Session, VerificationToken
- NextAuth.js required tables for authentication

## API Routes

### Authentication
- `POST /api/auth/register` - Create new user account
- `POST /api/auth/[...nextauth]` - NextAuth.js authentication

### Interviews
- `POST /api/interviews` - Create new interview preparation
- `GET /api/interviews` - Get user's interviews
- `POST /api/interviews/[id]/evaluate` - Evaluate interview response
- `POST /api/interviews/[id]/complete` - Mark interview as completed

### User
- `GET /api/user/profile` - Get user profile
- `PATCH /api/user/profile` - Update user profile

### Stripe
- `POST /api/stripe/create-checkout-session` - Create Stripe checkout
- `POST /api/stripe/webhook` - Handle Stripe webhooks

## Pages

### Public Pages
- `/` - Landing page with features and CTA
- `/pricing` - Pricing plans and subscription options
- `/auth/signin` - Sign in page
- `/auth/signup` - Sign up page

### Protected Pages (Require Authentication)
- `/dashboard` - User dashboard with interview history
- `/interviews/new` - Create new interview preparation
- `/interviews/[id]` - Interview detail and mock interview practice
- `/profile` - User profile and settings

## Subscription Logic

### Free Plan
- Limited to 1 completed mock interview
- Access to AI-generated questions and tips
- Basic feedback on responses

### Paid Plans (Monthly/Yearly)
- Unlimited mock interviews
- Advanced AI questions
- Detailed feedback and scoring
- Company-specific tips
- Progress tracking
- Priority support

## Stripe Integration

### Setting up Stripe

1. **Create Stripe products and prices**
   - Create two subscription products in Stripe Dashboard
   - Note the price IDs for monthly and yearly plans
   - Add these to your `.env` file

2. **Set up webhook**
   - In Stripe Dashboard, create a webhook endpoint
   - Point it to `https://your-domain.com/api/stripe/webhook`
   - Select events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`
   - Copy webhook secret to `.env`

3. **Test with Stripe CLI (Development)**
```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

## OpenAI Integration

The application uses OpenAI GPT-4 for three main functions:

1. **Question Generation**: Creates 10 personalized interview questions based on job details
2. **Tips Generation**: Provides company-specific preparation advice
3. **Response Evaluation**: Analyzes user responses and provides feedback with scores

All prompts are structured to return JSON for easy parsing and display.

## Deployment

### Vercel (Recommended)

1. **Push code to GitHub**
2. **Connect to Vercel**
3. **Add environment variables** in Vercel dashboard
4. **Deploy**

### Database
- Use a managed PostgreSQL service (Vercel Postgres, Supabase, Railway, etc.)
- Update `DATABASE_URL` in production environment

### Stripe Webhook
- Update webhook endpoint to production URL
- Update `STRIPE_WEBHOOK_SECRET` with production value

## Development

### Running Prisma Studio
```bash
npx prisma studio
```

### Database Migrations
```bash
npx prisma migrate dev --name description
```

### Type Generation
```bash
npx prisma generate
```

## Project Structure

```
JobPrep/
├── app/                      # Next.js app directory
│   ├── api/                 # API routes
│   │   ├── auth/           # Authentication endpoints
│   │   ├── interviews/     # Interview endpoints
│   │   ├── stripe/         # Stripe endpoints
│   │   └── user/           # User endpoints
│   ├── auth/               # Auth pages (signin, signup)
│   ├── dashboard/          # Dashboard page
│   ├── interviews/         # Interview pages
│   ├── pricing/            # Pricing page
│   ├── profile/            # Profile page
│   ├── globals.css         # Global styles
│   └── layout.tsx          # Root layout
├── components/             # React components
│   ├── ui/                # UI components (shadcn)
│   └── providers.tsx      # Context providers
├── lib/                   # Utility libraries
│   ├── auth.ts           # NextAuth configuration
│   ├── db.ts             # Prisma client
│   ├── openai.ts         # OpenAI integration
│   └── utils.ts          # Helper functions
├── prisma/               # Prisma schema and migrations
│   └── schema.prisma     # Database schema
├── types/                # TypeScript type definitions
└── public/               # Static assets
```

## Security Considerations

1. **Environment Variables**: Never commit `.env` to version control
2. **API Keys**: Keep OpenAI and Stripe keys secure
3. **Database**: Use strong passwords and secure connections
4. **Authentication**: Sessions are handled securely by NextAuth.js
5. **Stripe Webhooks**: Verify webhook signatures

## Future Enhancements

- Voice-based mock interviews
- Video interview practice
- Industry-specific question banks
- Team/organization accounts
- Interview scheduling integration
- Resume builder
- Job board integration
- Analytics dashboard
- Mobile app

## Support

For issues and questions:
- Open an issue on GitHub
- Email support@interviewprep.ai

## License

Proprietary - All rights reserved

---

Built with ❤️ using Next.js, OpenAI, and Stripe
