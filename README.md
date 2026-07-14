# Ease Home — Professional Portal (standalone)

A small, self-contained Next.js app for Ease Home **service professionals** to
see their **commission** and **customer enquiries**. It shares **no code** with
the main storefront — it only reads the same Supabase project.

- Deploys as its **own Vercel project** from its **own repo** — no branch or
  monorepo entanglement with the store.
- A "professional" is a customer account that has a linked `professionals` row
  (`user_id`). They sign in with the **same account** they use on easehome.app.
- Read-only: professionals **view** commission + enquiries. No admin actions.
- Privacy: commission **amounts only** (never rate/base), enquiry contact
  details only (never `admin_notes`), and referred customers' order numbers are
  hidden.

## Routes

| Route | What |
|---|---|
| `/login` | Partner sign-in (Supabase password auth) |
| `/` | Dashboard: profile, commission totals + ledger, enquiry preview |
| `/enquiries` | Read-only customer enquiries (tap-to-call/email) |
| `/api/commissions`, `/api/enquiries` | Sanitized JSON for the client lists |

Accounts with no linked professional profile see a friendly "not a partner"
notice (with a link back to easehome.app), not the store.

## Local development

```bash
cp .env.local.example .env.local   # fill in the values below
npm install
npm run dev                        # http://localhost:3000
```

## Environment variables

All four are set in Vercel → Project → Settings → Environment Variables (and in
`.env.local` for local dev). Pull the Supabase values from the **same** project
the store uses (`rsosdvtyndkmjmyzraju`):

| Variable | Notes |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | e.g. `https://rsosdvtyndkmjmyzraju.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | anon key — used for sign-in |
| `SUPABASE_SECRET_KEY` | **service-role** key — server-only; reads commission/enquiry rows |
| `NEXT_PUBLIC_MAIN_SITE_URL` | `https://easehome.app` (outbound links) |

## Deploy (Vercel)

1. Push this folder to its **own GitHub repo** (under an account/org you control).
2. In Vercel, **New Project** → import that repo. Framework auto-detects Next.js.
3. Add the four env variables above.
4. Deploy. The app is live at your Vercel URL; add a custom domain
   (e.g. `professionals.easehome.app`) any time — no code change.

Because this is its own repo + project, the commit author is you, so Vercel's
"contributing access" check passes — no branch juggling with the store.

## Notes

- The whole app is `noindex` (header + metadata).
- To see data: sign in with a professional-linked account (created on
  easehome.app via the "I'm a service professional" signup option), with the
  referral/commission program enabled in the store admin.
