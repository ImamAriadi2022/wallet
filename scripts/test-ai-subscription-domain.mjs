// Test script for Phase 8 AI & Subscription Domain API
// Run: node scripts/test-ai-subscription-domain.mjs [user_token] [admin_token]
// Requires: dev server running on http://localhost:3000

const BASE = 'http://localhost:3000/api';
const TS = Date.now();

async function request(method, path, token, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const url = path.startsWith('http') ? path : `${BASE}${path}`;
  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  let data;
  try { data = await res.json(); } catch { data = {}; }
  return { status: res.status, ...data };
}

async function getToken(email, password, name) {
  let res = await request('POST', '/auth/login', null, { usernameOrEmail: email, password });
  if (res.success) {
    return { token: res.data.accessToken, userId: res.data.user?.id || res.data.id };
  }
  res = await request('POST', '/auth/register', null, {
    username: email.split('@')[0],
    email,
    password,
    fullName: name,
  });
  if (res.success) {
    return { token: res.data.accessToken, userId: res.data.user?.id || res.data.id };
  }
  return null;
}

async function run() {
  let userToken = process.argv[2];
  let adminToken = process.argv[3];
  const PASSWORD = 'test123456';
  let user, admin;

  if (!userToken) {
    console.log('Setting up users...');
    user = await getToken(`ai-sub-user1-${TS}@test.com`, PASSWORD, 'AI Sub User 1');
    if (!user) { console.error('Failed to get user token.'); process.exit(1); }
    userToken = user.token;
    console.log(`  User ready (${user.userId})`);
  }

  if (!adminToken) {
    admin = await getToken(`ai-sub-admin-${TS}@test.com`, PASSWORD, 'AI Sub Admin');
    if (admin) { adminToken = admin.token; console.log(`  Admin ready (${admin.userId})`); }
    else console.log('  Warning: no admin, skipping admin tests');
  }

  let passed = 0, total = 0;
  function check(name, result, expectFail = false) {
    total++;
    const ok = expectFail ? !result.success : result.success;
    if (ok) {
      console.log(`   OK ${name}${expectFail ? ' (expected failure)' : ''}`);
      passed++;
    } else {
      console.log(`   FAIL ${name}: ${result.message || result.error || JSON.stringify(result)}`);
    }
  }

  let planId, planId2, couponId, subscriptionId, invoiceId, aiUsageId;

  // =========== 1. ADMIN: PLANS CRUD ===========
  console.log('\n=== Admin: Plans CRUD ===');

  if (adminToken) {
    const p1 = await request('POST', '/admin/plans', adminToken, {
      name: 'Free Plan',
      slug: 'free',
      price: 0,
      maxTeams: 1,
      maxProjects: 2,
      maxGoals: 5,
      maxTrips: 2,
      maxWishlist: 5,
      dailyAIQuota: 3,
      isActive: true,
    });
    check('Create Plan 1 (Free)', p1);
    planId = p1.data?.id;

    const p2 = await request('POST', '/admin/plans', adminToken, {
      name: 'Pro Plan',
      slug: 'pro',
      price: 99000,
      maxTeams: 5,
      maxProjects: 20,
      maxGoals: 50,
      maxTrips: 20,
      maxWishlist: 50,
      dailyAIQuota: 50,
      isActive: true,
    });
    check('Create Plan 2 (Pro)', p2);
    planId2 = p2.data?.id;

    if (planId) {
      const pGet = await request('GET', `/admin/plans/${planId}`, adminToken);
      check('Get Plan by ID', pGet);

      const pUpd = await request('PUT', `/admin/plans/${planId}`, adminToken, { maxTeams: 3 });
      check('Update Plan', pUpd);
    }

    const plansAll = await request('GET', '/admin/plans', adminToken);
    check('List All Plans (Admin)', plansAll);
  } else {
    console.log('   SKIP admin plans (no admin)');
  }

  // =========== 2. USER: VIEW PLANS ===========
  console.log('\n=== User: View Plans ===');

  const plansUser = await request('GET', '/subscription/plans', userToken);
  check('List Active Plans', plansUser);

  // =========== 3. USER: GET SUBSCRIPTION ===========
  console.log('\n=== User: Get Subscription ===');

  const mySub = await request('GET', '/subscription', userToken);
  check('Get My Subscription', mySub);
  subscriptionId = mySub.data?.id;

  // =========== 4. USER: UPGRADE SUBSCRIPTION ===========
  console.log('\n=== User: Upgrade Subscription ===');

  if (planId2) {
    const upgrade = await request('POST', '/subscription/upgrade', userToken, { planId: planId2 });
    check('Upgrade to Pro Plan', upgrade);

    // Upgrade with invalid planId
    const badUpgrade = await request('POST', '/subscription/upgrade', userToken, { planId: '00000000-0000-0000-0000-000000000000' });
    check('Upgrade with Invalid Plan ID (expect 404)', badUpgrade, true);
  } else {
    console.log('   SKIP upgrade (no planId2)');
  }

  // =========== 5. USER: INVOICES ===========
  console.log('\n=== User: Invoices ===');

  const invoices = await request('GET', '/subscription/invoices', userToken);
  check('List My Invoices', invoices);
  if (invoices.success && invoices.data?.length > 0) {
    invoiceId = invoices.data[0].id;
    console.log(`   Found ${invoices.data.length} invoice(s)`);
  }

  // =========== 6. CHECKOUT (PLACEHOLDER) ===========
  console.log('\n=== Checkout ===');

  if (planId) {
    const checkout = await request('POST', '/subscription/checkout', userToken, { planId });
    check('Initiate Checkout', checkout);
  } else {
    console.log('   SKIP checkout (no planId)');
  }

  // =========== 7. ADMIN: COUPONS CRUD ===========
  console.log('\n=== Admin: Coupons CRUD ===');

  if (adminToken) {
    const c1 = await request('POST', '/admin/coupons', adminToken, {
      code: `TEST10-${TS}`,
      type: 'PERCENTAGE',
      amount: 10,
      maxUsage: 100,
      isActive: true,
    });
    check('Create Coupon 1 (PERCENTAGE)', c1);
    couponId = c1.data?.id;

    const c2 = await request('POST', '/admin/coupons', adminToken, {
      code: `FIXED50-${TS}`,
      type: 'FIXED',
      amount: 50000,
      maxUsage: 50,
      isActive: true,
    });
    check('Create Coupon 2 (FIXED)', c2);

    if (couponId) {
      const cGet = await request('GET', `/admin/coupons/${couponId}`, adminToken);
      check('Get Coupon by ID', cGet);

      const cUpd = await request('PUT', `/admin/coupons/${couponId}`, adminToken, { maxUsage: 200 });
      check('Update Coupon', cUpd);
    }

    const couponsAll = await request('GET', '/admin/coupons', adminToken);
    check('List All Coupons', couponsAll);

    const regCoupon = await request('POST', '/admin/coupons', userToken, { code: 'SHOULD-FAIL', type: 'PERCENTAGE', amount: 10, maxUsage: 1 });
    check('Regular User Cannot Create Coupon (expect 403)', regCoupon, true);
  } else {
    console.log('   SKIP admin coupons (no admin)');
  }

  // =========== 8. USER: VALIDATE COUPON ===========
  console.log('\n=== Validate Coupon ===');

  if (planId2 && adminToken) {
    const valid = await request('POST', '/subscription/coupon/validate', userToken, {
      code: `TEST10-${TS}`,
      planId: planId2,
    });
    check('Validate Valid Coupon', valid);

    const invalid = await request('POST', '/subscription/coupon/validate', userToken, {
      code: 'NONEXISTENT',
      planId: planId2,
    });
    check('Validate Invalid Coupon (expect 404)', invalid, true);
  } else {
    console.log('   SKIP coupon validate (no plan or admin)');
  }

  // =========== 9. USER: UPGRADE WITH COUPON ===========
  console.log('\n=== Upgrade with Coupon ===');

  if (planId && adminToken && couponId) {
    const upgradeCoup = await request('POST', '/subscription/upgrade', userToken, {
      planId,
      couponCode: `TEST10-${TS}`,
    });
    check('Upgrade with Coupon', upgradeCoup);
  } else {
    console.log('   SKIP upgrade with coupon');
  }

  // =========== 10. AI: EXECUTE (MOCK) ===========
  console.log('\n=== AI Execute (Mock) ===');

  const exec1 = await request('POST', '/ai/execute', userToken, {
    feature: 'chat',
    prompt: 'Hello, how are you?',
    promptType: 'CHAT',
  });
  check('AI Execute (Chat)', exec1);
  if (exec1.success) {
    console.log(`   Remaining Quota: ${exec1.data.remainingQuota}`);
    aiUsageId = exec1.data.usageId;
  }

  const exec2 = await request('POST', '/ai/execute', userToken, {
    feature: 'code-gen',
    prompt: 'Write a fibonacci function in Python',
    promptType: 'CODE_GENERATION',
    options: { language: 'python' },
  });
  check('AI Execute (Code Generation)', exec2);
  if (exec2.success) console.log(`   Remaining Quota: ${exec2.data.remainingQuota}`);

  const badExec = await request('POST', '/ai/execute', userToken, { feature: '', prompt: '', promptType: 'CHAT' });
  check('AI Execute with Invalid Payload (expect 400)', badExec, true);

  // =========== 11. AI: FEEDBACK ===========
  console.log('\n=== AI Feedback ===');

  if (aiUsageId) {
    const fb = await request('POST', '/ai/feedback', userToken, {
      aiUsageId,
      originalPrompt: 'Hello, how are you?',
      originalResponse: 'I am fine, thank you!',
      editedResponse: 'I am doing great!',
      rating: 5,
    });
    check('Submit AI Feedback', fb);
  } else {
    console.log('   SKIP AI feedback (no aiUsageId)');
  }

  // =========== 12. ADMIN: VIEW SUBSCRIPTIONS ===========
  console.log('\n=== Admin: View Subscriptions ===');

  if (adminToken) {
    const allSubs = await request('GET', '/admin/subscriptions', adminToken);
    check('List All Subscriptions', allSubs);
    if (allSubs.success) console.log(`   Total subscriptions: ${allSubs.data?.length || 0}`);

    const regSubs = await request('GET', '/admin/subscriptions', userToken);
    check('Regular User Cannot View All Subs (expect 403)', regSubs, true);
  } else {
    console.log('   SKIP admin subscriptions (no admin)');
  }

  // =========== 13. ADMIN: VIEW AI USAGE ===========
  console.log('\n=== Admin: View AI Usage ===');

  if (adminToken) {
    const allUsage = await request('GET', '/admin/ai-usage', adminToken);
    check('List All AI Usage', allUsage);
    if (allUsage.success) console.log(`   Total AI usage records: ${allUsage.data?.length || 0}`);
  } else {
    console.log('   SKIP admin ai-usage (no admin)');
  }

  // =========== 14. ADMIN: PROMPT REGISTRY CRUD ===========
  console.log('\n=== Admin: Prompt Registry CRUD ===');

  let promptId;

  if (adminToken) {
    const pr1 = await request('POST', '/admin/prompt-registry', adminToken, {
      name: `welcome-chat-${TS}`,
      prompt: 'You are a helpful assistant. Greet the user warmly.',
      feature: 'chat',
      version: 1,
      isActive: true,
    });
    check('Create Prompt', pr1);
    promptId = pr1.data?.id;

    if (promptId) {
      const prGet = await request('GET', `/admin/prompt-registry/${promptId}`, adminToken);
      check('Get Prompt by ID', prGet);

      const prUpd = await request('PUT', `/admin/prompt-registry/${promptId}`, adminToken, { version: 2 });
      check('Update Prompt', prUpd);
    }

    const promptsAll = await request('GET', '/admin/prompt-registry', adminToken);
    check('List All Prompts', promptsAll);

    const regPrompt = await request('POST', '/admin/prompt-registry', userToken, { name: 'should-fail', prompt: 'test', feature: 'chat', version: 1 });
    check('Regular User Cannot Create Prompt (expect 403)', regPrompt, true);

    if (promptId) {
      const prDel = await request('DELETE', `/admin/prompt-registry/${promptId}`, adminToken);
      check('Delete Prompt', prDel);
    }
  } else {
    console.log('   SKIP admin prompt registry (no admin)');
  }

  // =========== 15. ADMIN: AI ANALYTICS ===========
  console.log('\n=== Admin: AI Analytics ===');

  if (adminToken) {
    const analytics = await request('GET', '/admin/ai-analytics', adminToken);
    check('Get AI Analytics', analytics);
    if (analytics.success) {
      console.log(`   Total Plans: ${analytics.data.totalPlans}, Active Subs: ${analytics.data.activeSubscriptions}`);
      console.log(`   Total AI Usage: ${analytics.data.totalAIUsage}, Total Feedback: ${analytics.data.totalAIFeedback}`);
      console.log(`   Coupons: ${analytics.data.totalCoupons}, Revenue: ${analytics.data.totalRevenue}`);
    }

    const regAnalytics = await request('GET', '/admin/ai-analytics', userToken);
    check('Regular User Cannot View Analytics (expect 403)', regAnalytics, true);
  } else {
    console.log('   SKIP admin analytics (no admin)');
  }

  // =========== 16. ADMIN: COUPON DELETE ===========
  console.log('\n=== Admin: Cleanup Coupons ===');

  if (adminToken && couponId) {
    const cDel = await request('DELETE', `/admin/coupons/${couponId}`, adminToken);
    check('Delete Coupon', cDel);
  }

  // =========== CLEANUP ===========
  console.log('\n=== Cleanup ===');

  if (adminToken && planId) {
    // Delete plan after tests
    await request('DELETE', `/admin/plans/${planId}`, adminToken);
  }

  console.log(`\n=== RESULT: ${passed}/${total} tests passed ===`);
  console.log(passed === total ? 'ALL TESTS PASSED' : 'SOME TESTS FAILED');
}

run().catch(console.error);
