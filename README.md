# Micten – Technical Service Marketplace

React + Vite + Tailwind CSS frontend with optional Supabase integration (PostgreSQL, Auth, Row Level Security) and GitHub Pages deployment via GitHub Actions.

## 1. Run locally
```bash
npm install
npm run dev
```
The site runs immediately in local preview mode using browser storage, or connects to your live Supabase project when `.env.local` is configured:
```bash
cp .env.example .env.local
# Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
```

## 2. Set up Supabase (Optional for live database)
1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query**, paste `supabase/migrations/001_schema.sql`, and run it.
3. In **Authentication → URL Configuration**, set your Site URL to your GitHub Pages URL.
4. Copy your Project URL and `anon` public key from **Project Settings → API**.

## 3. Deploy to GitHub Pages
1. Push this repository to GitHub on the `main` branch.
2. Open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. (Optional for Supabase) Open **Settings → Secrets and variables → Actions** and add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Push to `main` (or trigger the workflow manually under **Actions → Deploy Micten to GitHub Pages**). The workflow builds `./dist` and publishes it automatically.
