# Kishor Tent House — Public Website & Private Owner Workspace

## Public website pages

The public website is split into three separate pages:
- `index.html` — Home, services, business approach and contact information.
- `gallery.html` — Portfolio/inspiration gallery with filters and lightbox. Owner-published media is loaded from Supabase Storage when configured; inspiration images remain as a fallback.
- `enquiry.html` — New event enquiry form, WhatsApp continuation and private enquiry-status lookup.

The pages share a responsive design system in `css/style.css` and common interaction logic in `js/site.js`. The bilingual switch is English/Hindi.

## Private owner console

The owner workspace is at `owner-console.html`. It is deliberately not linked from public navigation and carries noindex directives. It is protected by Supabase Auth **and** a database check for the `owner` or `admin` role. A hidden URL or a front-end password is not security; do not add a hard-coded password to browser code.

After Supabase is configured, the console includes dedicated booking management, cloud photo/video upload and publish controls, a 50-category business record workspace, four local calculators, AI knowledge editing, activity logs and JSON export.

### About the 50 tools

The 50 named workspaces are persistent record categories. Each supports create, list, edit, delete and export via the shared `business_records` table, with a title, amount, date, status and notes/JSON details. They are useful for organising event and business records, but they are **not 50 independent specialist ERP applications**. Detailed accounting, automated payroll, inventory reservation, GST-compliant invoice issuance, double-entry ledger, SMS reminders and staff/vehicle automation would need further dedicated logic and integrations before being described as complete.

The browser calculators provide quick GST arithmetic, discount, balance and stock-valuation estimates. They are not a replacement for a verified tax invoice or accounting system.

## Gemini assistant

The public assistant calls the Supabase Edge Function `gemini-chat`. The Gemini API credential must exist only as the server-side `GEMINI_API_KEY` Edge Function secret. Never paste it into a public file, HTML, JavaScript, a GitHub issue or a chat.

The owner console's AI knowledge editor stores verified business facts in `public.business_knowledge`. The Edge Function retrieves published items and supplies them as reference context to Gemini. This is retrieval/grounding based on owner-entered information, **not fine-tuning or retraining Gemini's model weights**. Only place non-sensitive business information, such as confirmed services, pricing rules, package details and FAQs, in the public AI knowledge base. Do not place customer details, phone numbers, private bookings, passwords or OTPs there.

## Supabase setup (free plan has limits)

The public configuration at `js/supabase-config.js` intentionally contains blank values. Online booking persistence/status lookup, owner sign-in, cloud gallery and Gemini responses will not work until a Supabase project is configured.

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL Editor.
3. Create the owner account in Authentication → Users; disable public sign-ups.
4. Run the owner-role SQL at the end of `supabase/schema.sql`, replacing `YOUR_OWNER_EMAIL` with the actual owner account email.
5. Add only the Supabase Project URL and anon/publishable key to `js/supabase-config.js`. Never use a service-role/secret key in the browser.
6. Set Edge Function secrets:
   - `GEMINI_API_KEY` = a newly issued key from Google AI Studio
   - `AI_RATE_LIMIT_SALT` = a random secret of at least 32 characters
   - `GEMINI_MODEL` = optional model override
7. Deploy `supabase/functions/gemini-chat/index.ts` as `gemini-chat`.
8. Test bookings, private status lookup, owner role enforcement, gallery upload/publishing and the assistant.

The schema sets the gallery bucket's maximum file size to 50 MB to align with the current free-tier per-file upload limit. Free database/storage/bandwidth and function quotas still apply; inactive free projects may pause. Check the live Supabase plan limits before relying on it for ongoing business operations.

## Free Google hosting and Google Search

`firebase.json` is included for Firebase Hosting. Deploy instructions are in [FREE-HOSTING-SETUP.md](FREE-HOSTING-SETUP.md). The repository has not been deployed to a Firebase project yet: the owner must create a Firebase project and authenticate the Firebase CLI with their Google account. Do not assume a production URL exists until Firebase confirms deployment.

GitHub Pages is not the recommended final host for this commercial business website because GitHub says Pages is not intended for free hosting of websites primarily facilitating business. Firebase Hosting Spark has no-cost static hosting quotas; usage limits apply and the service can be restricted when limits are exceeded.

To appear in Google Search, verify the deployed Firebase site in Google Search Console and submit its sitemap. Crawling, indexing, ranking and timing are controlled by Google and cannot be guaranteed.

## Business details and content accuracy

The site currently lists Kishor Tent House, Kheteswar Market, Naya Morseem, Rajasthan, India and +91 98928 80155. Confirm these contact details before publishing any marketing campaign. The static gallery examples are illustrative inspiration images, not claims that these are completed Kishor Tent House projects. Replace them with the owner's actual event photographs as they are approved.

Submitting an enquiry does not confirm an event booking. Availability, price, scope and terms must be confirmed directly by the business team.

## Security and migration notes

- Revoke and replace any previously exposed Gemini API key at Google AI Studio. Removing a key from the latest source does not erase Git history.
- Do not commit Gemini API keys, Supabase service-role keys, database passwords or private customer data.
- Existing localStorage/IndexedDB data from earlier versions is not migrated automatically.
- SMS OTP is not enabled; do not advertise SMS verification.
