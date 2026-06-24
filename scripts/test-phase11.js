import prisma from '../src/server/lib/prisma';
import { AnalyticsTrackingService } from '../src/server/services/analytics-tracking.service';
import { FeatureUsageService } from '../src/server/services/feature-usage.service';
import { UserEngagementService } from '../src/server/services/user-engagement.service';
import { ProductivityAnalyticsService } from '../src/server/services/productivity-analytics.service';
import { FinanceAnalyticsService } from '../src/server/services/finance-analytics.service';
import { TravelAnalyticsService } from '../src/server/services/travel-analytics.service';
import { AIAnalyticsService } from '../src/server/services/ai-analytics.service';
import { SubscriptionAnalyticsService } from '../src/server/services/subscription-analytics.service';
import { NotificationAnalyticsService } from '../src/server/services/notification-analytics.service';
import { FunnelAnalyticsService } from '../src/server/services/funnel-analytics.service';
import { RetentionAnalyticsService } from '../src/server/services/retention-analytics.service';
import { ExecutiveAnalyticsService } from '../src/server/services/executive-analytics.service';
import { KPIService } from '../src/server/services/kpi.service';
import { BusinessIntelligenceService } from '../src/server/services/business-intelligence.service';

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
  if (userLogin.ok && userLogin.data?.data?.accessToken) {
    userToken = userLogin.data.data.accessToken;
    assert(true, 'User login');
  } else {
    const reg = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username: `phase11user_${Date.now()}`, email: `phase11user_${Date.now()}@test.com`, password: 'test123456', fullName: 'Phase11 User' }),
    });
    if (reg.ok && reg.data?.data?.accessToken) {
      userToken = reg.data.data.accessToken;
      assert(true, 'User registration + login');
    } else {
      assert(false, 'User login/registration');
      console.error('  Cannot proceed without user token');
      process.exit(1);
    }
  }

  // =============================================
  // 1. AnalyticsEvent Model
  // =============================================
  console.log('\n\x1b[36m=== 1. AnalyticsEvent Model ===\x1b[0m');

  let initialEventCount = 0;
  try {
    initialEventCount = await prisma.analyticsEvent.count();
    assert(true, 'AnalyticsEvent table exists — count() succeeds');
  } catch (e) {
    assert(false, `AnalyticsEvent table exists — ${e.message}`);
  }

  // =============================================
  // 2. AnalyticsTrackingService
  // =============================================
  console.log('\n\x1b[36m=== 2. AnalyticsTrackingService ===\x1b[0m');

  const trackingService = new AnalyticsTrackingService();
  let eventCreatedId = null;
  try {
    const beforeCount = await prisma.analyticsEvent.count();
    await trackingService.trackUserEvent('system', 'TEST_EVENT', 'TEST', { source: 'phase11' });
    const afterCount = await prisma.analyticsEvent.count();
    assert(afterCount > beforeCount, 'trackUserEvent creates event');

    // Find and store the event for cleanup
    const created = await prisma.analyticsEvent.findFirst({
      where: { eventName: 'TEST_EVENT', eventCategory: 'TEST' },
      orderBy: { createdAt: 'desc' },
    });
    if (created) {
      eventCreatedId = created.id;
      assert(true, 'Event exists in database');
    } else {
      assert(false, 'Event exists in database');
    }
  } catch (e) {
    assert(false, `trackUserEvent — ${e.message}`);
  }

  // Cleanup test event
  if (eventCreatedId) {
    await prisma.analyticsEvent.delete({ where: { id: eventCreatedId } }).catch(() => {});
  }

  // =============================================
  // 3. FeatureUsageService
  // =============================================
  console.log('\n\x1b[36m=== 3. FeatureUsageService ===\x1b[0m');

  try {
    const featureUsage = new FeatureUsageService();
    const result = await featureUsage.getFeatureUsage();
    assert(result && Array.isArray(result.mostUsed), 'getFeatureUsage().mostUsed is array');
    assert(result && Array.isArray(result.leastUsed), 'getFeatureUsage().leastUsed is array');
    assert(result && Array.isArray(result.featureAdoption), 'getFeatureUsage().featureAdoption is array');
    assert(typeof result.totalFeatures === 'number', 'getFeatureUsage().totalFeatures is number');
    assert(typeof result.totalUsers === 'number', 'getFeatureUsage().totalUsers is number');
  } catch (e) {
    assert(false, `getFeatureUsage — ${e.message}`);
  }

  // =============================================
  // 4. UserEngagementService
  // =============================================
  console.log('\n\x1b[36m=== 4. UserEngagementService ===\x1b[0m');

  try {
    const engagement = new UserEngagementService();
    const result = await engagement.getEngagement();
    assert(typeof result.dailyActiveUsers === 'number', 'getEngagement().dailyActiveUsers');
    assert(typeof result.weeklyActiveUsers === 'number', 'getEngagement().weeklyActiveUsers');
    assert(typeof result.monthlyActiveUsers === 'number', 'getEngagement().monthlyActiveUsers');
    assert(typeof result.engagementScore === 'number', 'getEngagement().engagementScore');
  } catch (e) {
    assert(false, `getEngagement — ${e.message}`);
  }

  // =============================================
  // 5. ProductivityAnalyticsService
  // =============================================
  console.log('\n\x1b[36m=== 5. ProductivityAnalyticsService ===\x1b[0m');

  try {
    const productivity = new ProductivityAnalyticsService();
    const result = await productivity.getProductivity();
    assert(typeof result.totalTasks === 'number', 'getProductivity().totalTasks');
    assert(typeof result.completedTasks === 'number', 'getProductivity().completedTasks');
    assert(typeof result.taskCompletionRate === 'number', 'getProductivity().taskCompletionRate');
  } catch (e) {
    assert(false, `getProductivity — ${e.message}`);
  }

  // =============================================
  // 6. FinanceAnalyticsService
  // =============================================
  console.log('\n\x1b[36m=== 6. FinanceAnalyticsService ===\x1b[0m');

  try {
    const finance = new FinanceAnalyticsService();
    const result = await finance.getFinance();
    assert(typeof result.totalAccounts === 'number', 'getFinance().totalAccounts');
    assert(typeof result.totalTransactions === 'number', 'getFinance().totalTransactions');
    assert(typeof result.totalIncome === 'number', 'getFinance().totalIncome');
    assert(typeof result.totalExpense === 'number', 'getFinance().totalExpense');
  } catch (e) {
    assert(false, `getFinance — ${e.message}`);
  }

  // =============================================
  // 7. TravelAnalyticsService
  // =============================================
  console.log('\n\x1b[36m=== 7. TravelAnalyticsService ===\x1b[0m');

  try {
    const travel = new TravelAnalyticsService();
    const result = await travel.getTravel();
    assert(typeof result.totalTrips === 'number', 'getTravel().totalTrips');
    assert(typeof result.tripsPlanned === 'number', 'getTravel().tripsPlanned');
    assert(typeof result.tripsCompleted === 'number', 'getTravel().tripsCompleted');
    assert(typeof result.checklistCompletionRate === 'number', 'getTravel().checklistCompletionRate');
  } catch (e) {
    assert(false, `getTravel — ${e.message}`);
  }

  // =============================================
  // 8. AIAnalyticsService
  // =============================================
  console.log('\n\x1b[36m=== 8. AIAnalyticsService ===\x1b[0m');

  try {
    const ai = new AIAnalyticsService();
    const result = await ai.getAI();
    assert(typeof result.totalRequests === 'number', 'getAI().totalRequests');
    assert(typeof result.totalQuotaUsed === 'number', 'getAI().totalQuotaUsed');
    assert(Array.isArray(result.mostUsedFeatures), 'getAI().mostUsedFeatures is array');
    assert(typeof result.satisfactionScore === 'number', 'getAI().satisfactionScore');
  } catch (e) {
    assert(false, `getAI — ${e.message}`);
  }

  // =============================================
  // 9. SubscriptionAnalyticsService
  // =============================================
  console.log('\n\x1b[36m=== 9. SubscriptionAnalyticsService ===\x1b[0m');

  try {
    const subscription = new SubscriptionAnalyticsService();
    const result = await subscription.getSubscription();
    assert(typeof result.mrr === 'number', 'getSubscription().mrr');
    assert(typeof result.arr === 'number', 'getSubscription().arr');
    assert(typeof result.conversionRate === 'number', 'getSubscription().conversionRate');
    assert(typeof result.upgradeRate === 'number', 'getSubscription().upgradeRate');
  } catch (e) {
    assert(false, `getSubscription — ${e.message}`);
  }

  // =============================================
  // 10. NotificationAnalyticsService
  // =============================================
  console.log('\n\x1b[36m=== 10. NotificationAnalyticsService ===\x1b[0m');

  try {
    const notification = new NotificationAnalyticsService();
    const result = await notification.getNotification();
    assert(typeof result.total === 'number', 'getNotification().total');
    assert(typeof result.read === 'number', 'getNotification().read');
    assert(typeof result.unread === 'number', 'getNotification().unread');
    assert(typeof result.openRate === 'number', 'getNotification().openRate');
    assert(typeof result.readRate === 'number', 'getNotification().readRate');
  } catch (e) {
    assert(false, `getNotification — ${e.message}`);
  }

  // =============================================
  // 11. FunnelAnalyticsService
  // =============================================
  console.log('\n\x1b[36m=== 11. FunnelAnalyticsService ===\x1b[0m');

  try {
    const funnel = new FunnelAnalyticsService();
    const result = await funnel.getFunnel();
    assert(Array.isArray(result.steps), 'getFunnel().steps is array');
    assert(result.steps.length >= 4, 'getFunnel().steps has at least 4 steps');

    const stepNames = result.steps.map(s => s.name);
    assert(stepNames.includes('Register'), 'getFunnel().steps includes Register');
    assert(stepNames.includes('First Login'), 'getFunnel().steps includes First Login');
    assert(stepNames.includes('First Feature Usage'), 'getFunnel().steps includes First Feature Usage');
    assert(stepNames.includes('First AI Usage'), 'getFunnel().steps includes First AI Usage');
    assert(stepNames.includes('First Goal'), 'getFunnel().steps includes First Goal');
    assert(stepNames.includes('Subscription'), 'getFunnel().steps includes Subscription');
  } catch (e) {
    assert(false, `getFunnel — ${e.message}`);
  }

  // =============================================
  // 12. RetentionAnalyticsService
  // =============================================
  console.log('\n\x1b[36m=== 12. RetentionAnalyticsService ===\x1b[0m');

  try {
    const retention = new RetentionAnalyticsService();
    const result = await retention.getRetention();
    assert(typeof result.day1 === 'number', 'getRetention().day1');
    assert(typeof result.day7 === 'number', 'getRetention().day7');
    assert(typeof result.day30 === 'number', 'getRetention().day30');
  } catch (e) {
    assert(false, `getRetention — ${e.message}`);
  }

  // =============================================
  // 13. ExecutiveAnalyticsService
  // =============================================
  console.log('\n\x1b[36m=== 13. ExecutiveAnalyticsService ===\x1b[0m');

  try {
    const executive = new ExecutiveAnalyticsService();
    const result = await executive.getExecutive();
    assert(typeof result.platformHealth === 'number', 'getExecutive().platformHealth');
    assert(typeof result.growthScore === 'number', 'getExecutive().growthScore');
    assert(typeof result.engagementScore === 'number', 'getExecutive().engagementScore');
    assert(typeof result.revenueScore === 'number', 'getExecutive().revenueScore');
    assert(typeof result.retentionScore === 'number', 'getExecutive().retentionScore');
    assert(typeof result.aiScore === 'number', 'getExecutive().aiScore');
    assert(typeof result.productivityScore === 'number', 'getExecutive().productivityScore');
  } catch (e) {
    assert(false, `getExecutive — ${e.message}`);
  }

  // =============================================
  // 14. KPIService
  // =============================================
  console.log('\n\x1b[36m=== 14. KPIService ===\x1b[0m');

  try {
    const kpi = new KPIService();
    const result = await kpi.getKPI('month');
    assert(typeof result.userGrowth === 'number', 'getKPI(month).userGrowth');
    assert(typeof result.revenueGrowth === 'number', 'getKPI(month).revenueGrowth');
    assert(typeof result.engagementGrowth === 'number', 'getKPI(month).engagementGrowth');
    assert(typeof result.subscriptionGrowth === 'number', 'getKPI(month).subscriptionGrowth');
    assert(typeof result.aiGrowth === 'number', 'getKPI(month).aiGrowth');
  } catch (e) {
    assert(false, `getKPI — ${e.message}`);
  }

  // =============================================
  // 15. BusinessIntelligenceService
  // =============================================
  console.log('\n\x1b[36m=== 15. BusinessIntelligenceService ===\x1b[0m');

  try {
    const bi = new BusinessIntelligenceService();
    const result = await bi.generateReport('weekly');
    assert(result.reportType === 'weekly', 'generateReport(weekly).reportType');

    const hasSummaryFields = result.summary
      && typeof result.summary.platformHealth === 'number'
      && typeof result.summary.growthScore === 'number'
      && typeof result.summary.engagementScore === 'number'
      && typeof result.summary.revenueScore === 'number'
      && typeof result.summary.retentionScore === 'number';
    assert(hasSummaryFields, 'generateReport(weekly).summary has all fields');

    assert(result.kpi && typeof result.kpi.userGrowth === 'number', 'generateReport().kpi');
    assert(result.engagement && typeof result.engagement.dau === 'number', 'generateReport().engagement');
    assert(result.features && result.features.mostUsed, 'generateReport().features');
    assert(result.funnel && result.funnel.steps, 'generateReport().funnel');
    assert(result.retention && typeof result.retention.day1 === 'number', 'generateReport().retention');
    assert(result.trends && Array.isArray(result.trends), 'generateReport().trends');
    assert(result.recommendations && Array.isArray(result.recommendations), 'generateReport().recommendations');
  } catch (e) {
    assert(false, `generateReport — ${e.message}`);
  }

  // =============================================
  // 16. Admin Analytics Routes
  // =============================================
  console.log('\n\x1b[36m=== 16. Admin Analytics Routes ===\x1b[0m');

  const adminEndpoints = [
    { path: '/api/admin/analytics/overview', label: 'overview' },
    { path: '/api/admin/analytics/users', label: 'users' },
    { path: '/api/admin/analytics/finance', label: 'finance' },
    { path: '/api/admin/analytics/productivity', label: 'productivity' },
    { path: '/api/admin/analytics/travel', label: 'travel' },
    { path: '/api/admin/analytics/ai', label: 'ai' },
    { path: '/api/admin/analytics/subscription', label: 'subscription' },
    { path: '/api/admin/analytics/notification', label: 'notification' },
    { path: '/api/admin/analytics/funnel', label: 'funnel' },
    { path: '/api/admin/analytics/retention', label: 'retention' },
    { path: '/api/admin/analytics/executive', label: 'executive' },
  ];

  // Admin should succeed on all endpoints
  for (const ep of adminEndpoints) {
    const res = await api(ep.path, { headers: { Authorization: `Bearer ${adminToken}` } });
    assert(res.ok, `Admin GET ${ep.path}`);
  }

  // Regular user should get 403 on all endpoints
  for (const ep of adminEndpoints) {
    const res = await api(ep.path, { headers: { Authorization: `Bearer ${userToken}` } });
    assert(res.status === 401 || res.status === 403, `Regular user cannot GET ${ep.path} (${res.status})`);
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
