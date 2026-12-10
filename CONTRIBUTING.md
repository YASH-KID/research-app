# Contributing

1. Install: `npm install` (also installs the server dependencies).
2. Run the app: `npm start`, then open http://localhost:8794.
3. Run the tests: `npm test`. They must pass before any change is merged.

Rules that keep the app safe and working:

- `storage.js` stays DOM-free. It is the data layer and is tested without a browser.
- The Gemini API key lives only in `server/data/config.json` on the server. Never put it
  in a file the browser downloads, and never return it from an API route.
- Add a test for every bug fix and every new data function.
- Never rename the `research-app-topics` or `research-app-theme` localStorage keys
  without a migration. Extend `normalizeTopic()` for new fields.
- Render summaries and quizzes with `textContent`, never `innerHTML`.

See `docs/` for architecture, the API and the security model.
