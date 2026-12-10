# Runs the Research App server in a container.
# Publish the port to localhost only, the app has no login:
#   docker run -p 127.0.0.1:8794:8794 -v research-data:/data research-app
FROM node:22-alpine
WORKDIR /app
COPY server/package.json server/package-lock.json server/
RUN npm ci --omit=dev --prefix server
COPY index.html script.js storage.js tutorial.js style.css icon.ico ./
COPY server/server.js server/
COPY server/lib server/lib
ENV HOST=0.0.0.0 \
    PORT=8794 \
    RESEARCH_APP_NO_AUTOSHUTDOWN=1 \
    RESEARCH_APP_DATA_DIR=/data
VOLUME /data
EXPOSE 8794
USER node
CMD ["node", "server/server.js"]
