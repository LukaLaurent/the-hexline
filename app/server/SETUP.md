# Online setup

Project: Supabase `Hexline` (ref `xjkisshnqdxwutppncgr`, region eu-west-1).

## Already done

- Tables `profiles` and `scores` and the `leaderboard` view (`schema.sql`), with row level security: anyone can read, nobody can write scores directly.
- Function `submit-run` (`supabase/functions/submit-run/index.ts`). It downloads `data.js`, `engine.js` and `ranked.js` from the live site, replays the run and stores the server's score. It reloads them when a new game version shows up, so game updates need no redeploy.
- `src/online-config.js` holds the project URL and the public anon key (safe to publish).

## Google sign-in (to do in your own Google account)

1. https://console.cloud.google.com: create a project `The Hexline`.
2. **APIs & Services > OAuth consent screen**: External, app name `The Hexline`, your email, privacy policy `https://lukalaurent.github.io/the-hexline/privacy.html`. Keep the default scopes. Then **Publish app**.
3. **APIs & Services > Credentials > Create credentials > OAuth client ID**, type **Web application**:
   - Authorized JavaScript origins: `https://lukalaurent.github.io` and `http://localhost:5210`
   - Authorized redirect URI: `https://xjkisshnqdxwutppncgr.supabase.co/auth/v1/callback`
4. Copy the Client ID and Client secret.
5. Supabase dashboard > **Authentication > Sign In / Providers > Google**: enable, paste both, save.
6. Supabase > **Authentication > URL Configuration**: Site URL `https://lukalaurent.github.io/the-hexline/`, Redirect URLs `https://lukalaurent.github.io/the-hexline/` and `http://localhost:5210/`.
