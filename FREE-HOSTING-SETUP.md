# Free hosting and Google visibility setup

## Recommended static hosting: Firebase Hosting (Spark)

This repository includes `firebase.json` for Firebase Hosting. Firebase's Spark plan offers no-cost static hosting quotas and does not require a payment method to start. Current published Firebase Hosting allowance is up to 10 GB of stored content and 10 GB/month of data transfer; quotas can change and service can be limited when quotas are exceeded. Check the official pages before deployment:
- https://firebase.google.com/pricing
- https://firebase.google.com/docs/hosting/usage-quotas-pricing

GitHub Pages is not recommended as the final host for this commercial business site: GitHub says Pages is not intended or permitted as free hosting for websites primarily facilitating a business. Use Firebase Hosting for the public business website instead.

## Deploy steps (requires the owner's Google account)

1. Create a Firebase project at https://console.firebase.google.com/ using the Google account that will own the website.
2. Install Node.js, then install the Firebase CLI: `npm install -g firebase-tools`.
3. In a terminal, sign in: `firebase login`.
4. In the repository folder, select your project: `firebase use --add`. Choose the project you created. This creates a local `.firebaserc` containing the project ID; do not invent or commit someone else's project ID.
5. Deploy the static files from the repository root: `firebase deploy --only hosting`.
6. Firebase will give a `https://PROJECT_ID.web.app` address and an alternative `firebaseapp.com` address. Open both and test Home, Gallery and Enquiry on desktop and phone.
7. Replace the old GitHub Pages URLs in `sitemap.xml` and `robots.txt` with the new `web.app` URL. Commit and deploy those updates.

The files are prepared, but no Firebase project has been created or deployed from this repository yet. A Firebase account/project and an authenticated deploy are required; I cannot claim the site is live on Google until that is completed.

## Make the site appear in Google Search

1. Open https://search.google.com/search-console/ and add the final Firebase `web.app` URL as a URL-prefix property.
2. Verify ownership using one of Google's offered verification methods. Google requires site ownership verification.
3. Submit `https://PROJECT_ID.web.app/sitemap.xml` under the Sitemaps section.
4. Use URL Inspection for the homepage, gallery and enquiry page and request indexing.

A submitted sitemap is only a hint. Google does not guarantee crawl, indexing, ranking or a publication date.

## Free backend setup

The site's owner console, cloud bookings, cloud gallery and Gemini assistant require a Supabase project. The website's public Supabase config intentionally remains blank until the owner supplies the project URL and anon/publishable key.

1. Create a Supabase Free project at https://supabase.com/dashboard.
2. Run `supabase/schema.sql` once in the Supabase SQL Editor.
3. Create an owner user in Authentication → Users. Disable public signups.
4. Run the owner-role SQL at the bottom of `supabase/schema.sql`, replacing `YOUR_OWNER_EMAIL` with that exact user email.
5. `js/supabase-config.js` already contains the supplied project URL and publishable key. A publishable key is intended for browser use; RLS policies are the security boundary. Never put a service-role/secret key there.
6. Deploy `supabase/functions/gemini-chat/index.ts` as `gemini-chat` and set Edge Function secrets:
   - `GEMINI_API_KEY` = a newly issued Gemini API key
   - `AI_RATE_LIMIT_SALT` = a random secret of at least 32 characters
   - `GEMINI_MODEL` = optional model override
7. Test a booking submission/status lookup, owner sign-in, upload/publish/unpublish/delete and the AI endpoint before using the features with customers.

Supabase Free has quotas and may pause inactive projects. Current plan details are at https://supabase.com/pricing. The schema uses a 50 MB per-file bucket limit to match the current free-tier upload limit; actual storage capacity and bandwidth are also capped.

## Gemini business knowledge

The owner console has a business knowledge editor. Publishing verified business facts supplies retrieval context to Gemini when customers ask questions. This is not fine-tuning or retraining Gemini's model weights. Keep prices, availability, package details and policies accurate and owner-verified. Never add customer phone numbers, private booking records, passwords or OTPs to the public AI knowledge base.

The Gemini API currently lists a free tier for some models/usage, but access, model availability, rate limits and the treatment of submitted data depend on Google's current terms. Do not send sensitive customer information to a free-tier AI endpoint. Review https://ai.google.dev/gemini-api/docs/pricing before enabling it.
