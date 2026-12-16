# APEX_FC — club website

A responsive React + Vite website with public player registration, a limited public roster, and a private admin dashboard. Supabase stores registrations permanently; Vercel can host the public website for free on its Hobby plan.

## 1. Create the database (Supabase)

1. Create a project at https://supabase.com/ (choose a strong database password and keep it private).
2. In the project, open **SQL Editor → New query**.
3. Copy all of `supabase-setup.sql` into the editor and click **Run**.
4. Open **Project Settings → API** (or **Data API / API Keys**, depending on the dashboard version). Copy the Project URL and the `anon` / publishable key. Never put a `service_role` or secret key in this website.

## 2. Configure and run the site

1. Install Node.js (LTS) from https://nodejs.org/.
2. Open this project folder in a terminal.
3. Copy `.env.example` to a new file named `.env`.
4. Fill in the Supabase Project URL and anon/publishable key:

   ```env
   VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_OR_PUBLISHABLE_KEY
   ```

5. Run:

   ```bash
   npm install
   npm run dev
   ```

6. Open the local URL printed by Vite (usually http://localhost:5173).

## 3. Create the club admin account

1. In Supabase, open **Authentication → Users → Add user**.
2. Create the club admin using an email controlled by the club and a strong unique password. Confirm the user if the dashboard offers that option.
3. Copy that user's **UUID** from the Users page.
4. In SQL Editor, run this statement after replacing the UUID:

   ```sql
   insert into public.admins (user_id)
   values ('PASTE-ADMIN-USER-UUID-HERE');
   ```

5. Open the website and choose **Admin** in the navigation. Sign in with the admin email and password.

Only user IDs added to `public.admins` can see ages and T-shirt sizes or manage registrations. Do not add ordinary players as admins. Do not create a public admin sign-up form.

## 4. Publish for free with Vercel

1. Create a GitHub account at https://github.com/ and a Vercel account at https://vercel.com/.
2. Create a new GitHub repository and upload the contents of this folder (do not upload `.env`).
3. In Vercel, choose **Add New → Project**, import the repository, and keep the Vite defaults (`npm run build`, output folder `dist`).
4. In Vercel project **Settings → Environment Variables**, add:
   - `VITE_SUPABASE_URL` = your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` = your public anon/publishable key
5. Deploy. Vercel gives you a public `*.vercel.app` address. You can connect a custom domain later if wanted.

## Important notes

- The public roster intentionally shows only player name, jersey number and position. Age and T-shirt size are admin-only.
- Jersey numbers must be unique across the club (1–99). If you want multiple age groups or teams, change the database rule to make numbers unique per team instead.
- Supabase's public insert policy lets anyone submit a registration. For a high-traffic production club site, add CAPTCHA / rate limiting and an approval workflow before publishing submissions.
- Use a club-controlled admin email, protect its password, and never share secret/service-role keys. The browser only uses the public anon/publishable key; row-level security protects the data.
- Replace the example contact email and social links in `src/main.jsx` with official club contact details before launch.
