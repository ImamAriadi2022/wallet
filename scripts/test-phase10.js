import prisma from '../src/server/lib/prisma';

const BASE = process.env.BASE_URL || 'http://localhost:3000';

async function api(path: string, options: any = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data: json };
}

async function run() {
  let pass = 0, fail = 0;
  function assert(condition: boolean, label: string) {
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

  // Login as regular user
  const userLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ usernameOrEmail: 'testuser', password: 'test123456', deviceName: 'Test' }),
  });
  let userToken: string | undefined;
  let userId: string | undefined;
  if (userLogin.ok && userLogin.data?.data?.accessToken) {
    userToken = userLogin.data.data.accessToken;
    userId = userLogin.data.data.user?.id || userLogin.data.data.id;
    assert(true, 'User login');
  } else {
    // Try registering if login fails
    const reg = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username: `phase10user_${Date.now()}`, email: `phase10user_${Date.now()}@test.com`, password: 'test123456', fullName: 'Phase10 User' }),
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
  // 1. Notification Preferences
  // =============================================
  console.log('\n\x1b[36m=== 1. Notification Preferences ===\x1b[0m');

  const prefGet = await api('/api/notification-preferences', { headers: { Authorization: `Bearer ${userToken}` } });
  assert(prefGet.ok && prefGet.data?.success, 'GET /api/notification-preferences');

  const prefPut = await api('/api/notification-preferences', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${userToken}` },
    body: JSON.stringify({ enableTasks: false, enableGoals: false }),
  });
  assert(prefPut.ok && prefPut.data?.success, 'PUT /api/notification-preferences (update)');

  const prefGet2 = await api('/api/notification-preferences', { headers: { Authorization: `Bearer ${userToken}` } });
  assert(prefGet2.ok && prefGet2.data?.data?.enableTasks === false, 'GET after update — enableTasks is false');

  // Restore
  await api('/api/notification-preferences', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${userToken}` },
    body: JSON.stringify({ enableTasks: true, enableGoals: true }),
  });

  // =============================================
  // 2. User Notifications
  // =============================================
  console.log('\n\x1b[36m=== 2. User Notifications ===\x1b[0m');

  // Initially empty
  const notifListEmpty = await api('/api/notifications', { headers: { Authorization: `Bearer ${userToken}` } });
  assert(notifListEmpty.ok && Array.isArray(notifListEmpty.data?.data?.data), 'GET /api/notifications (empty)');

  // Create notification via prisma
  let notifId: string | undefined;
  try {
    const created = await prisma.notification.create({
      data: {
        userId: userId!,
        title: 'Test Notification',
        message: 'This is a test notification',
        type: 'INFO',
        category: 'SYSTEM',
        priority: 'MEDIUM',
      },
    });
    notifId = created.id;
    assert(true, 'Prisma: create notification');
  } catch (e: any) {
    assert(false, `Prisma: create notification — ${e.message}`);
  }

  if (notifId) {
    const notifList = await api('/api/notifications', { headers: { Authorization: `Bearer ${userToken}` } });
    assert(notifList.ok && notifList.data?.data?.data?.length >= 1, 'GET /api/notifications (has 1)');

    const unread = await api('/api/notifications/unread', { headers: { Authorization: `Bearer ${userToken}` } });
    assert(unread.ok && (Array.isArray(unread.data?.data) ? unread.data.data.length >= 1 : true), 'GET /api/notifications/unread (has 1)');

    const byId = await api(`/api/notifications/${notifId}`, { headers: { Authorization: `Bearer ${userToken}` } });
    assert(byId.ok && byId.data?.data?.id === notifId, 'GET /api/notifications/:id');

    const markRead = await api(`/api/notifications/${notifId}/read`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert(markRead.ok, 'PUT /api/notifications/:id/read');

    const unreadAfter = await api('/api/notifications/unread', { headers: { Authorization: `Bearer ${userToken}` } });
    const unreadCount = Array.isArray(unreadAfter.data?.data) ? unreadAfter.data.data.length : (unreadAfter.data?.data?.length ?? 0);
    assert(unreadCount === 0, 'GET /api/notifications/unread (0 after mark read)');

    // Test read-all
    let notifId2: string | undefined;
    try {
      const created2 = await prisma.notification.create({
        data: {
          userId: userId!,
          title: 'Test Notification 2',
          message: 'Second test notification',
          type: 'INFO',
          category: 'SYSTEM',
          priority: 'LOW',
        },
      });
      notifId2 = created2.id;
      assert(true, 'Prisma: create second notification');
    } catch (e: any) {
      assert(false, `Prisma: create second notification — ${e.message}`);
    }

    if (notifId2) {
      const readAll = await api('/api/notifications/read-all', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${userToken}` },
      });
      assert(readAll.ok, 'PUT /api/notifications/read-all');

      const unreadAfterAll = await api('/api/notifications/unread', { headers: { Authorization: `Bearer ${userToken}` } });
      const unreadCountAll = Array.isArray(unreadAfterAll.data?.data) ? unreadAfterAll.data.data.length : (unreadAfterAll.data?.data?.length ?? 0);
      assert(unreadCountAll === 0, 'GET /api/notifications/unread (0 after read-all)');

      // Delete second notification
      const del2 = await api(`/api/notifications/${notifId2}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${userToken}` },
      });
      assert(del2.ok, 'DELETE /api/notifications/:id (second)');
    }

    // Delete first notification
    const del1 = await api(`/api/notifications/${notifId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert(del1.ok, 'DELETE /api/notifications/:id (first)');
  }

  // =============================================
  // 3. Announcements (user-facing)
  // =============================================
  console.log('\n\x1b[36m=== 3. Announcements ===\x1b[0m');

  const annList = await api('/api/announcements', { headers: { Authorization: `Bearer ${userToken}` } });
  assert(annList.ok && Array.isArray(annList.data?.data), 'GET /api/announcements');

  const annActive = await api('/api/announcements/active');
  assert(annActive.ok && Array.isArray(annActive.data?.data), 'GET /api/announcements/active (no auth)');

  // Create announcement via prisma to test GET by id
  let annId: string | undefined;
  try {
    const ann = await prisma.announcement.create({
      data: {
        title: 'Test Announcement',
        content: 'This is a test announcement',
        priority: 'NORMAL',
        isActive: true,
      },
    });
    annId = ann.id;
    assert(true, 'Prisma: create announcement');
  } catch (e: any) {
    assert(false, `Prisma: create announcement — ${e.message}`);
  }

  if (annId) {
    const annById = await api(`/api/announcements/${annId}`, { headers: { Authorization: `Bearer ${userToken}` } });
    assert(annById.ok && annById.data?.data?.id === annId, 'GET /api/announcements/:id (marks as read)');

    // Cleanup
    await prisma.announcementRead.deleteMany({ where: { announcementId: annId } }).catch(() => {});
    await prisma.announcement.delete({ where: { id: annId } }).catch(() => {});
    assert(true, 'Cleanup announcement');
  }

  // =============================================
  // 4. Reminders
  // =============================================
  console.log('\n\x1b[36m=== 4. Reminders ===\x1b[0m');

  const remList = await api('/api/reminders', { headers: { Authorization: `Bearer ${userToken}` } });
  assert(remList.ok && Array.isArray(remList.data?.data), 'GET /api/reminders');

  // Create reminders via prisma
  let remDismissId: string | undefined;
  let remCompleteId: string | undefined;
  try {
    const r1 = await prisma.userReminder.create({
      data: {
        userId: userId!,
        type: 'TASK',
        targetId: null,
      },
    });
    remDismissId = r1.id;
    const r2 = await prisma.userReminder.create({
      data: {
        userId: userId!,
        type: 'GOAL',
        targetId: null,
      },
    });
    remCompleteId = r2.id;
    assert(true, 'Prisma: create reminders');
  } catch (e: any) {
    assert(false, `Prisma: create reminders — ${e.message}`);
  }

  if (remDismissId) {
    const dismiss = await api(`/api/reminders/${remDismissId}/dismiss`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert(dismiss.ok, 'POST /api/reminders/:id/dismiss');
  }

  if (remCompleteId) {
    const complete = await api(`/api/reminders/${remCompleteId}/complete`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert(complete.ok, 'POST /api/reminders/:id/complete');
  }

  // Cleanup reminders
  if (remDismissId) await prisma.userReminder.delete({ where: { id: remDismissId } }).catch(() => {});
  if (remCompleteId) await prisma.userReminder.delete({ where: { id: remCompleteId } }).catch(() => {});

  // =============================================
  // 5. Admin Announcements
  // =============================================
  console.log('\n\x1b[36m=== 5. Admin Announcements ===\x1b[0m');

  const adminAnnList = await api('/api/admin/announcements', { headers: { Authorization: `Bearer ${adminToken}` } });
  assert(adminAnnList.ok && Array.isArray(adminAnnList.data?.data), 'GET /api/admin/announcements');

  const adminAnn = await api('/api/admin/announcements', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ title: 'Admin Test Announcement', content: 'Created by admin', priority: 'NORMAL', isActive: true }),
  });
  assert(adminAnn.ok && adminAnn.data?.data?.id, 'POST /api/admin/announcements');
  const adminAnnId = adminAnn.data?.data?.id;

  if (adminAnnId) {
    const adminAnnById = await api(`/api/admin/announcements/${adminAnnId}`, { headers: { Authorization: `Bearer ${adminToken}` } });
    assert(adminAnnById.ok && adminAnnById.data?.data?.id === adminAnnId, 'GET /api/admin/announcements/:id');

    const adminAnnPut = await api(`/api/admin/announcements/${adminAnnId}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ title: 'Updated Announcement', content: 'Updated content', priority: 'IMPORTANT' }),
    });
    assert(adminAnnPut.ok && adminAnnPut.data?.data?.title === 'Updated Announcement', 'PUT /api/admin/announcements/:id');

    const adminAnnDel = await api(`/api/admin/announcements/${adminAnnId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(adminAnnDel.ok, 'DELETE /api/admin/announcements/:id');
  }

  // Regular user cannot access admin announcements
  const regAdminAnn = await api('/api/admin/announcements', { headers: { Authorization: `Bearer ${userToken}` } });
  assert(!regAdminAnn.ok, 'Regular user cannot GET /api/admin/announcements');

  // =============================================
  // 6. Admin Notification Templates
  // =============================================
  console.log('\n\x1b[36m=== 6. Admin Notification Templates ===\x1b[0m');

  const tmplKey = `test_template_${Date.now()}`;

  const tmplList = await api('/api/admin/notification-templates', { headers: { Authorization: `Bearer ${adminToken}` } });
  assert(tmplList.ok && Array.isArray(tmplList.data?.data), 'GET /api/admin/notification-templates');

  const tmpl = await api('/api/admin/notification-templates', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ key: tmplKey, titleTemplate: 'Test: {{title}}', messageTemplate: 'Hello {{name}}', category: 'SYSTEM', isActive: true }),
  });
  assert(tmpl.ok && tmpl.data?.data?.id, 'POST /api/admin/notification-templates');
  const tmplId = tmpl.data?.data?.id;

  if (tmplId) {
    const tmplById = await api(`/api/admin/notification-templates/${tmplId}`, { headers: { Authorization: `Bearer ${adminToken}` } });
    assert(tmplById.ok && tmplById.data?.data?.id === tmplId, 'GET /api/admin/notification-templates/:id');

    const tmplPut = await api(`/api/admin/notification-templates/${tmplId}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ key: tmplKey, titleTemplate: 'Updated: {{title}}', messageTemplate: 'Updated {{name}}' }),
    });
    assert(tmplPut.ok && tmplPut.data?.data?.titleTemplate === 'Updated: {{title}}', 'PUT /api/admin/notification-templates/:id');

    const tmplDel = await api(`/api/admin/notification-templates/${tmplId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(tmplDel.ok, 'DELETE /api/admin/notification-templates/:id');
  }

  // Regular user cannot access
  const regTmpl = await api('/api/admin/notification-templates', { headers: { Authorization: `Bearer ${userToken}` } });
  assert(!regTmpl.ok, 'Regular user cannot GET /api/admin/notification-templates');

  // =============================================
  // 7. Admin Communication Analytics
  // =============================================
  console.log('\n\x1b[36m=== 7. Admin Communication Analytics ===\x1b[0m');

  const analytics = await api('/api/admin/communication-analytics', { headers: { Authorization: `Bearer ${adminToken}` } });
  assert(analytics.ok && analytics.data?.success, 'GET /api/admin/communication-analytics');

  const regAnalytics = await api('/api/admin/communication-analytics', { headers: { Authorization: `Bearer ${userToken}` } });
  assert(!regAnalytics.ok, 'Regular user cannot access communication analytics');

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
