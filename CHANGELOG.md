# Changelog

## 1.0.0
- Tests for storage, jobs, config, page extractor and server security (`npm test`).
- Server serves only an allow-list of frontend files; `server/data/config.json` is no longer reachable by URL.
- Fixed: partial job progress updates no longer wipe the stage and totals.
- Server binds to loopback (127.0.0.1 and ::1) by default; `HOST`, `PORT`, `RESEARCH_APP_DATA_DIR`, `RESEARCH_APP_NO_AUTOSHUTDOWN` configure it.
- Added Dockerfile, docs/, CONTRIBUTING, type definitions and a CI workflow file.
