import { AuthService } from '../src/server/services/auth.service';
import prisma from '../src/server/lib/prisma';

async function runTest() {
  console.log('--- START AUTH SERVICES INTEGRATION TEST ---');
  const authService = new AuthService();

  // Cleanup existing users if any
  try {
    await prisma.user.deleteMany({
      where: { email: { in: ['test-register@nexai.os', 'test-recovery@nexai.os'] } }
    });
  } catch (e) {
    console.log('Cleanup skipped (DB might not be ready or tables do not exist)');
  }

  // 1. Test Registration
  console.log('\n[1] Testing User Registration...');
  const regInput = {
    email: 'test-register@nexai.os',
    username: 'testuser',
    password: 'password123',
    name: 'Test Register User',
  };
  const regResult = await authService.register(regInput);
  console.log('✔ Registration successful:', regResult);

  // 2. Test Login
  console.log('\n[2] Testing User Login...');
  const loginInput = {
    usernameOrEmail: 'test-register@nexai.os',
    password: 'password123',
    rememberDevice: true,
    deviceFingerprint: 'mock-fingerprint-xyz',
    deviceName: 'Mock Testing Browser',
  };
  const loginResult = await authService.login(loginInput, '127.0.0.1', 'Mozilla/Test');
  console.log('✔ Login successful. Tokens issued:', {
    accessToken: loginResult.accessToken ? 'Present' : 'Missing',
    refreshToken: loginResult.refreshToken ? 'Present' : 'Missing',
    sessionId: loginResult.sessionId,
  });

  // 3. Test Token Refresh
  console.log('\n[3] Testing Token Refresh Rotation...');
  const refreshResult = await authService.refresh(loginResult.refreshToken);
  console.log('✔ Refresh successful. New Tokens issued:', {
    accessToken: refreshResult.accessToken ? 'Present' : 'Missing',
    refreshToken: refreshResult.refreshToken ? 'Present' : 'Missing',
  });

  // 4. Test PIN Setup and Verification
  console.log('\n[4] Testing PIN Security...');
  await authService.setupPin(regResult.id, '123456');
  console.log('✔ PIN configured successfully.');

  const pinVerify = await authService.unlockWithPin(regResult.id, '123456');
  console.log('✔ PIN verification successful:', pinVerify);

  // 5. Test Forgot and Reset Password
  console.log('\n[5] Testing Password Reset Workflow...');
  const forgotResult = await authService.forgotPassword('test-register@nexai.os');
  console.log('✔ Forgot password requested:', forgotResult);

  const resetResult = await authService.resetPassword(forgotResult.mockToken!, 'newpassword456');
  console.log('✔ Password reset successful:', resetResult);

  // 6. Test Logout
  console.log('\n[6] Testing Logout...');
  const logoutResult = await authService.logout(refreshResult.refreshToken, loginResult.sessionId);
  console.log('✔ Logout successful:', logoutResult);

  console.log('\n--- ALL AUTH INTEGRATION TESTS PASSED ---');
}

runTest()
  .catch((e) => {
    console.error('❌ Test failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
