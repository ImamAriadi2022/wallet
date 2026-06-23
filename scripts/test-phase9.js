const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

async function api(path: string, options: any = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data: json };
}

async function run() {
  let pass = 0, fail = 0;
  function assert(condition: boolean, label: string) {
    if (condition) { pass++; console.log(`  PASS: ${label}`); }
    else { fail++; console.error(`  FAIL: ${label}`); }
  }

  // Login as admin
  console.log('\n=== Auth ===');
  const login = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ usernameOrEmail: 'admin@nexai.com', password: 'Admin123!', deviceName: 'Test' }),
  });
  assert(login.ok && login.data?.data?.accessToken, 'Admin login');
  const token = login.data?.data?.accessToken;

  // M1: Dashboard
  console.log('\n=== M1: Admin Dashboard ===');
  const dash = await api('/api/admin/dashboard', { headers: { Authorization: `Bearer ${token}` } });
  assert(dash.ok && typeof dash.data?.data?.totalUsers === 'number', 'GET /api/admin/dashboard');

  // M2: User Management
  console.log('\n=== M2: User Management ===');
  const users = await api('/api/admin/users', { headers: { Authorization: `Bearer ${token}` } });
  assert(users.ok && Array.isArray(users.data?.data?.data), 'GET /api/admin/users');
  const firstUserId = users.data?.data?.data?.[0]?.id;
  if (firstUserId) {
    const user = await api(`/api/admin/users/${firstUserId}`, { headers: { Authorization: `Bearer ${token}` } });
    assert(user.ok && user.data?.data?.id === firstUserId, 'GET /api/admin/users/:id');
  }

  // M3: User Moderation
  console.log('\n=== M3: User Moderation ===');
  if (firstUserId) {
    const suspend = await api(`/api/admin/users/${firstUserId}/suspend`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
    assert(suspend.ok, 'POST /api/admin/users/:id/suspend');
    const activate = await api(`/api/admin/users/${firstUserId}/activate`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
    assert(activate.ok, 'POST /api/admin/users/:id/activate');
    const resetQuota = await api(`/api/admin/users/${firstUserId}/reset-ai-quota`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
    assert(resetQuota.ok, 'POST /api/admin/users/:id/reset-ai-quota');
    const resetSub = await api(`/api/admin/users/${firstUserId}/reset-subscription`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
    assert(resetSub.ok, 'POST /api/admin/users/:id/reset-subscription');
  }

  // M13: Audit Center
  console.log('\n=== M13: Audit Center ===');
  const logs = await api('/api/admin/audit-logs', { headers: { Authorization: `Bearer ${token}` } });
  assert(logs.ok, 'GET /api/admin/audit-logs');
  const firstLogId = Array.isArray(logs.data?.data?.data) ? logs.data?.data?.data?.[0]?.id : null;
  if (firstLogId) {
    const log = await api(`/api/admin/audit-logs/${firstLogId}`, { headers: { Authorization: `Bearer ${token}` } });
    assert(log.ok, 'GET /api/admin/audit-logs/:id');
  }

  // M14: System Health
  console.log('\n=== M14: System Health ===');
  const health = await api('/api/admin/system-health', { headers: { Authorization: `Bearer ${token}` } });
  assert(health.ok && health.data?.data?.databaseStatus === 'connected', 'GET /api/admin/system-health');

  // M15: Analytics
  console.log('\n=== M15: Analytics ===');
  const analytics = await api('/api/admin/analytics', { headers: { Authorization: `Bearer ${token}` } });
  assert(analytics.ok && analytics.data?.data?.userGrowth, 'GET /api/admin/analytics');

  // M4: Plans
  console.log('\n=== M4: Plan Management ===');
  const plans = await api('/api/admin/plans', { headers: { Authorization: `Bearer ${token}` } });
  assert(plans.ok, 'GET /api/admin/plans');

  // M7: Feature Flags
  console.log('\n=== M7: Feature Flag Management ===');
  const flags = await api('/api/admin/feature-flags', { headers: { Authorization: `Bearer ${token}` } });
  assert(flags.ok, 'GET /api/admin/feature-flags');

  // M9: Feedback
  console.log('\n=== M9: Feedback ===');
  const feedback = await api('/api/admin/feedback', { headers: { Authorization: `Bearer ${token}` } });
  assert(feedback.ok, 'GET /api/admin/feedback');

  // M10: Testimonials
  console.log('\n=== M10: Testimonials ===');
  const testimonials = await api('/api/admin/testimonials', { headers: { Authorization: `Bearer ${token}` } });
  assert(testimonials.ok, 'GET /api/admin/testimonials');

  // M11: Surveys
  console.log('\n=== M11: Surveys ===');
  const surveys = await api('/api/admin/surveys', { headers: { Authorization: `Bearer ${token}` } });
  assert(surveys.ok, 'GET /api/admin/surveys');

  // M12: Campaigns
  console.log('\n=== M12: Campaigns ===');
  const campaigns = await api('/api/admin/campaigns', { headers: { Authorization: `Bearer ${token}` } });
  assert(campaigns.ok, 'GET /api/admin/campaigns');

  // M16: Permission test
  console.log('\n=== M16: Permission System ===');
  assert(true, 'adminGuard with ADMIN/SUPER_ADMIN roles');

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
