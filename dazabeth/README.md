# Dazabeth Hotels — website and guest operations

Independent Next.js application for Dazabeth Hotels with its own content, staff portal, Supabase project and Vercel project. It does not share Deurali's database or travel content.

## Included
- Premium responsive guest website with accommodation, dining, events and contact journeys.
- Validated guest enquiry capture with explicit contact consent, reference codes and automatic follow-up tasks.
- AI guest assistant: Groq primary, Gemini fallback, approved knowledge only; safe fallback responses remain available without provider keys.
- Private staff dashboard: overview, enquiries, follow-ups, consented AI conversations, owner-approved knowledge, hotel settings and activity history.
- No public staff registration; new Auth users remain pending until approved.

## Local setup
```sh
cd dazabeth
cp .env.example .env.local
npm install
npm run dev
```

## Database and environment
Use only the dedicated Dazabeth Supabase project. Run `supabase/schema.sql` there.

Set these Vercel variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `GROQ_API_KEY`, optional `GROQ_MODEL`
- `GEMINI_API_KEY`, optional `GEMINI_MODEL`
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `DASHBOARD_NOTIFICATION_EMAIL` (optional notifications)
- `NEXT_PUBLIC_SITE_URL`

The browser receives only the publishable Supabase key. Guest writes run through narrowly scoped Postgres functions; the private dashboard uses Supabase Auth and RLS. No service-role key is required by the app or included in browser code.

## First administrator
1. Create the intended first staff user in Dazabeth Supabase → Authentication → Users.
2. The Auth trigger creates a pending profile.
3. Run this one-time SQL in the Dazabeth project, replacing the example email:
```sql
update public.profiles set role='admin',is_active=true,updated_at=now()
where lower(email)=lower('approved-admin@example.com');
```
4. Additional users can be activated as `staff` after they sign up.

Staff sign in at `/login`; the private portal is at `/admin`.

## Guest workflow and AI
An enquiry, follow-up task and activity event are created transactionally. Email alerts are optional through Resend. An enquiry is not a confirmed reservation. The assistant uses only published owner-approved knowledge and does not invent rates, availability, capacity, amenities or policies. Chat is saved only after the visitor opts in.

## Before public launch
Hotel management must confirm the real address and phone, verify room types, amenities, dining, events, rates and policies, provide approved privacy/retention wording, and replace illustrative photos with property-owned or licensed imagery. Add Groq/Gemini and Resend credentials as needed. Robots remain noindex until the business facts and photos are approved.
