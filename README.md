# Deurali Travel — private concept website

Bespoke responsive concept based on Deurali Travel's published business profile and supplied logo.

## Stack
- Next.js App Router, React, TypeScript
- Custom responsive CSS design system
- Supabase Postgres for enquiry storage (server-side only)

## Development
Run `npm install`, `npm run dev`, `npm run typecheck`, and `npm run build`.

## Deployment policy
Vercel project belongs to the gm3499741 team. Only `main` is enabled for automatic Git deployments. All other branches are disabled in `vercel.json` and the primary Vercel project's ignored-build rule. Merge to main is the deployment gate.

## Enquiries
Review and run `supabase/schema.sql`, then configure `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in Vercel. Never expose the service role key to the browser. Until configured, the endpoint reports that the preview inbox is disconnected.

## Preview boundary
This is a private concept, not an authorised live replacement. Do not connect Deurali's official domain, publish legal claims, send customer emails or collect real customer information until the business approves the content, privacy policy, processing arrangements and integrations. No invented fares, bookable packages, testimonials, opening hours or certification claims.
