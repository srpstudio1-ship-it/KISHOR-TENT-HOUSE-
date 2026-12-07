# Kishor Tent House — Website

## Secure owner portal setup

The unlinked owner route is owner-console.html. It uses Supabase Auth and database/Storage Row Level Security. Hiding the route is not the security boundary; the Supabase policies enforce authorization.

### One-time setup
1. Create a Supabase project.
2. Run supabase/schema.sql in Supabase Dashboard → SQL Editor.
3. In Authentication → Users, create the owner email/password account and disable public sign-ups.
4. Assign the owner role by running the SQL at the bottom of supabase/schema.sql and replacing YOUR_OWNER_EMAIL.
5. In Project Settings → API, copy the Project URL and anon/publishable key into js/supabase-config.js.
6. Publish the upgrade branch after review/merge to main. The portal URL is https://srpstudio1-ship-it.github.io/KISHOR-TENT-HOUSE-/owner-console.html.

Only the anon/publishable key belongs in js/supabase-config.js. Never add a service_role key, database password or SMS provider secret to this repository.

### Included cloud features
- Public customers can submit a booking request; customer records can only be read/changed by owner/admin accounts.
- Owner/admin can update booking status and delete requests.
- Owner/admin can upload multiple photos/videos directly from phone/computer, publish/unpublish and delete them.
- Public gallery items are delivered through short-lived signed URLs from a private Storage bucket.
- The original 20 management categories have a persistent cloud business-record workspace.
- Security actions are written to an audit log. JSON export covers bookings, business records and gallery metadata.

### Important limitations
- Previous bookings/media saved in browser localStorage or IndexedDB do not automatically migrate. Export local data before replacing the old live site.
- The prior fake OTP was generated inside the browser, not sent by SMS. It has been removed; real SMS OTP needs an SMS provider and server-side function and is not enabled yet.
- The 20 categories currently have a general cloud record manager; each specialist tool (GST invoice workflow, inventory allocation, full payment ledger, calendar/quotation/staff etc.) still needs its own detailed screens and business rules.
- Rotate any previous passwords or API keys that were embedded in the old public source. Git history may still contain past values; changing them at the provider is essential.

This is a static GitHub Pages frontend with Supabase as its secured backend. Never expose a service_role key in the browser.
