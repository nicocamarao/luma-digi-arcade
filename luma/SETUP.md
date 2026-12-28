# Luma community features

Luma uses the existing games’ Supabase project `tjohzgssrvqubfptomeq`. The browser module contains only the publishable key. Keep the OAuth client secret, service keys and database credentials out of GitHub Pages.

1. In [Supabase URL Configuration](https://supabase.com/dashboard/project/tjohzgssrvqubfptomeq/auth/url-configuration), both **Site URL** and **Redirect URLs** now use `https://nicocamarao.github.io/luma-digi-arcade/luma/`. Keep the trailing slash and this exact path. The standard email template uses `{{ .ConfirmationURL }}`. Request a fresh link after any URL change and open it in the same browser profile on the same device that started the sign-in flow. Never share a sign-in link or authorization code.
2. In [Google Auth Platform](https://console.cloud.google.com/auth/clients), use a web OAuth client. Register `https://nicocamarao.github.io` as an authorized JavaScript origin and `https://tjohzgssrvqubfptomeq.supabase.co/auth/v1/callback` as the redirect URI. In [Supabase Auth providers](https://supabase.com/dashboard/project/tjohzgssrvqubfptomeq/auth/providers), enable Google, paste the client ID and secret and save. Follow [the Google provider setup guide](https://supabase.com/docs/guides/auth/social-login/auth-google) for consent and audience settings. Reload Luma to recheck the provider.
3. The [schema](./setup.sql) is already deployed on this project. Migration luma_v1_profiles_rewards_and_forum created the three tables with row-level security. After enabling sign-in, check that a second account can read a published post but cannot read the first account’s rewards.
4. Test two browser profiles in the same game for presence and messages. Sign in, earn a prize, reload and verify the prize count. Check that Google and email return to Luma. If you deploy at another URL, update `returnURL` in [social.js](./social.js) and register the new redirect.

## Behavior and limits

- Guests can play, pick a nickname and collect points on their device. Signing in merges local guest progress into the account.
- Chat uses Supabase Realtime public channels and shows recent messages during a visit. Nicknames are display names, never verified identities. Keep personal information out of public chat.
- Without the tables, live forum posts are shared with online visitors. Recent public threads can be restored from participant caches. Offline posts stay on the originating device. After migration, new permanent posts require sign-in. Previous guest conversations are never uploaded automatically.
- Before migration, signed-in players can back up a compact progress summary in their Supabase Auth profile. It stores the day earned per game and badge, with a size limit. The browser retains exact event times. SQL enables dedicated progress rows protected by row-level security.
- Each game grants 10 points for first play, 25 for a game objective and 50 for three minutes of active play. These client-reported milestones are for fun. Do not attach monetary value or security privileges to them.
- All pages under one GitHub Pages origin share browser storage. Publish only trusted code there. For untrusted submissions, isolate the games on a separate origin and replace direct access with a message bridge.
