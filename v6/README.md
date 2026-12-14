# Standalone V6 integration baseline

Source: snapnestweb feature/marketing-studio-v6, pinned to 58baed3155316f96ba8431d39e8f49c11dc47cbc. Original standalone main and source branch are preserved. This directory contains only promotional renderer code; no private client source, credentials or user records. Reuses the standalone repository's already-approved public assets. Live capture is read-only and uses public URLs with fallback art. Review all captures before publication.

Run from v6: npm install; npm test; npx playwright install chromium; npm run capture; AUDIENCE=corporate npm run campaign:prepare; install Python voice dependencies (see workflow); python voice.py; python flagship-music.py; npm run render. CI renders corporate, young, retail and service 45-second reference cuts. Artifacts are requested for 90 days, subject to repository policy. No social publishing. Browser editor migration and visual/audio review remain pending.

Do not change benchmark pacing until baseline renders have been inspected. Voice profile metadata is corrected in this migration. V6 music is synthesized; the separate SFX track and Caribbean/Spanish voice support are not established by this baseline.
