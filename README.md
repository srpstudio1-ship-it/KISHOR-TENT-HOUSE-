# Kishor Tent House — Version 100.1

## Three separate public pages
- `index.html`: premium home page, services, business story, planning process, contact and location.
- `gallery.html`: separate visual portfolio with filters, image/video lightbox and owner-published media.
- `enquiry.html`: dedicated enquiry form, private reference + phone status lookup and direct contact.
- Exact owner-supplied Google Maps pin: https://maps.app.goo.gl/FCrkx3vYQatsKN9s8

## Hidden owner workspace
`owner-console.html` is not linked from public navigation. It requires Supabase email/password authentication and a matching `owner` or `admin` role in `public.admin_users`. URL secrecy is not the security boundary; Supabase Auth and RLS enforce access.

## 50 operational modules
Client CRM; event calendar; date blocks; event checklists; tasks/reminders; client preferences; guest planner; venue surveys; event timelines; booking notes; quotation register; quotation line items; GST invoice records; payment ledger; advance register; outstanding dues; receipts; expenses; vendor bills; discount approvals; inventory catalogue; stock inward/outward; event allocations; returns/damage; stock valuation; furniture/tent/decor/lighting inventory; vendor directory and quotations; purchase orders; vendor payments; staff directory, attendance, assignments and payroll estimates; vehicle register and driver schedule; service catalogue; rate cards; promotions; customer feedback; contracts/documents; FAQ library; gallery captions; AI knowledge planning; maintenance; team handovers.

Each module has its own fields and supports cloud record create/read/update/delete, search and export. The modules are structured operational record tools, not a complete GST filing, accounting, payroll, barcode inventory or fleet-dispatch system. Four live browser calculators cover GST estimate, discount, payment balance and stock valuation.

## Gemini assistant
The Edge Function retrieves owner-published `business_knowledge` records as grounding/reference context. This is RAG, not model fine-tuning or weight training. Put verified services, packages, prices, policies and FAQs in the owner knowledge area. Never include customer secrets.

Store secrets only in Supabase Edge Function Secrets:
- `GEMINI_API_KEY` (new replacement key)
- `GEMINI_MODEL` (optional)
- `AI_RATE_LIMIT_SALT` (at least 32 random characters)

Never commit a Gemini key or Supabase service-role key.

## Free hosting
GitHub Pages is free for a public repository static site. Supabase Free has quotas and limits. Gemini API free-tier availability and rate limits depend on the model and region. No unlimited free database, media storage, bandwidth or AI usage is promised.

## Deployment
1. Create a Supabase project and run `supabase/schema.sql`.
2. Create the owner in Supabase Auth and assign the owner role using the SQL comment at the end of the schema.
3. Add Supabase URL and anon/publishable key in `js/supabase-config.js` only. Never use a service-role key in browser code.
4. Add Gemini secrets to Supabase Edge Function Secrets and deploy `supabase/functions/gemini-chat/index.ts` as `gemini-chat`.
5. Test owner login, booking insert/status lookup, media upload/publish, module CRUD and Gemini before launch.
6. Publish GitHub Pages from the release branch root after review/merge.

Existing browser localStorage/IndexedDB data is not automatically migrated. An enquiry is not a confirmed booking until staff confirms scope, availability, price and terms.
