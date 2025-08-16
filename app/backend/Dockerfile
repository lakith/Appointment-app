# Backend Dockerfile
FROM node:20-alpine AS development

WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Copy Prisma schema first
COPY prisma ./prisma

# Set environment variables for npm registry
ENV NPM_CONFIG_REGISTRY=https://registry.npmjs.org/

# Remove any existing npm configuration and set fresh config
RUN rm -f ~/.npmrc /root/.npmrc /etc/npmrc 2>/dev/null || true && \
    npm config delete registry 2>/dev/null || true && \
    npm config delete //nexus.knewton.net/content/groups/npm-all/:_auth 2>/dev/null || true && \
    npm config delete _auth 2>/dev/null || true && \
    npm config delete username 2>/dev/null || true && \
    npm config delete password 2>/dev/null || true && \
    npm config set registry https://registry.npmjs.org/ && \
    rm -f package-lock.json

# Install dependencies (will regenerate package-lock.json)
RUN npm install

# Generate Prisma client
RUN npx prisma generate

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Production stage
FROM node:20-alpine AS production

WORKDIR /app

# Set environment variables for npm registry in production
ENV NPM_CONFIG_REGISTRY=https://registry.npmjs.org/

# Copy package files
COPY package*.json ./

# Copy Prisma schema for production
COPY prisma ./prisma

# Remove any existing npm configuration and set fresh config
RUN rm -f ~/.npmrc /root/.npmrc /etc/npmrc 2>/dev/null || true && \
    npm config delete registry 2>/dev/null || true && \
    npm config delete //nexus.knewton.net/content/groups/npm-all/:_auth 2>/dev/null || true && \
    npm config delete _auth 2>/dev/null || true && \
    npm config delete username 2>/dev/null || true && \
    npm config delete password 2>/dev/null || true && \
    npm config set registry https://registry.npmjs.org/ && \
    rm -f package-lock.json

# Install production dependencies only
RUN npm install --omit=dev && npm cache clean --force

# Generate Prisma client for production
RUN npx prisma generate

# Copy built application from development stage
COPY --from=development /app/dist ./dist

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nestjs -u 1001

# Change ownership of the app directory to the nestjs user
RUN chown -R nestjs:nodejs /app
USER nestjs

EXPOSE 3001

CMD ["node", "dist/src/main"]
