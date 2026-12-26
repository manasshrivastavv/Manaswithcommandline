Intro recordings
================

The homepage uses the two recordings supplied in Downloads on 26 December 2026:

- `public/intro-short.mp4` (8.384 seconds) plays on homepage entry and with Replay intro.
- `public/intro-long.mp4` (35.584 seconds) plays with What about Manas' world?

The short intro attempts autoplay on entry. When the browser blocks autoplay,
the page asks for a tap or click. Mute pauses the current recording and Unmute
resumes it. Stop, navigation, and hiding the tab stop playback. The portrait's
speaking motion follows recording playback; reduced motion suppresses it.

If audio fails to load, the existing written intro appears in the text panel.

Verification: `npm run build`, then `node verify-intro.mjs`.
