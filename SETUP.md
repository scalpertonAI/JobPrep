# Quick Setup Guide

This guide will help you get InterviewPrep.ai running locally in under 10 minutes.

## Step 1: Prerequisites

Make sure you have:
- Node.js 18 or higher installed
- PostgreSQL database (local or hosted)
- OpenAI API key
- Stripe account (optional for testing payments)

## Step 2: Environment Setup

1. Copy the environment template:
```bash
cp .env.example .env
```

2. Fill in your `.env` file:

### Database
```env
DATABASE_URL="postgresql://user:password@localhost:5432/interview_prep"
```

### NextAuth
Generate a secret with: `openssl rand -base64 32`
```env
NEXTAUTH_SECRET="your-generated-secret"
NEXTAUTH_URL="http://localhost:3000"
```

### OpenAI
Get your API key from https://platform.openai.com/api-keys
```env
OPENAI_API_KEY="sk-..."
```

### Stripe (Optional for development)
For now, you can use test mode keys from https://dashboard.stripe.com/test/apikeys
```env
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
STRIPE_PRICE_ID_MONTHLY="price_..."
STRIPE_PRICE_ID_YEARLY="price_..."
```

### App URL
```env
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

## Step 3: Install & Setup

```bash
# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Push schema to database (creates tables)
npx prisma db push

# Start development server
npm run dev
```

## Step 4: Access the App

Open http://localhost:3000 in your browser!

## Step 5: Create Your First Account

1. Click "Get Started" or "Sign Up"
2. Create an account with email/password
3. You'll be redirected to the dashboard

## Step 6: Test the Free Plan

1. Click "Create New Interview"
2. Fill in:
   - Company: "Google"
   - Job Title: "Software Engineer"
   - Job Description: (paste any job description)
   - Resume: (optional, paste your resume)
3. Click "Generate Interview Prep"
4. Wait for AI to generate questions (~10 seconds)
5. Practice answering questions and get feedback!

## Troubleshooting

### Database connection error
- Make sure PostgreSQL is running
- Check your DATABASE_URL is correct
- Try: `npx prisma studio` to test connection

### OpenAI API error
- Verify your API key is correct
- Check you have credits in your OpenAI account
- API key should start with "sk-"

### Stripe errors (if testing payments)
- You can skip Stripe setup for initial testing
- Free plan works without Stripe
- For payment testing, use Stripe test mode

### Build errors
- Delete `node_modules` and run `npm install` again
- Make sure you're using Node.js 18+
- Run `npx prisma generate` again

## Quick Testing Script

Want to quickly verify everything works?

```bash
# 1. Check environment
node -v  # Should be 18+
npm -v

# 2. Test database connection
npx prisma studio  # Should open in browser

# 3. Test Next.js
npm run dev  # Should start without errors

# 4. Test API (in another terminal)
curl http://localhost:3000/api/auth/providers
# Should return JSON with credentials provider
```

## Next Steps

- Explore the codebase in `README.md`
- Set up Stripe properly for payment testing
- Deploy to Vercel (see README.md)
- Customize the landing page
- Add your own branding

## Development Workflow

```bash
# Start dev server
npm run dev

# View database
npx prisma studio

# Check types
npm run build

# Format code
npm run lint
```

## Common First Tasks

1. **Change branding**: Update logo and app name in layouts
2. **Customize questions**: Modify prompts in `lib/openai.ts`
3. **Add more plans**: Update pricing page and Stripe config
4. **Style changes**: Edit `app/globals.css` and Tailwind config

## Need Help?

- Check `README.md` for detailed documentation
- Review the API routes in `app/api/`
- Look at component examples in `components/`
- Check Prisma schema in `prisma/schema.prisma`

Happy coding! 🚀
