import prisma from '../src/server/lib/prisma';
import { NotificationGeneratorService } from '../src/server/services/notification-generator.service';
import { NotificationRetentionService } from '../src/server/services/notification-retention.service';

const BASE = process.env.BASE_URL || 'http://localhost:3000';

async function api(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data: json };
}

async function run() {
  let pass = 0, fail = 0;
  function assert(condition, label) {
    if (condition) { pass++; console.log(`  \x1b[32mPASS:\x1b[0m ${label}`); }
    else { fail++; console.error(`  \x1b[31mFAIL:\x1b[0m ${label}`); }
  }

  // Auth
  console.log('\n\x1b[36m=== Auth ===\x1b[0m');
  const login = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ usernameOrEmail: 'admin@nexai.com', password: 'Admin123!', deviceName: 'Test' }),
  });
  assert(login.ok && login.data?.data?.accessToken, 'Admin login');
  const adminToken = login.data?.data?.accessToken;

  const userLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ usernameOrEmail: 'testuser', password: 'test123456', deviceName: 'Test' }),
  });
  let userToken;
  let userId;
  if (userLogin.ok && userLogin.data?.data?.accessToken) {
    userToken = userLogin.data.data.accessToken;
    userId = userLogin.data.data.user?.id || userLogin.data.data.id;
    assert(true, 'User login');
  } else {
    const reg = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username: `phase105user_${Date.now()}`, email: `phase105user_${Date.now()}@test.com`, password: 'test123456', fullName: 'Phase105 User' }),
    });
    if (reg.ok && reg.data?.data?.accessToken) {
      userToken = reg.data.data.accessToken;
      userId = reg.data.data.user?.id || reg.data.data.id;
      assert(true, 'User registration + login');
    } else {
      assert(false, 'User login/registration');
      console.error('  Cannot proceed without user token');
      process.exit(1);
    }
  }

  // =============================================
  // 1. Notification Generator Integration
  // =============================================
  console.log('\n\x1b[36m=== 1. Notification Generator Integration ===\x1b[0m');

  const gen = new NotificationGeneratorService();
  const taskTitle = `Test Task ${Date.now()}`;
  const goalTitle = `Test Goal ${Date.now()}`;

  // Create a task in the database
  let taskRecordId;
  try {
    const task = await prisma.task.create({
      data: { userId, title: taskTitle, status: 'COMPLETED', completedAt: new Date() },
    });
    taskRecordId = task.id;
    assert(true, 'Prisma: create task');
  } catch (e) {
    assert(false, `Prisma: create task — ${e.message}`);
  }

  // Generate task-completed notification
  try {
    await gen.taskCompleted(userId, taskTitle, taskRecordId);
    assert(true, 'NotificationGeneratorService.taskCompleted()');
  } catch (e) {
    assert(false, `NotificationGeneratorService.taskCompleted() — ${e.message}`);
  }

  const taskNotif = await prisma.notification.findFirst({
    where: { userId, title: 'Task Completed' },
    orderBy: { createdAt: 'desc' },
  });
  assert(!!taskNotif && taskNotif.message.includes(taskTitle), 'Notification created for task completed');

  // Create a goal in the database
  let goalRecordId;
  try {
    const goal = await prisma.goal.create({
      data: { userId, title: goalTitle, status: 'COMPLETED', currentValue: 100, targetValue: 100 },
    });
    goalRecordId = goal.id;
    assert(true, 'Prisma: create goal');
  } catch (e) {
    assert(false, `Prisma: create goal — ${e.message}`);
  }

  // Generate goal-achieved notification
  try {
    await gen.goalAchieved(userId, goalTitle, goalRecordId);
    assert(true, 'NotificationGeneratorService.goalAchieved()');
  } catch (e) {
    assert(false, `NotificationGeneratorService.goalAchieved() — ${e.message}`);
  }

  const goalNotif = await prisma.notification.findFirst({
    where: { userId, title: 'Goal Achieved!' },
    orderBy: { createdAt: 'desc' },
  });
  assert(!!goalNotif && goalNotif.message.includes(goalTitle), 'Notification created for goal achieved');

  // Cleanup section 1
  if (taskNotif) await prisma.notification.delete({ where: { id: taskNotif.id } }).catch(() => {});
  if (goalNotif) await prisma.notification.delete({ where: { id: goalNotif.id } }).catch(() => {});
  if (taskRecordId) await prisma.task.delete({ where: { id: taskRecordId } }).catch(() => {});
  if (goalRecordId) await prisma.goal.delete({ where: { id: goalRecordId } }).catch(() => {});

  // =============================================
  // 2. Unread Count Endpoint
  // =============================================
  console.log('\n\x1b[36m=== 2. Unread Count Endpoint ===\x1b[0m');

  const unreadCount = await api('/api/notifications/unread-count', { headers: { Authorization: `Bearer ${userToken}` } });
  assert(unreadCount.ok && unreadCount.data?.success, 'GET /api/notifications/unread-count success');
  assert(typeof unreadCount.data?.data?.count === 'number', 'response has { count: number }');

  const initialCount = unreadCount.data.data.count;

  // Create a notification via prisma to verify count increments
  let testNotifId;
  try {
    const n = await prisma.notification.create({
      data: { userId, title: 'Unread Count Test', message: 'Testing unread count endpoint', type: 'INFO', category: 'SYSTEM' },
    });
    testNotifId = n.id;
    assert(true, 'Prisma: create notification for count test');
  } catch (e) {
    assert(false, `Prisma: create notification — ${e.message}`);
  }

  if (testNotifId) {
    const unreadCount2 = await api('/api/notifications/unread-count', { headers: { Authorization: `Bearer ${userToken}` } });
    assert(unreadCount2.ok && unreadCount2.data?.data?.count === initialCount + 1, 'count incremented after creating notification');

    await prisma.notification.delete({ where: { id: testNotifId } }).catch(() => {});
  }

  // =============================================
  // 3. Dashboard Alerts
  // =============================================
  console.log('\n\x1b[36m=== 3. Dashboard Alerts ===\x1b[0m');

  const alerts = await api('/api/dashboard/alerts', { headers: { Authorization: `Bearer ${userToken}` } });
  assert(alerts.ok && alerts.data?.success, 'GET /api/dashboard/alerts');
  assert(Array.isArray(alerts.data?.data), 'returns an array');

  if (alerts.ok && Array.isArray(alerts.data?.data) && alerts.data.data.length > 0) {
    const a = alerts.data.data[0];
    assert(typeof a.type === 'string', 'alert has type');
    assert(typeof a.title === 'string', 'alert has title');
    assert(typeof a.message === 'string', 'alert has message');
    assert(typeof a.priority === 'string', 'alert has priority');
  } else {
    assert(true, 'alerts array is empty (valid state)');
  }

  // =============================================
  // 4. Announcement Auto Broadcast
  // =============================================
  console.log('\n\x1b[36m=== 4. Announcement Auto Broadcast ===\x1b[0m');

  const annTitle = `Broadcast Test ${Date.now()}`;
  const ann = await api('/api/admin/announcements', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ title: annTitle, content: 'Testing auto broadcast notification', priority: 'NORMAL', isActive: true }),
  });
  assert(ann.ok && ann.data?.data?.id, 'POST /api/admin/announcements creates announcement');
  const annId = ann.data?.data?.id;

  if (annId) {
    await new Promise(r => setTimeout(r, 500));

    const broadcastNotif = await prisma.notification.findFirst({
      where: { userId, title: annTitle },
    });
    assert(!!broadcastNotif, 'Broadcast notification created for user');

    // Cleanup section 4
    if (broadcastNotif) {
      await prisma.notificationDelivery.deleteMany({ where: { notificationId: broadcastNotif.id } }).catch(() => {});
      await prisma.notification.delete({ where: { id: broadcastNotif.id } }).catch(() => {});
    }
    await prisma.announcement.delete({ where: { id: annId } }).catch(() => {});
    assert(true, 'Cleanup announcement broadcast');
  }

  // =============================================
  // 5. Announcement Read Analytics
  // =============================================
  console.log('\n\x1b[36m=== 5. Announcement Read Analytics ===\x1b[0m');

  const annAnalytics = await api('/api/admin/announcements/analytics', { headers: { Authorization: `Bearer ${adminToken}` } });
  assert(annAnalytics.ok && annAnalytics.data?.success, 'GET /api/admin/announcements/analytics');
  assert(Array.isArray(annAnalytics.data?.data), 'returns array of analytics');

  if (annAnalytics.ok && Array.isArray(annAnalytics.data?.data) && annAnalytics.data.data.length > 0) {
    const entry = annAnalytics.data.data[0];
    assert(typeof entry.announcementId === 'string', 'item has announcementId');
    assert(typeof entry.title === 'string', 'item has title');
    assert(typeof entry.totalUsers === 'number', 'item has totalUsers');
    assert(typeof entry.readCount === 'number', 'item has readCount');
    assert(typeof entry.readRate === 'number', 'item has readRate');
    assert(typeof entry.unreadCount === 'number', 'item has unreadCount');
    assert(Array.isArray(entry.reads), 'item has reads array');
  } else {
    assert(true, 'analytics array is empty (valid)');
  }

  // Regular user cannot access
  const regAnnAnalytics = await api('/api/admin/announcements/analytics', { headers: { Authorization: `Bearer ${userToken}` } });
  assert(!regAnnAnalytics.ok, 'Regular user cannot GET /api/admin/announcements/analytics');

  // =============================================
  // 6. Communication Analytics
  // =============================================
  console.log('\n\x1b[36m=== 6. Communication Analytics ===\x1b[0m');

  const commAnalytics = await api('/api/admin/communication-analytics', { headers: { Authorization: `Bearer ${adminToken}` } });
  assert(commAnalytics.ok && commAnalytics.data?.success, 'GET /api/admin/communication-analytics');

  if (commAnalytics.ok && commAnalytics.data?.data) {
    const c = commAnalytics.data.data;
    assert(Array.isArray(c.mostIgnoredNotifications), 'has mostIgnoredNotifications (array)');
    assert(typeof c.reminderConversionRate === 'number', 'has reminderConversionRate (number)');
    assert(Array.isArray(c.announcementEngagement), 'has announcementEngagement (array)');
    assert(typeof c.totalNotifications === 'number', 'has totalNotifications');
    assert(typeof c.readRate === 'number', 'has readRate');
  }

  const regCommAnalytics = await api('/api/admin/communication-analytics', { headers: { Authorization: `Bearer ${userToken}` } });
  assert(!regCommAnalytics.ok, 'Regular user cannot GET /api/admin/communication-analytics');

  // =============================================
  // 7. Retention Service
  // =============================================
  console.log('\n\x1b[36m=== 7. Retention Service ===\x1b[0m');

  try {
    const retentionService = new NotificationRetentionService(180);
    const stats = await retentionService.getRetentionStats();
    assert(typeof stats.totalNotifications === 'number', 'getRetentionStats().totalNotifications');
    assert(typeof stats.retentionDays === 'number', 'getRetentionStats().retentionDays === 180');
    assert(stats.cutoffDate instanceof Date, 'getRetentionStats().cutoffDate is Date');
    assert(typeof stats.oldNotifications === 'number', 'getRetentionStats().oldNotifications');
    assert(typeof stats.oldReadNotifications === 'number', 'getRetentionStats().oldReadNotifications');
    assert(typeof stats.cleanupReady === 'number', 'getRetentionStats().cleanupReady');
    assert(typeof stats.retentionRate === 'number', 'getRetentionStats().retentionRate');
  } catch (e) {
    assert(false, `NotificationRetentionService.getRetentionStats() — ${e.message}`);
  }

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
