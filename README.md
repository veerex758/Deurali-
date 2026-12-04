# Deurali Travel — private concept website

A bespoke, responsive concept for Deurali Travel, based on the agency's public business profile and the supplied Deurali logo.

## Stack
- Next.js 16 App Router, React 19 and TypeScript
- Deurali-specific responsive CSS design system
- Supabase Postgres enquiry persistence (server-side only)
- GitHub Actions for type-check, validation tests and production build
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

## CI
GitHub Actions runs for pull requests targeting `main`, pushes to `main`, and manual dispatch. The workflow does not deploy. It checks TypeScript, the enquiry validation unit tests and a full Next.js production build.

## Vercel deployment policy
Only `main` is enabled for Vercel Git deployments. Other branches are disabled in `vercel.json` and the primary Vercel project's ignored-build-step configuration. The secondary duplicate Vercel project is configured to ignore all Git builds. No Vercel deploy command exists in the GitHub Actions workflow.

## Supabase enquiry setup
1. Review `supabase/schema.sql` with the business owner.
2. Apply it only to the approved Deurali Supabase project.
3. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to Vercel Preview/Production environment settings only after authorisation. Never expose the service-role key to the browser.
4. Submit a clearly labelled test enquiry and verify its record in `public.leads`.

Until credentials and the table are configured, the API returns a visible preview error and does not claim that an enquiry was saved.

## Preview and client approval boundary
This is a private concept preview, not an authorised replacement website. Do not attach Deurali's official domain, send customer emails, collect real customer information or publish legal/protection claims until the business approves the website copy, privacy notice, terms, data retention, processing arrangements and integrations.

The site does not invent fares, ticket availability, bookable packages, customer testimonials, opening hours, email addresses or current regulatory credentials.
