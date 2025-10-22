# Use Bun official image
FROM oven/bun:1 as base

# Set working directory
WORKDIR /app

# Accept build arguments
ARG VITE_BACKEND_URL
ARG VITE_APP_ENV
ARG VITE_APP_TITLE

# Copy package.json and bun.lockb (if exists)
COPY package.json ./
COPY bun.lockb* ./

# Install dependencies using Bun
RUN bun install --frozen-lockfile

# Copy environment file (if exists)
COPY .env* ./

# Create .env file from build arguments if provided
RUN if [ -n "$VITE_BACKEND_URL" ]; then \
    echo "VITE_BACKEND_URL=$VITE_BACKEND_URL" > .env.build; \
    fi && \
    if [ -n "$VITE_APP_ENV" ]; then \
    echo "VITE_APP_ENV=$VITE_APP_ENV" >> .env.build; \
    fi && \
    if [ -n "$VITE_APP_TITLE" ]; then \
    echo "VITE_APP_TITLE=$VITE_APP_TITLE" >> .env.build; \
    fi && \
    if [ -f .env.build ]; then \
    cat .env.build >> .env || mv .env.build .env; \
    fi

# Copy source code
COPY . .

# Build the application
RUN bun run build

# Production stage
FROM nginx:alpine as production

# Remove default nginx static assets
RUN rm -rf /usr/share/nginx/html/*

# Copy built application from build stage
COPY --from=base /app/build /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Expose port 80
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]