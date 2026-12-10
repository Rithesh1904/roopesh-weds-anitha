# Assets Folder

Place any optional media you already own inside this folder and reference them in `../config.js` under `media`:

- `opening.mp4` (or `.webm`) -> set `media.openingVideo: "assets/opening.mp4"`
  Plays inline without player controls when the guest opens the invitation, with a Skip button always available.
- `poster.jpg` (or `.png` / `.webp`) -> set `media.posterImage: "assets/poster.jpg"`
  Displayed as the cover backdrop or fallback if video playback is blocked or unavailable.
- `music.mp3` (or `.m4a` / `.ogg`) -> set `media.musicSrc: "assets/music.mp3"`
  Starts only after an explicit guest tap, with an accessible mute/unmute button.

If you do not add files here, leave the paths in `config.js` as empty strings (`""`); the invitation uses its built-in CSS stationery cover and hides audio controls cleanly.
