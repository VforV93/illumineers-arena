# Production Dockerfile for Backend (without corporate network certificates)
FROM caddy:2.7.6-alpine

# # Copy ZScaler certificate for SSL verification
# COPY ./zscaler.pem /usr/local/share/ca-certificates/zscaler.crt

# # Update certificate store
# RUN apk add --no-cache ca-certificates && \
#     update-ca-certificates
# ENV SSL_CERT_FILE=/etc/ssl/certs/ca-certificates.crt
# ENV REQUESTS_CA_BUNDLE=/etc/ssl/certs/ca-certificates.crt

# Install Node.js, npm, curl (for health checks), and tini
RUN apk add --no-cache nodejs npm curl tini

# Set tini as the container's init system
ENTRYPOINT ["/sbin/tini", "--"]

WORKDIR /app

# Copy built app and runtime code
COPY ./build /app/app
COPY ./server /app/server
COPY ./test /app/test
COPY ./node_modules /app/node_modules
COPY ./package*.json /app/
COPY ./Caddyfile /etc/caddy/Caddyfile

# Create startup script
RUN echo '#!/bin/sh' > /app/start.sh && \
    echo 'caddy run --config /etc/caddy/Caddyfile --adapter caddyfile &' >> /app/start.sh && \
    echo 'exec node ./app/server/gamenode/index.js' >> /app/start.sh && \
    chmod +x /app/start.sh

# Set default environment variables (can be overridden at runtime)
ENV ENVIRONMENT="production"
ENV GAME_NODE_HOST="0.0.0.0"
ENV GAME_NODE_NAME="production-node"
ENV GAME_NODE_SOCKET_IO_PORT="9500"
# MONGODB_URI and EMAIL_WHITELIST are set as secrets in DigitalOcean

# Expose ports
EXPOSE 8080
EXPOSE 9500

# Add health check (through Caddy on port 8080)
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD curl -f http://localhost:8080/api/health || exit 1

# Start Caddy in background and keep Node in foreground for logs/health
CMD ["/app/start.sh"]
