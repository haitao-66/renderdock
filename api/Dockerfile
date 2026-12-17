FROM node:24-slim

WORKDIR /app

COPY api/package*.json ./
RUN npm install && npx playwright install --with-deps chromium

RUN apt-get update && apt-get install -y --no-install-recommends fonts-noto-cjk fonts-noto-core && rm -rf /var/lib/apt/lists/*

COPY api/src ./src
COPY api/themes ./themes
COPY api/scripts ./scripts
COPY templates ./templates

ENV NODE_ENV=production
ENV PLAYWRIGHT_BROWSERS_PATH=/root/.cache/ms-playwright

EXPOSE 8787

CMD ["node", "src/server.js"]
