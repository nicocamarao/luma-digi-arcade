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

## Ads and privacy

The public publisher ID in `index.html` is for site verification. The matching
`ads.txt` must be served at the **host root**. Pages project paths do not count
as that root. Never put private keys, payment details or login tokens here.

All providers start off in `ad-settings.js`. No ad code is requested until both
a provider and an affirmative site-specific audience/consent decision are in
place. An unavailable decision, the privacy-page opt-out and GPC veto requests.
Do not replace the consent decision with an unconditional grant. Review content
rights (including audio), hosting terms, age treatment in the provider console,
privacy disclosures and applicable consent management before activation.
Only add titles to the lists after title-by-title clearance and testing.

* Catalogs support manual AdSense display units (public slot IDs for games
  and series) or a direct sponsor. The unfiltered game catalog has up to five
  lazy placements, the series catalog one. No timed refresh or auto ads.
* For a direct sponsor use provider `direct` and sponsor fields `name` and
  `image` (a reviewed local file like `sponsors/example.webp`). This also
  works before local episodes, with an immediate skip and a five-second limit.
  Billing for a direct campaign is arranged separately.
* For a video network use `ima`, approved show slugs and a public HTTPS
  VAST tag from that network. IMA is a player SDK, not an ad supply contract.
  YouTube, resumed content, unfilled requests and failed loads go straight
  to the episode. The same episode has a three-minute retry limit.
* For `google-h5` use approved game IDs in `games.titles`. Obtain separate
  [H5 Games approval](https://support.google.com/adsense/answer/1705831),
  test each game with [test ads](https://developers.google.com/ad-placement/docs/test),
  and use only games that pause and silence their own action. Initial launches
  and explicit pause or round-end hooks share a minimum 180-second interval in
  each tab. Reload and reset bypass the loader. For another compatible game,
  call `window.lumaAdBreak?.(() => stillPaused)` from a stable paused state
  or use the second argument `'next'` between rounds. Never drive ads from a
  timer. See the [placement rules](https://support.google.com/adsense/answer/9959170).
* Turn a provider back to `off` to stop its requests. Update the versioned
  module references on deploy. Run `node --test luma/tests/ads.test.mjs`
  with Node 22+ and check the catalog, privacy preference and player in-browser.

## Publishing series

Keep the catalog, artwork, WebVTT captions and credits here. Publish MP4 files to GitHub Pages under `series/<slug>/NN.mp4` in the repository for that show.

- [luma-series-2](https://github.com/nicocamarao/luma-series-2) hosts Kiri y Nieve (`kiri` and `kiri-*`).
- [luma-series](https://github.com/nicocamarao/luma-series) hosts other original series.

Wait for the video site to deploy and verify playback and byte ranges before listing a new episode in `shows.js`. The player keeps the same watch history keys. External YouTube episodes continue to use their existing IDs.

## Marca y enlaces para compartir

La cabecera y las miniaturas usan `media/playtime.webp`. El original aprobado está en `media/logo.png`. La presentación de los avances y el reel está en el repositorio `luma-series`, en `media/intro-playtime.mp4`. Los capítulos usan una placa de 1,55 segundos en el reproductor. Los puntos de cierre están en `branding.js`. Definí el punto de corte de cada serie con créditos propios. En un corto sin créditos, la placa va después de la última escena. YouTube conserva su propio montaje.

Desde `luma/`, con Node, Playwright y Chromium disponibles, ejecutá `node tools/build-shares.mjs --missing` al sumar títulos. Para cambiar una ficha existente usá, por ejemplo, `node tools/build-shares.mjs serie-kiri-1x02`. Sin argumentos se generan todas las tarjetas. Publicá los pares de HTML y JPG de `share/` junto al catálogo. Probá el resultado con `node --test tests/*.mjs`.

El generador usa la URL pública actual de GitHub Pages por defecto. Al activar un dominio nuevo, pasá la URL completa de la portada, con su ruta y barra final, en `LUMA_URL` y regenerá todas las fichas para que los metadatos absolutos apunten al destino correcto.
