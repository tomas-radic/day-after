# Production image. Dokku builds this on the server on every `git push dokku main`.
# Locally: docker build -t day-after .

# ---- 1. Install everything and build the app
FROM node:24-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# Copied first, so that packages are only installed again when these files change.
# `npm ci` also runs `prisma generate`, which needs the schema.
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci
COPY . .
# Leave out the tools that are only needed for development.
RUN npm run build && rm -rf .next/cache && npm prune --omit=dev

# ---- 2. The image that runs. It has the whole app, so migrations and seeds work here too.
FROM node:24-bookworm-slim
# Prisma uses OpenSSL to run the migrations.
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
COPY --from=build --chown=node:node /app ./

# Run as the unprivileged "node" user (uid 1000), not root.
USER node
# Dokku sends visitors to port 5000 in the container.
CMD ["node_modules/.bin/next", "start", "-p", "5000", "-H", "0.0.0.0"]
