# Database Production Validation v1

A new baseline migration was added because the former migration chain could not initialize an empty database. On an empty isolated MySQL volume:

- 10/10 migrations applied successfully.
- `prisma db seed` completed successfully.
- 57 tables were created.
- Production seed creates roles and permissions only; demo users require `SEED_DEMO_USERS=true`.

The historical hardening index block is deferred because its original ordering precedes the tables it indexes. This must be reconciled in a future migration before a high-traffic launch.
