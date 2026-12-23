# Storefront

An online shop where customers order on WhatsApp. Built with React, Vite, Tailwind CSS and Supabase.

## What it does

- **Shop:** categories, search, saved items, product pages with bundles, sizes, colours and reviews
- **Orders:** the Buy button opens WhatsApp with the product and the customer's choices filled in
- **Login:** no passwords. Admins and sellers get a code or a login link by email
- **Sellers:** apply at `/sell`, and once approved log in at `/admin` and manage only their own products. One seller can have several emails
- **Admins:** can edit every product, answer applications, and add or remove sellers and their emails

## Set up

You need [Node.js](https://nodejs.org) 22.12 or newer and a [Supabase](https://supabase.com) project.

1. **Set up the database.** Paste all of [`supabase/schema.sql`](supabase/schema.sql) into the SQL Editor and run it. It is safe to run again after an update.
2. **Make yourself an admin.** Run this in the SQL Editor with your own email in small letters:

   ```sql
   insert into public.admin_emails (email) values ('you@example.com') on conflict do nothing;
   ```

3. **Set up email.** In Authentication > URL Configuration, set the Site URL to your site and add `https://your-site/admin` to the Redirect URLs, so login links open the right page. Supabase's own email service only reaches your project's team and sends 2 emails an hour. Before real sellers join, add an SMTP provider in Authentication > Emails > SMTP Settings.

   To send a code as well as the link, add `{{ .Token }}` to both the "Magic link or OTP" and the "Confirm sign up" templates.
4. **Check the sign-up settings.** In Authentication > Sign In / Providers, keep "Allow new users to sign up" and "Confirm email" on. The database refuses any email that isn't an admin's or an approved seller's.
5. **Add your settings.** Copy `.env.example` to `.env` and fill in both values.
6. **Start it:**

   ```
   npm install
   npm run dev
   ```

## Put it online

On Vercel, Netlify or a similar host, import this repository and use:

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Output folder | `dist` |
| Environment variables | `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` |

On Cloudflare Pages, the `functions` folder also gives product links a preview with the photo, name and price in WhatsApp and other apps. It needs no setup beyond the two variables above. Other hosts work without previews.

Page links such as `/product/...` already work on both, through `vercel.json` and `public/_redirects`.

## Where to change things

| What | File |
| --- | --- |
| Currency, delivery and ordering text | `src/config/store.js` |
| Categories, their fields and their colours in the shop list | `src/config/categoryFields.js` |
| Colour themes | `src/config/themes.js` |
| App name and icons | `public/manifest.webmanifest` and `public/icons` |
| Database rules | `supabase/schema.sql` |
