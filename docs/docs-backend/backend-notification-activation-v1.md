# Backend Notification Activation Layer — v1

## Overview

Phase 10.5 mengaktifkan Notification Domain yang sudah dibangun di Phase 10 — menghubungkan generator notifikasi ke seluruh domain backend, menjalankan scheduler reminder secara periodik, mengaktifkan broadcast announcement otomatis, menyediakan dashboard alerts real-time, meningkatkan communication analytics, dan menerapkan kebijakan retensi notifikasi.

Lapisan aktivasi ini mengubah Notification Domain dari infrastruktur pasif (siap menerima notifikasi) menjadi sistem aktif yang secara proaktif menghasilkan, menjadwalkan, dan mengelola notifikasi di seluruh platform NEXAI OS.

---

## M1: Notification Generator Integration

NotificationGeneratorService menyediakan 19 metode event yang dipanggil dari domain services. Setiap metode memeriksa preferensi pengguna via `shouldNotify(userId, type)` sebelum membuat notifikasi.

### Trigger Matrix

| Event | Source Domain | Trigger Point | Priority |
|-------|--------------|---------------|----------|
| `taskCreated` | Task | TaskService.create | LOW |
| `taskCompleted` | Task | TaskService.update (status → COMPLETED) | HIGH |
| `taskOverdue` | Task | TaskService.update (past dueDate) | URGENT |
| `goalCreated` | Goal | GoalService.create | LOW |
| `goalAchieved` | Goal | GoalService.update (progress → 100%) | HIGH |
| `goalProgressMilestone` | Goal | GoalService.update (25/50/75/100%) | NORMAL |
| `projectCreated` | Project | ProjectService.create | LOW |
| `projectCompleted` | Project | ProjectService.update (status → COMPLETED) | HIGH |
| `tripReady` | Trip | TripService.update (status → READY) | NORMAL |
| `tripActive` | Trip | TripService.update (status → ACTIVE) | NORMAL |
| `tripCompleted` | Trip | TripService.update (status → COMPLETED) | HIGH |
| `wishlistAdded` | Wishlist | WishlistService.create | LOW |
| `wishlistReadyToBuy` | Wishlist | WishlistService.update (isReadyToBuy → true) | NORMAL |
| `subscriptionCreated` | Subscription | SubscriptionService.create / createDefault | LOW |
| `subscriptionExpired` | Subscription | SubscriptionService.checkExpiry | URGENT |
| `subscriptionUpgraded` | Subscription | SubscriptionService.upgrade | HIGH |
| `aiQuotaLow` | AI | AIQuotaService.checkQuota (<20%) | WARNING |
| `aiQuotaExhausted` | AI | AIQuotaService.checkQuota (≤0) | URGENT |
| `aiQuotaReset` | AI | AIQuotaService.resetQuotaIfNeeded | INFO |

### Category Mapping

| Category | Events |
|----------|--------|
| TASK | taskCreated, taskCompleted, taskOverdue |
| GOAL | goalCreated, goalAchieved, goalProgressMilestone |
| PROJECT | projectCreated, projectCompleted |
| TRAVEL | tripReady, tripActive, tripCompleted |
| WISHLIST | wishlistAdded, wishlistReadyToBuy |
| SUBSCRIPTION | subscriptionCreated, subscriptionExpired, subscriptionUpgraded |
| AI | aiQuotaLow, aiQuotaExhausted, aiQuotaReset |

---

## M2: Announcement Auto Broadcast

AnnouncementService diperluas dengan method `broadcastToUsers(announcementId)` yang:

1. Mengambil data announcement berdasarkan ID
2. Mencari semua user dengan `notificationPreference.enableAnnouncements = true`
3. Membuat SYSTEM notification untuk setiap user menggunakan NotificationGeneratorService
4. Dipanggil secara otomatis saat:
   - Announcement baru dibuat (`create` → broadcast)
   - Announcement diperbarui dan `isActive` berubah menjadi `true` (`update` → conditional broadcast)

Broadcast bersifat asynchronous — tidak memblokir response create/update announcement.

---

## M3: Reminder Scheduler

### ReminderSchedulerService

Service ini berjalan secara interval-based (default 60 detik) untuk memproses reminder yang jatuh tempo.

**Flow:**
1. Interval timer setiap 60 detik memicu `processReminders()`
2. Query `UserReminder` dengan kondisi: `remindAt <= now`, `dismissedAt = null`, `completedAt = null`
3. Untuk setiap reminder yang jatuh tempo:
   - Membuat REMINDER notification via `NotificationGeneratorService.triggerReminder()`
   - Auto-dismiss reminder dengan mengisi `dismissedAt`
4. Method `scheduleCampaignReminder(userId, campaignId, remindAt)` untuk campaign reminders

**Configuration:**
- Interval dapat dikonfigurasi via environment variable `REMINDER_SCHEDULER_INTERVAL` (ms)
- Service dimulai saat aplikasi bootstrap

---

## M4-M6: Campaign Reminder Automation

### CampaignReminderService

Mengelola reminder otomatis untuk campaign feedback, testimonial, dan survey. Semua campaign reminder dijadwalkan pada jam 12:00 dan 21:00 WIB.

### M4: Feedback Reminder Automation

`processFeedbackReminders()`:
1. Mencari campaign dengan tipe FEEDBACK dan status active
2. Untuk setiap campaign, mencari user yang eligible (belum submit feedback)
3. Membuat UserReminder dengan remindAt jam 12:00 dan 21:00 hari yang sama
4. Hanya membuat reminder jika belum ada reminder untuk campaign+user tersebut hari ini

### M5: Testimonial Reminder Automation

`processTestimonialReminders()`:
1. Mencari campaign dengan tipe TESTIMONIAL dan status active
2. Untuk setiap campaign, mencari user yang belum memiliki testimonial
3. Membuat UserReminder dengan remindAt jam 12:00 dan 21:00

### M6: Survey Reminder Automation

`processSurveyReminders()`:
1. Mencari survey dengan status active
2. Untuk setiap survey, mencari user yang belum merespond
3. Membuat UserReminder dengan remindAt jam 12:00 dan 21:00

---

## M7: Unread Count Endpoint

**Endpoint:** `GET /api/notifications/unread-count`

**Response:**
```json
{
  "count": 5
}
```

**Optimasi:**
- Query hanya melakukan `count` — tidak mengambil data notifikasi
- Filter: `userId` (dari authenticated user) + `isRead = false`
- Response lightweight untuk polling frequent oleh frontend

---

## M8: Dashboard Alerts

### DashboardAlertService

Menyediakan 6 tipe alert yang dihitung real-time berdasarkan data terkini pengguna.

**Endpoint:** `GET /api/dashboard/alerts`

**Alert Types (sorted by priority):**

| Priority | Type | Threshold | Description |
|----------|------|-----------|-------------|
| URGENT | UNREAD_NOTIFICATION | > 0 | Ada notifikasi belum dibaca |
| URGENT | SUBSCRIPTION_WARNING | ≤ 14 hari | Subscription akan expired |
| URGENT | AI_QUOTA_WARNING | < 20% | Quota AI hampir habis |
| HIGH | UPCOMING_TRIP | ≤ 7 hari | Trip akan dimulai |
| HIGH | PENDING_REMINDER | > 0 | Ada reminder yang belum selesai |
| NORMAL | UPCOMING_GOAL | ≤ 14 hari | Deadline goal mendekat |

**Response format:**
```json
[
  {
    "type": "UNREAD_NOTIFICATION",
    "priority": "URGENT",
    "message": "You have 5 unread notifications",
    "data": { "count": 5 }
  },
  ...
]
```

---

## M9: Announcement Read Tracking

Admin analytics endpoint untuk melacak engagement announcement.

**Endpoint:** `GET /api/admin/announcements/analytics`
**Endpoint:** `GET /api/admin/announcements/:id/analytics`

**Method:** `AnnouncementService.getReadAnalytics(announcementId)`

**Returns:**
- `totalUsers` — jumlah user dengan enableAnnouncements = true
- `readCount` — jumlah user yang sudah membaca
- `readRate` — persentase (readCount / totalUsers) × 100
- `unreadCount` — totalUsers - readCount

**Method:** `AnnouncementService.getAllReadAnalytics()`

**Returns:** Array dari analytics untuk semua announcement, termasuk yang belum memiliki data read.

---

## M10: Communication Analytics Upgrade

### CommunicationAnalyticsService — Expanded Metrics

Field baru ditambahkan ke struktur analytics:

| Field | Type | Description |
|-------|------|-------------|
| `mostIgnoredNotifications` | JSON | Top 5 notifikasi yang paling sering diabaikan (tidak dibaca > 7 hari) |
| `reminderConversionRate` | Float | Persentase reminder yang dikonversi menjadi aksi (completed / total × 100) |
| `feedbackReminderConversion` | Float | Persentase feedback reminder → feedback submission |
| `testimonialReminderConversion` | Float | Persentase testimonial reminder → testimonial submission |
| `surveyReminderConversion` | Float | Persentase survey reminder → survey response |
| `announcementEngagement` | JSON | Rata-rata read rate per announcement, engagement trend |

**Aggregation method:**
- `getCommunicationAnalytics()` — menghitung semua metrics di atas
- Data dihitung real-time dari tabel Notifications, AnnouncementRead, UserReminder, Feedback, Testimonial, SurveyResponse

---

## M11: Notification Retention

### NotificationRetentionService

Menerapkan kebijakan retensi 180 hari untuk notifikasi yang sudah dibaca.

**Configuration:**
- `RETENTION_DAYS` — default 180 hari, dapat dikonfigurasi via environment variable
- Hanya notifikasi dengan `isRead = true` yang eligible untuk retention

**Methods:**

| Method | Description |
|--------|-------------|
| `getCleanupCandidates()` | Mencari notifikasi yang sudah dibaca dan berusia > RETENTION_DAYS |
| `archiveOldNotifications()` | Memindahkan cleanup candidates ke archive (menambahkan metadata `archivedAt`) |
| `deleteArchivedNotifications()` | Menghapus notifikasi yang sudah diarsipkan > 30 hari |
| `getRetentionStats()` | Statistik retensi: totalNotifikas yang dibaca dalam retention period, jumlah candidate cleanup, jumlah already archived |

**Note:** Foundation only — belum ada auto-deletion cron. Eksekusi manual via panggilan API atau script.

---

## Architecture

### Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                        Domain Services                              │
│  ┌──────┐ ┌─────┐ ┌────────┐ ┌────┐ ┌─────────┐ ┌────────────┐   │
│  │ Task │ │Goal │ │Project │ │Trip│ │Wishlist │ │Subscription│   │
│  └──┬───┘ └──┬──┘ └───┬────┘ └──┬─┘ └────┬────┘ └──────┬─────┘   │
│     │        │        │         │        │             │          │
│     └────────┴────────┴─────────┴────────┴─────────────┴──┐       │
│                                                            │       │
│                    ┌──────────────────────────┐            │       │
│                    │  AIQuotaService          │────────────┘       │
│                    └──────────┬───────────────┘                    │
└───────────────────────────────┼────────────────────────────────────┘
                                │
                                ▼
               ┌────────────────────────────────┐
               │  NotificationGeneratorService   │
               │  (19 event methods)             │
               │  → shouldNotify(userId, type)   │
               └──────────┬─────────────────────┘
                          │
                          ▼
               ┌────────────────────────────────┐
               │      NotificationService        │
               │      → create notification      │
               └──────────┬─────────────────────┘
                          │
                          ▼
               ┌────────────────────────────────┐
               │         Database                │
               │  notifications + delivery       │
               └────────────────────────────────┘
                          ▲
                          │
          ┌───────────────┼───────────────┐
          │               │               │
          ▼               ▼               ▼
   ┌────────────┐ ┌────────────┐ ┌──────────────┐
   │  Reminder  │ │  Campaign  │ │ Announcement │
   │  Scheduler │ │  Reminder  │ │   Broadcast  │
   │  (60s int) │ │  (12&21h)  │ │  (on create) │
   └────────────┘ └────────────┘ └──────────────┘
```

### Alert & Analytics Flow

```
┌──────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   Client     │────▶│  API Routes      │────▶│  Services        │
│  (dashboard) │     │  /dashboard/     │     │  DashboardAlert  │
│              │     │  /notifications/ │     │  Communication   │
│              │     │  /admin/         │     │  Analytics       │
└──────────────┘     └──────────────────┘     └─────────────────┘
                                                       │
                                                       ▼
                                              ┌────────────────┐
                                              │    Database    │
                                              │  (7 domain +   │
                                              │   notification)│
                                              └────────────────┘
```

---

## New Files

| File | Purpose |
|------|---------|
| `src/server/services/reminder-scheduler.service.ts` | Interval-based reminder scheduler (60s) |
| `src/server/services/campaign-reminder.service.ts` | Campaign reminder automation (feedback/testimonial/survey) |
| `src/server/services/dashboard-alert.service.ts` | Dashboard alerts computation (6 types) |
| `src/server/services/notification-retention.service.ts` | Notification retention policy (180 days) |
| `src/app/api/notifications/unread-count/route.ts` | GET unread count endpoint |
| `src/app/api/dashboard/alerts/route.ts` | GET dashboard alerts endpoint |
| `src/app/api/admin/announcements/analytics/route.ts` | GET announcement read analytics |
| `scripts/test-phase10-5.js` | Integration test script for Phase 10.5 |

## Modified Files

| File | Changes |
|------|---------|
| `src/server/services/notification-generator.service.ts` | +12 methods (PROJECTS key, campaign methods), total 19 event methods |
| `src/server/services/task.service.ts` | +notification calls in create/update |
| `src/server/services/goal.service.ts` | +notification calls in create/update |
| `src/server/services/project.service.ts` | +notification calls in create/update |
| `src/server/services/trip.service.ts` | +notification calls in update |
| `src/server/services/wishlist.service.ts` | +notification calls in create/update |
| `src/server/services/subscription.service.ts` | +notification calls in upgrade/createDefault |
| `src/server/services/ai-quota.service.ts` | +notification calls in checkQuota/resetQuotaIfNeeded |
| `src/server/services/announcement.service.ts` | +broadcastToUsers, +getReadAnalytics |
| `src/server/services/communication-analytics.service.ts` | Expanded with 6 new metric fields |

---

## Future Roadmap

### Real-Time Notifications (WebSocket/SSE)
- Implementasi WebSocket atau Server-Sent Events untuk push notifikasi real-time
- Mengurangi kebutuhan polling endpoint `/unread-count`
- Integrasi dengan existing reminder scheduler untuk push notification

### Email & Push Notification Channels
- Channel baru: EMAIL (via SMTP/transactional email service)
- Channel baru: PUSH (via Firebase Cloud Messaging atau Web Push API)
- Channel baru: WHATSAPP (via Twilio/WhatsApp Business API)
- Channel baru: TELEGRAM (via Telegram Bot API)
- Perluasan `NotificationDelivery` model untuk multiple channels per notification

### Production Scheduler
- Migrasi dari in-process interval scheduler ke cron job production-grade
- Menggunakan Bull/BullMQ atau cron job terpisah untuk reminder processing
- Mendukung multi-instance deployment tanpa race condition
- Persistent queue untuk campaign reminders

### Notification Preferences UI
- Frontend management page untuk preferensi notifikasi
- Per-channel toggle (IN_APP, EMAIL, PUSH, WHATSAPP, TELEGRAM)
- Per-category toggle per channel
- Quiet hours / do not disturb configuration
