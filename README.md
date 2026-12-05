# Deurali Travel — private concept website

A bespoke, responsive concept for Deurali Travel, based on the agency's public business profile and the supplied Deurali logo.

## Stack
- Next.js 16 App Router, React 19 and TypeScript
- Groq primary with Gemini fallback, using a server-side allowlist of four controlled tools
- Supabase Postgres, Auth, Row Level Security and server-side RPCs
- GitHub Actions for TypeScript checks, enquiry validation and production build
- Vercel project owned by the gm3499741 team

## Local development
```bash
npm install
npm run dev
```

## Quality checks
```bash
npm run typecheck
npm test
npm run build
```

## Vercel environment variables

The following are configured on the primary Vercel project `deurali-` (production, preview and development). Do not expose the agent secret or Gemini key through `NEXT_PUBLIC_` variables.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase URL used by the browser Auth client |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key for browser Auth |
| `SUPABASE_URL` | Server-side Supabase REST URL |
| `SUPABASE_PUBLISHABLE_KEY` | Server-side publishable key for controlled server requests |
| `DEURALI_AGENT_SECRET` | Encrypted server-only credential for protected database functions |
| `GROQ_API_KEY` | Groq key; primary AI provider |
| `GROQ_MODEL` | Optional Groq model override; defaults to `openai/gpt-oss-120b` |
| `GEMINI_API_KEY` | Google AI Studio key; fallback AI provider |
| `GEMINI_MODEL` | Optional Gemini model override; defaults to `gemini-3.8-flash` |
| `RESEND_API_KEY` | Encrypted server-only Resend API key for transactional email |
| `RESEND_FROM_EMAIL` | Sender address on a domain verified in Resend |

The Supabase variables and encrypted agent credential are already set on the primary Vercel project. Add both provider keys as encrypted Vercel environment variables. Groq is attempted first; Gemini is used if Groq is unavailable or fails before any database-changing tool action. If Groq is not configured, Gemini can run on its own.

## Supabase database

The connected Supabase project has these ten public tables:
- `profiles` — staff identity and role (`pending`, `staff`, `admin`)
- `leads` — flight, holiday and general enquiries
- `conversations` and `messages` — assistant conversation identity, state and message history
- `destinations` and `services` — destination editorial references and company service facts
- `follow_ups` — human handoff records
- `activity_logs` — lead, escalation and staff activity
- `business_settings` — admin-controlled routing and automation preferences
- `notification_events` — email delivery status and provider message references

RLS is enabled on all ten tables. Anonymous visitors cannot read leads, profiles, messages, conversations or follow-ups. Public RPC entry points are invoker-only; privileged implementations live in the non-exposed `private` schema and require the server-held agent secret. Supabase's security advisor returned zero security findings after the policy changes.

The website enquiry endpoint uses a server-side RPC, not a browser-side elevated key. The AI assistant can only call these four allowlisted tools:
1. `search_verified_services`
2. `get_nepal_destination`
3. `save_customer_enquiry`
4. `escalate_to_staff`

No tool can retrieve live fares, airline seat availability, confirmed package inventory or booking confirmations. A visitor must explicitly select the chat contact-consent checkbox before the assistant can save contact details.

## First administrator bootstrap

New Supabase Auth users receive a `pending` profile role. They cannot open the staff dashboard until an administrator approves them. There is no public staff registration page.

1. In Supabase Dashboard → Authentication → Users, create the first approved staff login.
2. The database trigger creates a matching `public.profiles` row with role `pending`.
3. As the Supabase project owner, promote the first approved administrator using the real account email:

   ```sql
   update public.profiles
   set role = 'admin', is_active = true
   where lower(email) = lower('approved-admin@example.com');
   ```

4. Create further Auth users and only promote approved accounts to `staff` or `admin`.

The staff login is at `/login`; the protected dashboard is at `/admin`. Staff can review records under `/admin/leads`, manage follow-ups, view conversations and inspect activity. Only an administrator can open and save Business Settings. If the first administrator has not been bootstrapped, no one can yet enter the dashboard.

## Phase 6 — Business management dashboard

The staff dashboard is available at `/admin` after the first administrator is bootstrapped. It includes:
- Overview analytics and a seven-day enquiry trend
- All leads, qualified leads, flight enquiries and holiday enquiries
- Customer directory with grouped enquiry and follow-up history
- AI conversation inbox and protected transcripts
- Follow-up management with status updates and manual task creation
- Activity history for staff changes, agent handoffs, routing and email attempts
- Administrator-only business settings for team inbox, flight/holiday owners, timezone, acknowledgements and follow-up timing

Lead status, staff assignment, conversation status, follow-up creation and business settings are real database-backed actions. Staff and admin permissions are enforced through Supabase Auth and RLS; only admins can change business routing settings.

## Phase 7 — Enquiry automation

Both website form submissions and AI-saved leads pass through the same server-side automation path:
1. Validate the enquiry before it is written.
2. Save it to Supabase and return a reference code.
3. Route flight/holiday leads to the configured active team member when an owner is selected.
4. For consented holiday leads, optionally create one scheduled staff follow-up using the configured delay.
5. Send a team notification and, when enabled, a customer acknowledgement through Resend.
6. Record each email delivery attempt and routing/follow-up event in the notification ledger and activity history.

The Resend key and verified sender address must be added to the primary Vercel project's encrypted environment variables as `RESEND_API_KEY` and `RESEND_FROM_EMAIL`. The team recipient is configured in the dashboard under Business Settings. Until Resend is configured, leads still save successfully and email attempts are marked skipped; they are never reported as sent. n8n is intentionally not required for this first-party workflow and can be added later for external CRM, spreadsheet or multi-step integrations.

## AI assistant behaviour

The Deurali assistant is designed to:
- answer company-service questions from published database records
- explain Nepal destinations from editorial reference records, clearly marked as inspiration rather than a confirmed Deurali package
- ask follow-up questions and qualify flight/holiday enquiries
- save an enquiry only after explicit contact consent and database validation
- escalate uncertain, policy-related or human-requested cases into a staff follow-up

It must not invent prices, live availability, confirmed packages, booking confirmations or company policies.

## Deployment policy

Only `main` may deploy to Vercel. This Phase 4/5 branch is intentionally not deployed. GitHub Actions runs validation only and contains no deployment command. The feature branch and its pull request must not be merged without explicit approval.

## Private demo and client approval boundary

This remains a private concept demo, not an authorised replacement website. Do not connect Deurali's official domain, send customer emails or collect real customer information until the business approves the website copy, privacy notice, terms, data retention, data-processing arrangements, account ownership and integrations.


## Tracked database migrations

The live Supabase migrations are mirrored in `supabase/migrations/` in their applied order:
- `20261204084858_deurali_agent_backend.sql`
- `20261204094109_lock_down_agent_rpc.sql`
- `20261204094658_require_staff_approval.sql`
- `20261204094737_protect_public_conversation_start.sql`
- `20261204095411_add_verified_company_profile.sql`
- `20261204191500_phase_6_7_operations_automation.sql`
- `20261204193000_assign_automated_holiday_followups.sql`

These were applied to the connected Deurali project on 4 December 2026. They establish the ten-table schema, RLS, protected RPCs, role bootstrap rules, approved seed information, business settings, email delivery tracking and automated holiday follow-up scheduling and team-owner assignment. The old single-file `supabase/schema.sql` is retained only as a pointer to these migrations; do not apply it.

For a different Supabase project, apply the migrations in order, then provision a fresh random 32-byte `DEURALI_AGENT_SECRET`: store only its SHA-256 hex digest in `private.agent_config.secret_hash` and put the same plaintext secret in Vercel as an encrypted environment variable. Never reuse this project's server credential.

 
## Phase 8 — Premium experience and conversion polish

The public experience now includes:
- Short, reduced-motion-aware page transitions and scroll reveals
- Responsive destination and editorial cards with clear enquiry actions
- Next.js image optimisation for hero and destination photography, AVIF/WebP support, responsive sizing and long-lived image caching
- Refined mobile navigation with Escape-to-close, focus management, backdrop dismissal and body scroll lock
- Clearer flight form date dependencies, phone pattern validation, submission state and accessible success/error feedback
- Interactive accessible FAQ accordions, branded loading skeletons and a custom 404 recovery page
- Enquiry journey explanation, trust-led calls to action, page metadata and Open Graph/Twitter previews

The preview remains intentionally noindex and blocked in robots.txt until Deurali approves the official domain, privacy notice, terms and public launch. NEXT_PUBLIC_SITE_URL can be set to the approved canonical origin before launch; do not make the preview indexable merely to test SEO metadata.
