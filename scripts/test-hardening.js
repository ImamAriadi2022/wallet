const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

async function api(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const json = await res.json();
  return { status: res.status, ok: res.ok, data: json };
}

async function run() {
  let pass = 0, fail = 0;

  function assert(condition, label) {
    if (condition) { pass++; console.log(`  PASS: ${label}`); }
    else { fail++; console.error(`  FAIL: ${label}`); }
  }

  // 1. Register a test user
  console.log('\n=== 1. Auth & Rate Limiting ===');
  const email = `test-${Date.now()}@example.com`;
  const username = `tester-${Date.now()}`;
  const r1 = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, username, password: 'Test1234!', name: 'Tester' }),
  });
  assert(r1.status === 201, 'Register new user');
  const userId = r1.data?.data?.id;

  // 2. Login
  const r2 = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ usernameOrEmail: email, password: 'Test1234!' }),
  });
  assert(r2.ok && r2.data?.data?.accessToken, 'Login');
  const token = r2.data?.data?.accessToken;

  // 3. Rate limiting — rapid requests to login should eventually be throttled
  console.log('\n=== 2. Rate Limiting (login) ===');
  let rateLimited = false;
  for (let i = 0; i < 10; i++) {
    const r = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email: `spam-${i}@test.com`, username: `spam-${i}`, password: 'Test1234!' }),
    });
    if (r.status === 429) { rateLimited = true; break; }
  }
  assert(rateLimited, 'Rate limiter triggered on register spam');

  // 4. Feature Flag Admin CRUD
  console.log('\n=== 3. Feature Flag Admin API ===');
  const r3 = await api('/api/admin/feature-flags', {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert(Array.isArray(r3.data?.data), 'GET feature flags returns array');

  const r4 = await api('/api/admin/feature-flags', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ key: 'test-flag', name: 'Test Flag', description: 'A test flag', isEnabled: true }),
  });
  const createdFlag = r4.data?.data;
  assert(r4.status === 201 && createdFlag?.key === 'test-flag', 'POST creates feature flag');

  const r5 = await api(`/api/admin/feature-flags/${createdFlag.id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert(r5.ok && r5.data?.data?.id === createdFlag.id, 'GET feature flag by id');

  const r6 = await api(`/api/admin/feature-flags/${createdFlag.id}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ isEnabled: false }),
  });
  assert(r6.ok && r6.data?.data?.isEnabled === false, 'PUT toggles feature flag');

  const r7 = await api(`/api/admin/feature-flags/${createdFlag.id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  assert(r7.ok, 'DELETE feature flag');

  // 5. Audit Log Admin API
  console.log('\n=== 4. Audit Log Admin API ===');
  const r8 = await api('/api/admin/audit-logs', {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert(Array.isArray(r8.data?.data?.data) || Array.isArray(r8.data?.data), 'GET audit logs returns array');

  // 6. Coupon with allowedPlans
  console.log('\n=== 5. Coupon Scoping ===');
  const couponRes = await api('/api/admin/coupons', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ code: `TEST-${Date.now()}`, type: 'FIXED', value: 10, allowedPlans: ['pro', 'enterprise'], isActive: true }),
  });
  assert(couponRes.status === 201, 'Admin creates coupon with allowedPlans');

  // 7. AI Execute
  console.log('\n=== 6. AI Execution ===');
  const r9 = await api('/api/ai/execute', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ feature: 'general', input: 'Hello AI' }),
  });
  assert(r9.ok && r9.data?.data?.response, 'AI execute returns response');
  assert(typeof r9.data?.data?.remaining === 'number', 'AI execute returns remaining quota');

  // 8. Feedback
  console.log('\n=== 7. Feedback & Testimonial ===');
  const r10 = await api('/api/feedback', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ type: 'SUGGESTION', message: 'Test feedback', rating: 4 }),
  });
  assert(r10.status === 201, 'Feedback created');

  const r11 = await api('/api/testimonials', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ content: 'Great app!', rating: 5 }),
  });
  assert(r11.status === 201, 'Testimonial created');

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
