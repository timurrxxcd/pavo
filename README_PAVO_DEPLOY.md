# PAVO — deployment notes

## What this package contains
- `code.jsx`: updated React prototype with register/login/profile, admin role, record approval, contributor-owned records, photo upload previews, NCBI links and CSV/JSON export.
- `main.jsx`: React entry file.
- `supabase_schema_pavo.sql`: recommended production database schema for Supabase.

## Important limitation
This JSX prototype uses browser `localStorage`. It is good for testing the interface, but it is not a secure real multi-user database. A real website must use Supabase, Firebase, Appwrite, Django, Laravel, or another backend for authentication, database, file storage, permissions and audit logs.

## Run locally with Vite
```bash
npm create vite@latest pavo -- --template react
cd pavo
cp /path/to/code.jsx src/code.jsx
cp /path/to/main.jsx src/main.jsx
npm install
npm run dev
```
Open the local URL shown in the terminal.

## Make yourself admin in the prototype
Open `src/code.jsx` and edit:
```js
const ADMIN_EMAILS = ["your-email@example.com"];
```
Then register/login with that email.

## Deploy frontend on Vercel
1. Push the Vite project to GitHub.
2. Open https://vercel.com and import the repository.
3. Framework preset: Vite.
4. Build command: `npm run build`.
5. Output directory: `dist`.
6. Deploy.

## Use a .uz domain
1. Choose a domain name, e.g. `pavo.uz`.
2. Register it through an official .UZ registrar.
3. In Vercel, go to Project → Settings → Domains → Add Domain.
4. Vercel will show DNS records. Add those records in your domain registrar DNS panel.
5. Wait for DNS propagation, then test HTTPS.

## Production backend recommendation
Use Supabase:
1. Create a Supabase project.
2. Enable Email/Password Auth; add Google OAuth if needed.
3. Run `supabase_schema_pavo.sql` in Supabase SQL Editor.
4. Create a storage bucket named `record-photos`.
5. Enable RLS policies for storage.
6. Add yourself in `profiles` with `role='admin'`.
7. Convert localStorage functions in the app to Supabase calls.
