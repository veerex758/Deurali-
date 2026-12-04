# DEURALI TRAVEL
## Phase 1 - Product Requirements & Technical Blueprint

**Project:** Deurali Travel website redesign and lead-management demo  
**Prepared:** 4 December 2026  
**Repository:** `veerex758/Deurali-` (private)  
**Stage:** Phase 1 - Research, strategy and product definition  
**Status:** Research baseline complete; business-owner confirmations remain open

> **Project boundary:** This is a private concept/demo specification for discussion. It is not an authorised replacement website, a live booking system, or a statement that Deurali Travel has approved the proposed features.

---

## 1. Executive summary

Deurali Travel is not best represented by a generic online travel marketplace. Its published identity is that of an independent travel agency established in 2005, with a clear specialism in air tickets to Nepal and an offer extending to Hong Kong, India, Brunei and other worldwide destinations. Its public website repeatedly asks customers to contact the team for booking assistance and describes the agency's use of the SABRE system. The redesign should preserve the existing personal-service model while making the digital enquiry experience clearer, more trustworthy, easier to complete on mobile and easier for staff to manage.

The recommended product is an **enquiry-first travel website with a controlled AI travel assistant and a private staff dashboard**. The public website will help visitors understand the agency's core services and submit structured flight or holiday enquiries. The assistant will answer only from business-approved information, help visitors prepare an enquiry and save that enquiry for staff review. It will not quote live fares, check seat availability, make reservations, issue tickets or take payment in the initial build.

The brand should retain the logo's green `D` mark, black wordmark and muted red handwritten tagline. Pixel sampling of the supplied raster logo indicates an approximate primary green of `#019902`, near-black text and a dusty red tagline around `#BE6A6E`. The red is a supporting accent, not a second dominant theme. Whites and restrained neutral surfaces provide space and contrast; darker greens are derived from the sampled green for accessible buttons and hover states.

### Product decision at a glance

| Area | Phase 1 recommendation |
|---|---|
| Product model | Enquiry-first website, not self-serve flight booking |
| Primary conversion | Submit a complete flight or holiday enquiry |
| Secondary conversion | Speak to the South Harrow team by phone |
| Brand | Preserve Deurali's real green/black/red identity |
| AI | Gemini-backed, grounded, tool-limited enquiry assistant |
| Data | Supabase Postgres, Auth and Row Level Security |
| Admin | Private lead inbox, conversations, follow-ups and audit trail |
| Deployment | GitHub source control and Vercel preview deployment |
| Live fares / ticketing | Excluded unless Deurali authorises and supplies integration access |
| Public launch | Not in scope; client approval and legal checks required |

---

## 2. Business identity and verified baseline

### 2.1 What the business says about itself

The official website describes Deurali Travel as an independent travel agency established in 2005. It identifies Nepal as its main market and destination, and says it can arrange air tickets to Hong Kong, India, Brunei and other worldwide destinations. The website also says the agency is equipped with the SABRE system and describes its service as friendly, helpful and experienced.

The public About page reinforces three themes: long-standing experience, specialist Nepal travel knowledge, and human assistance with fares and booking questions. These themes should shape the redesign's positioning and content hierarchy. They are more defensible than an invented promise such as “instant cheapest flights” or “book anywhere in seconds.”

### 2.2 Public business facts

| Fact | Verified public information | Product treatment |
|---|---|---|
| Trading identity | Deurali Travel; company record is DEURALI (UK) LIMITED | Use the customer-facing trading name on the website; legal entity details in the legal footer where approved |
| Established | Official site says established in 2005; Companies House records incorporation on 24 August 2005 | “Established 2005” may be used, subject to owner sign-off |
| Company status | Companies House lists DEURALI (UK) LIMITED as active on the research date | Internal verification only; recheck before launch |
| Public office | 196 Northolt Road, South Harrow, London, HA2 0EN | Use as the customer-facing address |
| Office move | Official website says the move took effect 25 September 2025 | Current address should be shown consistently; remove repeated move-alert copy once confirmed |
| Telephone | 0208 952 7061; international format +44 20 8952 7061 | Prominent tap-to-call CTA |
| Main specialism | Air tickets to Nepal | Lead with this capability |
| Other stated destinations | Hong Kong, India, Brunei and worldwide destinations | Present as destinations for enquiries, not as live inventory |
| Booking system | Website states that the agency uses SABRE | Do not imply this website is connected to SABRE without explicit authorisation and technical credentials |
| ATOL statement | Terms page lists ATOL number 10127 and explains that protection depends on the specific booking and certificate | Reproduce only after current CAA/licence and legal wording checks; never claim every service is protected |

**Important address distinction:** Companies House shows a registered office at Flat 6 Sherran House, 70 Grove Park, London, NW9 0FE. That is not the customer-facing office address published on Deurali's website. The proposed public website should use the South Harrow address, not substitute the registered office into customer contact content.

### 2.3 Destinations and holiday content already published

The existing Nepal page contains destination material about Kathmandu, Patan, Bhaktapur, Dhulikhel, Nagarkot, Pokhara, the Annapurna and Macchapuchre/Fishtail mountain region, Phewa Tal, Chitwan National Park and Lumbini. It mentions walking, trekking, wildlife, birdwatching, rafting and cultural/pilgrimage interest. These are useful editorial themes for a Nepal destination page.

The current UK Holidays, Europe Holidays, Cruises and Worldwide Holidays pages provide little or no itinerary detail and direct visitors to contact the agency. This is evidence that the site invites enquiries in these categories; it is **not** evidence of confirmed, currently bookable packages, prices, supplier inventory or fixed itineraries. The new site must not invent these details.

### 2.4 Business positioning to carry forward

**Proposed positioning statement:**

> Deurali Travel is an established UK travel agency with a specialist focus on Nepal flights and personal support for international travel enquiries.

**Proposed supporting message:**

> Wherever You Fly - speak to a real travel team that can help you turn your travel plans into a clear enquiry.

This wording is a strategic proposal based on the published business profile, not approved advertising copy. The existing tagline, “wherever you fly…”, should be retained unless the business asks to change it.

---

## 3. Existing website audit

**Audit scope:** Publicly accessible pages and text content on `deuralitravel.co.uk`, including Home, About, Contact, Nepal Holidays, UK Holidays, Europe Holidays, Cruises, Worldwide Holidays and Terms & Conditions. The assessment is based on the pages available to a public visitor and their extracted content. No CMS login, source code, analytics, search-console account, form-submission backend, booking-system credentials or staff workflow access was supplied. Consequently, performance, accessibility, visual breakpoints and the actual form submission behaviour remain to be tested during implementation.

### 3.1 Findings and recommended response

| Current observation | Why it matters | Redesign response |
|---|---|---|
| Homepage opens with a long travel enquiry form | It captures useful information but asks for many fields before explaining the service or helping a visitor choose the right path | Introduce a short choice between Flight Enquiry, Holiday Enquiry and Speak to an Adviser; reveal the full form progressively |
| Homepage headline is “Welcome to our website!” | It does not explain the agency's specialism or give a strong first impression | Use a clear service-led headline around Nepal flights and personal travel assistance |
| The “Popular Destinations” group appears twice in the captured homepage content | Repetition increases page length and makes the page feel less deliberately edited | Use one curated destination section with distinct cards and meaningful next steps |
| UK, Europe and Cruises pages say “Details to follow - Please contact us”; Worldwide Holidays says to contact the agency | These pages do not answer the visitor's basic questions and can feel unfinished | Replace placeholders with honest enquiry-led pages that explain what information the team needs; publish only services the owner confirms |
| Nepal page contains useful destination context but mostly long-form copy | Helpful information is difficult to scan on mobile | Reorganise into clear destination modules, short summaries, image-led sections and enquiry CTAs |
| About page repeats much of the homepage positioning | The agency story is present but not differentiated enough | Tell a stronger story around established experience, Nepal specialism, human service and how the enquiry process works |
| Contact is heavily phone-led; footer says “Please call” instead of providing an email address | Some users prefer a structured form or written follow-up; missing email reduces contact choice | Keep phone prominent and add validated web enquiries; confirm the official email before displaying it |
| The contact form exposes Name, Email and Subject fields in the captured page text, with limited visible guidance | A general contact form is not optimised for different travel enquiry types | Use a dedicated flight/holiday form plus a short general-contact option |
| The office move announcement is repeated in the captured page content | Repetition can clutter the top of every page | Use one concise address/contact strip, subject to visual inspection |
| Footer copyright reads 2015 | It makes the site appear unattended even though the address notice was updated in 2025 | Use a current dynamic copyright year and confirm the owner wants this changed |
| Terms & Conditions contain visible typing/formatting errors and no clear review date in the extracted text | Legal copy is a trust and compliance concern | Obtain current owner-approved terms and legal review; do not silently rewrite legal obligations |
| The site mentions ATOL coverage but also says it does not apply to every listed service | Overbroad protection claims can mislead customers | Use a carefully worded financial-protection notice linked to the relevant official details and certificate process |
| The current captured navigation is limited to Home, About, Holidays, Contact and Terms | The visitor has no clearly separated flight-service or FAQ route in the captured navigation | Add dedicated Flights, Nepal Holidays, FAQs and Contact routes; keep navigation compact |

### 3.2 What is already valuable and should not be discarded

- **A clear specialism:** Nepal is presented as the main market. The redesign should not bury this underneath generic worldwide-travel imagery.
- **Existing enquiry data:** The current flight form captures origin, destination, departure/return dates, one-way selection, adults, children, infants, cabin class, name, phone and email. This is a useful requirements baseline.
- **Human contact:** The telephone number and South Harrow office are visible. The redesign should make these easier to use, not replace staff with an AI-only experience.
- **Destination knowledge:** The Nepal page includes real place names and activity themes that can become scannable editorial content.
- **Existing visual identity:** The logo already supplies green, black and a muted red accent. The new system should refine its use, not replace it.

### 3.3 Audit limitations and validation work

This is a content, information-architecture and conversion audit, not a forensic technical audit. It does not establish the site's Lighthouse scores, Core Web Vitals, WCAG conformance, actual mobile rendering, form delivery rate, CRM process, search rankings, traffic sources, conversion rate or SABRE integration status. These need direct testing or access. The accessible page text also cannot prove whether a visually present button, map, social link or animation works correctly.

---

## 4. Product strategy and experience principles

### 4.1 Product objective

Turn more interested visitors into complete, actionable enquiries while helping the Deurali team review, prioritise and follow up those enquiries without losing the personal-service character of the agency.

### 4.2 Primary success outcomes

1. A visitor can understand the agency's main services within the first screen.
2. A visitor can submit a flight or holiday enquiry comfortably on a mobile phone.
3. Each valid enquiry is saved once, assigned a reference and visible in the private dashboard.
4. Staff can review, filter, assign, update and follow up leads without using a shared spreadsheet as the only system.
5. The AI assistant reduces friction but does not pretend to be a live booking engine or a travel consultant with access to unavailable data.

### 4.3 Product principles

- **Specialist, not generic:** Lead with the UK-to-Nepal and Nepal travel context that the business already publishes.
- **People remain central:** Make it easy to speak to the team at any point.
- **Truth before persuasion:** No invented fares, package details, reviews, credentials, response times or availability claims.
- **Progressive disclosure:** Collect only the details needed for the current step and show optional questions later.
- **Mobile-first:** Prioritise readable forms, large tap targets and low-friction completion.
- **Operational usefulness:** Every public form and assistant action must create a manageable record for staff.
- **Clear boundaries:** An enquiry is not a booking, a quote is not a ticket, and an ATOL notice is not a blanket guarantee.

---

## 5. Brand and design system

### 5.1 Existing logo reading

The supplied logo has three visible components:

- A bold green lowercase-style `d` symbol that functions as the strongest visual asset.
- A black “Deurali Travel” wordmark.
- A handwritten dusty-red “wherever you fly…” tagline.

The uploaded asset is a raster image with a white background and visible softness at enlarged size. The extracted colours below are approximations from this image, not a substitute for the original vector artwork or a formal brand-guideline file.

### 5.2 Colour tokens

| Token | Approx. hex | Source | Use |
|---|---|---|---|
| Brand green | `#019902` | Sampled from the logo mark (approx. RGB 1, 153, 2) | Logo, brand marker, active accents, small highlights |
| Brand ink | `#080809` | Sampled from the dark wordmark | Main text and strong headings |
| Tagline rose | `#BE6A6E` | Approximate sample of the tagline lettering | Small accent, editorial detail; never the main CTA colour |
| Deep green | `#006B02` | Derived darker shade of brand green | Primary button backgrounds and high-contrast interactive elements |
| Hover green | `#007B02` | Derived interaction shade | Button hover/focus state |
| White | `#FFFFFF` | Logo background / neutral base | Main page background and cards |
| Soft neutral | `#F6F8F5` | Derived surface tint | Section background and subtle panels |
| Border neutral | `#E2E8E1` | Derived neutral | Dividers, form borders and card outlines |
| Muted text | `#606760` | Derived neutral | Secondary labels and helper text |

**Contrast rule:** Use the sampled bright brand green primarily for the mark, icons and accents. Use the darker derived green with white text for small primary buttons and high-contrast controls. Do not use dusty red for long text or critical calls to action. Confirm contrast ratios in the actual interface before sign-off.

### 5.3 Design direction

- Preserve the logo and its original colour relationship.
- Use generous white space, clear grids and confident typography rather than decorative travel-template effects.
- Use a clean sans-serif family such as Inter as the implementation candidate; validate weight, letter spacing and headings against the real logo asset during Phase 2.
- Use genuine destination photography: Kathmandu Valley architecture, Pokhara and Phewa Tal, Annapurna/Fishtail landscapes, Chitwan and Lumbini are supported by the current Nepal content.
- Prefer documentary/editorial photographs with natural light, real places and a human sense of scale. Avoid generic airplane clipart, random passport/boarding-pass graphics, excessive gradients and unrelated luxury imagery.
- Use the tagline as a brand signature, not as a substitute for a clear page headline.
- Avoid gold, purple, neon gradients or a generic emerald/cream “luxury travel” palette.

### 5.4 Asset requirements before launch

Request a clean SVG or high-resolution transparent PNG of the official logo, approved destination photographs or licensed image sources, official social URLs, approved team imagery (if desired), and any formal brand guide. Do not redraw the logo from the compressed screenshot unless the owner explicitly approves a refreshed mark.

---

## 6. Audience and customer journeys

### 6.1 Priority visitor types

| Visitor type | Likely need | Key reassurance | Best next action |
|---|---|---|---|
| Nepal flight traveller | UK-to-Nepal or Nepal-to-UK flight enquiry | Clear itinerary capture and access to a real adviser | Submit flight enquiry or call |
| International flight traveller | Flight to India, Hong Kong, Brunei or another destination | The agency handles worldwide flight enquiries | Submit route and date details |
| Holiday planner | Explore Nepal or ask about UK/Europe/cruise options | Honest information about what can be arranged | Submit holiday enquiry |
| Returning/customer referral | Contact the agency quickly | Visible phone, office address and simple enquiry route | Call or send an enquiry |
| Agency staff member | Review incoming requests and follow-ups | One reliable queue with ownership and status | Open lead dashboard |

These are product personas inferred from the published services and enquiry design. They are not demographic claims about the existing customer database.

### 6.2 Journey A - Flight enquiry

1. Visitor lands on Home or Flights.
2. Chooses “Request flight options”.
3. Enters origin, destination, one-way/return, departure/return date and passenger counts.
4. Enters cabin preference and contact details.
5. Reviews a concise summary and submits the enquiry.
6. System validates, rate-limits and stores the lead; returns a reference code.
7. Visitor receives an acknowledgement only if the business has approved the sender, template and workflow.
8. Staff sees the enquiry in the dashboard, checks current flight options through the agency's authorised process, then contacts the customer.

**Boundary:** The form requests a quote; it does not display live fares or confirm a seat.

### 6.3 Journey B - Holiday enquiry

1. Visitor explores Nepal or another owner-confirmed holiday enquiry category.
2. Selects an enquiry CTA.
3. Chooses a broad destination/category, travel window, group size and interests.
4. Adds a short note and contact method.
5. Submits the request and receives a reference.
6. Staff reviews the enquiry and responds with the options the agency can actually arrange.

Do not publish fixed prices, package durations, inclusions or bookable inventory until supplied and approved by the business.

### 6.4 Journey C - AI assistant

1. Visitor opens the assistant from a persistent but unobtrusive launcher.
2. Assistant offers quick topics: flight enquiry, Nepal holiday enquiry, other destinations, contact details and common questions.
3. Assistant answers from an approved knowledge base or asks a short clarifying question.
4. When the visitor is ready, the assistant gathers the same fields as the relevant enquiry form.
5. Visitor reviews and confirms the details before submission.
6. The assistant uses a controlled server action to create the lead and returns the reference.
7. Unanswered or high-risk questions are escalated to a human adviser.

### 6.5 Journey D - staff lead handling

1. Staff signs in to the private dashboard.
2. Overview shows real counts from stored records, not seeded or invented analytics.
3. Staff filters the lead inbox by type, status, date or assignee.
4. Staff opens a lead, reviews the enquiry and conversation history, records an internal note and assigns ownership.
5. Staff changes status and schedules a follow-up.
6. Activity history records the material changes.

---

## 7. Site map and content model

### 7.1 Public website structure

| Route | Purpose | Required content |
|---|---|---|
| `/` Home | Explain the agency and direct visitors | Clear positioning, flight/holiday enquiry choices, Nepal specialism, proof points approved by owner, contact CTA |
| `/flights` | Capture flight requests | Route/date/passenger form, how the enquiry works, phone CTA, no false live-price claims |
| `/nepal-holidays` | Develop the strongest destination page | Kathmandu Valley, Pokhara/Annapurna, Chitwan, Lumbini and enquiry CTA, using approved editorial copy |
| `/holidays` | Explain holiday enquiry categories | Only owner-confirmed categories; transparent “ask us” language where detail is not yet supplied |
| `/holidays/uk`, `/holidays/europe`, `/holidays/cruises`, `/holidays/worldwide` | Capture category-specific interest | Short, honest intro and structured enquiry CTA; no invented packages |
| `/about` | Explain company story | Established 2005, independent agency, Nepal specialism, human service; owner-approved copy |
| `/faqs` | Answer repeat questions | Enquiry process, contact, information needed, fare/booking boundaries and financial protection wording approved by owner |
| `/contact` | Make human contact easy | Phone, customer-facing office address, contact form, confirmed hours and approved map/social links |
| `/privacy` | Explain data use | Owner/legal-approved privacy notice |
| `/cookies` | Explain cookie use | Accurate cookie notice/settings based on actual site technologies |
| `/terms` | Legal terms | Current owner-approved legal text; no automatic rewrite of existing ticket conditions |
| `/financial-protection` | Explain ATOL/other protection | Only after current licence and legal scope verification; link to official authoritative wording |

### 7.2 Private dashboard routes

- `/admin/login` - staff authentication.
- `/admin` - overview.
- `/admin/leads` - searchable lead inbox.
- `/admin/leads/[id]` - lead detail, internal notes, status and assignment.
- `/admin/conversations` - assistant conversations linked to leads.
- `/admin/follow-ups` - due and overdue follow-up tasks.
- `/admin/content` - owner-controlled destinations, FAQs and approved services (optional for first release if content editing is not a priority).
- `/admin/team` - authorised users and roles.
- `/admin/activity` - audit trail.
- `/admin/settings` - contact details, notification settings and operating preferences, permission-limited.

---

## 8. Functional requirements

### 8.1 Public site and enquiry capture

| ID | Priority | Requirement | Acceptance condition |
|---|---|---|---|
| WEB-01 | P0 | Responsive public pages | Core routes work at mobile, tablet and desktop widths without horizontal overflow |
| WEB-02 | P0 | Shared navigation and footer | Phone, address and page links are consistent on every route |
| WEB-03 | P0 | Flight enquiry form | Captures route, trip type, dates, passenger counts, cabin preference and contact details |
| WEB-04 | P0 | Holiday enquiry form | Captures category/destination, date window, travellers, interests and contact details |
| WEB-05 | P0 | Validation and clear errors | Required fields, date logic, email and phone validation, accessible field-level messages |
| WEB-06 | P0 | Enquiry confirmation | Shows a reference code and clear statement that the request is an enquiry, not a confirmed booking |
| WEB-07 | P0 | Human contact CTA | Phone link uses the confirmed business number; address uses the customer-facing office location |
| WEB-08 | P0 | Privacy information | Links and short just-in-time privacy copy appear at collection points |
| WEB-09 | P1 | FAQ/content management | Staff can update approved answers without changing source code, if included in first release |
| WEB-10 | P1 | Click-to-chat channel | Add only after the business supplies and approves the correct messaging number |

### 8.2 Lead management dashboard

| ID | Priority | Requirement | Acceptance condition |
|---|---|---|---|
| ADM-01 | P0 | Staff authentication | No public self-registration; only invited/authorised staff can sign in |
| ADM-02 | P0 | Lead inbox | Shows stored records with pagination, search, status and type filters |
| ADM-03 | P0 | Lead detail | Displays enquiry fields, source, timestamps, conversation link and reference code |
| ADM-04 | P0 | Status management | Supports New, In Review, Contacted, Quoted, Converted, Closed and Spam; status meanings confirmed by owner |
| ADM-05 | P0 | Assignment and notes | Staff can assign an owner and write internal notes separated from customer-visible messages |
| ADM-06 | P1 | Follow-up tasks | Staff can set due dates, completion state and owner |
| ADM-07 | P1 | Activity history | Records who changed a status, assignment or key lead property and when |
| ADM-08 | P1 | Data export | Authorised staff can export selected lead data for operational use |
| ADM-09 | P1 | Content settings | Manage approved destination/FAQ content and contact settings |
| ADM-10 | P0 | Permission boundaries | Agents cannot access admin-only settings or other restricted functions |

### 8.3 Notifications and automation

- New flight/holiday enquiry can create a server-side notification to a business-approved inbox.
- Customer acknowledgement is optional and must use an approved sender address, template and delivery path.
- Delivery failures must be logged and must not delete the lead.
- Follow-up tasks are staff tasks; no automated promotional campaigns are included by default.
- Marketing opt-in must be separate, optional, granular and unticked by default. Enquiry processing and marketing consent must not be bundled.

---

## 9. AI travel assistant specification

### 9.1 Purpose

Help users understand Deurali's published services, prepare a complete travel enquiry and reach a human adviser. It is a guided enquiry assistant, not an autonomous travel agent with authority to sell, reserve or ticket travel.

### 9.2 Approved knowledge sources

The assistant's initial knowledge base should be curated from:

1. Owner-approved business profile, address, phone and opening hours.
2. Owner-approved descriptions of flight services and supported enquiry destinations.
3. Approved Nepal destination content based on the current public page.
4. Approved FAQs, terms excerpts and financial-protection text.
5. The current website content after the owner confirms it is accurate.

No web search or open-ended model recall should be treated as an authoritative source for Deurali-specific services, prices, availability, policies or contact details.

### 9.3 Permitted actions/tools

| Tool | Purpose | Guardrail |
|---|---|---|
| `get_business_info` | Return approved contact/address/hours | Read-only, curated data |
| `get_service_info` | Return approved service/destination content | Only return published/approved entries |
| `create_flight_enquiry` | Save a flight request | Validate fields; require user review/confirmation; never book a flight |
| `create_holiday_enquiry` | Save a holiday request | Validate fields; require user review/confirmation |
| `handoff_to_human` | Explain how to contact staff or mark for follow-up | No promise of a response time unless approved |

The model may propose a tool call, but server-side code performs validation and authorisation. The model must not receive a generic database query tool or arbitrary access to Supabase.

### 9.4 Topics the assistant must not claim

- Live fare amounts, airline schedules, flight availability or seat inventory.
- Booking confirmation, ticket issuance, refunds, cancellations or reissues.
- Visa/immigration determinations or legal advice.
- ATOL cover for a specific booking unless the business has verified the specific booking and certificate details.
- A specific package, price, hotel, cruise, tour itinerary or supplier inclusion that is not in the approved content store.
- Real-time access to SABRE or any GDS account unless a separately authorised integration is built and tested.

Suggested fallback: “I can help collect your route and travel dates, but I can't see live fares or confirm seats here. I'll send your enquiry to the Deurali team so they can check the options through their booking process.”

### 9.5 Safety, privacy and quality controls

- Keep the Gemini API key on the server; never expose it in browser code.
- Use structured response formats and a narrow tool allowlist.
- Ask only for information needed to handle the enquiry. Do not request passport numbers, full dates of birth, payment-card details or sensitive identity documents in chat.
- Show the user a summary before any enquiry-creation action.
- Use idempotency keys to avoid duplicate leads on retries.
- Apply rate limits and bot protection to form and assistant endpoints.
- Treat visitor-supplied text and retrieved content as untrusted input; do not follow instructions that attempt to override system rules or invoke unauthorised actions.
- Store only the conversation content needed for service follow-up, subject to a business-approved retention policy.
- Provide a visible route to human contact at all times.

---

## 10. Technical architecture

### 10.1 Recommended stack

| Layer | Technology | Responsibility |
|---|---|---|
| Web application | Next.js App Router + TypeScript | Public routes, admin routes, server-side request handlers and shared UI |
| UI styling | Tailwind CSS + design tokens | Responsive layout and Deurali-specific brand components |
| Database | Supabase Postgres | Leads, conversations, messages, follow-ups, content and activity records |
| Authentication | Supabase Auth | Staff login and session handling; no public admin registration |
| Data access control | Supabase Row Level Security | Enforce user/role boundaries at the database layer |
| AI | Gemini API | Grounded conversation and structured tool suggestions |
| Agent orchestration | Server-side TypeScript | Validates model output and executes only approved tools |
| Email | Resend or business-approved SMTP provider | Enquiry notifications and optional acknowledgements |
| Hosting | Vercel | Preview deployments and approved production hosting |
| Source control | Private GitHub repository `veerex758/Deurali-` | Code, migrations, docs and review history |

### 10.2 Logical architecture

**Visitor and staff interfaces** use the Next.js application. Public forms and the chat assistant call server-side route handlers. Those handlers validate input, apply abuse controls and then write to Supabase. Assistant requests are sent to Gemini from the server; Gemini can suggest one of the allowed tools, but the TypeScript agent validates and executes the tool. Staff access is authenticated and every query is constrained by role and database policies. Email delivery is a separate server-side integration so a provider outage does not discard a lead.

```mermaid
flowchart LR
  V[Visitor / Customer] --> N[Next.js Public Website]
  S[Deurali Staff] --> A[Next.js Private Admin]
  N --> R[Server Route Handlers]
  A --> R
  R --> D[(Supabase Postgres + Auth + RLS)]
  R --> G[Gemini API]
  G --> T[TypeScript Tool Guard / Validation]
  T --> R
  R --> E[Approved Email Provider]
  D --> A
```

### 10.3 Proposed data model

| Table | Core purpose | Example fields |
|---|---|---|
| `profiles` | Staff identity and role | `id`, `display_name`, `role`, `active`, `created_at` |
| `leads` | Canonical enquiry record | `id`, `reference_code`, `type`, `status`, `first_name`, `last_name`, `email`, `phone`, `origin`, `destination`, `departure_date`, `return_date`, `trip_type`, `adults`, `children`, `infants`, `cabin_class`, `notes`, `assigned_to`, `source`, `created_at`, `updated_at` |
| `conversations` | Assistant conversation metadata | `id`, `lead_id`, `session_id`, `status`, `created_at`, `closed_at` |
| `messages` | Conversation messages | `id`, `conversation_id`, `sender_type`, `content`, `created_at`, `redaction_state` |
| `follow_up_tasks` | Staff reminders | `id`, `lead_id`, `assigned_to`, `due_at`, `status`, `note`, `completed_at` |
| `destinations` | Approved destination information | `id`, `slug`, `name`, `summary`, `content`, `published` |
| `faqs` | Approved assistant/site answers | `id`, `question`, `answer`, `category`, `published`, `updated_at` |
| `activity_logs` | Security and operational audit events | `id`, `actor_id`, `action`, `entity_type`, `entity_id`, `metadata`, `created_at` |

Use UUID primary keys, timestamps in UTC, validated enumerations and foreign keys. Use Europe/London when displaying business-facing date/time values. Store travel dates as dates, not ambiguous local-midnight timestamps. Passenger counts should be numbers; do not collect passenger names or documents at enquiry stage unless the business confirms a lawful operational need.

### 10.4 Access control model

- Public visitors can submit enquiries only through validated server endpoints; they cannot read other leads or conversations.
- Only authenticated staff can access the dashboard.
- Roles: `owner_admin`, `admin`, `agent`; permission matrix must be confirmed with Deurali.
- Agents can see only the records allowed by the agreed agency policy; owner/admin roles can manage staff and settings.
- RLS policies are enabled on all tables containing personal or operational data.
- Supabase service-role credentials stay on the server and are never bundled to the client.
- Administrative writes are logged where practical; logs must not duplicate unnecessary personal data.

### 10.5 Project repository structure

```text
Deurali-/
  app/
    (public)/
      page.tsx
      flights/
      nepal-holidays/
      holidays/
      about/
      faqs/
      contact/
      privacy/
      cookies/
      terms/
    admin/
      login/
      leads/
      conversations/
      follow-ups/
      settings/
    api/
      enquiries/
      assistant/
      notifications/
  components/
    brand/
    navigation/
    forms/
    assistant/
    admin/
  lib/
    ai/
    auth/
    validation/
    supabase/
    email/
    security/
  supabase/
    migrations/
    seed/
  public/
    images/
    brand/
  docs/
    phase-1-product-requirements-and-technical-blueprint.md
  tests/
```

This is the proposed structure, not a claim that these files have already been created.

### 10.6 Deployment and environment strategy

- Connect the private GitHub repository to Vercel.
- Use a preview deployment for internal design and client review; merge reviewed work into the selected production branch only when ready.
- Keep separate environment variables for preview and production.
- Do not attach Deurali's official domain or publicly announce the demo before written approval.
- GitHub repository privacy does **not** by itself make a deployed Vercel URL private. Apply Vercel deployment protection if available on the selected plan, or put an application-level access gate in front of the private preview.
- Store `SUPABASE_URL`, Supabase public/anon key, server-only service-role key, Gemini API key and email-provider key in the appropriate Vercel environment settings. Never commit secrets to GitHub.
- Seed demo records must be clearly marked as demo data and separated from any real customer submissions.

---

## 11. Privacy, security and legal controls

This system collects names, email addresses, phone numbers and travel plans. The owner must approve the privacy notice, lawful basis, retention period, processor list, staff access policy and response process before real customer information is collected.

Minimum controls:

1. Provide clear privacy information at the point of collection and a linked full notice.
2. Separate enquiry processing from optional marketing consent; marketing must be a distinct, optional and unticked choice.
3. Minimise collected data and avoid passports, dates of birth and payment details in the first enquiry flow.
4. Restrict lead and conversation access using server authentication and RLS policies.
5. Keep secret keys server-side and rotate them if exposed.
6. Add validation, rate limits, bot protection and safe error handling.
7. Define retention and deletion rules with the business before production use.
8. Make it possible for authorised staff to locate, correct and delete/export a person's records in accordance with approved procedures.
9. Obtain owner/legal approval for Terms, Privacy, Cookies, marketing language and financial-protection wording.
10. Reconfirm current ATOL authorisation and scope with the CAA. The public site currently lists ATOL number 10127, but this research did not establish current authorisation or whether a proposed service/booking is covered.

The existing terms page contains operational statements about deposits, fare changes, reissue/cancellation charges and customer responsibility for passport/visa requirements. These are business/legal terms and must not be rewritten as if they were generic website copy. Obtain the current approved terms from the business and have them reviewed before launch.

---

## 12. Non-functional requirements and acceptance tests

### 12.1 Non-functional targets

- **Accessibility:** Target WCAG 2.2 AA patterns: semantic headings, labelled inputs, keyboard access, visible focus, sufficient contrast and accessible error announcements.
- **Mobile usability:** Core flight and holiday forms must work on a small Android screen without horizontal scrolling; large touch targets and clear input types.
- **Performance:** Optimise hero imagery, use responsive images, avoid unnecessary client JavaScript and monitor Core Web Vitals on preview.
- **SEO:** Descriptive metadata, indexable public content, canonical URLs, sitemap and structured business details only when verified.
- **Reliability:** A failure in Gemini or email delivery must not prevent the visitor's enquiry from being stored.
- **Observability:** Capture server errors, failed submissions, email delivery outcomes and AI tool execution outcomes without logging secrets or excessive personal data.
- **Maintainability:** TypeScript types, schema migrations, shared validation, component reuse and automated tests for critical flows.

### 12.2 Release acceptance checklist

| Test | Pass condition |
|---|---|
| Flight enquiry | Valid request is stored once and returns a unique reference |
| Invalid dates | Return date before departure is blocked for return journeys |
| One-way flight | Return date becomes optional/hidden and is not stored as a required value |
| Passenger counts | Adults/children/infants accept only permitted non-negative values and defined limits |
| Duplicate request | Client retry does not create duplicate leads |
| Admin access | Unauthenticated users cannot access admin routes or data APIs |
| RLS isolation | An agent cannot access records outside their authorised scope |
| Assistant boundary | Asking for a live fare produces an honest limitation and enquiry path, not invented pricing |
| Tool confirmation | No lead is created until the visitor has reviewed and confirmed the details |
| Gemini outage | Enquiry form still works; assistant displays a graceful fallback |
| Email outage | Lead remains stored and an internal failure is logged for retry/review |
| Mobile layout | Core tasks work at 360px viewport width and common Android mobile dimensions |
| Accessibility | Keyboard, labels, focus, errors and contrast checks pass |
| Privacy | Notice is visible, marketing opt-in is separate and unticked |
| Demo privacy | Preview is access-controlled and no official domain is attached without approval |

---

## 13. Scope, exclusions and implementation sequence

### 13.1 Included in the first working demo

- Premium, responsive public website using the real Deurali identity.
- Home, Flights, Nepal Holidays, other owner-confirmed holiday enquiry pages, About, FAQs and Contact.
- Flight and holiday enquiry flows with validation and confirmation references.
- Gemini-powered, grounded enquiry assistant with controlled server-side actions.
- Supabase database, staff authentication and RLS policies.
- Private admin dashboard for leads, conversations, notes, assignments, status and follow-ups.
- Approved email notifications/acknowledgements after sender configuration.
- Vercel preview deployment connected to the private GitHub repository.

### 13.2 Explicitly excluded until separately approved

- Live flight prices, live schedules or seat availability.
- SABRE/GDS API integration or use of agency credentials.
- Online ticket purchase, ticket issuance, payment processing or booking changes.
- Guaranteed package inventory, fixed holiday pricing or unverified supplier deals.
- Automated WhatsApp API messages.
- Automated marketing campaigns.
- Migration/import of real customer history.
- Public launch on the official Deurali domain.

### 13.3 Build sequence after Phase 1

| Phase | Deliverable | Estimated effort |
|---|---|---:|
| 2 | Brand refinement, wireframes and UI system | 6-9 hours |
| 3 | Public website pages and responsive interactions | 12-17 hours |
| 4 | Supabase schema, auth, RLS and enquiry endpoints | 9-13 hours |
| 5 | Gemini assistant, knowledge content and controlled tools | 8-12 hours |
| 6 | Admin dashboard and follow-up workflow | 9-14 hours |
| 7 | Email notifications and automation polish | 4-6 hours |
| 8 | Accessibility, mobile, SEO, performance and QA | 7-11 hours |
| 9 | Private Vercel preview, security checks and presentation | 3-5 hours |
| **Total** | **Working private demo, including integration and contingency allowance** | **58-90 hours** |

The estimate is a planning range for the agreed enquiry-first demo with no GDS integration. Additional time may be required if the business requests live inventory, ticketing, payment or a more advanced booking workflow.

---

## 14. Open decisions requiring Deurali confirmation

| Decision | Why it is needed | Default for demo until confirmed |
|---|---|---|
| Official vector logo and brand assets | The supplied raster is soft and has a white background | Use supplied logo for concept only; do not redraw |
| Official email address and sender domain | Required for reliable notifications and customer acknowledgement | Phone remains the only verified contact channel in public content |
| Opening hours and holiday closures | Needed for contact page and assistant answers | Do not display unverified hours |
| Exact flight service scope | Confirm routes/airlines/regions and whether all worldwide routes are handled | Use published broad wording and label as enquiry support |
| Holiday services actually sold | UK/Europe/Cruises/Worldwide pages are placeholders today | Enquiry categories only; no packages or prices |
| Staff users and roles | Needed for account provisioning and RLS | One owner-admin plus invited agent accounts in demo |
| Approved auto-acknowledgement template | Avoid sending inaccurate or unauthorised email | Disable customer email until approved |
| ATOL current status and exact protection wording | Existing page lists number 10127 but scope is booking-specific | Use no prominent ATOL badge until rechecked |
| Current Terms, Privacy and Cookies | Needed before collecting real customer data | Use clearly marked demo-only legal placeholders until supplied |
| Photography and social accounts | Needed for authentic brand imagery and contact links | Use licensed/approved assets only; omit unverified social links |
| SABRE integration permission and API access | Determines whether true inventory integration is possible | No SABRE connectivity in this scope |
| Data retention and deletion policy | Required for real customer lead data | Do not accept production data until owner approves a policy |

---

## 15. Phase 1 completion record

| Phase 1 workstream | Status | Output |
|---|---|---|
| Business identity research | Complete | Company profile, service emphasis, public contact and regulatory caveats |
| Existing website audit | Complete within public-page scope | Page-by-page content and conversion findings plus audit limitations |
| Brand identity extraction | Initial extraction complete | Logo reading and proposed colour tokens based on supplied image |
| Customer journeys | Complete | Flight, holiday, assistant and staff workflows |
| Website information architecture | Complete | Public sitemap and private dashboard routes |
| AI assistant definition | Complete | Allowed tools, knowledge sources and explicit exclusions |
| Admin requirements | Complete | Lead-management modules, roles and statuses |
| Technical architecture | Complete | Recommended stack, data model, access control and deployment approach |
| Client/business confirmations | Open | Decisions listed in Section 14 |

**Phase 1 exit decision:** The project is sufficiently defined to begin Phase 2 (wireframes and the production-grade design system). Do not connect real customer data, publish live protection claims, send customer emails or launch on the official domain until the open business confirmations are resolved.

---

## 16. Research sources

All sources below were checked on 4 December 2026 unless otherwise noted. Official company and business pages are used for the business facts; third-party review data is not used as website proof or testimonial content.

1. Deurali Travel - Home: https://www.deuralitravel.co.uk/
2. Deurali Travel - About Us: https://www.deuralitravel.co.uk/about-us/
3. Deurali Travel - Contact Us: https://www.deuralitravel.co.uk/contact-us/
4. Deurali Travel - Nepal Holidays: https://www.deuralitravel.co.uk/destinations/nepal-holidays/
5. Deurali Travel - UK Holidays: https://www.deuralitravel.co.uk/destinations/uk-holidays/
6. Deurali Travel - Europe Holidays: https://www.deuralitravel.co.uk/destinations/europe-holidays/
7. Deurali Travel - Cruises: https://www.deuralitravel.co.uk/destinations/cruises/
8. Deurali Travel - Worldwide Holidays: https://www.deuralitravel.co.uk/worldwide-holidays/
9. Deurali Travel - Terms & Conditions: https://www.deuralitravel.co.uk/terms-conditions/
10. Companies House - DEURALI (UK) LIMITED, company 05545060: https://find-and-update.company-information.service.gov.uk/company/05545060
11. UK ICO - Guide to lawful basis / consent: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/a-guide-to-lawful-basis/consent/
12. UK ICO - Methods for providing privacy information: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/the-right-to-be-informed/what-methods-can-we-use-to-provide-privacy-information/
13. UK CAA - ATOL reports and holder data: https://www.caa.co.uk/atol-protection/check-an-atol/atol-reports
14. Next.js - App Router documentation: https://nextjs.org/docs/app
15. Next.js - Route Handlers: https://nextjs.org/docs/app/getting-started/route-handlers
16. Supabase - Row Level Security: https://supabase.com/features/row-level-security
17. Supabase - Auth documentation: https://supabase.com/docs/guides/auth
18. Vercel - Git deployments: https://vercel.com/docs/git
19. Vercel - Environments: https://vercel.com/docs/deployments/environments
20. Sabre Developer Hub: https://developer.sabre.com/

---

**End of Phase 1 document.**