# Backend Analytics Domain — Phase 11

## Analytics Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Domain Services (16)                      │
│  Auth │ Finance │ Productivity │ Travel │ Wishlist │ Team   │
│  AI │ Subscription │ Notification │ Collaboration │ Admin   │
└──────────────────────┬──────────────────────────────────────┘
                       │ track()
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              AnalyticsTrackingService                        │
│  • track() • trackUserEvent() • trackSystemEvent()          │
│  • trackFeatureUsage() • trackConversion()                  │
└──────────────────────┬──────────────────────────────────────┘
                       │ INSERT
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                  AnalyticsEvent Table                        │
│  id │ userId │ eventName │ eventCategory │ eventSource       │
│  metadata │ ipAddress │ userAgent │ sessionId │ createdAt    │
└──────────────────────┬──────────────────────────────────────┘
                       │ SELECT AGGREGATE
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              AnalyticsRepository (Aggregation Layer)         │
│  • countEvents() • getEventsByCategory()                     │
│  • getUniqueUsersByEvent()                                   │
└───────┬──────────┬──────────┬──────────┬───────────────────┘
        │          │          │          │
        ▼          ▼          ▼          ▼
┌─────────┐ ┌─────────┐ ┌─────────┐ ┌──────────────┐
│Feature  │ │ User    │ │Product. │ │ Finance       │
│Usage    │ │Engage.  │ │Analytics│ │ Analytics     │
└─────────┘ └─────────┘ └─────────┘ └──────────────┘
┌─────────┐ ┌─────────┐ ┌─────────┐ ┌──────────────┐
│Travel   │ │ AI      │ │Subscrip │ │ Notification  │
│Analytics│ │Analytics│ │Analytics│ │ Analytics     │
└─────────┘ └─────────┘ └─────────┘ └──────────────┘
┌─────────┐ ┌─────────┐ ┌─────────────────────────┐
│Funnel   │ │Retent.  │ │ Executive Dashboard      │
│Analytics│ │Analytics│ │ KPI Engine │ BI Reports  │
└─────────┘ └─────────┘ └─────────────────────────┘
```

Event-driven analytics architecture. Each domain service calls `AnalyticsTrackingService.track()` which writes to the `AnalyticsEvent` table. The aggregation layer (`AnalyticsRepository`) provides raw counts. Thirteen analytics services consume these counts to produce derived metrics. The KPI engine and BI report generator sit on top for executive insights.

## Event Flow

```
Domain Service Event
       │
       ▼
AnalyticsTrackingService.track(eventName, category, metadata)
       │
       ▼
INSERT INTO AnalyticsEvent (id, userId, eventName, eventCategory,
    eventSource, metadata, ipAddress, userAgent, sessionId, createdAt)
       │
       ▼
AnalyticsRepository aggregation queries
  • countEvents(eventName, dateRange)
  • getEventsByCategory(category, dateRange)
  • getUniqueUsersByEvent(eventName, dateRange)
       │
       ▼
Analytics Services produce derived metrics
  • DAU/WAU/MAU, Retention %, Funnel Drop-off %
       │
       ▼
Executive Dashboard │ KPI Engine │ BI Reports
```

1. Domain service triggers event (e.g., `TaskService` calls `track(TASK_CREATED)`)
2. `AnalyticsTrackingService` writes row to `AnalyticsEvent` table
3. `AnalyticsRepository` aggregates raw data (count events, unique users)
4. Analytics services consume aggregations to compute derived metrics
5. Executive dashboard, KPI engine, and BI reports consume metrics

## Metric Flow

```
Raw Counts                        Derived Metrics              Business Intelligence
────────────                      ───────────────             ─────────────────────
totalTasks                        TaskCompletionRate           Daily Report
completedTasks                    GoalAchievementRate           Weekly Report
totalGoals                        ProjectCompletionRate        Monthly Report
totalIncome                       AvgProductivityScore         Recommendations
totalExpense                      AvgSavingGrowth
totalTrips                        DAU / WAU / MAU
totalRequests                     EngagementScore
freeUsers / proUsers              MRR / ARR
registrations / logins            Retention D1/D7/D30
featureUsageCounts                Funnel Drop-off %
                                  Feature Adoption Rate
                                  Feature Growth %
                                  User Growth %
                                  Revenue Growth %
```

## Event Categories

| Category | Prefix | Description |
|----------|--------|-------------|
| AUTH | `USER_` | Authentication events |
| FINANCE | `ACCOUNT_`, `TRANSACTION_`, `INCOME_`, `EXPENSE_`, `DEBT_` | Financial events |
| PRODUCTIVITY | `TASK_`, `GOAL_`, `PROJECT_` | Productivity events |
| TRAVEL | `TRIP_` | Travel events |
| WISHLIST | `WISHLIST_` | Wishlist events |
| TEAM | `TEAM_` | Team events |
| AI | `AI_` | AI feature events |
| SUBSCRIPTION | `SUBSCRIPTION_` | Subscription events |
| NOTIFICATION | `NOTIFICATION_` | Notification events |
| ADMIN | `ADMIN_` | Admin events |
| SYSTEM | `SYSTEM_` | System events |
| COLLABORATION | `FEEDBACK_`, `TESTIMONIAL_`, `SURVEY_` | Collaboration events |

## Event Coverage Table

| # | Event Name | Category | Source Domain | Trigger Point |
|---|------------|----------|---------------|---------------|
| 1 | USER_REGISTERED | AUTH | AuthService | User completes registration |
| 2 | USER_LOGIN | AUTH | AuthService | User logs in |
| 3 | USER_LOGOUT | AUTH | AuthService | User logs out |
| 4 | ACCOUNT_CREATED | FINANCE | AccountService | User creates financial account |
| 5 | TRANSACTION_CREATED | FINANCE | TransactionService | User creates transaction |
| 6 | TRANSACTION_DELETED | FINANCE | TransactionService | User deletes transaction |
| 7 | INCOME_CREATED | FINANCE | TransactionService | User records income |
| 8 | INCOME_DELETED | FINANCE | TransactionService | User deletes income |
| 9 | EXPENSE_CREATED | FINANCE | TransactionService | User records expense |
| 10 | EXPENSE_DELETED | FINANCE | TransactionService | User deletes expense |
| 11 | DEBT_CREATED | FINANCE | DebtService | User creates debt record |
| 12 | DEBT_PAID | FINANCE | DebtService | User marks debt as paid |
| 13 | DEBT_DELETED | FINANCE | DebtService | User deletes debt |
| 14 | TASK_CREATED | PRODUCTIVITY | TaskService | User creates task |
| 15 | TASK_COMPLETED | PRODUCTIVITY | TaskService | User completes task |
| 16 | TASK_DELETED | PRODUCTIVITY | TaskService | User deletes task |
| 17 | GOAL_CREATED | PRODUCTIVITY | GoalService | User creates goal |
| 18 | GOAL_COMPLETED | PRODUCTIVITY | GoalService | User completes goal |
| 19 | GOAL_DELETED | PRODUCTIVITY | GoalService | User deletes goal |
| 20 | PROJECT_CREATED | PRODUCTIVITY | ProjectService | User creates project |
| 21 | PROJECT_COMPLETED | PRODUCTIVITY | ProjectService | User completes project |
| 22 | PROJECT_DELETED | PRODUCTIVITY | ProjectService | User deletes project |
| 23 | TRIP_CREATED | TRAVEL | TripService | User creates trip |
| 24 | TRIP_COMPLETED | TRAVEL | TripService | User completes trip |
| 25 | TRIP_DELETED | TRAVEL | TripService | User deletes trip |
| 26 | TRIP_SAVED | TRAVEL | TripService | User saves/bookmarks trip |
| 27 | WISHLIST_CREATED | WISHLIST | WishlistService | User creates wishlist |
| 28 | WISHLIST_DELETED | WISHLIST | WishlistService | User deletes wishlist |
| 29 | WISHLIST_SAVED | WISHLIST | WishlistService | User saves wishlist |
| 30 | TEAM_CREATED | TEAM | TeamService | User creates team |
| 31 | TEAM_JOINED | TEAM | TeamService | User joins team |
| 32 | TEAM_LEFT | TEAM | TeamService | User leaves team |
| 33 | AI_EXECUTED | AI | AIExecutionService | User runs AI action |
| 34 | AI_QUOTA_EXHAUSTED | AI | AIExecutionService | User exhausts AI quota |
| 35 | AI_QUOTA_RESET | AI | AIExecutionService | AI quota resets |
| 36 | SUBSCRIPTION_CREATED | SUBSCRIPTION | SubscriptionService | User subscribes |
| 37 | SUBSCRIPTION_UPGRADED | SUBSCRIPTION | SubscriptionService | User upgrades plan |
| 38 | SUBSCRIPTION_DOWNGRADED | SUBSCRIPTION | SubscriptionService | User downgrades plan |
| 39 | SUBSCRIPTION_CANCELLED | SUBSCRIPTION | SubscriptionService | User cancels |
| 40 | NOTIFICATION_SENT | NOTIFICATION | NotificationService | System sends notification |
| 41 | NOTIFICATION_OPENED | NOTIFICATION | NotificationService | User opens notification |
| 42 | NOTIFICATION_DISMISSED | NOTIFICATION | NotificationService | User dismisses notification |
| 43 | ADMIN_ACTION | ADMIN | AdminService | Admin performs action |
| 44 | SYSTEM_HEALTH_CHECK | SYSTEM | SystemService | Health check runs |
| 45 | FEEDBACK_CREATED | COLLABORATION | FeedbackService | User submits feedback |
| 46 | FEEDBACK_DELETED | COLLABORATION | FeedbackService | User deletes feedback |
| 47 | TESTIMONIAL_CREATED | COLLABORATION | TestimonialService | User submits testimonial |
| 48 | TESTIMONIAL_DELETED | COLLABORATION | TestimonialService | User deletes testimonial |
| 49 | SURVEY_RESPONDED | COLLABORATION | SurveyService | User responds to survey |
| 50 | SURVEY_DELETED | COLLABORATION | SurveyService | User deletes survey |

## Analytics Services

| Service | Methods | Key Metrics |
|---------|---------|-------------|
| **FeatureUsageService** | `getMostUsedFeatures()`, `getLeastUsedFeatures()`, `getFeatureAdoptionRate()`, `getFeatureGrowth()` | Feature usage counts, adoption %, growth % |
| **UserEngagementService** | `getDAU()`, `getWAU()`, `getMAU()`, `getReturningUsers()`, `getNewUsers()`, `getInactiveUsers()`, `getEngagementScore()`, `getEngagementTrend()` | DAU/WAU/MAU, returning/new/inactive, engagement score |
| **ProductivityAnalyticsService** | `getTaskCompletionRate()`, `getGoalAchievementRate()`, `getProjectCompletionRate()`, `getAverageProductivityScore()`, `getTaskTrend()`, `getGoalTrend()` | Completion rates, productivity score, trends |
| **FinanceAnalyticsService** | `getTotalIncome()`, `getTotalExpense()`, `getAverageSavingGrowth()`, `getBudgetAchievement()`, `getSavingTrend()` | Aggregated income/expense, savings |
| **TravelAnalyticsService** | `getTotalTrips()`, `getTripsByStatus()`, `getChecklistCompletionRate()`, `getTravelEngagement()` | Trip counts, checklist %, engagement |
| **AIAnalyticsService** | `getTotalRequests()`, `getQuotaUsage()`, `getMostUsedFeatures()`, `getAverageSatisfaction()`, `getQuotaConsumptionTrend()` | Request counts, quota %, satisfaction |
| **SubscriptionAnalyticsService** | `getFreeUsers()`, `getProUsers()`, `getLifetimeUsers()`, `getUpgradeRate()`, `getConversionRate()`, `getMRR()`, `getARR()`, `getRevenueTrend()` | User distribution, MRR/ARR, revenue |
| **NotificationAnalyticsService** | `getOpenRate()`, `getReadRate()`, `getReminderConversion()`, `getAnnouncementEngagement()`, `getMostOpenedNotifications()`, `getMostIgnoredNotifications()` | Open/read rates, conversion |
| **FunnelAnalyticsService** | `getFunnelMetrics()` | 6-step funnel with drop-off rates |
| **RetentionAnalyticsService** | `getDay1Retention()`, `getDay7Retention()`, `getDay30Retention()`, `getFeatureRetention()` | D1/D7/D30 retention, feature retention |
| **ExecutiveAnalyticsService** | `getExecutiveDashboard()` | 8 scores (platform health, growth, engagement, revenue, retention, AI, productivity, travel) |
| **KPIService** | `getUserGrowth()`, `getRevenueGrowth()`, `getEngagementGrowth()`, `getSubscriptionGrowth()`, `getAIGrowth()` | Growth metrics with period support |
| **BusinessIntelligenceService** | `generateDailyReport()`, `generateWeeklyReport()`, `generateMonthlyReport()` | Full BI reports with recommendations |

## API Endpoints

| Endpoint | Query Params | Returns |
|----------|-------------|---------|
| `GET /api/admin/analytics/overview` | `startDate`, `endDate` | Platform overview (users, tasks, trips, finance) |
| `GET /api/admin/analytics/users` | `startDate`, `endDate`, `days` | User engagement (DAU, WAU, MAU, trends) |
| `GET /api/admin/analytics/finance` | `startDate`, `endDate` | Finance analytics |
| `GET /api/admin/analytics/productivity` | `startDate`, `endDate` | Productivity analytics |
| `GET /api/admin/analytics/travel` | `startDate`, `endDate` | Travel analytics |
| `GET /api/admin/analytics/ai` | `startDate`, `endDate` | AI analytics |
| `GET /api/admin/analytics/subscription` | `startDate`, `endDate` | Subscription analytics |
| `GET /api/admin/analytics/notification` | `startDate`, `endDate` | Notification analytics |
| `GET /api/admin/analytics/funnel` | `startDate`, `endDate` | Funnel metrics |
| `GET /api/admin/analytics/retention` | `startDate`, `endDate` | Retention metrics |
| `GET /api/admin/analytics/executive` | — | Executive dashboard (8 scores) |

## Funnel Model

```
Register → Login → Feature Usage → AI Usage → Goal → Subscription
   100%       80%         60%           40%       25%       10%

Step 1: USER_REGISTERED                      → Baseline (100%)
Step 2: USER_LOGIN                           → Activation
Step 3: TASK_CREATED / PROJECT_CREATED       → Feature Adoption
Step 4: AI_EXECUTED                          → AI Engagement
Step 5: GOAL_CREATED                         → Goal Setting
Step 6: SUBSCRIPTION_CREATED                 → Conversion
```

Each step filters users who performed the event. Drop-off rate = (1 - current/previous) × 100.

## Retention Model

```
Day 1 Retention  → Users who returned within 24h of registration
Day 7 Retention  → Users who returned within 7 days
Day 30 Retention → Users who returned within 30 days

Calculation:
  Retention(N) = Users active on day N / Users registered on day 0
```

Feature retention measures how many users return to use a specific feature.

## Executive Dashboard

8 scores (0–100) computed from analytics services:

| Score | Source | Weight |
|-------|--------|--------|
| Platform Health | System events, error rates | 15% |
| Growth | New users, registration rate | 15% |
| Engagement | DAU/WAU/MAU, session frequency | 15% |
| Revenue | MRR, ARR, upgrade rate | 15% |
| Retention | D1/D7/D30 retention rates | 10% |
| AI | AI request volume, satisfaction | 10% |
| Productivity | Task/goal/project completion rates | 10% |
| Travel | Trip activity, checklist completion | 10% |

## KPI Engine

Growth metrics with period comparison:

| KPI | Formula | Periods |
|-----|---------|---------|
| User Growth % | `(newUsers - previousNewUsers) / previousNewUsers × 100` | week, month, quarter, year |
| Revenue Growth % | `(currentMRR - previousMRR) / previousMRR × 100` | week, month, quarter, year |
| Engagement Growth % | `(currentEngagement - previousEngagement) / previousEngagement × 100` | week, month, quarter, year |
| Subscription Growth % | `(currentProUsers - previousProUsers) / previousProUsers × 100` | week, month, quarter, year |
| AI Growth % | `(currentAIRequests - previousAIRequests) / previousAIRequests × 100` | week, month, quarter, year |

## BI Report

Three report types generated by `BusinessIntelligenceService`:

| Report | Coverage | Contents |
|--------|----------|----------|
| Daily | Last 24h | Summary, KPI metrics, top features, funnel snapshot, recommendations |
| Weekly | Last 7 days | Summary, KPI trends, engagement breakdown, feature ranking, funnel trends, retention, recommendations |
| Monthly | Last 30 days | Summary, KPI growth rates, engagement deep-dive, feature adoption, funnel analysis, retention trends, recommendations |

Each report includes auto-generated recommendations based on metric thresholds.

## Trust Safe Analytics

Analytics operates under strict privacy constraints:

**Can Access:**
- Event counts and aggregates
- Metadata (timestamps, status values, category names)
- Feature names and usage counts
- User IDs (for grouping only, never exposed)
- Session IDs (for funnel analysis)
- Subscription plan names (free/pro/lifetime)

**Cannot Access:**
- Task titles, descriptions, or content
- Goal details or target values
- Individual transaction amounts, descriptions, or categories
- Travel itineraries, destinations, or booking details
- Wishlist item names or descriptions
- AI prompt text or AI response text
- Notification message content
- Feedback/testimonial/survey content (only creation event tracked)
- Private notes or user metadata
- Passwords, tokens, or session secrets

## Future Strategy

| Phase | Target | Purpose |
|-------|--------|---------|
| Phase 12a | ClickHouse | Columnar storage for analytics queries, 10-100x faster aggregation |
| Phase 12b | BigQuery / Snowflake | Data warehouse for cross-dataset analysis, ML integration |
| Phase 12c | PostHog / Mixpanel | Product analytics platform for visualization, funnel builder, retention curves |
| Phase 13 | Real-time WebSocket | Live dashboard updates, streaming analytics |
| Phase 14 | Automated Reports | Email/Slack/Telegram BI report delivery |
| Phase 15 | Predictive Analytics | Churn prediction, revenue forecasting, feature recommendation |
