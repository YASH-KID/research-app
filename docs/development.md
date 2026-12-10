# Development

```
npm install      # root deps + server deps
npm start        # http://localhost:8794
npm test         # storage, jobs, config, extractor and server tests
npm run typecheck
```

Environment variables: `PORT`, `HOST`, `RESEARCH_APP_DATA_DIR`, `RESEARCH_APP_NO_AUTOSHUTDOWN`.

Tests need no API key and never touch real settings: the config tests use a temporary
data directory.

Container: `docker build -t research-app .` then
`docker run -p 127.0.0.1:8794:8794 -v research-data:/data research-app`.
