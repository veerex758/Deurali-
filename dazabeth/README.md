# Dazabeth Hotels — website and guest operations

This is an independent Next.js application for Dazabeth Hotels. It has its own hotel identity, content, database, staff access and hosting. It does not import another brand's customer records or travel content.

## Experience
- Premium responsive website with accommodation, dining, events and contact journeys.
- Enquiry capture with validation, explicit contact consent, reference codes, follow-up tasks and optional email alerts.
- AI guest assistant: Groq primary, Gemini fallback, owner-approved knowledge only; no invented rates, room types, availability, capacity, policy or booking confirmations.
- Private staff dashboard: overview, guest enquiries, follow-ups, consented AI conversations, approved guest information, hotel settings and activity history.
- No public staff sign-up. Auth accounts remain pending until approved.

## Local setup
```sh
cd dazabeth
cp .env.example .env.local
npm install
npm run dev
```

## Database
Create a new Supabase project specifically for Dazabeth Hotels. Run `supabase/schema.sql` only in that designated project.

Set these variables on the Dazabeth Vercel project:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only encrypted value; never prefix with NEXT_PUBLIC_)
- `GROQ_API_KEY`, optional `GROQ_MODEL`
- `GEMINI_API_KEY`, optional `GEMINI_MODEL` (defaults to `gemini-3.8-flash`)
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `DASHBOARD_NOTIFICATION_EMAIL` (optional)
- `NEXT_PUBLIC_SITE_URL`

Groq is primary; Gemini is fallback. Never place server secrets in browser bundles.

## First administrator
1. In Dazabeth Supabase → Authentication → Users, create the first operator account.
2. The Auth trigger creates a pending profile.
3. As the project owner, approve the intended administrator with this one-time SQL, replacing the example email:

```sql
update public.profiles set role='admin',is_active=true,updated_at=now()
where lower(email)=lower('approved-admin@example.com');
```

4. Further staff accounts may be set to role `staff` and `is_active=true`.

Staff login is at `/login`, private dashboard at `/admin`. Access is checked through Supabase Auth and the server-side profile role on every request.

## Enquiry automation
1. Validate the details and explicit consent.
2. Store the enquiry with a unique reference.
3. Create a human follow-up task and activity log.
4. Send an optional Resend notification and record sent/skipped/failed state.
5. Staff update the enquiry and task statuses in the dashboard.

An enquiry is never reported as a confirmed reservation. Without Resend, database capture and follow-up creation still work.

## AI consent and knowledge
The guest assistant uses public listing facts plus knowledge entries a Dazabeth administrator has approved and published. It must not invent rates, availability, room categories, event capacity, policies or payment instructions. Conversation history is only saved when a guest ticks the storage-consent control. A random session token is hashed server-side to prevent appending to a conversation by guessing its ID.

## Launch readiness
The website currently uses illustrative photography. Replace those images with property-owned/authorised photos, verify the public address and phone with hotel management, approve service descriptions, and publish the correct privacy and retention notice before handling real guest information. Search metadata and robots remain noindex until the review is complete.

## $15k commercial target
The $15,000 goal is a premium custom hospitality digital-operations package, not a guaranteed market value of the demo. The offer should include the branded conversion website, enquiry-to-staff workflow, AI guest support, private dashboard, verified content migration, onboarding, team training, analytics and an agreed support period. Quote only after confirming the hotel's needs, delivery scope and ongoing AI/email/hosting costs.
