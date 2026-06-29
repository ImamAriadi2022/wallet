FROM node:22-alpine AS builder

WORKDIR /app

RUN apk add --no-cache openssl

COPY package*.json ./
# Retries make the production build resilient to transient registry resets.
RUN npm ci --fetch-retries=5 --fetch-retry-mintimeout=20000 --fetch-retry-maxtimeout=120000 && npm cache clean --force

COPY . .
# The generated Prisma Client is excluded with node_modules. Generate it after
# the schema is copied so Next.js type-checking uses the actual client. Route
# evaluation during `next build` requires JWT variables; these build-only
# placeholders never enter the runner image, where real values are mandatory.
RUN NODE_OPTIONS="--max-old-space-size=1024" npx prisma generate && \
    DATABASE_URL=mysql://build:build@localhost:3306/nexai \
    JWT_SECRET=build-only-placeholder-not-a-production-secret-0001 \
    JWT_REFRESH_SECRET=build-only-placeholder-not-a-production-secret-0002 \
    NODE_OPTIONS="--max-old-space-size=1024" npm run build

FROM builder AS migrate

CMD ["sh", "-c", "npx prisma migrate deploy && npx prisma db seed"]

FROM node:22-alpine AS runner

RUN apk add --no-cache openssl wget

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

RUN chown -R nextjs:nodejs /app

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:3000/api/health/live || exit 1

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

USER nextjs

CMD ["node", "server.js"]
