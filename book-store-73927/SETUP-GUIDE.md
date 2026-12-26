# Setup guide – Macpepple Book Store (about 30 minutes)

Everything here is free. Do the steps in order.

## 1. GitHub (5 min)
1. Log in to **your own** GitHub account and open https://github.com/new
2. Repository name: `book-store-73927`, choose **Public**, leave "Add a README" **unticked**, click **Create repository**.
3. Click the link **"uploading an existing file"**.
4. Open the unzipped `book-store-73927` folder, select **everything inside it** (Ctrl + A) and drag it into the page.
   Check that `src/store.js` and `src/partner.js` are in the list.
5. Click **Commit changes**.

## 2. Database – Supabase (10 min)
1. Go to https://supabase.com and sign up / log in (you can use "Continue with GitHub").
2. Click **New project**. Name: `book-store-73927`, set any database password (save it somewhere), Region: **Central EU (Frankfurt)**, click **Create new project** and wait until it is ready.
3. In the left menu open **SQL Editor** (the `>_` icon). Paste the whole content of `database.sql`, click **Run**.
   If it warns about "destructive operations", click **Run query**. It should say *Success*.
4. Open **Project Settings → API Keys** (or click **Connect** at the top) and copy:
   - the **Project URL** (looks like `https://abcdefgh.supabase.co`)
   - the **Publishable key** (starts with `sb_publishable_...`)

## 3. Put it online – Render (10 min)
1. Go to https://render.com, click **Get Started** and sign in with **GitHub** (your account).
2. Click **New → Web Service**. If asked, let Render see your repo (**Only select repositories → book-store-73927 → Install**).
3. Pick **book-store-73927** and fill in:
   - Region: **Frankfurt (EU Central)**
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Instance Type: **Free** (bottom bar must show **$0 / month**)
4. Under **Environment Variables** add:
   | NAME | value |
   |---|---|
   | `SUPABASE_URL` | your Project URL from step 2.4 |
   | `SUPABASE_KEY` | your Publishable key from step 2.4 |
5. Click **Deploy web service** and wait until it says **Live**.
   Your app link is shown at the top, e.g. `https://book-store-73927.onrender.com`.

The link to Olukorede's Electronics Store API is already built in, so the "External supplier products" section works straight away.

## 4. Check and send links
1. Open your app link: you should see **Our books** (5 books) and **External supplier products** (Olukorede's electronics).
   The first load can take up to a minute because free servers sleep when unused.
2. Send Olukorede:
   - your app link
   - your books API link: *your app link* + `/api/books`
   - your GitHub repo link
3. In your README.md on GitHub, replace `TODO_MY_APP_URL` and `TODO_MY_REPO_URL` with your links, and add the screenshots.
