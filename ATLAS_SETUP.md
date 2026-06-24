# MongoDB Atlas — 5-minute Setup

You have to do these 6 web steps yourself (Atlas requires logging in with your Google account in a browser). After that, the project is fully wired — paste the URI, run two commands, done.

---

## Step 1 — Create your Atlas account

1. Open <https://www.mongodb.com/cloud/atlas/register>
2. Click **"Sign up with Google"** and use **`ghost854326@gmail.com`**
3. Accept the terms, fill out the questionnaire (any answers are fine — pick "Learning MongoDB" / "JavaScript")

## Step 2 — Create a free cluster

1. Choose **"M0 FREE"** tier (the one that says **$0/month**)
2. Provider: **AWS** (default is fine)
3. Region: pick the one closest to you (e.g. **Mumbai (ap-south-1)** for India)
4. Cluster Name: leave as `Cluster0` or rename to `advising`
5. Click **Create Deployment**

Wait ~3 minutes for the cluster to provision.

## Step 3 — Create a database user

When the "Connect to Cluster0" modal pops up automatically:

1. **Username:** `chatbot`
2. **Password:** click **Autogenerate Secure Password** → click **Copy** → save it somewhere safe
3. Click **Create Database User**

If you missed the modal: **Database Access** (left sidebar) → **Add New Database User** → same as above.

## Step 4 — Allow network access

1. Go to **Network Access** (left sidebar)
2. Click **Add IP Address**
3. Click **Allow Access from Anywhere** (sets `0.0.0.0/0`) — fine for development
4. Click **Confirm**

## Step 5 — Get the connection string

1. Click **Database** (left sidebar) → click **Connect** on your cluster
2. Choose **Drivers**
3. Driver: **Node.js**, Version: **6.7 or later**
4. Copy the connection string. It looks like:
   ```
   mongodb+srv://chatbot:<db_password>@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
   ```
5. **Replace `<db_password>`** with the password you copied in Step 3
6. **Add the database name** before the `?` so it becomes:
   ```
   mongodb+srv://chatbot:YOUR_REAL_PASSWORD@cluster0.abcde.mongodb.net/academic-advising?retryWrites=true&w=majority&appName=Cluster0
   ```

## Step 6 — Paste it into the project

Open `backend/.env` in your editor and replace the placeholder:

```env
MONGODB_URI=mongodb+srv://chatbot:YOUR_REAL_PASSWORD@cluster0.abcde.mongodb.net/academic-advising?retryWrites=true&w=majority&appName=Cluster0
OPENAI_API_KEY=sk-...your-openai-key...
```

(Get the OpenAI key from <https://platform.openai.com/api-keys>.)

---

## Verify and run

```bash
cd academic-advising-chatbot/backend
npm run check        # Validates Atlas + OpenAI in ~5s
npm run dev          # Slots auto-seed on first start
```

In a second terminal:

```bash
cd academic-advising-chatbot/frontend
npm run dev
```

Open <http://localhost:5173> — you're live.

---

## If `npm run check` fails

| Message | What to do |
|---------|-----------|
| `MONGODB_URI is not set` | You forgot to paste — re-edit `backend/.env` |
| `still contains <password> placeholder` | Replace `<db_password>` with your actual password |
| `authentication failed` | Wrong username/password in URI — check Step 3 |
| `ENOTFOUND` / `querySrv` | Cluster hostname wrong, or DNS issue. Re-copy the URI from Atlas |
| `IP not whitelisted` | Add `0.0.0.0/0` in Network Access (Step 4) |
| `OpenAI request failed (401)` | API key invalid — paste a fresh one from OpenAI |
