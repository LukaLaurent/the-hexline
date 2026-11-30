# Online setup (Supabase and Google sign-in)

The game code is ready. These steps create the online part. They need your own accounts, so they are done by you. Count about 20 minutes.

## 1. Create the Supabase project

1. Go to https://supabase.com and sign in (a GitHub account works).
2. New project: name `the-hexline`, pick a strong database password (keep it somewhere safe), region close to you (for example Paris or Frankfurt). Free plan.
3. When it is ready, open **Project Settings > API** and note:
   - **Project URL** (looks like `https://abcdefgh.supabase.co`). The part before `.supabase.co` is the **project ref**.
   - **anon public** key. This one is safe to put in the game.
   - Never copy the **service_role** key anywhere. The server function gets it automatically.

## 2. Create the Google sign-in keys

1. Go to https://console.cloud.google.com and create a project named `The Hexline`.
2. **APIs & Services > OAuth consent screen**: User type **External**. App name `The Hexline`, your support email, and as privacy policy link `https://lukalaurent.github.io/the-hexline/privacy.html`. Scopes: keep the default ones (email, profile, openid). When done, press **Publish app** so anyone can sign in, not only test users.
3. **APIs & Services > Credentials > Create credentials > OAuth client ID**:
   - Application type: **Web application**
   - Authorized JavaScript origins: `https://lukalaurent.github.io` and `http://localhost:5210`
   - Authorized redirect URI: `https://<project ref>.supabase.co/auth/v1/callback`
4. Copy the **Client ID** and **Client secret**.

## 3. Connect Google to Supabase

1. In Supabase: **Authentication > Sign In / Providers > Google**: enable it, paste the Client ID and Client secret, save.
2. **Authentication > URL Configuration**:
   - Site URL: `https://lukalaurent.github.io/the-hexline/`
   - Redirect URLs: add `https://lukalaurent.github.io/the-hexline/` and `http://localhost:5210/`

## 4. Create the tables

1. In Supabase: **SQL Editor > New query**.
2. Paste the whole content of `app/server/schema.sql` and press **Run**.

## 5. Deploy the score checker

In PowerShell, from the `TD-Fantasy` folder:

```powershell
node app/tools/sync-server.js
```

```powershell
npx supabase login
```

```powershell
npx supabase functions deploy submit-run --project-ref <project ref> --workdir app/server
```

`npx` downloads the Supabase command line tool the first time. `supabase login` opens the browser to authorise it.

## 6. Put the keys in the game

Open `app/src/online-config.js` and fill in:

```js
HX.ONLINE_CFG = { url: 'https://<project ref>.supabase.co', key: '<anon public key>' };
```

Then commit and push. Or send me the URL and the anon key and I will do it.

## After each game update

The server only accepts runs from the same game version. When the version changes, run step 5 again (sync, then deploy) together with the push.
