# Luma · local player profiles

The public site uses one nickname and prize tray per browser profile. No email or Google login is required. The Supabase project's authentication configuration and account tables are unchanged. Older callback links are ignored. No session is created, refreshed or exchanged by the interface.

## Saved progress

- The profile is kept in the browser under `luma.profile.v2`. There is no application expiry. A compact first-party cookie named `luma_profile_v2` mirrors the display name and achievement timestamps. It is scoped to the Luma directory and renewed on each visit or change for up to 400 days. Browser policies can shorten this period.
- Each mirror can restore the other. On migration only the guest profile and data already cached for the active Luma account are used. Favorites and recently played games remain in local storage. The old private database records are left alone.
- The browser stores the game saves separately. Clearing site data, switching browsers or ending a private session can remove progress. Offline or blocked storage is indicated in My profile. Scores are for fun and cannot grant paid rewards or privileges.

## Resetting one game

Open **My profile → Game saves**, search for a title and choose **Reset**. Alternatively use **Reset** in the player. Confirm the title and any special warning. **Reload** only reloads the game. Titles with no save offer **Play** or a restart if active.

Close standalone copies first. The player also uses Web Locks where available to protect a running Luma tab. The iframe unloads before its save is reset. Game keys in `saves.js` are explicitly selected. Never clear the whole origin. The 12 Digi Arcade modes share a lock, and resetting one mode preserves the other records. Editions using a common legacy key switch to a private save inside Luma after a reset. Opening those editions directly still uses the original shared save. Profile, Luma achievements, bookmarks and other games remain intact.

## Community

Live chat and presence continue through the games' Supabase Realtime project. Display names are chosen by players and are unverified. Never share private information in public channels. Previous public forum threads remain readable. New guest discussions travel through Realtime and are cached by participants. Offline posts stay on the device. Permanent writes to the protected account tables remain restricted. There are no new anonymous database grants.

## Verification

Check nickname and prize persistence after reopening the same browser. Verify each storage mirror restores the other in a disposable browser profile. Earn a first-play prize, reset the active game and confirm the prize is still present. Check a second open tab blocks the reset. Test both a shared record and a single-game save. Preserve each existing game URL and keep unknown storage keys untouched.

## Catalog and compatibility

Discover shows the latest editions first. Archived editions retain direct routes, saved games and previous awards. Their IDs in profile.js must remain in append-only order so existing cookies still decode correctly. A search also checks Spanish names. The short clips use the existing Luma intro in the player. Keep the public Canta and Bloques paths on the same origin.

Luma embeds the personal Bloques board without requiring email. The link to the original board opens its separate account-based version. Other compatible arcade titles use a shared Realtime adapter and independent local score records. Canta keeps its own karaoke queue and its own device controls.

## Optional Google H5 Games Ads

The default configuration in ads.js is off. It makes no advertising requests and never inserts house ads. Full-screen ads require an approved AdSense account, approved site and access to Google's H5 Games Ads program. Confirm commercial hosting, content rights, audience and consent requirements before enabling a title. Test every eligible game in its own iframe using Google's test mode first. Keep apps, brand demos, legacy editions and embedded third-party titles out of the allowlist.

Only configure a public ca-pub identifier. Set a reviewed eligibility list, implement a consent and audience decision in inventory.allowed, and switch the provider to google-h5. Initial play can request a preroll. Reload and reset skip it. Luma spaces attempts by at least three minutes in the same tab. Google controls availability and format. The game starts directly if the script is blocked or no ad is served. To disable all placements again set provider to off.

- [Enrollment](https://developers.google.com/ad-placement/docs/signup)
- [Ad Placement API](https://developers.google.com/ad-placement/apis)

## Publishing series

Keep the catalog, artwork, WebVTT captions and credits here. Publish MP4 files to GitHub Pages under `series/<slug>/NN.mp4` in the repository for that show.

- [luma-series-2](https://github.com/nicocamarao/luma-series-2) hosts Kiri y Nieve (`kiri` and `kiri-*`).
- [luma-series](https://github.com/nicocamarao/luma-series) hosts other original series.

Wait for the video site to deploy and verify playback and byte ranges before listing a new episode in `shows.js`. The player keeps the same watch history keys. External YouTube episodes continue to use their existing IDs.
