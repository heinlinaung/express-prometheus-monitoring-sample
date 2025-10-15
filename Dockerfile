# Use Node.js 22 Alpine for smaller image size
FROM node:22-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Production stage
FROM node:22-alpine AS production

# Create app directory
WORKDIR /app

# Create a non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S expressapp -u 1001

# Copy dependencies from builder stage
COPY --from=builder --chown=expressapp:nodejs /app/node_modules ./node_modules

# Copy application code
COPY --chown=expressapp:nodejs . .

# Expose the port the app runs on
EXPOSE 4444

# Switch to non-root user
USER expressapp

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/ || exit 1

# Start the application
CMD ["node", "app.js"]