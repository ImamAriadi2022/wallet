# NEXAI Phase 13 — Frontend-Backend API Mapping v1

> Complete mapping of every frontend page/component to its backend API endpoint.

---

## Auth Pages

| Frontend | Component | Current Source | Backend API | Database Table |
|----------|-----------|---------------|-------------|----------------|
| `/login` | AppWrapper | localStorage (`nexai_registered_users`) | `POST /api/auth/login` | `User`, `Session` |
| `/register` | AppWrapper | localStorage (`nexai_registered_users`) | `POST /api/auth/register` | `User` |
| Logout | AppContext | `setIsLoggedIn(false)` (memory) | `POST /api/auth/logout` | `Session`, `RefreshToken` |
| Token Refresh | ApiClient | `auto-refresh` on 401 | `POST /api/auth/refresh` | `RefreshToken` |
| Forgot Password | AppWrapper | memory-only (no persistence) | `POST /api/auth/forgot-password` | `User` |
| Unlock Screen | AppWrapper | localStorage (`customPin`) | `POST /api/auth/verify-pin` | `Session` |
| Biometric Setup | AppWrapper | memory-only | `POST /api/auth/biometric/register` | `User`, `BiometricKey` |

---

## Main App Pages

| Page | Route | Components | Current Source | Backend API |
|------|-------|-----------|---------------|-------------|
| Dashboard | `/workspace` | Dashboard, FinanceSummary, QuickActions, TaskWidget | localStorage | `GET /api/dashboard`, `GET /api/dashboard/alerts`, `GET /api/dashboard/summary` |
| Settings | `/pengaturan` | SettingsPage | localStorage (`nexai_*`) | `GET /api/settings`, `PUT /api/settings` |
| Profile | `/profile` | ProfileCard, AvatarUpload, PlanBadge | localStorage | `GET /api/me`, `PUT /api/me`, `POST /api/me/avatar` |
| Tasks | `/tasks` | TaskForm, TaskList, TaskFilter | `tasks.json` (imported) | `GET /api/tasks`, `POST /api/tasks`, `PUT /api/tasks/:id`, `DELETE /api/tasks/:id` |
| Goals | `/goals` | GoalList, GoalForm, GoalProgress | localStorage | `GET /api/goals`, `POST /api/goals`, `PUT /api/goals/:id`, `DELETE /api/goals/:id` |
| Projects | `/projects` | ProjectList, ProjectForm, KanbanBoard | `projects.json` | `GET /api/projects`, `POST /api/projects`, `PUT /api/projects/:id`, `DELETE /api/projects/:id` |
| Finance Overview | `/finance` | AccountList, TransactionList, SummaryCards | localStorage | `GET /api/accounts`, `GET /api/transactions`, `GET /api/finance/summary` |
| Accounts | `/saldo-digital` | DigitalAccounts | localStorage | `GET /api/accounts`, `POST /api/accounts`, `PUT /api/accounts/:id`, `DELETE /api/accounts/:id` |
| Cash | `/cash-fisik` | PhysicalCash | localStorage | `GET /api/accounts?type=PHYSICAL_CASH` |
| Income | `/pemasukan` | IncomeForm, IncomeList | localStorage | `GET /api/transactions?type=INCOME`, `POST /api/transactions` |
| Expense | `/pengeluaran` | ExpenseForm, ExpenseList | localStorage | `GET /api/transactions?type=EXPENSE`, `POST /api/transactions` |
| Savings | `/tabungan` | SavingsGoals | localStorage | `GET /api/goals?category=SAVINGS`, `POST /api/goals` |
| Investment | `/investasi` | InvestmentPortfolio, StockHoldings | localStorage | `GET /api/investments`, `GET /api/investments/holdings`, `POST /api/investments` |
| Travel | `/travel` | TripList, TripForm, TripDetail | localStorage | `GET /api/trips`, `POST /api/trips`, `PUT /api/trips/:id`, `DELETE /api/trips/:id` |
| Wishlist | `/wishlist` | WishlistGrid, WishlistForm | `wishlist.json` | `GET /api/wishlists`, `POST /api/wishlists`, `PUT /api/wishlists/:id`, `DELETE /api/wishlists/:id` |
| Teams | `/teams` | TeamList, TeamForm, MemberManager | localStorage | `GET /api/teams`, `POST /api/teams`, `PUT /api/teams/:id`, `DELETE /api/teams/:id` |
| Testimoni (Form) | `/testimoni` | TestimonialForm | localStorage | `GET /api/testimonials/categories`, `POST /api/testimonials` |
| Testimonials (Wall) | `/testimonials` | TestimonialWall | localStorage | `GET /api/testimonials/public` |
| Campaign Center | `/campaigns` | CampaignCenter, CampaignBanner | localStorage | `GET /api/campaigns`, `POST /api/campaigns/interact` |
| Notifications | `/notifications` | NotificationList, NotificationBell | localStorage | `GET /api/notifications`, `PUT /api/notifications/:id/read`, `POST /api/notifications/read-all` |
| Calendar | `/kalender` | CalendarView, EventForm | localStorage | `GET /api/events`, `POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id` |
| Reports | `/laporan` | ReportBuilder, ExportButton | localStorage | `GET /api/reports`, `POST /api/reports/generate`, `POST /api/reports/export` |
| Statistics | `/statistik` | StatisticsDashboard, Charts | localStorage | `GET /api/statistics`, `GET /api/statistics/finance` |
| Dev Center | `/dev` | DevPanel, ConfigEditor | localStorage | `GET /api/admin/dev/config`, `PUT /api/admin/dev/config` |
| Billing | `/billing` | SubscriptionManager, InvoiceList | localStorage | `GET /api/billing/plan`, `GET /api/billing/invoices`, `POST /api/billing/subscribe`, `POST /api/billing/cancel` |
| AI | `/ai` | AIChat, AISettings, QuotaDisplay | localStorage | `GET /api/ai/quota`, `POST /api/ai/chat`, `GET /api/ai/history` |
| Activity | `/activity` | ActivityLog, Timeline | `activities.json` | `GET /api/activity`, `POST /api/activity/log` |
| Share | `/share` | ShareContent, ReceiveContent | localStorage | `POST /api/share`, `GET /api/share/:code` |
| Unlock | `/unlock` | PinUnlockScreen | localStorage | `POST /api/auth/verify-pin` |

---

## Admin Pages

| Page | Route | Current Source | Backend API |
|------|-------|---------------|-------------|
| Admin Dashboard | `/admin` | localStorage | `GET /api/admin/dashboard` |
| User Management | `/admin#users` | localStorage | `GET /api/admin/users`, `POST /api/admin/users`, `PUT /api/admin/users/:id`, `DELETE /api/admin/users/:id` |
| Team Management | `/admin#teams` | localStorage | `GET /api/admin/teams`, `PUT /api/admin/teams/:id` |
| Feature Flags | `/admin#features` | localStorage | `GET /api/admin/features`, `PUT /api/admin/features/:key` |
| Module Flags | `/admin#modules` | localStorage | `GET /api/admin/modules`, `PUT /api/admin/modules/:key` |
| AI Quota | `/admin#ai-quota` | localStorage | `GET /api/admin/ai/quota`, `PUT /api/admin/ai/quota/:userId` |
| Activity Log | `/admin#activity` | localStorage | `GET /api/admin/activity` |
| Prompts Registry | `/admin#prompts` | localStorage | `GET /api/admin/prompts`, `POST /api/admin/prompts`, `PUT /api/admin/prompts/:id`, `DELETE /api/admin/prompts/:id` |
| Payment Gateway Config | `/admin#payment` | localStorage | `GET /api/admin/payment`, `PUT /api/admin/payment` |
| Product Config | `/admin#products` | localStorage | `GET /api/admin/products`, `PUT /api/admin/products` |
| Coupon Management | `/admin#coupons` | localStorage | `GET /api/admin/coupons`, `POST /api/admin/coupons`, `PUT /api/admin/coupons/:id` |
| Survey Campaigns | `/admin#surveys` | localStorage | `GET /api/admin/surveys`, `POST /api/admin/surveys`, `PUT /api/admin/surveys/:id` |
| Campaign Management | `/admin#campaigns` | localStorage | `GET /api/admin/campaigns`, `POST /api/admin/campaigns`, `PUT /api/admin/campaigns/:id`, `DELETE /api/admin/campaigns/:id` |
| Testimonials Admin | `/admin#testimonials` | localStorage | `GET /api/admin/testimonials`, `PUT /api/admin/testimonials/:id/status` |
| Roadmap | `/admin#roadmap` | localStorage | `GET /api/admin/roadmap`, `POST /api/admin/roadmap`, `PUT /api/admin/roadmap/:id` |
| Reminder Logs | `/admin#reminders` | localStorage | `GET /api/admin/reminders` |
| Subscription Plans | `/admin#plans` | localStorage | `GET /api/admin/plans`, `POST /api/admin/plans`, `PUT /api/admin/plans/:id` |
| Shared Content | `/admin#shared` | localStorage | `GET /api/admin/shared`, `DELETE /api/admin/shared/:id` |
| Social Media Profiles | `/admin#social` | localStorage | `GET /api/admin/social`, `PUT /api/admin/social` |

---

## Static / Landing Pages

| Page | Route | Current Source | Backend API |
|------|-------|---------------|-------------|
| Landing | `/landing/*` | `landing.ts` (hardcoded) | No API (CMS via AppContext) |
| Trust Center | `/trust` | Hardcoded | No API (static content) |
| Harga Pertemanan | `/harga-pertemanan` | Hardcoded | No API (static content) |
| Hutang Piutang | `/hutang-piutang` | localStorage | `GET /api/debts`, `POST /api/debts`, `PUT /api/debts/:id` |
| Kenangan | `/kenangan` | localStorage | `GET /api/memories`, `POST /api/memories`, `DELETE /api/memories/:id` |
| Kondangan | `/kondangan` | localStorage | `GET /api/weddings`, `POST /api/weddings`, `PUT /api/weddings/:id` |

---

## Data Flow Transformation

### Current (Phase 12 — Client-Only)

```
[Page] → [Component] → [AppContext Function] → [localStorage / IndexedDB (Dexie)]
```

### Target (Phase 13 — Full Backend Integration)

```
[Page] → [Component] → [ApiClient.get/post/put/delete] → [/api/domain/*] → [MySQL]
                           ↕
                    [IndexedDB Cache Layer]
                           ↕
                    [Offline Sync Queue]
```

### Example: Tasks

**Current:**
```
/pages/tasks → TaskList → AppContext.tasks → tasks.json (imported at build time)
               TaskForm → AppContext.addTask → setTasks([...tasks, task])
```

**Target:**
```
/pages/tasks → TaskList → apiClient.get('/api/tasks') → MySQL
               TaskForm → apiClient.post('/api/tasks', body) → MySQL
                                   ↕
                          dexieTasks table (offline cache)
                                   ↕
                          syncQueue (pending writes when offline)
```

### Example: Finance Transactions

**Current:**
```
/finance → TransactionList → AppContext.transactions → localStorage('nexai_transactions')
           TransactionForm → AppContext.addTransaction → localStorage('nexai_transactions')
```

**Target:**
```
/finance → TransactionList → apiClient.get('/api/transactions') → MySQL
           TransactionForm → apiClient.post('/api/transactions', body) → MySQL
                                   ↕
                          dexieTransactions table (offline cache)
```

---

## Auth Flow Transformation

### Current (Client-Side Only)

```
[User] → [AppWrapper:handleRegisterSubmit] → localStorage('nexai_registered_users')
       → [AppWrapper:handleLoginSubmit]     → localStorage match
       → [AppContext:login]                 → setState (memory)
       → [AppContext:logout]                → setState (memory)
```

### Target (Server-Side)

```
[User] → [apiClient.post('/api/auth/register')] → bcrypt(password) → INSERT INTO User
       → [apiClient.post('/api/auth/login')]     → verify password → JWT tokens → Session
       → [apiClient.post('/api/auth/refresh')]   → verify refresh token → rotate
       → [apiClient.post('/api/auth/logout')]    → invalidate Session + RefreshToken
```

---

## Route-to-API Index

| Route | Page Component | Primary API Call(s) |
|-------|---------------|---------------------|
| `/workspace` | Dashboard | `GET /api/dashboard`, `GET /api/dashboard/alerts` |
| `/profile` | ProfilePage | `GET /api/me`, `PUT /api/me` |
| `/pengaturan` | SettingsPage | `GET /api/settings`, `PUT /api/settings` |
| `/tasks` | TasksPage | `GET/POST /api/tasks` |
| `/goals` | GoalsPage | `GET/POST /api/goals` |
| `/projects` | ProjectsPage | `GET/POST /api/projects` |
| `/finance` | FinancePage | `GET /api/finance/summary`, `GET /api/accounts`, `GET /api/transactions` |
| `/saldo-digital` | DigitalAccountsPage | `GET/POST /api/accounts` |
| `/cash-fisik` | PhysicalCashPage | `GET /api/accounts?type=PHYSICAL_CASH` |
| `/pemasukan` | IncomePage | `GET/POST /api/transactions?type=INCOME` |
| `/pengeluaran` | ExpensePage | `GET/POST /api/transactions?type=EXPENSE` |
| `/tabungan` | SavingsPage | `GET/POST /api/goals?category=SAVINGS` |
| `/investasi` | InvestmentPage | `GET /api/investments` |
| `/travel` | TravelPage | `GET/POST /api/trips` |
| `/wishlist` | WishlistPage | `GET/POST /api/wishlists` |
| `/teams` | TeamsPage | `GET/POST /api/teams` |
| `/hutang-piutang` | DebtsPage | `GET/POST /api/debts` |
| `/kenangan` | MemoriesPage | `GET/POST /api/memories` |
| `/kondangan` | WeddingPage | `GET/POST /api/weddings` |
| `/statistik` | StatisticsPage | `GET /api/statistics` |
| `/laporan` | ReportsPage | `GET/POST /api/reports` |
| `/kalender` | CalendarPage | `GET/POST /api/events` |
| `/testimoni` | TestimonialFormPage | `GET /api/testimonials/categories`, `POST /api/testimonials` |
| `/testimonials` | TestimonialWallPage | `GET /api/testimonials/public` |
| `/campaigns` | CampaignCenterPage | `GET /api/campaigns`, `POST /api/campaigns/interact` |
| `/notifications` | NotificationsPage | `GET /api/notifications` |
| `/billing` | BillingPage | `GET /api/billing/plan` |
| `/ai` | AIPage | `GET /api/ai/quota`, `POST /api/ai/chat` |
| `/admin` | AdminDashboard | `GET /api/admin/dashboard` |
| `/dev` | DevPage | `GET /api/admin/dev/config` |
| `/activity` | ActivityPage | `GET /api/activity` |
| `/share` | SharePage | `POST /api/share` |
| `/unlock` | UnlockPage | `POST /api/auth/verify-pin` |
| `/login` | Handled by AppWrapper | `POST /api/auth/login` |
| `/register` | Handled by AppWrapper | `POST /api/auth/register` |
| `/forgot-password` | Handled by AppWrapper | `POST /api/auth/forgot-password` |

---

## Implementation Order (Per Migration Phases)

| Phase | Domains | Key Files to Change |
|-------|---------|---------------------|
| M3 | Auth | `AppWrapper.tsx`, `AppContext.tsx`, `api-client.ts` |
| M5 | Tasks | `tasks/page.tsx`, remove `tasks.json` import |
| M6 | Goals | `goals/page.tsx` |
| M7 | Projects | `projects/page.tsx`, remove `projects.json` import |
| M8 | Finance | `finance/*`, `pemasukan/*`, `pengeluaran/*`, `saldo-digital/*`, `cash-fisik/*`, `tabungan/*` |
| M9 | Investasi | `investasi/*` |
| M10 | Travel & Wishlist | `travel/*`, `wishlist/*`, remove `wishlist.json` import |
| M11 | Teams | `teams/*` |
| M12 | Admin | `admin/page.tsx` |
| M13 | Testimonials & Campaigns | `testimoni/*`, `testimonials/*`, `campaigns/*` |
| M14 | Notifications & Billing | `notifications/*`, `billing/*` |
| M15 | Offline Sync | Add cache + queue layer |
| M16 | Remaining Domains | `kalender/*`, `kenangan/*`, `kondangan/*`, `hutang-piutang/*` |
