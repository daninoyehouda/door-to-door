# Door to door

A phone and web app for a door-to-door cleaning business: knock map, quotes, subscriptions, calendar, jobs and payments.

- `site/`: the app. Plain HTML, CSS and JavaScript, no build step.
- `supabase/migrations/`: the database structure, applied in order.

No customer data is stored in this repository.

## What runs by itself, and what does not

- Publishing: a push to `main` updates the site.
- Rules, numbering and calculations: in the app and in the database.
- Contacts and the daily backup: a Google Apps Script in the owner's Google account (the app shows the script in Settings).
- Reading WhatsApp every evening: an outside task that writes to `auto_change` and sets `sync_state.at` for the key `whatsapp`. Any other tool can take over by doing the same two things. The app warns when it has not run for 27 hours.
- To restore a backup: insert the tables of the JSON file in the order they are listed, after applying the migrations.
