# Production Dockerfile for Backend (without corporate network certificates)
FROM node:20-alpine

# # Trust ZScaler before any apk network calls so TLS works under corporate proxy
# COPY ./zscaler.pem /usr/local/share/ca-certificates/zscaler.crt
# RUN set -eux; \
#     mkdir -p /etc/ssl/certs; \
#     cat /usr/local/share/ca-certificates/zscaler.crt >> /etc/ssl/certs/ca-certificates.crt; \
#     ln -sf /etc/ssl/certs/ca-certificates.crt /etc/ssl/cert.pem; \
#     apk add --no-cache ca-certificates curl tini; \
#     update-ca-certificates
# ENV SSL_CERT_FILE=/etc/ssl/certs/ca-certificates.crt
# ENV REQUESTS_CA_BUNDLE=/etc/ssl/certs/ca-certificates.crt
# ENV NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt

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
ENV GAME_NODE_SOCKET_IO_PORT="9500"
# MONGODB_URI and EMAIL_WHITELIST are set as secrets in DigitalOcean

# Expose ports
EXPOSE 9500

# Add health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD curl -f http://localhost:9500/health || exit 1

# Start Node.js directly
CMD ["node", "./app/server/gamenode/index.js"]
