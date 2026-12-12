# Deploying Ezha Designer Studio on Render + `ezha.co.in` (With Live Supabase Sync)

This project is pre-configured with [`render.yaml`](./render.yaml) for **Render Static Site** hosting and connected to your live **Supabase** project (`ezha-designer-studio`, `ap-south-1` Mumbai).

---

## Step 1: Create Your Owner Login in Supabase (One-Time Setup)
1. Open your Supabase Dashboard → **Authentication** → **Users** → **Add user** → **Create new user**.
2. Enter your Owner Email & Password (check **Auto Confirm User**).
3. In **SQL Editor**, run this 1-line SQL replacing `your-email@example.com` with your email so only you have owner write permissions:
   ```sql
   UPDATE auth.users
   SET raw_app_meta_data = raw_app_meta_data || '{"role": "owner"}'::jsonb
   WHERE email = 'your-email@example.com';
   ```
4. Now you can sign in anytime at **`https://ezha.co.in/studio-upload.html`** — any seasonal banner edits, replaced photos, or new collection cards you publish are stored in Supabase and appear **live for every customer on every device**.

---

## Step 2: Push to GitHub & Deploy on Render (Free Static Site)
1. Push `C:\Users\vimal\.gemini\antigravity\scratch\ezha-designer-studio` to a GitHub repository (e.g. `ezha-designer-studio`).
2. In [dashboard.render.com](https://dashboard.render.com) → **New +** → **Static Site** (or **Blueprint**):
   - **Branch:** `main`
   - **Build Command:** *(leave empty)*
   - **Publish Directory:** `.`
3. Click **Create Static Site**.

---

## Step 3: Connect `ezha.co.in` DNS to Render
1. In Render → **Settings** → **Custom Domains**, add `ezha.co.in` and `www.ezha.co.in`.
2. At your domain registrar DNS settings, configure:
   - **`A` record** for `@`: `216.24.57.1`
   - **`CNAME` record** for `www`: `ezha-designer-studio.onrender.com` *(or the exact `.onrender.com` hostname shown in Render)*
   - Delete any existing **`AAAA`** (IPv6) records on `@` and `www`.
3. Click **Verify** in Render to issue your free SSL certificate.
