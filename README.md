# Hampas Pinas

React + Vite site, with Supabase (database, sign-in, pictures), ready for Vercel.

## 1. Set up Supabase (about 15 minutes)

1. Create a project at supabase.com. Choose a region near the Philippines (Singapore).
2. SQL Editor: paste all of `supabase/schema.sql` and run it. This creates the tables, turns on Row Level
   Security and creates the `pictures` storage bucket.
3. Authentication > Users > Add user: your email `hampaspinas@gmail.com`, a long new password,
   tick "Auto Confirm User". Then run `supabase/make-admin.sql` in the SQL Editor.
4. Authentication > Sign In / Providers > Email: keep "Confirm email" ON. Set minimum password length 8.
5. Authentication > Emails > SMTP Settings: add your own SMTP (the built-in sender is only for testing and
   sends a few emails per hour). With Gmail: host `smtp.gmail.com`, port 465, user `hampaspinas@gmail.com`,
   password = a Google "App password" (needs 2-Step Verification).
6. Authentication > URL Configuration: Site URL = your live address. Redirect URLs: add
   `https://YOUR-SITE.vercel.app/**` and `http://localhost:5173/**`.
7. Google sign-in: in Google Cloud Console create an OAuth client ID (Web application). Authorized redirect
   URI = the callback URL shown under Authentication > Providers > Google. Paste the ID and secret there.

## 2. Run on your computer

Copy `.env.example` to `.env`, fill in the Project URL and the anon (publishable) key from
Project Settings > API, then `npm install` and `npm run dev`. Never use the service_role/secret key here.

## 3. Put it on Vercel

Push the folder to GitHub, import it in Vercel, add the two `VITE_` variables under Settings >
Environment Variables, and deploy. `vercel.json` handles page addresses and security headers.

Admin sign-in is at `/admin-login` (not linked on the site).

## Comments on Features

Signed-in members can comment and reply under every Feature; visitors can only read. The rules (who may
post, 1,000 characters, 10 posts per 5 minutes, who may delete) are enforced in `supabase/schema.sql`, so
**run that file again in the SQL Editor before deploying this version**. Members delete their own comments;
sign in as admin to delete any comment. Admin > Download backup does not include comments or profile photos.

## Updating, analytics and paid plans

- After an update, run `supabase/schema.sql` again in the SQL Editor (it is safe to repeat).
- Admin > Analytics shows registered users, sign-ups, activity and requests.
- Premium groundwork: the `memberships` table and `is_premium()` exist, and Analytics can grant access.
  No payments are collected, and no content is locked behind premium yet. Real payments need a provider
  (such as PayMongo or Xendit) and a server function that verifies each payment before granting access.

## Storage and limits (Supabase free plan, check current figures)

- 500 MB database and 1 GB pictures. Pictures are shrunk before upload (usually well under 300 KB each).
- Free projects pause after a week without activity, and have no downloadable backups: use
  Admin > Download backup regularly. The last 10 versions of each list are also kept in `content_history`.
- Vercel's free Hobby plan is for non-commercial use.

## Moving content from the earlier version

In the old version's admin, click Download backup. In the new admin, click Restore backup. Re-upload
pictures you had uploaded, or copy the old `server/storage/uploads` folder to `public/uploads`.

## Before going live

Replace the sample names, statistics and ratings with verified information (or use Admin > Clear all content).
Have the policies reviewed. Turn on 2-step verification for your Gmail, Supabase, GitHub and Vercel accounts.
All sample figures and biographies are made up.
