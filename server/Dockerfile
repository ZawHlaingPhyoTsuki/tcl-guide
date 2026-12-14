FROM node:24-slim AS builder
RUN npm install -g pnpm@12.8.1
WORKDIR /app

# Manifests first: code-only edits reuse the install layer below.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,target=/pnpm-store pnpm install --frozen-lockfile --store-dir /pnpm-store

COPY . .
ENV NODE_ENV=production
# Prisma client is gitignored, so generate it explicitly (fresh checkouts have no src/generated).
RUN --mount=type=secret,id=server_env,target=/app/.env pnpm run db:generate
RUN pnpm run build
RUN pnpm prune --prod

FROM node:24-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma

EXPOSE 3000

CMD ["node", "dist/main.js"]
