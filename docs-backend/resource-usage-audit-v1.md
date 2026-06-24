# Resource Usage Audit v1

Observed after startup:

- Next.js: 150.6 MiB / 384 MiB (39.21%)
- MySQL: 155.4 MiB / 384 MiB (40.47%)

Combined application containers use approximately 306 MiB before host Docker and native Nginx overhead. The declared limits fit the 1 GB VPS target, but a final Ubuntu load test is still required.
