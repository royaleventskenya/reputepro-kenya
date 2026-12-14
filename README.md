# ReputePro Kenya

A responsive reputation-management dashboard starter built with Next.js, React, TypeScript and CSS.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Current demo features

- Reputation overview cards
- Review feed with search and status filtering
- Demo reply composer (updates local browser state only)
- Review channel summary
- Responsive desktop and mobile layout

## Important

The dashboard currently uses sample data. It does not yet connect to Google Business Profile, Facebook, WhatsApp, email, a database, or a payment provider. Replies are not published to review platforms.

## Planned production work

1. Supabase database and authentication with role-based access.
2. Business onboarding and organization workspaces.
3. Verified Google Business Profile and Meta integrations, subject to their API permissions.
4. Persisted review replies and audit history.
5. Reporting, notifications, subscription billing and Kenyan payment options.
6. Privacy, security, data retention and production testing.

Never commit API keys or secrets. Configure production secrets in Vercel project environment variables.