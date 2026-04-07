# Vercel Deployment Setup Steps

## Step 1: Prepare Repository

```bash
# Ensure all code is committed
git status

# Update dependencies
npm install

# Build locally to test
npm run build

# Run tests (if available)
npm run test
```

## Step 2: Vercel Project Setup

### Option A: Using Vercel Dashboard
1. Go to https://vercel.com
2. Click "New Project"
3. Connect your GitHub/GitLab/Bitbucket account
4. Select the `meetwite-app` repository
5. Configure project:
   - Framework: Next.js (auto-detected)
   - Root Directory: `.`
   - Build Command: `npm run build`
   - Output Directory: `.next`
   - Install Command: `npm install`

### Option B: Using Vercel CLI
```bash
# Install Vercel CLI globally
npm install -g vercel

# Link project to Vercel
vercel link

# Deploy
vercel --prod
```

## Step 3: Environment Variables Setup

In Vercel Dashboard: Settings > Environment Variables

### Add These Variables (ALL REQUIRED):

**Supabase Variables:**
```
NEXT_PUBLIC_SUPABASE_URL = https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY = your-anon-key
```

**Stripe Variables (LIVE KEYS ONLY FOR PRODUCTION):**
```
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY = pk_live_51234567890
STRIPE_SECRET_KEY = sk_live_1234567890
STRIPE_WEBHOOK_SECRET = whsec_1234567890
```

**Application Variables:**
```
NEXT_PUBLIC_APP_URL = https://app.meetwit.com
```

**Set Environment Scope:**
- Select all: Production, Preview, Development
- Click "Save"

## Step 4: Domain Setup

### Add Custom Domain
1. Vercel Dashboard > Settings > Domains
2. Click "Add Custom Domain"
3. Enter: `app.meetwit.com`
4. Add DNS records (Vercel will provide instructions):
   - CNAME: `cname.vercel-dns.com`
   - Or use Vercel's nameservers for simpler setup

### SSL Certificate
- Automatic with Vercel (no action needed)
- Deployed within 24 hours

## Step 5: Stripe Webhook Configuration

### Add Webhook Endpoint
1. Go to https://dashboard.stripe.com/webhooks
2. Click "Add Endpoint"
3. URL: `https://app.meetwit.com/api/stripe/webhook`
4. Select events:
   - `account.updated`
   - `charge.completed`
   - `charge.refunded`
   - `payout.paid`
   - `payout.failed`
5. Copy webhook signing secret
6. Add to Vercel as `STRIPE_WEBHOOK_SECRET`

## Step 6: Database & External Services

### Supabase
- Ensure database is in EU region (preferably Frankfurt for latency)
- Create necessary tables if not done
- Set up RLS (Row-Level Security) policies for user isolation

### Stripe
- Ensure Live mode (not Test mode)
- Verify all webhook events configured
- Test webhook delivery in Stripe dashboard

## Step 7: Testing

### Test Deployment
```bash
# Check if deployed
vercel ls

# View deployment logs
vercel logs

# Check environment variables are loaded
curl https://app.meetwit.com/api/health
```

### Test Stripe Flow
1. Navigate to https://app.meetwit.com/stripe-onboard
2. Click "Start Payment Setup"
3. Complete Stripe onboarding
4. Verify success page shows

### Test Protected Routes
```bash
# Should redirect to /browse (not authenticated)
curl -i https://app.meetwit.com/dashboard

# Should return 200 (public route)
curl -i https://app.meetwit.com/browse
```

## Step 8: Monitoring & Alerts

### Set Up Monitoring
1. Vercel Dashboard > Settings > Alerts
2. Enable:
   - Build failure alerts
   - Deployment failure alerts
   - Function errors

### Enable Analytics
1. Vercel Dashboard > Analytics
2. Monitor:
   - Page load times
   - Error rates
   - API latency

### Error Tracking
- Install Sentry or LogRocket (optional)
- Or use Vercel's built-in logs: `vercel logs`

## Step 9: Production Checklist

### Security
- [ ] All environment variables set
- [ ] STRIPE_SECRET_KEY only in server environment
- [ ] SSL/HTTPS enabled and working
- [ ] HSTS headers configured (in vercel.json)
- [ ] Security headers present (vercel.json)

### Stripe Configuration
- [ ] Using Live mode keys (not Test)
- [ ] Webhook endpoint configured
- [ ] Webhook signing secret secure
- [ ] Account.updated webhook receiving events

### Performance
- [ ] Build time < 5 minutes
- [ ] Deployment size < 250MB
- [ ] API response time < 1s
- [ ] Database queries optimized

### Functionality
- [ ] User auth working
- [ ] Stripe onboarding flow complete
- [ ] Payments processing correctly
- [ ] Protected routes enforce auth
- [ ] Database connections stable

## Step 10: CI/CD Automation

### GitHub Actions (Optional)
Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Vercel
on:
  push:
    branches: [main, develop]

jobs:
  Deploy-Production:
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      - uses: vercel/action@master
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          scope: ${{ secrets.VERCEL_ORG_ID }}
```

## Troubleshooting

### Build Fails
```bash
# Check local build
npm run build

# Check TypeScript
npx tsc --noEmit

# Check for missing dependencies
npm audit
```

### Deployment Takes Too Long
- Check build logs in Vercel dashboard
- Reduce bundle size (analyze: `next/bundle-analyzer`)
- Enable SWR (Stale While Revalidate)

### Environment Variables Not Loading
- Verify variable names (case-sensitive)
- Check scope is set correctly
- Redeploy after adding variables
- Clear browser cache

### Stripe Webhook Not Receiving Events
- Verify URL is correct and accessible
- Check webhook secret matches
- Review Stripe webhook logs
- Test webhook delivery in Stripe dashboard

## Post-Deployment

### Monitor for Issues
- Check Vercel logs daily first week
- Monitor error rate in Vercel Analytics
- Review Stripe webhook delivery status

### Regular Maintenance
- Update dependencies: `npm update`
- Audit security: `npm audit`
- Monitor database size
- Review API usage and quotas

### Scaling
- Auto-scaling enabled by default on Vercel
- No action needed for traffic spikes
- Monitor usage in Vercel analytics

## Support Resources

- Vercel Docs: https://vercel.com/docs
- Next.js Docs: https://nextjs.org/docs
- Stripe Docs: https://stripe.com/docs
- Supabase Docs: https://supabase.com/docs
