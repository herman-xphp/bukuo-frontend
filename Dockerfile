# Build Stage
FROM node:22-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy source
COPY . .

# Build
RUN npm run build

# Runtime Stage
FROM node:22-alpine

WORKDIR /app

# Copy package.json for production deps
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules

# Copy built app
COPY --from=builder /app/build ./build

# Expose port (SvelteKit default 3000)
EXPOSE 3000

# Set Env
ENV NODE_ENV=production
ENV PORT=3000

# Run
CMD ["node", "build"]
