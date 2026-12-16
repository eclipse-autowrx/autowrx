# Stage 1: Build Frontend using build-frontend.sh script
# Use BUILDPLATFORM for frontend builder since it produces architecture-agnostic static files
FROM --platform=$BUILDPLATFORM node:22-alpine AS frontend-builder
WORKDIR /app

# Install bash (needed for build script)
# Use --no-scripts to avoid QEMU emulation issues with post-install scripts
# The bash binary will still work even without post-install scripts
RUN apk add --no-cache --no-scripts bash

# Create backend/static directory structure for build output
# This ensures backend/static exists before building frontend
RUN mkdir -p backend/static

# Copy frontend source code
COPY frontend/ ./frontend/

# Copy build script
COPY build-frontend.sh ./

# Install frontend dependencies and build
# The script will build into backend/static/frontend-dist/
RUN chmod +x build-frontend.sh && ./build-frontend.sh

# Stage 2: Install production backend dependencies
# Python and build tools are only needed to compile native dependencies
# (bufferutil, utf-8-validate); they stay in this stage and out of the final image.
FROM node:22-alpine AS backend-deps
RUN apk add --no-cache python3 make g++
WORKDIR /usr/src/playground-be
COPY backend/package.json backend/yarn.lock ./
RUN yarn install --frozen-lockfile --production

# Stage 3: Runtime image (only backend code, no frontend source)
FROM node:22-alpine

# Pick up OS package security fixes released after the base image was built.
# Changing APK_UPGRADE_KEY (CI passes the run id) forces this layer to rebuild
# instead of reusing a cached, outdated upgrade.
ARG APK_UPGRADE_KEY
RUN apk upgrade --no-cache

RUN mkdir -p /usr/src/playground-be && chown -R node:node /usr/src/playground-be

WORKDIR /usr/src/playground-be

COPY --from=backend-deps --chown=node:node /usr/src/playground-be/node_modules ./node_modules
COPY backend/package.json backend/yarn.lock ./

# Remove the npm CLI bundled in the base image and the yarn download cache.
# Nothing at runtime uses npm (CMD runs node via yarn), and npm ships its own
# vendored copies of tar/pacote/sigstore/brace-expansion/ip-address/picomatch
# that trip CVE scanners even though the app never loads them.
RUN rm -rf /usr/local/lib/node_modules/npm \
           /usr/local/bin/npm /usr/local/bin/npx \
           /usr/local/share/.cache/yarn \
           /opt/yarn-v*/lib/cli.js.map

COPY --chown=node:node backend/ .

# Create data directory for VSS files (will be populated by setupScheduledCheck on startup)
# This ensures the directory exists even if files haven't been downloaded yet
RUN mkdir -p data && chown -R node:node data

# Copy frontend build into backend static folder
COPY --from=frontend-builder --chown=node:node /app/backend/static/frontend-dist ./static/frontend-dist

USER node

EXPOSE 3200

ENV PORT=3200

# Startup connects to Mongo and seeds data before the server listens,
# so the start period is long; the probe itself is node src/healthcheck.js
HEALTHCHECK --interval=15s --timeout=5s --start-period=90s --retries=3 CMD ["node", "src/healthcheck.js"]

CMD ["yarn", "prod:test"]

