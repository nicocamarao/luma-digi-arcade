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
