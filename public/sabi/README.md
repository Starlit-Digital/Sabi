# Sabi

A standalone phraseboard at https://sltd.ca/sabi/. The 60 beginner travel questions are recorded with locally generated VoxCPM2 synthetic Filipino speech. See the repository audio permission statement and provenance file. Translation and pronunciation should receive fluent-speaker review.

## Acceptance: offline question edition

- All 60 buttons show concise English labels and play corresponding Tagalog clips.
- A successful initial download caches the page, styles, scripts, app manifest, icons and every clip.
- After the offline readiness message, restarting the page without internet allows every question to play.
- The service worker handles byte range requests from media players and only controls the Sabi path.
- Install with the browser’s Add to Home Screen or Install app control; installed app opens directly to the question grid.

The question source is questions.json, including five groups and short labels. WAV filenames match their IDs. The icon is adapted from the Starlight Community Central vector family, with an S monogram. Browser installation guide: modern-web-guidance install-web-app. DYWS functionality is not required for this standalone app.

Local preview: from the repository root, run `php -S 127.0.0.1:8731 -t public` and open http://127.0.0.1:8731/sabi/. Test offline via browser developer tools after the readiness message appears.

For an updated question release, regenerate the versioned offline page with `php public/sabi/index.php > public/sabi/app-v8.html` (change the version for the next release), then copy it to index.html for static hosting. The service worker downloads this versioned document before activating, so an existing installation cannot accidentally cache a previous release's page during an update.

Group headings appear as narrow vertical strips on the left of each three-column grid. The compact screen has no page title, navigation bar or decorative speaker icons. The browser can show an installation control below the phrases; standalone mode hides it.
