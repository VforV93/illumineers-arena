# Production Dockerfile for Backend (without corporate network certificates)
FROM node:20-alpine

# Install curl (for health checks) and tini
RUN apk add --no-cache curl tini

# Set tini as the container's init system
ENTRYPOINT ["/sbin/tini", "--"]

WORKDIR /app

# Copy built app and runtime code
COPY ./build /app/app
COPY ./server /app/server
COPY ./test /app/test
COPY ./node_modules /app/node_modules
COPY ./package*.json /app/

# Set default environment variables (can be overridden at runtime)
ENV ENVIRONMENT="production"
ENV GAME_NODE_HOST="0.0.0.0"
ENV GAME_NODE_NAME="production-node"
ENV GAME_NODE_SOCKET_IO_PORT="8080"
# MONGODB_URI and EMAIL_WHITELIST are set as secrets in DigitalOcean

# Expose ports
EXPOSE 8080

# Add health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD curl -f http://localhost:8080/api/health || exit 1

# Start Node.js directly
CMD ["node", "./app/server/gamenode/index.js"]
