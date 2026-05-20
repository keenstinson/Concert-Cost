# Deploying to Vercel

This app is **Next.js 16** (App Router). Vercel detects it automatically — no custom `vercel.json` is required.

## Required environment variables (Production)

Set these in the Vercel project → **Settings → Environment Variables**:

| Name | Value |
|------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publishable or anon public key (never service role) |

## Live URL

**Production:** https://concert-cost-tracker-seven.vercel.app

## Supabase Auth (required for login on production)

In [Supabase Dashboard](https://supabase.com/dashboard) → **Authentication → URL Configuration**, add:

- **Site URL:** `https://concert-cost-tracker-seven.vercel.app`
- **Redirect URLs:** `https://concert-cost-tracker-seven.vercel.app/auth/callback`

## Commands

```bash
npx vercel login
npx vercel link
npx vercel --prod
```
