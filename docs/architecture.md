# Architecture

```
Browser (index.html + script.js + storage.js + tutorial.js)
   |  localStorage: topics, sources, summaries, quizzes (your data)
   |  fetch /api/...
Local server (server/server.js, Express)
   |-- lib/config.js          API key + tier + daily usage (server/data/)
   |-- lib/gemini.js          Gemini calls: search mix, summaries, quizzes
   |-- lib/semanticScholar.js paper search
   |-- lib/extract.js         page text extraction (Readability)
   `-- lib/jobs.js            in-memory long-running job tracking
```

- **Frontend:** plain HTML, CSS and JavaScript. No build step.
- **Data layer:** `storage.js` holds every read and write of topics and is free of DOM code,
  so `test.js` / `tests/storage.test.js` can test it alone.
- **Server:** exists to keep the Gemini API key off the browser and to fetch and parse
  pages. Long jobs (research, summary, quiz) run as jobs the frontend polls.
- **Lifecycle:** on a desktop the server shuts itself down shortly after the last tab closes
  (heartbeat plus a grace period so a page refresh does not kill it). Set
  `RESEARCH_APP_NO_AUTOSHUTDOWN=1` to keep it running (used in the Docker image).
- **Data model:** see `types/research-app.d.ts`.
