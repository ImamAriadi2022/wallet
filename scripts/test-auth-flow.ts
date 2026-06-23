import prisma from '../src/server/lib/prisma';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '@prisma/client';

const API_BASE = 'http://localhost:3000/api';

async function runApiTest() {
  console.log('--- STARTING NEXAI API ENDPOINTS INTEGRATION TEST ---');

  // 0. Ensure database connection for cleanup
  const dbUrl = new URL(process.env.DATABASE_URL || 'mysql://nexai:nexai@localhost:3306/nexai');
  const adapter = new PrismaMariaDb({
    host: dbUrl.hostname,
    port: parseInt(dbUrl.port || '3306'),
    user: dbUrl.username,
    password: decodeURIComponent(dbUrl.password),
    database: dbUrl.pathname.replace(/^\//, ''),
  });
  const localPrisma = new PrismaClient({ adapter });

  try {
    await localPrisma.user.deleteMany({
      where: { email: { in: ['api-test@nexai.os', 'api-recovery@nexai.os'] } }
    });
  } catch (e) {
    console.log('Cleanup skipped (DB might not be ready)');
  } finally {
    await localPrisma.$disconnect();
  }

  // 1. Register API
  console.log('\n[1] Testing POST /api/auth/register...');
  const regRes = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'api-test@nexai.os',
      username: 'apitestuser',
      password: 'apipassword123',
      name: 'API Testing User',
    }),
  });
  const regJson = await regRes.json();
  if (!regRes.ok) throw new Error(`Registration failed: ${JSON.stringify(regJson)}`);
  console.log('✔ Registration success:', regJson);

  // 2. Login API
  console.log('\n[2] Testing POST /api/auth/login...');
  const loginRes = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      usernameOrEmail: 'api-test@nexai.os',
      password: 'apipassword123',
      rememberDevice: true,
      deviceFingerprint: 'api-fingerprint-999',
      deviceName: 'API Endpoint Tester',
    }),
  });
  const loginJson = await loginRes.json();
  if (!loginRes.ok) throw new Error(`Login failed: ${JSON.stringify(loginJson)}`);
  console.log('✔ Login success. Session & Tokens issued:', {
    accessToken: loginJson.data.accessToken ? 'Present' : 'Missing',
    refreshToken: loginJson.data.refreshToken ? 'Present' : 'Missing',
    sessionId: loginJson.data.sessionId,
  });

  const { accessToken, refreshToken, sessionId } = loginJson.data;

  // 3. Get Current User API (Authenticated)
  console.log('\n[3] Testing GET /api/auth/me...');
  const meRes = await fetch(`${API_BASE}/auth/me`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${accessToken}` },
  });
  const meJson = await meRes.json();
  if (!meRes.ok) throw new Error(`Me endpoint failed: ${JSON.stringify(meJson)}`);
  console.log('✔ Profile retrieval success:', meJson);

  // 4. Token Refresh API
  console.log('\n[4] Testing POST /api/auth/refresh...');
  const refreshRes = await fetch(`${API_BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });
  const refreshJson = await refreshRes.json();
  if (!refreshRes.ok) throw new Error(`Token refresh failed: ${JSON.stringify(refreshJson)}`);
  console.log('✔ Token rotation success:', {
    accessToken: refreshJson.data.accessToken ? 'Present' : 'Missing',
    refreshToken: refreshJson.data.refreshToken ? 'Present' : 'Missing',
  });

  const newAccessToken = refreshJson.data.accessToken;
  const newRefreshToken = refreshJson.data.refreshToken;

  // 5. Active Sessions API
  console.log('\n[5] Testing GET /api/profile/sessions...');
  const sessionsRes = await fetch(`${API_BASE}/profile/sessions`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${newAccessToken}` },
  });
  const sessionsJson = await sessionsRes.json();
  if (!sessionsRes.ok) throw new Error(`Active sessions failed: ${JSON.stringify(sessionsJson)}`);
  console.log('✔ Active sessions list count:', sessionsJson.data.length);
  const activeSessionId = sessionsJson.data[0]?.id;

  // 6. Forgot Password API
  console.log('\n[6] Testing POST /api/auth/forgot-password...');
  const forgotRes = await fetch(`${API_BASE}/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'api-test@nexai.os' }),
  });
  const forgotJson = await forgotRes.json();
  if (!forgotRes.ok) throw new Error(`Forgot password failed: ${JSON.stringify(forgotJson)}`);
  console.log('✔ Forgot password requested successfully:', forgotJson);

  // Parse recovery token from DB to complete mock password reset
  const recoveryToken = forgotJson.data.mockToken;

  // 7. Reset Password API
  console.log('\n[7] Testing POST /api/auth/reset-password...');
  const resetRes = await fetch(`${API_BASE}/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      token: recoveryToken,
      password: 'newapipassword789',
    }),
  });
  const resetJson = await resetRes.json();
  if (!resetRes.ok) throw new Error(`Reset password failed: ${JSON.stringify(resetJson)}`);
  console.log('✔ Password reset success:', resetJson);

  // 8. Session Deletion API
  if (activeSessionId) {
    console.log(`\n[8] Testing DELETE /api/profile/sessions/${activeSessionId}...`);
    const delRes = await fetch(`${API_BASE}/profile/sessions/${activeSessionId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${newAccessToken}` },
    });
    const delJson = await delRes.json();
    if (!delRes.ok) throw new Error(`Session deletion failed: ${JSON.stringify(delJson)}`);
    console.log('✔ Session revoked successfully:', delJson);
  }

  // 9. Logout API
  console.log('\n[9] Testing POST /api/auth/logout...');
  const logoutRes = await fetch(`${API_BASE}/auth/logout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: newRefreshToken, sessionId }),
  });
  const logoutJson = await logoutRes.json();
  if (!logoutRes.ok) throw new Error(`Logout failed: ${JSON.stringify(logoutJson)}`);
  console.log('✔ Logout endpoint success:', logoutJson);

  console.log('\n--- ALL API ENDPOINT INTEGRATION TESTS PASSED ---');
}

runApiTest().catch((e) => {
  console.error('❌ API Test failed:', e);
  process.exit(1);
});
