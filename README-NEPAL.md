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
- `/nepal/privacy` (draft preview notice)

## AI assistant
`/api/nepal/assistant` reads published records from `nepal_knowledge`. Groq is primary and Gemini is fallback, using existing server-only provider keys. Directory-listed entries are labelled as not company-confirmed. The prompt forbids invented prices, inventory, packages and availability. Chat messages are not stored; visitors are asked not to share sensitive details.

## Enquiry workflow
`/api/nepal/enquiries` validates the form, explicit contact consent and honeypot, then calls `submit_nepal_website_enquiry`. Enquiries are stored in `nepal_enquiries` and shown at `/admin/nepal-enquiries`, separate from UK leads. The route is **disabled by default**. Set `NEPAL_ENQUIRIES_ENABLED=true` only after Deurali authorises collection and approves the final privacy notice and data-handling arrangements. It is not enabled by this commit.

## Supabase
Apply these migrations in timestamp order:
1. `supabase/migrations/20261209010000_nepal_enquiry_workflow.sql`
2. `supabase/migrations/20261209020000_nepal_knowledge_policy_refinement.sql`

The additive migration uses the existing server-side agent-secret validator. RLS is enabled on both tables; public SELECT is granted only for published knowledge records. Enquiry inserts are available through a server-side RPC guarded by `DEURALI_AGENT_SECRET` (or optional `NEPAL_AGENT_SECRET`).

Existing Supabase variables can be reused. Optional Nepal-only overrides: `NEPAL_SUPABASE_URL`, `NEPAL_SUPABASE_PUBLISHABLE_KEY`, and `NEPAL_AGENT_SECRET`.

## Publication boundary
This remains a private, noindex concept. Do not deploy or accept real customer enquiries until Deurali approves its identity, contact details, service catalogue, privacy notice, terms and data-processing arrangements. Directory contact details and service categories require reconfirmation.