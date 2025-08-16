# Frontend Dockerfile
FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
# Check https://github.com/nodejs/docker-node/tree/b4117f9333da4138b03a546ec926ef50a31506c3#nodealpine to understand why libc6-compat might be needed.
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Set environment variables for npm registry
ENV NPM_CONFIG_REGISTRY=https://registry.npmjs.org/
ENV NPM_CONFIG_ALWAYS_AUTH=false
ENV NPM_CONFIG_AUTH=
ENV NPM_CONFIG_USERNAME=
ENV NPM_CONFIG_PASSWORD=

# Remove any existing npm configuration and set fresh config
RUN rm -f ~/.npmrc /root/.npmrc /etc/npmrc 2>/dev/null || true && \
    npm config delete registry 2>/dev/null || true && \
    npm config delete //nexus.knewton.net/content/groups/npm-all/:_auth 2>/dev/null || true && \
    npm config delete _auth 2>/dev/null || true && \
    npm config delete username 2>/dev/null || true && \
    npm config delete password 2>/dev/null || true && \
    npm config set registry https://registry.npmjs.org/

# Install dependencies based on the preferred package manager
COPY package.json package-lock.json* ./
RUN rm -f package-lock.json && npm install

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Next.js collects completely anonymous telemetry data about general usage.
# Learn more here: https://nextjs.org/telemetry
# Uncomment the following line in case you want to disable telemetry during the build.
ENV NEXT_TELEMETRY_DISABLED 1

RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production
# Uncomment the following line in case you want to disable telemetry during runtime.
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy the built application
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

RUN chown -R nextjs:nodejs /app

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["npm", "start"]
