# SmartPlanner: how the live database is set up

SmartPlanner stores its data in **Supabase** (the project **SMART PLANNER** in the agustinokarega8182 account). It has already been set up. Keep this page in case you ever need to rebuild it or move to a new project.

## What is already configured

1. **Database:** `supabase-setup.sql` was run in *SQL Editor*. It creates three tables:
   - `events`
   - `event_members`
   - `items`, which holds guests, michango, budget, vendors, tasks, the programme, vikao, reminders and the activity log

   It also adds the security rules (members can only see their own events) and turns on live updates.
2. **Sign-in:** under *Authentication → Sign In / Providers*, email login is on and **Confirm email** is off, so committee members can log in straight after creating an account.
3. **Website address:** under *Authentication → URL Configuration*, the Site URL is `https://alikaapp.github.io/smartplanner/app.html`. Password-reset emails link back to it.
4. **Website settings:** `js/config.js` holds the project URL and the *publishable* key. That key is safe to keep public, because the security rules protect the data.

## If you move to a new Supabase project

1. Run `supabase-setup.sql` in the new project's SQL Editor.
2. Repeat steps 2 and 3 above.
3. Copy the new project URL and publishable key (*Project Settings → API Keys*) into `js/config.js` on GitHub.

## Good to know

- **Free plan limits:** 500 MB database and 50,000 monthly users, which is plenty for many committees. Supabase pauses free projects after **7 days with no activity**. If that happens, open the dashboard and click **Restore**.
- **Password reset emails:** these use Supabase's built-in email service, which only sends a few emails per hour. If SmartPlanner grows, connect your own email sender under *Authentication → Emails → SMTP*.
- **Backups:** *Event settings → Download full backup* in the app saves an event's data as one file.
- **Demo mode:** to run the site without the database, set `supabaseConfig` to `null` in `js/config.js`.
