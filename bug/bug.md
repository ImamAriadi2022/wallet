root@server2:~/nexai/wallet# git fetch origin
remote: Enumerating objects: 9, done.
remote: Counting objects: 100% (9/9), done.
remote: Compressing objects: 100% (3/3), done.
remote: Total 5 (delta 2), reused 5 (delta 2), pack-reused 0 (from 0)
Unpacking objects: 100% (5/5), 1.14 KiB | 291.00 KiB/s, done.
From github.com:ImamAriadi2022/wallet
   b96e57a..acfdc3d  main       -> origin/main
root@server2:~/nexai/wallet# git checkout origin/main package.json
Updated 1 path from d95be72
root@server2:~/nexai/wallet# npm run seed:admin:docker

> wallet@0.1.0 seed:admin:docker
> docker compose -f docker-compose.production.yml run --rm --no-deps migrate sh -c "DATABASE_URL=mysql://nexai:***@mysql:3306/nexai npx tsx admin.ts"

Container wallet-migrate-run-feb96506a5c6 Creating
Container wallet-migrate-run-feb96506a5c6 Created
Need to install the following packages:
tsx@4.22.4
Ok to proceed? (y) y


node:internal/modules/run_main:123
    triggerUncaughtException(
    ^
Error [ERR_MODULE_NOT_FOUND]: Cannot find module '/app/admin.ts' imported from /app/
    at finalizeResolution (node:internal/modules/esm/resolve:275:11)
    at moduleResolve (node:internal/modules/esm/resolve:861:10)
    at defaultResolve (node:internal/modules/esm/resolve:985:11)
    at nextResolve (node:internal/modules/esm/hooks:748:28)
    at resolveBase (file:///root/.npm/_npx/fd45a72a545557e9/node_modules/tsx/dist/register-CqMfTiWi.mjs:2:8141)
    at async resolveDirectory (file:///root/.npm/_npx/fd45a72a545557e9/node_modules/tsx/dist/register-CqMfTiWi.mjs:2:9221)
    at async resolve2 (file:///root/.npm/_npx/fd45a72a545557e9/node_modules/tsx/dist/register-CqMfTiWi.mjs:2:11932)
    at async nextResolve (node:internal/modules/esm/hooks:748:22)
    at async Hooks.resolve (node:internal/modules/esm/hooks:240:24)
    at async handleMessage (node:internal/modules/esm/worker:199:18) {
  code: 'ERR_MODULE_NOT_FOUND',
  url: 'file:///app/admin.ts'
}

Node.js v22.23.1