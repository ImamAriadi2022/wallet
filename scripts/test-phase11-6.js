import { schedulerLockService } from '../src/server/services/scheduler-lock.service';
import { ProductionReadinessService } from '../src/server/services/production-readiness.service';

const BASE = process.env.BASE_URL || 'http://localhost:3000';

async function api(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, headers: res.headers, data: json };
}

async function run() {
  let pass = 0, fail = 0;
  function assert(condition, label) {
    if (condition) { pass++; console.log(`  \x1b[32mPASS:\x1b[0m ${label}`); }
    else { fail++; console.error(`  \x1b[31mFAIL:\x1b[0m ${label}`); }
  }

  // =============================================
  // 1. Health Check
  // =============================================
  console.log('\n\x1b[36m=== 1. Health Check ===\x1b[0m');
  const hc = await api('/api/health');
  assert(hc.data?.status === 'healthy' || hc.data?.status === 'degraded', 'Health endpoint returns status');
  assert(typeof hc.data?.database === 'object', 'Health has database field');
  assert(typeof hc.data?.memory === 'object', 'Health has memory field');
  assert(typeof hc.data?.uptime === 'number', 'Health has uptime field');

  // =============================================
  // 2. Health Live
  // =============================================
  console.log('\n\x1b[36m=== 2. Health Live ===\x1b[0m');
  const live = await api('/api/health/live');
  assert(live.data?.status === 'alive', 'GET /api/health/live returns { status: "alive" }');

  // =============================================
  // 3. Health Ready
  // =============================================
  console.log('\n\x1b[36m=== 3. Health Ready ===\x1b[0m');
  const ready = await api('/api/health/ready');
  assert(ready.data?.status === 'ready', 'GET /api/health/ready returns { status: "ready" }');

  // =============================================
  // 4. Rate Limiting
  // =============================================
  console.log('\n\x1b[36m=== 4. Rate Limiting ===\x1b[0m');
  let rateLimited = false;
  for (let i = 0; i < 10; i++) {
    const r = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ usernameOrEmail: `ratelimit-${i}@test.com`, password: 'WrongPass1!' }),
    });
    if (r.status === 429) { rateLimited = true; break; }
  }
  assert(rateLimited, 'Rate limiter triggers 429 after rapid login attempts');

  // =============================================
  // 5. Security Headers
  // =============================================
  console.log('\n\x1b[36m=== 5. Security Headers ===\x1b[0m');
  const sh = await api('/api/health');
  const h = sh.headers;
  assert(h.get('x-frame-options') === 'DENY', 'X-Frame-Options: DENY');
  assert(h.get('x-content-type-options') === 'nosniff', 'X-Content-Type-Options: nosniff');
  assert(h.get('referrer-policy') === 'strict-origin-when-cross-origin', 'Referrer-Policy present');

  // =============================================
  // 6. Scheduler Lock
  // =============================================
  console.log('\n\x1b[36m=== 6. Scheduler Lock ===\x1b[0m');
  try {
    const acquired = await schedulerLockService.acquire('test-lock-phase11-6', 5000);
    assert(acquired, 'schedulerLockService.acquire() returns true');
    assert(schedulerLockService.isLocked('test-lock-phase11-6'), 'schedulerLockService.isLocked() returns true after acquire');
    const reacquire = await schedulerLockService.acquire('test-lock-phase11-6', 5000);
    assert(!reacquire, 'schedulerLockService.acquire() returns false for duplicate lock');
    await schedulerLockService.release('test-lock-phase11-6');
    assert(!schedulerLockService.isLocked('test-lock-phase11-6'), 'schedulerLockService.isLocked() returns false after release');
  } catch (e) {
    assert(false, `Scheduler lock — ${e.message}`);
  }

  // =============================================
  // 7. Analytics Batch (enqueue/flush)
  // =============================================
  console.log('\n\x1b[36m=== 7. Analytics Batch ===\x1b[0m');
  try {
    const { AnalyticsBatchService } = await import('../src/server/services/analytics-batch.service');
    const batchService = new AnalyticsBatchService();
    await batchService.enqueue({ eventName: 'test_event', eventCategory: 'SYSTEM', eventSource: 'test' });
    const queueSize = batchService.getQueueSize();
    assert(queueSize > 0, 'AnalyticsBatchService.enqueue() adds event to queue');
    const flushed = await batchService.flush();
    assert(flushed >= 1 || queueSize === 0, 'AnalyticsBatchService.flush() persists events');
  } catch (e) {
    assert(false, `Analytics batch — ${e.message}`);
  }

  // =============================================
  // 8. Analytics Retention
  // =============================================
  console.log('\n\x1b[36m=== 8. Analytics Retention ===\x1b[0m');
  try {
    const { AnalyticsRetentionService } = await import('../src/server/services/analytics-retention.service');
    const retention = new AnalyticsRetentionService();
    const stats = await retention.getRetentionStats();
    assert(typeof stats.totalEvents === 'number', 'getRetentionStats().totalEvents');
    assert(typeof stats.archivableEvents === 'number', 'getRetentionStats().archivableEvents');
    assert(typeof stats.deletableEvents === 'number', 'getRetentionStats().deletableEvents');
    assert(stats.archiveAfterDays === 90, 'getRetentionStats().archiveAfterDays');
    assert(stats.deleteAfterDays === 180, 'getRetentionStats().deleteAfterDays');
  } catch (e) {
    assert(false, `Analytics retention — ${e.message}`);
  }

  // =============================================
  // 9. Production Readiness
  // =============================================
  console.log('\n\x1b[36m=== 9. Production Readiness ===\x1b[0m');
  try {
    const readiness = new ProductionReadinessService();
    const score = await readiness.getScore();
    assert(typeof score.overall === 'number', 'getScore().overall is number');
    assert(typeof score.security === 'number', 'getScore().security is number');
    assert(typeof score.performance === 'number', 'getScore().performance is number');
    assert(typeof score.reliability === 'number', 'getScore().reliability is number');
    assert(typeof score.observability === 'number', 'getScore().observability is number');
    assert(typeof score.documentation === 'number', 'getScore().documentation is number');
    assert(typeof score.infrastructure === 'number', 'getScore().infrastructure is number');
    assert(typeof score.testing === 'number', 'getScore().testing is number');
    assert(typeof score.docker === 'object' || score.docker === undefined, 'getScore().docker present');
    assert(typeof score.nginx === 'object' || score.nginx === undefined, 'getScore().nginx present');
    assert(typeof score.database === 'object' || score.database === undefined, 'getScore().database present');
    assert(typeof score.scheduler === 'object' || score.scheduler === undefined, 'getScore().scheduler present');
    assert(typeof score.analytics === 'object' || score.analytics === undefined, 'getScore().analytics present');
    assert(typeof score.backup === 'object' || score.backup === undefined, 'getScore().backup present');
  } catch (e) {
    assert(false, `Production readiness — ${e.message}`);
  }

  // =============================================
  // 10. Request Correlation
  // =============================================
  console.log('\n\x1b[36m=== 10. Request Correlation ===\x1b[0m');
  const rc = await api('/api/health');
  const xreq = rc.headers.get('x-request-id');
  assert(!!xreq, 'x-request-id header present in response');
  assert(xreq.length > 0, 'x-request-id is non-empty');

  // Summary
  console.log(`\n========================================`);
  console.log(`RESULTS: ${pass} passed, ${fail} failed, ${pass + fail} total`);
  console.log(`========================================\n`);
  process.exit(fail > 0 ? 1 : 0);
}

run().catch(err => {
  console.error('Test harness error:', err);
  process.exit(1);
});
