#!/bin/bash

set -euo pipefail

# DigitalOcean Backend Deployment Script
# Replace YOUR_REGISTRY_NAME with your actual registry name

REGISTRY_NAME="illumineers-arena"
IMAGE_NAME="illumineers-arena-backend"
VERSION=$(cat version.txt | tr -d '[:space:]')
DOCTL_CONTEXT="${DOCTL_CONTEXT:-buzzo-token}"
REGISTRY_HOST="registry.digitalocean.com"

echo "🏗️  Building backend image..."

echo "🔐 Using doctl context: ${DOCTL_CONTEXT}"
doctl auth switch --context "${DOCTL_CONTEXT}" >/dev/null 2>&1 || true
doctl account get || { echo "❌ doctl is not authenticated. Run: doctl auth init --context ${DOCTL_CONTEXT}"; exit 1; }

echo "🔑 Logging into DigitalOcean Container Registry..."
doctl registry login || { echo "❌ Failed to login to DigitalOcean registry via doctl"; exit 1; }

# Build the application first
npm run build

doctl account get

# Build Docker image for linux/amd64 platform
docker buildx build \
  --platform linux/amd64 \
  --provenance=false \
  --sbom=false \
  -f Dockerfile \
  -t ${REGISTRY_HOST}/${REGISTRY_NAME}/${IMAGE_NAME}:${VERSION} \
  -t ${REGISTRY_HOST}/${REGISTRY_NAME}/${IMAGE_NAME}:latest \
  .

echo "📤 Pushing to DigitalOcean registry..."

# Push to registry
docker push ${REGISTRY_HOST}/${REGISTRY_NAME}/${IMAGE_NAME}:${VERSION}
docker push ${REGISTRY_HOST}/${REGISTRY_NAME}/${IMAGE_NAME}:latest

echo "✅ Backend deployment complete!"
echo "Image: ${REGISTRY_HOST}/${REGISTRY_NAME}/${IMAGE_NAME}:${VERSION}"

