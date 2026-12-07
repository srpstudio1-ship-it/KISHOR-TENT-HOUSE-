# Kishor Tent House — Website & Owner Workspace

## Public website

The public homepage is a responsive, editorial-style event website. It includes:
- Premium visual identity, mobile navigation and English/Hindi content switching.
- Service catalogue, approach, planning steps, FAQs and contact details.
- Inspiration gallery with a lightbox; the owner-managed cloud gallery can replace these sample images after Supabase is configured.
- Event enquiry form with database submission when connected and a WhatsApp fallback when the database is unavailable.
- Private enquiry lookup using both the reference code and the registered 10-digit phone number.
- Optional Kishor AI assistant backed by a Supabase Edge Function.

**Business information currently shown:** Kishor Tent House, Kheteswar Market, Naya Morseem, Rajasthan; +91 98928 80155. Check these details before making additional public claims. The gallery images currently on the homepage are illustrative inspiration images, not a claim that these are the company's own completed projects.

## Owner console

The private owner workspace is at `owner-console.html`. It is not linked in the public navigation and requires Supabase Auth plus an `owner` or `admin` role. It supports:
- Booking enquiries and status changes.
- Photo/video uploads, publishing controls and deletion in private Supabase Storage.
- A categorized cloud record workspace for 20 business-management categories.
- Owner-maintained AI knowledge, activity logs and JSON data export.

Some specialist workflows (such as a complete GST invoice designer, stock allocation engine, payment reconciliation, detailed staff/vehicle scheduling and full quotation builder) still need dedicated implementation; the record workspace should not be mistaken for those complete accounting/operations modules. Real SMS OTP is not enabled.

## Supabase production setup

The public frontend currently has blank safe configuration placeholders in `js/supabase-config.js`. Until a Supabase project is configured, online booking persistence, status lookup, owner login, cloud gallery uploads and AI responses remain unavailable. The customer enquiry form provides a WhatsApp fallback.

1. Create a Supabase project.
2. Run `supabase/schema.sql` in Supabase Dashboard → SQL Editor.
3. In Authentication → Users, create the owner email/password account and disable public sign-ups.
4. Assign the owner role using the SQL at the end of `supabase/schema.sql` (replace `YOUR_OWNER_EMAIL` with the owner's account email).
5. Put the Supabase Project URL and anon/publishable key in `js/supabase-config.js`. Never put a `service_role` key in a browser file.
6. Set Edge Function secrets in Supabase Dashboard → Edge Functions → Secrets:
   - `GEMINI_API_KEY`: key created in Google AI Studio
   - `GEMINI_MODEL`: optional model override (default is configured in the function)
   - `AI_RATE_LIMIT_SALT`: random secret of at least 32 characters
   Supabase supplies the backend URL and service-role credential to the Edge Function. Keep both server-side.
7. Deploy `supabase/functions/gemini-chat/index.ts` as the function `gemini-chat`.
8. Test owner sign-in, booking insert/status lookup, media upload/publication and the AI endpoint before using the cloud features with customers.

The Gemini integration uses owner-published business facts as reference context. It is retrieval/grounding, **not foundation-model fine-tuning**. Add only verified service details, policies, package information and FAQs. Do not add passwords, customer records or banking information. The assistant is instructed not to invent prices, availability or confirmed bookings.

## Deployment

The repository is designed for GitHub Pages from the `main` branch root. Confirm the source in GitHub → Settings → Pages. GitHub Pages hosts the static site; Supabase provides the secure database, authentication, storage and Edge Function services.

## Security and data notes

- Do not commit Gemini API keys, Supabase service-role keys, database passwords or other secrets.
- A credential previously exposed in public browser source must be revoked at its provider. Removing it from current files does not erase Git history.
- Existing browser localStorage/IndexedDB data does not migrate automatically.
- A submitted enquiry is not a confirmed event booking; staff must confirm availability, scope, pricing and terms directly.
