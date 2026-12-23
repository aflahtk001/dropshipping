# Storefront

An online shop where customers order on WhatsApp. Built with React, Vite, Tailwind CSS and Supabase.

## What it does

- **Shop:** categories, search, saved items, product pages with bundles, sizes, colours and reviews
- **Orders:** the Buy button opens WhatsApp with the product and the customer's choices filled in
- **Sellers:** each seller logs in at `/admin` and manages only their own products
- **Main admin:** can edit every product, and search or filter the list by seller

## Set up

You need [Node.js](https://nodejs.org) 22.12 or newer and a [Supabase](https://supabase.com) project.

1. **Create your own account first.** In Supabase, go to Authentication > Users > Add user. The oldest account becomes the main admin.
2. **Set up the database.** Paste all of [`supabase/schema.sql`](supabase/schema.sql) into the SQL Editor and run it. It is safe to run again after an update.
3. **Close sign-ups.** In Authentication > Sign In / Providers, turn off "Allow new users to sign up". Add sellers yourself with Add user.
4. **Add your settings.** Copy `.env.example` to `.env` and fill in both values.
5. **Start it:**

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

Page links such as `/product/...` already work on both, through `vercel.json` and `public/_redirects`.

## Where to change things

| What | File |
| --- | --- |
| Currency, delivery and ordering text | `src/config/store.js` |
| Categories and their fields | `src/config/categoryFields.js` |
| Colour themes | `src/config/themes.js` |
| Database rules | `supabase/schema.sql` |
