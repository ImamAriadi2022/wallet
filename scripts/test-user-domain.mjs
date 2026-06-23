// Test script for User Core Data Domain API
// Run: node scripts/test-user-domain.mjs
// Requires: dev server running on http://localhost:3000

const BASE = 'http://localhost:3000/api';

async function request(method, path, token, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, ...data };
}

async function run() {
  let token = process.argv[2]; // pass access token as argument

  if (!token) {
    // Login as a test user first
    console.log('🔑 Logging in as test user...');
    const login = await request('POST', '/auth/login', null, {
      usernameOrEmail: 'testuser',
      password: 'test123456',
    });
    if (!login.success) {
      console.error('❌ Login failed. Register a user first or provide a token.');
      console.error(login);
      process.exit(1);
    }
    token = login.data.accessToken;
    console.log('✅ Login success\n');
  }

  // Test 1: GET /api/me
  console.log('📋 Test 1: GET /api/me');
  const me = await request('GET', '/me', token);
  console.log(`   Status: ${me.status}`);
  if (me.success) {
    console.log(`   User: ${me.data.user.email}`);
    console.log(`   Profile: ${me.data.profile ? '✅' : '❌'} ${me.data.profile?.fullName || 'null'}`);
    console.log(`   Settings: ${me.data.settings ? '✅' : '❌'} theme=${me.data.settings?.theme}`);
    console.log(`   AIConsent: ${me.data.aiConsent ? '✅' : '❌'}`);
    console.log(`   Notification: ${me.data.notificationPreference ? '✅' : '❌'}`);
    console.log(`   Privacy: ${me.data.privacyPreference ? '✅' : '❌'}`);
  } else {
    console.log(`   ❌ Error: ${me.message}`);
  }
  console.log();

  // Test 2: PUT /api/me (Update Profile)
  console.log('📋 Test 2: PUT /api/me (Update Profile)');
  const profileUpdate = await request('PUT', '/me', token, {
    fullName: 'Test User Updated',
    bio: 'Hello from test',
    timezone: 'Asia/Jakarta',
    language: 'id',
  });
  console.log(`   Status: ${profileUpdate.status}`);
  console.log(`   ${profileUpdate.success ? '✅' : '❌'} ${profileUpdate.message}`);
  console.log();

  // Test 3: PUT /api/settings
  console.log('📋 Test 3: PUT /api/settings');
  const settingsUpdate = await request('PUT', '/settings', token, {
    theme: 'DARK',
    currency: 'IDR',
    language: 'id',
  });
  console.log(`   Status: ${settingsUpdate.status}`);
  console.log(`   ${settingsUpdate.success ? '✅' : '❌'} ${settingsUpdate.message}`);
  if (settingsUpdate.success) {
    console.log(`   Theme: ${settingsUpdate.data.theme}`);
    console.log(`   Currency: ${settingsUpdate.data.currency}`);
  }
  console.log();

  // Test 4: PUT /api/privacy
  console.log('📋 Test 4: PUT /api/privacy');
  const privacyUpdate = await request('PUT', '/privacy', token, {
    aiConsent: { allowAI: true, allowFinanceAnalysis: true },
    notificationPreference: { emailNotification: true, pushNotification: false },
    privacyPreference: { hideProfile: false },
  });
  console.log(`   Status: ${privacyUpdate.status}`);
  console.log(`   ${privacyUpdate.success ? '✅' : '❌'} ${privacyUpdate.message}`);
  if (privacyUpdate.success) {
    console.log(`   AIConsent.allowAI: ${privacyUpdate.data.aiConsent?.allowAI}`);
    console.log(`   Notification.email: ${privacyUpdate.data.notificationPreference?.emailNotification}`);
    console.log(`   Privacy.hideProfile: ${privacyUpdate.data.privacyPreference?.hideProfile}`);
  }
  console.log();

  // Test 5: Verification - GET /api/me again
  console.log('📋 Test 5: GET /api/me (Verify updates)');
  const me2 = await request('GET', '/me', token);
  if (me2.success) {
    const p = me2.data.profile;
    const s = me2.data.settings;
    console.log(`   Profile.bio: ${p?.bio}`);
    console.log(`   Settings.theme: ${s?.theme}`);
    console.log(`   Settings.currency: ${s?.currency}`);
    console.log(`   AIConsent.allowAI: ${me2.data.aiConsent?.allowAI}`);
  }
  console.log();

  // Summary
  console.log('=== SUMMARY ===');
  const tests = [me, profileUpdate, settingsUpdate, privacyUpdate, me2];
  const passed = tests.filter(t => t.success).length;
  console.log(`   ${passed}/${tests.length} tests passed`);
  console.log(`   ${passed === tests.length ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'}`);
}

run().catch(console.error);
