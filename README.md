# Kishor Tent House — Royal Events Website

## Website upgrade

The public site is a responsive premium event website with a service catalogue, dynamic photo/video gallery, booking enquiry form, private booking-reference lookup, FAQ and a Gemini customer assistant.

The owner portal is at owner-console.html. It uses Supabase Auth and database/Storage Row Level Security.

## Supabase setup

1. Create a Supabase project.
2. Run supabase/schema.sql in Supabase Dashboard → SQL Editor.
3. In Authentication → Users, create the owner email/password account and disable public sign-ups.
4. Assign the owner role using the SQL at the end of supabase/schema.sql (replace YOUR_OWNER_EMAIL).
5. In Project Settings → API, copy the Project URL and anon/publishable key into js/supabase-config.js. Never use a service_role key here.
6. Set the following Edge Function secrets in Supabase Dashboard → Edge Functions → Secrets:
   - GEMINI_API_KEY = key created in Google AI Studio
   - GEMINI_MODEL = gemini-3.8-flash (optional; this is the default)
   - AI_RATE_LIMIT_SALT = a random secret string of at least 32 characters (required)
   Supabase provides SUPABASE_URL and its secret/service-role key to Edge Functions; those values must not be copied into browser files.
7. Deploy supabase/functions/gemini-chat/index.ts as the function named gemini-chat. The repo includes supabase/config.toml with verify_jwt=false for this public endpoint; the function includes request validation and per-IP hourly quotas.
8. Deploy the site from the reviewed branch to GitHub Pages after Supabase is configured and tested.

## Gemini assistant knowledge

The assistant uses Google's Gemini Interactions API with gemini-3.8-flash by default. The Google API key remains inside Supabase Edge Function secrets and never appears in HTML or browser JavaScript.

This is not fine-tuning Google's foundation model. The owner portal includes **Train Kishor AI**, where the owner can add, edit, publish, unpublish and delete verified business facts in public.business_knowledge. At the start of each conversation turn, the Edge Function retrieves published entries and supplies them as reference context to Gemini. New conversations use the latest published information.

Add accurate facts such as confirmed service options, package inclusions, pricing rules, travel areas, policies, frequently asked questions and contact procedures. Do not add passwords, customer names, customer booking records, bank details or other private information. Gemini is explicitly instructed not to invent prices, event availability or booking confirmations.

## Included cloud features

- Public booking enquiries write to public.bookings. The customer receives a reference code.
- Booking status lookup requires both the reference code and the same 10-digit registered mobile number.
- Public gallery items are delivered using short-lived signed URLs from a private Storage bucket.
- Owner/admin can upload multiple photos/videos, publish/unpublish and delete them.
- The 20 management categories have a categorized cloud record workspace in public.business_records.
- Owner can create and publish Gemini knowledge records.
- Admin activity is recorded in public.admin_audit_logs.
- AI requests are limited to 15 per network address per hour by the database-backed quota function.

## Important limitations

- Existing localStorage/IndexedDB data from earlier versions is not migrated automatically. Export any local data before replacing the live site.
- Submitting a public enquiry is not a confirmed booking. Staff must confirm availability and arrangements.
- The business has not supplied verified fixed prices or package details, so the assistant is instructed to ask visitors to contact staff for a quote.
- Actual SMS OTP is not enabled. The previous browser-generated OTP was not real SMS delivery.
- Existing private specialist tools (invoice lines, inventory allocations, payment ledger, detailed quotations, staff and transport scheduling) still need their dedicated workflows beyond the generic business-record workspace.
- Rotate any previous credentials that were committed in client-side source; removing secrets from the latest version does not remove Git history.

## Deployment

This is a static GitHub Pages frontend with Supabase Database, Auth, Storage and Edge Functions. GitHub Pages serves the website; Supabase provides the secured backend. Do not place Gemini API keys, database passwords or service-role keys in public files.
