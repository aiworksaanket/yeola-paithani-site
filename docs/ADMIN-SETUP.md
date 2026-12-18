# Setting up the owner's panel (/admin)

The panel runs on a free Supabase project. These steps are done once, by Sanket, in his own
Supabase account. Nothing here costs money. Nothing is deployed until Sanket says so.

## TODO: still open (from the bug check of 18 December 2026)

Numbers are from that check's list. The first four need Sanket, in the panel or the Supabase dashboard.

- [ ] **#41 WhatsApp number.** The live site still has the sample number, so customers' messages don't
      arrive. Panel > Shop details > WhatsApp number (10 digits are enough, the 91 is added).
- [ ] **#42 Open sign-ups.** Anyone can create an account, though it can't open the shop. Turn off
      **Allow new users to sign up** (step 4 below).
- [ ] **#43 Sign-in email links go to localhost.** Set the Site URL, the Redirect URLs and the Magic
      Link template (step 4 below), then send yourself a link to check.
- [ ] **#44 Leaked-password check.** Off in Supabase > Authentication. It refuses passwords known from
      data leaks. It may need a paid plan: check before turning it on.
- [ ] **#45 Photos left from unsaved forms.** A photo uploaded in a form that is never saved stays in
      storage. Harmless, only wasted space. Needs a small clean-up script (code, not a setting).
- [ ] **#46 Removed photos stay in storage.** A photo taken out of a saree leaves the site, but its file
      isn't deleted: the database rules never let the owner list files. The missing rule, "saree photos:
      members can list", is in `supabase/schema.sql` and tested, but not applied to the live database.

## 1. Create the Supabase project (5 minutes)

1. Sign in at https://supabase.com/dashboard (create a free account if needed, ideally with the
   same Google account as GitHub).
2. **New project**. Name: `paithani-shops`. Region: **Mumbai (ap-south-1)**, closest to Yeola.
   Plan: **Free**. Let it generate the database password and save that password in your password
   manager (the site never needs it).
3. Wait about two minutes for the project to start.

## 2. Put the keys in `.env.local` on the Mac

Create `/Users/sanketbhosale/yeola-paithani-site/.env.local` (it is ignored by git, so it never
goes to GitHub) with these lines, filling in the values:

```
NEXT_PUBLIC_SUPABASE_URL=        # Project Settings > Data API > Project URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=   # Project Settings > API Keys > Publishable key
SUPABASE_SECRET_KEY=             # Project Settings > API Keys > Secret keys (only on this Mac)
NEXT_PUBLIC_SHOP_SLUG=yeola
ADMIN_EMAILS=                    # your email, and the shop owner's, comma-separated
```

Keep `NEXT_PUBLIC_WHATSAPP_NUMBER` there too if you already use it.

## 3. Create the tables

Supabase > **SQL Editor** > New query. Paste all of `supabase/schema.sql` and press **Run**.
It should say "Success. No rows returned". It is safe to run again later.

## 4. Sign-in settings

Supabase > **Authentication**:

- **Sign In / Providers > Email**: on. Under **User Signups**, turn **Allow new users to sign up**
  off: only the emails in `ADMIN_EMAILS` can get in.
- **URL Configuration**: Site URL `https://yeola-paithani-site.vercel.app` (the live address: sign-in
  emails link here). Redirect URLs, add: `https://yeola-paithani-site.vercel.app/**`,
  `http://localhost:3108/**` and `http://192.168.1.2:3108/**` (for testing on the Mac and phone).
  While the Site URL is still Supabase's default (`http://localhost:3000`), sign-in emails link to
  localhost and don't work.
- **Emails > Magic Link** template: replace the body with the text below, so the link works even if the
  phone opens it in another browser, and the 6-digit code is there as a second way in:

  ```html
  <h2>Sign in to your shop</h2>
  <p><a href="{{ .SiteURL }}/admin/auth/confirm?token_hash={{ .TokenHash }}&type=email">Tap here to sign in</a></p>
  <p>Or type this code on the sign-in page: <strong>{{ .Token }}</strong></p>
  ```

  Supabase's free email sending allows only a few sign-in emails an hour. Enough for one shop;
  before many shops, connect a free email sender (for example Resend) under Emails > SMTP Settings.

## 4b. Password (the main way in)

The sign-in page asks for email and password. Set or reset an owner's password on the Mac:

```bash
npm run admin:password
```

It asks for the email (press Return for the first one in `ADMIN_EMAILS`) and the password twice.
What you type isn't shown or saved on the Mac. Only emails on the shop's owner list can get one.
Once signed in, **More > Change password** changes it from the phone.

The emailed link (section 4) stays as a second way in, for when the password is forgotten away
from the Mac.

## 5. Google sign-in (optional, 10 minutes)

Needs a free Google Cloud OAuth client:

1. https://console.cloud.google.com > a new project > **APIs & Services > OAuth consent screen**:
   External, app name "Shop panel", your email.
2. **Credentials > Create credentials > OAuth client ID** > Web application. Authorised redirect URI:
   the callback URL shown in Supabase > Authentication > Sign In / Providers > Google.
3. Paste the Client ID and Client secret into that Google provider in Supabase and turn it on.

4. In Vercel > the project > Settings > Environment Variables, add `NEXT_PUBLIC_ADMIN_GOOGLE` = `on`
   (and in `.env.local` for the Mac), then redeploy. The Google button stays hidden until then, so it
   never shows an error.

Email and password sign-in work without this step.

## 6. Move the shop into the database

Tell Claude it's ready, or run it yourself on the Mac:

```bash
node --env-file=.env.local scripts/db-seed.mjs
```

It copies the shop details, the owner emails, the 10 sarees and their 50 photos. It never
overwrites anything already changed in the panel, so it is safe to run again.

Then rebuild and restart the site. The public pages look exactly the same, now read from Supabase,
and http://localhost:3108/admin (or http://192.168.1.2:3108/admin on the phone) opens the panel.

## Free plan limits to know

500 MB database, 1 GB photo storage (about 3,000 saree photos at the panel's size), and the project
pauses after a week with no visits; opening the dashboard wakes it. Before the first paying shop,
the plan is Supabase Pro (from $25 a month), as in the admin plan.
