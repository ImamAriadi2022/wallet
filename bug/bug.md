root@server2:~/nexai/wallet# npx tsx admin.ts
DriverAdapterError: pool timeout: failed to retrieve a connection from pool after 10001ms
    (pool connections: active=0 idle=0 limit=10)
    at PrismaMariaDbAdapter.onError (/root/nexai/wallet/node_modules/@prisma/adapter-mariadb/dist/index.js:356:11)
    at /root/nexai/wallet/node_modules/@prisma/adapter-mariadb/dist/index.js:419:74
    at process.processTicksAndRejections (node:internal/process/task_queues:104:5)
    at async PrismaMariaDbAdapter.startTransaction (/root/nexai/wallet/node_modules/@prisma/adapter-mariadb/dist/index.js:419:18)
    at async qt.#r (/root/nexai/wallet/node_modules/@prisma/client-engine-runtime/src/transaction-manager/transaction-manager.ts:163:31)
    at async qt.startInternalTransaction (/root/nexai/wallet/node_modules/@prisma/client-engine-runtime/src/transaction-manager/transaction-manager.ts:96:12)
    at async e.interpretNode (/root/nexai/wallet/node_modules/@prisma/client-engine-runtime/src/interpreter/query-interpreter.ts:259:33)
    at async e.run (/root/nexai/wallet/node_modules/@prisma/client-engine-runtime/src/interpreter/query-interpreter.ts:94:23)
    at async e.execute (/root/nexai/wallet/node_modules/@prisma/client/src/runtime/core/engines/client/LocalExecutor.ts:81:12)
    at async jt.request (/root/nexai/wallet/node_modules/@prisma/client/src/runtime/core/engines/client/ClientEngine.ts:504:22) {
  cause: {
    originalCode: '45028',
    originalMessage: 'pool timeout: failed to retrieve a connection from pool after 10001ms\n' +
      '    (pool connections: active=0 idle=0 limit=10)',
    kind: 'mysql',
    code: 45028,
    message: 'pool timeout: failed to retrieve a connection from pool after 10001ms\n' +
      '    (pool connections: active=0 idle=0 limit=10)',
    state: 'HY000',
    cause: '(conn:-1, no: 45012, SQLState: 08S01) Connection timeout: failed to create socket after 1001ms'
  },
  clientVersion: '7.8.0'
}
root@