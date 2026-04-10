Original prompt: clean up and update this codebase

TODO
- Manual runtime verification inside Khan Academy.

Notes
- Repo is intentionally minimal: `main.js` is the whole game.
- No local browser wrapper or build setup will be added.
- `main.js` is now reorganized into constants, helpers, entity types, level logic,
  and a `Game` controller while staying single-file.
- Platform and bullet tuple indexes are named with enum-like field maps.
- Forward-splice removal loops were replaced with safe index-controlled loops or
  reverse iteration.
- `README.md` now documents controls, Khan Academy usage, and repo limitations.

Verification
- `node -e "new Function(require('fs').readFileSync('main.js','utf8')); console.log('syntax-ok')"`
  passed.
- `rg -n "\\[[0-9]\\]" main.js` returned no matches, confirming raw tuple indexes
  were removed from code usage.

Next Agent Suggestions
- Paste the sketch into Khan Academy and run the manual smoke tests from the
  implementation plan, especially controls, scrolling, and powerup behavior.
