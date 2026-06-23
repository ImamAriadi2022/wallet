// Test script for Phase 7 Collaboration & Social Domain API
// Run: node scripts/test-collaboration-domain.mjs [user_token] [admin_token]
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
  let user1, user2;

  if (!userToken) {
    console.log('Setting up users...');
    user1 = await getToken(`collab-user1-${TS}@test.com`, PASSWORD, 'Collab User 1');
    if (!user1) { console.error('Failed to get user1 token.'); process.exit(1); }
    userToken = user1.token;
    console.log(`  User1 ready (${user1.userId})`);

    user2 = await getToken(`collab-user2-${TS}@test.com`, PASSWORD, 'Collab User 2');
    if (user2) console.log(`  User2 ready (${user2.userId})`);
    else console.log('  Warning: user2 not available, skipping join/leave/member tests');
  }

  if (!adminToken) {
    const adm = await getToken(`collab-admin-${TS}@test.com`, PASSWORD, 'Collab Admin');
    if (adm) { adminToken = adm.token; console.log(`  Admin ready (${adm.userId})`); }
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

  let team1Id, team2Id, inviteCode, memberRecordId;
  let feedbackId;
  let surveyId, questionId;
  let testimonialId;

  // =========== 1. TEAMS CRUD ===========
  console.log('\n=== Teams CRUD ===');

  const team1 = await request('POST', '/teams', userToken, { name: 'Engineering Team', description: 'Build cool stuff' });
  check('Create Team 1', team1);
  team1Id = team1.data?.id;
  inviteCode = team1.data?.inviteCode;
  if (team1Id) console.log(`   team1Id=${team1Id}, inviteCode=${inviteCode}`);

  const team2 = await request('POST', '/teams', userToken, { name: 'Design Team' });
  check('Create Team 2', team2);
  team2Id = team2.data?.id;

  const teamsAll = await request('GET', '/teams', userToken);
  check('List Teams', teamsAll);

  if (team1Id) {
    const teamGet = await request('GET', `/teams/${team1Id}`, userToken);
    check('Get Team by ID', teamGet);

    const teamUpd = await request('PUT', `/teams/${team1Id}`, userToken, { name: 'Engineering Team Updated' });
    check('Update Team', teamUpd);
  }

  // =========== 2. TEAM JOIN ===========
  console.log('\n=== Team Join ===');

  if (user2?.token && team1Id && inviteCode) {
    const joinRes = await request('POST', '/teams/join', user2.token, { inviteCode });
    check('Join Team via Invite Code', joinRes);

    const dupJoin = await request('POST', '/teams/join', user2.token, { inviteCode });
    check('Duplicate Join Rejected', dupJoin, true);
  } else {
    console.log('   SKIP (no user2)');
  }

  // =========== 3. TEAM LEAVE ===========
  console.log('\n=== Team Leave ===');

  if (user2?.token && team1Id) {
    const leaveRes = await request('POST', `/teams/${team1Id}/leave`, user2.token);
    check('Leave Team', leaveRes);
  } else {
    console.log('   SKIP (no user2)');
  }

  // =========== 4. TEAM MEMBERS ===========
  console.log('\n=== Team Members ===');

  if (user2?.userId && team1Id && userToken) {
    const addRes = await request('POST', `/teams/${team1Id}/members`, userToken, { userId: user2.userId, role: 'MEMBER' });
    check('Add Member', addRes);
    memberRecordId = addRes.data?.id;

    const teamWM = await request('GET', `/teams/${team1Id}`, userToken);
    check('List Members (via getTeam)', teamWM);
    if (teamWM.success) console.log(`   Members: ${teamWM.data.members?.length || 0}`);

    if (memberRecordId) {
      const updMem = await request('PUT', `/teams/${team1Id}/members/${memberRecordId}`, userToken, { role: 'ADMIN' });
      check('Update Member Role', updMem);

      const remMem = await request('DELETE', `/teams/${team1Id}/members/${memberRecordId}`, userToken);
      check('Remove Member', remMem);
    }
  } else {
    console.log('   SKIP (no user2)');
  }

  // =========== 5. TEAM DELETE ===========
  console.log('\n=== Team Delete ===');

  if (team1Id) {
    const del1 = await request('DELETE', `/teams/${team1Id}`, userToken);
    check('Delete Team 1', del1);
    const team1Gone = await request('GET', `/teams/${team1Id}`, userToken);
    check('Get Deleted Team (expect 404)', team1Gone, true);
  }
  if (team2Id) {
    await request('DELETE', `/teams/${team2Id}`, userToken);
  }

  // =========== 6. FEEDBACK ===========
  console.log('\n=== Feedback ===');

  const fb = await request('POST', '/feedback', userToken, {
    category: 'FEATURE_REQUEST',
    title: 'Add dark mode',
    message: 'Would love to have a dark mode option',
  });
  check('Create Feedback', fb);
  feedbackId = fb.data?.id;

  const fbs = await request('GET', '/feedback', userToken);
  check('List My Feedback', fbs);

  if (feedbackId) {
    const fbGet = await request('GET', `/feedback/${feedbackId}`, userToken);
    check('Get Feedback by ID', fbGet);

    const fbUpd = await request('PUT', `/feedback/${feedbackId}`, userToken, { title: 'Dark mode please' });
    check('Update Feedback', fbUpd);
  }

  // Admin feedback
  console.log('\n--- Admin Feedback ---');
  if (adminToken) {
    const allFb = await request('GET', '/feedback', adminToken);
    check('Admin: List All Feedback', allFb);

    if (feedbackId) {
      const fbAdmin = await request('PUT', `/feedback/${feedbackId}`, adminToken, { status: 'PLANNED', adminResponse: 'Added to roadmap!' });
      check('Admin: Update Feedback Status', fbAdmin);
    }
  } else {
    console.log('   SKIP admin feedback');
  }

  if (feedbackId) {
    const fbDel = await request('DELETE', `/feedback/${feedbackId}`, userToken);
    check('Delete Feedback', fbDel);
  }

  // =========== 7. SURVEYS ===========
  console.log('\n=== Surveys ===');

  if (adminToken) {
    const survey = await request('POST', '/surveys', adminToken, {
      title: 'User Satisfaction Survey',
      description: 'Help us improve',
      isActive: true,
    });
    check('Create Survey', survey);
    surveyId = survey.data?.id;
  } else {
    console.log('   SKIP survey creation (no admin)');
  }

  // Regular user cannot create survey
  const regSurvey = await request('POST', '/surveys', userToken, { title: 'Should fail' });
  check('Regular User Cannot Create Survey (expect 403)', regSurvey, true);

  const surveysAll = await request('GET', '/surveys', userToken);
  check('List Surveys', surveysAll);

  const activeS = await request('GET', '/surveys/active', userToken);
  check('Get Active Surveys', activeS);

  if (surveyId) {
    const sGet = await request('GET', `/surveys/${surveyId}`, userToken);
    check('Get Survey by ID', sGet);
  }

  // =========== 8. SURVEY QUESTIONS ===========
  console.log('\n--- Survey Questions ---');

  if (adminToken && surveyId) {
    const q = await request('POST', `/surveys/${surveyId}/questions`, adminToken, {
      question: 'How satisfied are you with our app?',
      type: 'RATING',
      required: true,
    });
    check('Add Question', q);
    questionId = q.data?.id;

    const qs = await request('GET', `/surveys/${surveyId}/questions`, userToken);
    check('Get Questions', qs);

    if (questionId) {
      const qUpd = await request('PUT', `/surveys/questions/${questionId}?surveyId=${surveyId}`, adminToken, { question: 'How satisfied are you?' });
      check('Update Question', qUpd);
    }
  } else {
    console.log('   SKIP (no admin/survey)');
  }

  // =========== 9. SURVEY RESPOND ===========
  console.log('\n--- Survey Respond ---');

  if (surveyId && questionId && userToken) {
    const resp = await request('POST', `/surveys/${surveyId}/respond`, userToken, {
      answers: [{ questionId, answer: '5' }],
    });
    check('Respond to Survey', resp);

    const dupResp = await request('POST', `/surveys/${surveyId}/respond`, userToken, {
      answers: [{ questionId, answer: '4' }],
    });
    check('Duplicate Response Rejected (expect 409)', dupResp, true);
  } else {
    console.log('   SKIP (no survey/question/token)');
  }

  // Cleanup question
  if (adminToken && questionId && surveyId) {
    const qDel = await request('DELETE', `/surveys/questions/${questionId}?surveyId=${surveyId}`, adminToken);
    check('Delete Question', qDel);
  }

  // =========== 10. TESTIMONIALS ===========
  console.log('\n=== Testimonials ===');

  const t = await request('POST', '/testimonials', userToken, {
    message: 'Great app! Really helped me.',
    rating: 5,
  });
  check('Create Testimonial', t);
  testimonialId = t.data?.id;

  const myT = await request('GET', '/testimonials', userToken);
  check('Get My Testimonial', myT);

  const pubT = await request('GET', '/testimonials/public', null);
  check('Get Public Testimonials', pubT);

  if (testimonialId) {
    const tGet = await request('GET', `/testimonials/${testimonialId}`, userToken);
    check('Get Testimonial by ID', tGet);

    const tUpd = await request('PUT', `/testimonials/${testimonialId}`, userToken, { message: 'Amazing app!' });
    check('Update Testimonial', tUpd);
  }

  // Duplicate testimonial should fail
  const dupT = await request('POST', '/testimonials', userToken, { message: 'Duplicate', rating: 3 });
  check('Duplicate Testimonial Rejected (expect 409)', dupT, true);

  // Admin testimonial
  console.log('\n--- Admin Testimonials ---');
  if (adminToken && testimonialId) {
    const adminUpd = await request('PUT', `/testimonials/${testimonialId}`, adminToken, { status: 'APPROVED' });
    check('Admin: Approve Testimonial', adminUpd);

    const allT = await request('GET', '/testimonials', adminToken);
    check('Admin: List All Testimonials', allT);
  } else {
    console.log('   SKIP admin testimonial');
  }

  if (testimonialId) {
    const tDel = await request('DELETE', `/testimonials/${testimonialId}`, userToken);
    check('Delete Testimonial', tDel);
  }

  // =========== 11. CAMPAIGNS ===========
  console.log('\n=== Campaigns ===');

  if (adminToken) {
    const c = await request('POST', '/campaigns', adminToken, {
      name: 'Summer Feedback Drive',
      type: 'FEEDBACK',
      isActive: true,
    });
    check('Create Campaign', c);
    const campaignId = c.data?.id;

    const campsAll = await request('GET', '/campaigns', userToken);
    check('List Campaigns', campsAll);

    const activeC = await request('GET', '/campaigns/active', userToken);
    check('Get Active Campaigns', activeC);

    const regCamp = await request('POST', '/campaigns', userToken, { name: 'Should fail', type: 'ANNOUNCEMENT' });
    check('Regular User Cannot Create Campaign (expect 403)', regCamp, true);

    if (campaignId) {
      const cUpd = await request('PUT', `/campaigns/${campaignId}`, adminToken, { name: 'Updated Campaign' });
      check('Update Campaign', cUpd);

      const cDel = await request('DELETE', `/campaigns/${campaignId}`, adminToken);
      check('Delete Campaign', cDel);
    }
  } else {
    console.log('   SKIP campaigns (no admin)');
  }

  // =========== 12. ADMIN ANALYTICS ===========
  console.log('\n=== Admin Analytics ===');

  if (adminToken) {
    const analytics = await request('GET', '/admin/social-analytics', adminToken);
    check('Get Social Analytics', analytics);
    if (analytics.success) {
      console.log(`   Teams: ${analytics.data.totalTeams}, Members: ${analytics.data.totalMembers}, Feedback: ${analytics.data.totalFeedback}`);
      console.log(`   Testimonials: ${analytics.data.totalTestimonials}, Approved: ${analytics.data.approvedTestimonials}, Avg Rating: ${analytics.data.avgRating}`);
      console.log(`   Active Surveys: ${analytics.data.activeSurveys}, Completion Rate: ${analytics.data.surveyCompletionRate}%, Active Campaigns: ${analytics.data.activeCampaigns}`);
    }

    const regAnalytics = await request('GET', '/admin/social-analytics', userToken);
    check('Regular User Cannot Access Analytics (expect 403)', regAnalytics, true);
  } else {
    console.log('   SKIP admin analytics');
  }

  // =========== CLEANUP ===========
  console.log('\n=== Cleanup ===');
  if (surveyId && adminToken) {
    await request('DELETE', `/surveys/${surveyId}`, adminToken);
  }

  console.log(`\n=== RESULT: ${passed}/${total} tests passed ===`);
  console.log(passed === total ? 'ALL TESTS PASSED' : 'SOME TESTS FAILED');
}

run().catch(console.error);
