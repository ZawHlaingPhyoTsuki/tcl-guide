FROM node:24-slim AS builder
RUN npm install -g pnpm@12.8.1
WORKDIR /app

# Manifests first: code-only edits reuse the install layer below.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,target=/pnpm-store pnpm install --frozen-lockfile --store-dir /pnpm-store

COPY . .

ARG SERVER_URL
ENV SERVER_URL=${SERVER_URL}
ENV NODE_ENV=production
RUN pnpm run build && rm -f .next/standalone/.env*
# standalone output excludes public/; ensure it exists so the runner copy never fails
RUN mkdir -p public
RUN pnpm prune --prod

FROM node:24-slim AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/.next/standalone ./
# auto-load needs Varlock and its production dependencies.
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

ENV HOSTNAME=0.0.0.0
ENV PORT=3001
EXPOSE 3001

CMD ["node", "server.js"]
