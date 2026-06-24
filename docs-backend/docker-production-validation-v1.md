# Docker Production Validation v1

`docker compose ... build` completed successfully after Prisma generation was moved into the build stage. The final image builds 143 static pages and exposes the Next.js service only on `127.0.0.1:3000`.

The compose stack uses MySQL and Next.js containers, with a one-shot migration service. Native Nginx is intentionally outside Docker. Runtime limits are 384 MiB per long-lived container; observed use was Next.js 150.6 MiB and MySQL 155.4 MiB.

One transient npm `ECONNRESET` failed a build; build cache was cleared and the retry-enabled build then passed.
