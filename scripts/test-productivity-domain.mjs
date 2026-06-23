// Test script for Productivity Domain API
// Run: node scripts/test-productivity-domain.mjs [access_token]
// Requires: dev server running on http://localhost:3000

const BASE = 'http://localhost:3000/api';

async function request(method, path, token, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const url = path.startsWith('http') ? path : `${BASE}${path}`;
  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, ...data };
}

async function run() {
  let token = process.argv[2];

  if (!token) {
    console.log('Logging in...');
    const login = await request('POST', '/auth/login', null, {
      usernameOrEmail: 'testuser',
      password: 'test123456',
    });
    if (!login.success) {
      console.error('Login failed. Provide a token or register first.');
      process.exit(1);
    }
    token = login.data.accessToken;
    console.log('Login success\n');
  }

  let passed = 0, total = 0;
  function check(name, result) {
    total++;
    if (result.success) {
      console.log(`   OK ${name}`);
      passed++;
    } else {
      console.log(`   FAIL ${name}: ${result.message}`);
    }
  }

  // 1. Task Labels CRUD
  console.log('Task Labels');
  const lbl = await request('POST', '/tasks/labels', token, { name: 'Frontend', color: '#3b82f6' });
  check('Create Label', lbl);
  const lbl2 = await request('POST', '/tasks/labels', token, { name: 'Backend', color: '#10b981' });
  check('Create Label 2', lbl2);

  const labels = await request('GET', '/tasks/labels', token);
  check('List Labels', labels);
  const labelId = labels.data?.[0]?.id || lbl.data?.id;
  const labelId2 = labels.data?.[1]?.id || lbl2.data?.id;

  if (labelId) {
    const lblUpd = await request('PUT', `/tasks/labels/${labelId}`, token, { name: 'Frontend Updated' });
    check('Update Label', lblUpd);
  }

  // 2. Projects CRUD
  console.log('\nProjects');
  const proj = await request('POST', '/projects', token, { name: 'NEXAI Dev', description: 'Build OS', status: 'ACTIVE' });
  check('Create Project', proj);
  const projId = proj.data?.id;

  const projs = await request('GET', '/projects', token);
  check('List Projects', projs);

  if (projId) {
    const projGet = await request('GET', `/projects/${projId}`, token);
    check('Get Project by ID', projGet);

    const projUpd = await request('PUT', `/projects/${projId}`, token, { status: 'COMPLETED' });
    check('Update Project', projUpd);
  }

  // 3. Tasks CRUD
  console.log('\nTasks');
  const task = await request('POST', '/tasks', token, {
    title: 'Implement login page',
    description: 'Create login form with validation',
    status: 'TODO',
    priority: 'HIGH',
    projectId: projId,
    labelIds: [labelId, labelId2].filter(Boolean),
  });
  check('Create Task', task);
  const taskId = task.data?.id;

  const tasks = await request('GET', '/tasks?page=1&limit=10', token);
  check('List Tasks', tasks);

  const tasksFilterStatus = await request('GET', '/tasks?status=TODO', token);
  check('Filter by status=TODO', tasksFilterStatus);

  const tasksFilterPriority = await request('GET', '/tasks?priority=HIGH', token);
  check('Filter by priority=HIGH', tasksFilterPriority);

  const tasksSearch = await request('GET', '/tasks?q=login', token);
  check('Search tasks', tasksSearch);

  if (projId) {
    const tasksByProject = await request('GET', `/projects/${projId}/tasks`, token);
    check('List tasks by project', tasksByProject);
  }

  if (taskId) {
    const taskGet = await request('GET', `/tasks/${taskId}`, token);
    check('Get Task by ID', taskGet);

    const taskUpd = await request('PUT', `/tasks/${taskId}`, token, {
      status: 'IN_PROGRESS',
      priority: 'URGENT',
      labelIds: [labelId].filter(Boolean),
    });
    check('Update Task (status + labels)', taskUpd);
  }

  // 4. Goals CRUD
  console.log('\nGoals');
  const goal = await request('POST', '/goals', token, {
    title: 'Save IDR 10M',
    description: 'Emergency fund target',
    category: 'FINANCE',
    targetValue: 10000000,
    currentValue: 2000000,
    targetDate: '2026-12-31T00:00:00Z',
    status: 'ACTIVE',
  });
  check('Create Goal', goal);
  const goalId = goal.data?.id;

  const goals = await request('GET', '/goals', token);
  check('List Goals', goals);

  if (goalId) {
    const goalGet = await request('GET', `/goals/${goalId}`, token);
    check('Get Goal by ID', goalGet);

    const goalUpd = await request('PUT', `/goals/${goalId}`, token, { status: 'COMPLETED' });
    check('Update Goal to COMPLETED (auto set currentValue)', goalUpd);
  }

  // 5. Milestones CRUD
  console.log('\nMilestones');
  const ms = await request('POST', `/goals/${goalId}/milestones`, token, { title: 'First IDR 5M', order: 0 });
  check('Create Milestone', ms);

  const ms2 = await request('POST', `/goals/${goalId}/milestones`, token, { title: 'Reach IDR 7.5M' });
  check('Create Milestone 2', ms2);

  const milestones = await request('GET', `/goals/${goalId}/milestones`, token);
  check('List Milestones', milestones);
  const msId = milestones.data?.[0]?.id || ms.data?.id;

  if (msId) {
    const msUpd = await request('PUT', `/goals/milestones/${msId}?goalId=${goalId}`, token, { title: 'First IDR 5M Updated', isCompleted: true });
    check('Update Milestone', msUpd);
  }

  // 6. Productivity Summary
  console.log('\nProductivity Summary');
  const summary = await request('GET', '/workspace/productivity-summary', token);
  check('Workspace Productivity Summary', summary);
  if (summary.success) {
    console.log(`   Tasks: ${summary.data.totalTasks}, Completed: ${summary.data.completedTasks}, Overdue: ${summary.data.overdueTasks}`);
    console.log(`   Projects: ${summary.data.activeProjects} active, Goals: ${summary.data.activeGoals} active`);
    console.log(`   Completion Rate: ${summary.data.completionRate}%`);
  }

  // 7. Delete cascade test
  console.log('\nCleanup');
  if (taskId) {
    const del = await request('DELETE', `/tasks/${taskId}`, token);
    check('Delete Task', del);
  }
  if (projId) {
    const del = await request('DELETE', `/projects/${projId}`, token);
    check('Delete Project', del);
  }
  if (goalId) {
    const del = await request('DELETE', `/goals/${goalId}`, token);
    check('Delete Goal (cascade milestones)', del);
  }
  if (labelId) {
    const del = await request('DELETE', `/tasks/labels/${labelId}`, token);
    check('Delete Label', del);
  }
  if (labelId2) {
    await request('DELETE', `/tasks/labels/${labelId2}`, token);
  }

  // Summary
  console.log(`\n=== RESULT: ${passed}/${total} tests passed ===`);
  console.log(passed === total ? 'ALL TESTS PASSED' : 'SOME TESTS FAILED');
}

run().catch(console.error);
