# Local API

All routes are served from the same origin as the frontend (default port 8794).

| Method and path | Purpose |
|---|---|
| `GET /api/settings` | `{ hasKey, tier }`. Never returns the key itself. |
| `POST /api/settings/key` | Save `{ apiKey, tier }`. 400 if `apiKey` is missing. |
| `GET /api/usage` | `{ date, count, limit, model }` for today. |
| `POST /api/topics/:id/research` | Start a research job. Returns a job id. |
| `POST /api/topics/:id/generate-summary` | Start a summary job. |
| `POST /api/topics/:id/generate-quiz` | Start a quiz job. |
| `GET /api/jobs/:id` | Poll a job: status, progress, result or error. |
| `POST /api/heartbeat` | Tab keep-alive. |
| `POST /api/shutdown` | Tab closing. Takes effect only after a grace period. |

Only the frontend files are served as static content. Anything else, including
`/server/...`, returns 404.
