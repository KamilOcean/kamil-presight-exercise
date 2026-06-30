# syntax=docker/dockerfile:1

FROM node:24-bookworm-slim AS development-dependencies

WORKDIR /app

# better-sqlite3 publishes prebuilt binaries for common platforms. Keeping a
# compiler toolchain in the dependency stages also covers new ARM/Node builds.
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*

COPY package.json yarn.lock lerna.json ./
COPY client/package.json ./client/package.json
COPY server/package.json ./server/package.json

# npm's registry serves the same integrity-checked tarballs and is more
# reliable from Docker Desktop networks than Yarn Classic's legacy endpoint.
RUN corepack enable \
  && sed -i 's#https://registry.yarnpkg.com#https://registry.npmjs.org#g' yarn.lock \
  && yarn install --frozen-lockfile --network-timeout 600000

FROM development-dependencies AS application-build

ENV VITE_SERVER_URL=/api/v1

COPY server ./server
COPY client ./client

# Keep the two TypeScript builds sequential so the first build remains usable
# with conservative Docker Desktop CPU and memory allocations.
RUN yarn workspace presight-server build \
  && yarn workspace presight-client build

FROM node:24-bookworm-slim AS production-dependencies

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*

COPY package.json yarn.lock lerna.json ./
COPY client/package.json ./client/package.json
COPY server/package.json ./server/package.json

RUN corepack enable \
  && sed -i 's#https://registry.yarnpkg.com#https://registry.npmjs.org#g' yarn.lock \
  && yarn install --frozen-lockfile --production=true --network-timeout 600000 \
  && yarn cache clean

FROM node:24-bookworm-slim AS backend

ENV NODE_ENV=production \
    PORT=3000 \
    DATABASE_URL=/data/directory.sqlite

WORKDIR /app

COPY --from=production-dependencies /app/node_modules ./node_modules
COPY --from=application-build /app/server/dist ./server/dist
COPY server/drizzle ./server/drizzle
COPY server/package.json ./server/package.json

RUN mkdir -p /data && chown node:node /data

USER node

EXPOSE 3000

HEALTHCHECK --interval=5s --timeout=3s --start-period=10s --retries=12 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/health').then(r => { if (!r.ok) process.exit(1) }).catch(() => process.exit(1))"]

# Migrations and the versioned, idempotent seed run on every container start.
# Existing data is detected and left untouched.
CMD ["sh", "-c", "node server/dist/db/migrate.js && node server/dist/db/seed.js && exec node server/dist/index.js"]

FROM nginx:1.27-alpine AS frontend

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=application-build /app/client/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=5s --timeout=3s --start-period=5s --retries=12 \
  CMD ["wget", "--quiet", "--tries=1", "--spider", "http://127.0.0.1/"]
