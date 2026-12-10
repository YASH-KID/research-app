# Security model

- **API key:** stored in `server/data/config.json` on the machine running the server. It is
  never sent to the browser. `/api/settings` reports only whether a key exists.
- **Static files:** an allow-list. `/server/data/config.json` and other project files return
  404. Covered by `tests/server.test.js`.
- **Network binding:** the server listens on `127.0.0.1` by default. Set `HOST=0.0.0.0` only
  in a container and publish the port to localhost.
- **No login:** this is a single-user local tool. Do not expose it to the internet.
- **Untrusted text:** summaries and quizzes come from web pages and model output, so the UI
  renders them with `textContent`, never `innerHTML`.
- **Your data:** topics live in the browser's localStorage and are not uploaded anywhere
  except the text sent to Gemini with your own key.
