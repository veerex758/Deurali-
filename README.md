# Deurali Travel — private concept website

A responsive website concept based on Deurali Travel's published business profile and supplied logo.

## Stack
- Next.js App Router
- React and TypeScript
- Custom CSS design system
- Supabase Postgres enquiry storage (server-side only; configure before accepting real leads)

## Local development
```bash
npm install
npm run dev
```

## Enquiry storage setup
1. Create or select the project-approved Supabase project.
2. Review and run `supabase/schema.sql`.
3. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to Vercel Preview environment variables (never expose the service role key to the browser).
4. Redeploy the preview and submit a test enquiry with non-personal test data.

Until these settings are configured, the form will clearly report that the enquiry inbox is not connected. It will not pretend to have sent or stored a request.

## Preview / launch boundary
This is a private concept for review, not an authorised live replacement website. Do not attach Deurali's official domain, publish legal claims, send customer emails, or collect real customer information until Deurali approves the content, privacy policy, processing arrangements and integrations.

## Brand
The colour system retains the sampled green from the supplied logo and uses forest green, emerald, warm ivory and restrained champagne details to elevate the original identity.
