# Nepal concept experience

The Nepal website is isolated under `/nepal` and uses separate `nepal_knowledge` and `nepal_enquiries` tables. It does not insert into the UK `leads`, `conversations` or `messages` tables.

## Pages
- `/nepal`
- `/nepal/destinations`
- `/nepal/trekking`
- `/nepal/adventure`
- `/nepal/wildlife`
- `/nepal/culture`
- `/nepal/holidays`
- `/nepal/stays`
- `/nepal/about`
- `/nepal/contact`
- `/nepal/plan-your-trip`

## AI assistant
`/api/nepal/assistant` reads published records from `nepal_knowledge`. Groq is primary and Gemini is fallback, using the existing server-only provider keys. Directory-listed entries are labelled as not company-confirmed. The prompt forbids invented prices, inventory, packages and availability. Chat messages are not stored; visitors are asked not to share sensitive details.

## Enquiry workflow
`/api/nepal/enquiries` validates the form, checks explicit contact consent and a honeypot field, then calls `submit_nepal_website_enquiry`. Successful enquiries are stored in `nepal_enquiries` and appear at `/admin/nepal-enquiries`. They remain separate from UK leads.

## Supabase
Apply `supabase/migrations/20261209010000_nepal_enquiry_workflow.sql`. The migration is additive and uses the existing server-side agent secret validator. It enables RLS and explicitly grants public SELECT only on published knowledge records. Enquiry inserts are available only through a server-side RPC guarded by the server-only `DEURALI_AGENT_SECRET` (or optional `NEPAL_AGENT_SECRET`).

Existing Supabase variables can be reused. Optional Nepal-only overrides: `NEPAL_SUPABASE_URL`, `NEPAL_SUPABASE_PUBLISHABLE_KEY`, and `NEPAL_AGENT_SECRET`.

## Publication boundary
This remains a private, noindex concept. Do not deploy or accept real customer enquiries until Deurali approves its identity, contact details, service catalogue, privacy notice and terms. Directory contact details and service categories require reconfirmation.