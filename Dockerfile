# Stage 1: Build stage
FROM node:18-alpine AS builder

WORKDIR /usr/src/app

# Copy dependency definitions and lockfile
COPY package*.json ./

# Install all development and production dependencies
RUN npm ci

# Copy the rest of the application files
COPY . .

# Build both React static assets and bundled Express server.ts
RUN npm run build

# Stage 2: Production runner stage
FROM node:18-alpine AS runner

WORKDIR /usr/src/app

ENV NODE_ENV=production
ENV PORT=3000

# Copy package configurations
COPY package*.json ./

# Install only production dependencies
RUN npm ci --omit=dev

# Copy compiled production code from build stage
COPY --from=builder /usr/src/app/dist ./dist

# Expose the single externally-accessible port configured in the sandbox
EXPOSE 3000

# Launch the production bundled server
CMD ["npm", "run", "start"]
