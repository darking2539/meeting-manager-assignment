# Multi-stage build for production
FROM oven/bun:1 AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package.json ./
COPY bun.lockb* ./

# Install dependencies
RUN bun install --frozen-lockfile

# Copy source code
COPY . .

# Build TypeScript
RUN bun run build

# Production stage
FROM oven/bun:1-alpine AS production

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Create app user
RUN addgroup -g 1001 -S bunjs
RUN adduser -S bunapp -u 1001

# Set working directory
WORKDIR /app

# Copy package files
COPY package.json ./
COPY bun.lockb* ./

# Install only production dependencies
RUN bun install --production --frozen-lockfile

# Copy built application from builder stage
COPY --from=builder /app/dist ./dist

# Create data directory for database
RUN mkdir -p data && chown -R bunapp:bunjs data

# Switch to non-root user
USER bunapp

# Start application with dumb-init
ENTRYPOINT ["dumb-init", "--"]
CMD ["bun", "run", "dist/index.js"]