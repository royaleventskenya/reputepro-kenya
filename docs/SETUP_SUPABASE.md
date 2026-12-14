# Supabase setup for ReputePro Kenya

The repository now includes the initial Supabase client helpers and database schema. Supabase is not connected to a live project yet.

## 1. Create a Supabase project

1. Open https://supabase.com and sign in.
2. Create a new project named `reputepro-kenya`.
3. Save the database password securely; do not put it in GitHub.
4. In Project Settings → API, copy the Project URL and the public anon/publishable key.

## 2. Create the database tables

1. Open the Supabase project → SQL Editor → New query.
2. Open `supabase/migrations/202612140001_initial_schema.sql` in this repository.
3. Copy the full SQL into the SQL Editor and run it.
4. Confirm that profiles, businesses, business_members, reviews and review_replies tables exist.

## 3. Configure Vercel

In Vercel → ReputePro Kenya → Settings → Environment Variables, add:

- `NEXT_PUBLIC_SUPABASE_URL` = your Supabase Project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your Supabase public anon/publishable key

Add them to Production, Preview and Development as appropriate, then redeploy.

## Security notes

- Never use the Supabase service-role key in browser code.
- Keep Row Level Security enabled.
- The current dashboard still displays demonstration data. Real authentication, business onboarding and database-backed reviews are the next implementation stage.
- Review provider integrations require their own approved API access and secure server-side credentials.
