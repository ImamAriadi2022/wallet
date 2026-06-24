# Performance Audit — v1

## Query Audit

### N+1 Candidates

| Entity | Pattern | Risk |
|--------|---------|------|
| User → Roles | `user.roles` via include | Low (eager loaded) |
| Task → Labels | `task.labels` via include | Low (eager loaded) |
| Notification → Deliveries | `notification.deliveries` via include | Low (eager loaded) |
| Trip → Checklists/Research/Agenda | Multiple relations | Medium — use `include` wisely |
| User → Profile/Settings | One-to-one | Low (unique FK) |

### Missing `select` / `include`

- Beberapa query menggunakan `include` untuk semua relasi — tidak ada limit field
- Analytics aggregation queries bisa expensive — recommend materialized views

### Heavy Queries (Candidates)

| Service | Query | Impact |
|---------|-------|--------|
| RetentionAnalyticsService | Per-user iteration for Day 1/7/30 | High — CPU intensive for large user base |
| BusinessIntelligenceService | Multiple aggregation queries synchronous | Medium — response time degrades with data |
| ExecutiveAnalyticsService | 7 category assessments with aggregations | Medium |

## Index Audit

### Existing Indexes (35+)

| Table | Indexes | Coverage |
|-------|---------|----------|
| User | status, email, username | ✅ |
| Session | userId, isActive | ✅ |
| RefreshToken | userId | ✅ |
| Account | userId, type | ✅ |
| Transaction | userId, accountId, type, category, transactionDate | ✅ |
| Holding | userId, type | ✅ |
| Debt | userId, status | ✅ |
| Task | userId, projectId, status, priority, dueDate | ✅ |
| TaskLabel | (none on name) | ❌ |
| Project | userId, status | ✅ |
| Goal | userId, category, status | ✅ |
| GoalMilestone | goalId | ✅ |
| Trip | userId, status | ✅ |
| TripChecklist | tripId | ✅ |
| TripResearch | tripId | ✅ |
| TripAgenda | tripId | ✅ |
| Wishlist | userId, status | ✅ |
| WishlistLink | wishlistId | ✅ |
| Team | ownerId | ✅ |
| TeamMember | teamId+userId (unique), userId | ✅ |
| Feedback | userId, category, status | ✅ |
| SurveyQuestion | surveyId | ✅ |
| SurveyResponse | surveyId+questionId+userId, userId, surveyId | ✅ |
| Notification | userId, userId+isRead, category, type, priority, createdAt | ✅ |
| NotificationDelivery | notificationId, channel, status | ✅ |
| Announcement | isActive, priority, startDate+endDate | ✅ |
| AnnouncementRead | announcementId+userId, userId | ✅ |
| UserReminder | userId, type, userId+type | ✅ |
| AnalyticsEvent | userId, eventName, eventCategory, createdAt, eventName+createdAt, eventCategory+createdAt | ✅ |
| AuditLog | userId, action, resource, createdAt | ✅ |

### Missing Indexes

| Table | Column | Reason |
|-------|--------|--------|
| TaskLabel | name | If searching by label name |
| AIUsage | createdAt | If doing time-range queries on AI usage |
| Coupon | isActive | Filtering active coupons |
| Invoice | issuedAt, userId+status | Admin filtering |

## Analytics Audit

### AnalyticsEvent Table Growth

| Metric | Estimate |
|--------|----------|
| Events per active user/day | ~15–25 |
| Monthly per 1k active users | ~450k–750k events |
| 6-month projection | ~3–5M events |
| Delete threshold | 180 days (via AnalyticsRetentionService) |

### Query Patterns

- Most queries filter by `eventName`, `eventCategory`, `createdAt` — all indexed
- Time-series aggregations use `GROUP BY createdAt` — could benefit from partitioning
- No materialized views — all aggregation is real-time

## Notification Audit

### Notification Table Queries

| Query | Frequency | Indexed |
|-------|-----------|---------|
| Get user notifications (paginated) | Per page load | ✅ userId + createdAt |
| Unread count | Per page load | ✅ userId + isRead |
| Mark as read | On interaction | ✅ userId + id |
| Retention cleanup (180 days) | Daily | ✅ createdAt |

## Optimization Opportunities

1. **Materialized Views** — Untuk analytics aggregation queries yang berat (retention, funnel, executive)
2. **Query Limiting** — Tambah `take: 1000` default di semua aggregation query
3. **Caching** — Implement in-memory cache untuk analytics results (TTL 5–15 menit)
4. **Batch Insert** — Analytics events & audit logs should use batch insert, not individual `create()`
5. **Connection Pooling** — Prisma sudah handle, tapi verify `connection_limit` setting
6. **Missing Indexes** — Tambah indexes untuk TaskLabel.name, AIUsage.createdAt, Coupon.isActive

## Slow Query Candidates

| Rank | Service | Query | Expected Impact |
|------|---------|-------|-----------------|
| 1 | RetentionAnalyticsService | Per-user event iteration | 🔴 High |
| 2 | BusinessIntelligenceService | Multi-service synchronous aggregation | 🟡 Medium |
| 3 | ExecutiveAnalyticsService | 7 category assessments | 🟡 Medium |
| 4 | FunnelAnalyticsService | Cohort-based cross-user analysis | 🟡 Medium |
| 5 | Admin Dashboard | Multiple aggregate counts | 🟢 Low |
