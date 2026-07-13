# Playwright's official image ships Chromium + all system deps preinstalled.
FROM mcr.microsoft.com/playwright:v1.44.0-jammy

WORKDIR /app

COPY package.json package-lock.json* ./
# Skip the postinstall browser download (already in the base image).
RUN PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install --omit=dev --ignore-scripts \
    && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install --save-dev typescript @types/node @types/express @types/cors

COPY tsconfig.json ./
COPY src ./src
RUN npx tsc -p tsconfig.json

ENV PORT=4000
EXPOSE 4000
CMD ["node", "dist/server.js"]
