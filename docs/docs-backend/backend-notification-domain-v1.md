# Backend Notification & Communication Domain — v1

## Architecture

Notification & Communication domain menangani notifikasi internal pengguna, pengumuman broadcast, pengingat, template notifikasi, dan preferensi komunikasi. Semua channel saat ini menggunakan **IN_APP** (internal database record) — infrastruktur siap untuk EMAIL, PUSH, WHATSAPP, TELEGRAM di masa depan.

### Entity Relationships

```
User ──1:N── Notification
User ──1:1── NotificationPreference
User ──1:N── AnnouncementRead ──N:1── Announcement
User ──1:N── UserReminder
Notification ──1:N── NotificationDelivery
NotificationTemplate (standalone, key-based lookup)
```

## Models

### Notification
| Field | Type | Description |
|-------|------|-------------|
| id | String (UUID) | Primary key |
| userId | String | Foreign key to User |
| title | String | Notification title |
| message | String | Notification body |
| type | Enum | TASK, GOAL, TRAVEL, WISHLIST, SUBSCRIPTION, AI, SYSTEM, REMINDER |
| category | Enum | TASK, GOAL, TRAVEL, WISHLIST, SUBSCRIPTION, AI, SYSTEM |
| priority | Enum | LOW, NORMAL, HIGH, URGENT (default NORMAL) |
| isRead | Boolean | Read status (default false) |
| readAt | DateTime? | When read |
| metadata | String (JSON) | Flexible payload (taskId, goalId, etc.) |
| deliveries | NotificationDelivery[] | Delivery records |

### NotificationTemplate
| Field | Type | Description |
|-------|------|-------------|
| id | String (UUID) | Primary key |
| key | String (unique) | Lookup key (e.g. "task.completed", "goal.achieved") |
| titleTemplate | String | Template with {{variables}} |
| messageTemplate | String | Template with {{variables}} |
| category | Enum | TASK, GOAL, TRAVEL, WISHLIST, SUBSCRIPTION, AI, SYSTEM |
| isActive | Boolean | Active status (default true) |

### NotificationDelivery
| Field | Type | Description |
|-------|------|-------------|
| id | String (UUID) | Primary key |
| notificationId | String | Foreign key to Notification |
| channel | Enum | IN_APP only (prepared for EMAIL, PUSH, WHATSAPP, TELEGRAM) |
| status | Enum | PENDING, SENT, FAILED |
| sentAt | DateTime? | When delivered |

### Announcement
| Field | Type | Description |
|-------|------|-------------|
| id | String (UUID) | Primary key |
| title | String | Announcement title |
| content | String | Announcement body |
| priority | Enum | LOW, NORMAL, HIGH, URGENT |
| isActive | Boolean | Active status |
| startDate | DateTime | When publishing starts |
| endDate | DateTime | When publishing ends |
| reads | AnnouncementRead[] | Read tracking |

### AnnouncementRead
| Field | Type | Description |
|-------|------|-------------|
| id | String (UUID) | Primary key |
| announcementId | String | Foreign key to Announcement |
| userId | String | Foreign key to User |
| readAt | DateTime | When read |

Unique constraint: `announcementId + userId`

### UserReminder
| Field | Type | Description |
|-------|------|-------------|
| id | String (UUID) | Primary key |
| userId | String | Foreign key to User |
| type | Enum | TASK, GOAL |
| targetId | String | ID of the target entity |
| remindAt | DateTime | When to remind |
| dismissedAt | DateTime? | When dismissed |
| completedAt | DateTime? | When completed |

### NotificationPreference (extended)
| Field | Type | Description |
|-------|------|-------------|
| userId | String (unique) | Foreign key to User |
| emailNotifications | Boolean | Channel toggle |
| pushNotifications | Boolean | Channel toggle |
| taskReminder | Boolean | Feature toggle |
| goalReminder | Boolean | Feature toggle |
| travelReminder | Boolean | Feature toggle |
| wishlistReminder | Boolean | Feature toggle |
| marketingEmails | Boolean | Marketing toggle |
| enableSystem | Boolean | Category toggle |
| enableFinance | Boolean | Category toggle |
| enableGoals | Boolean | Category toggle |
| enableProjects | Boolean | Category toggle |
| enableTasks | Boolean | Category toggle |
| enableTravel | Boolean | Category toggle |
| enableWishlist | Boolean | Category toggle |
| enableAI | Boolean | Category toggle |
| enableSubscription | Boolean | Category toggle |
| enableAnnouncements | Boolean | Category toggle |

## Services

### NotificationService
| Method | Description |
|--------|-------------|
| `getAll(userId, filters)` | Paginated + filtered (category, priority, unreadOnly, date range) |
| `getUnread(userId)` | All unread notifications |
| `getById(id, userId)` | Ownership-validated lookup |
| `create(data)` | Transactional: creates Notification + NotificationDelivery (IN_APP) |
| `markAsRead(id, userId)` | Ownership-validated mark read with timestamp |
| `markAllAsRead(userId)` | Batch mark all as read |
| `delete(id, userId)` | Ownership-validated delete |
| `countUnread(userId)` | Unread count |

### AnnouncementService
| Method | Description |
|--------|-------------|
| `getAll()` | All announcements (latest first) |
| `getActive()` | Active announcements (isActive + date range) |
| `getById(id)` | Single announcement |
| `create(data)` | Create with uuid |
| `update(id, data)` | Update (404 if not found) |
| `delete(id)` | Delete (404 if not found) |

### ReminderService
| Method | Description |
|--------|-------------|
| `getAll(userId)` | All user reminders |
| `getPending(userId)` | Not dismissed + not completed |
| `dismiss(id, userId)` | Ownership-validated dismiss |
| `complete(id, userId)` | Ownership-validated complete |
| `createOrUpdate(userId, type, data)` | Upsert by userId+type |

### NotificationTemplateService
| Method | Description |
|--------|-------------|
| `getAll()` | All templates |
| `getById(id)` | Single template (404 if null) |
| `getByKey(key)` | Key-based lookup |
| `create(data)` | Create (409 if key exists) |
| `update(id, data)` | Update (404 if null) |
| `delete(id)` | Delete (404 if null) |

### DeliveryService
| Method | Description |
|--------|-------------|
| `getByNotificationId(notificationId)` | List deliveries |
| `create(data)` | Create delivery record |
| `markSent(id)` | Update status to SENT + timestamp |
| `markFailed(id)` | Update status to FAILED |

### CommunicationAnalyticsService
| Metric | Description |
|--------|-------------|
| `totalNotifications` | Count all notifications |
| `unreadNotifications` | Count unread |
| `readRate` | Percentage read |
| `announcementsPublished` | Count active announcements |
| `announcementReadRate` | Percentage of announcements with at least 1 read |
| `reminderCompletionRate` | Percentage completed |
| `reminderDismissRate` | Percentage dismissed |
| `mostTriggeredNotifications` | Top 5 categories by count |

### NotificationGeneratorService
| Method | Category | Priority | Description |
|--------|----------|----------|-------------|
| `taskCompleted` | TASK | NORMAL | Task selesai |
| `goalAchieved` | GOAL | HIGH | Goal tercapai |
| `goalProgressMilestone` | GOAL | NORMAL | Progress milestone |
| `tripReady` | TRAVEL | HIGH (≤3d) / NORMAL | Trip mendekat |
| `wishlistReadyToBuy` | WISHLIST | NORMAL | Item tersedia |
| `subscriptionExpiring` | SUBSCRIPTION | URGENT (≤3d) / HIGH | Sub akan expired |
| `aiQuotaLow` | AI | HIGH | Sisa quota sedikit |
| `aiQuotaExhausted` | AI | URGENT | Quota habis |
| `systemNotification` | SYSTEM | NORMAL | Notifikasi sistem |
| `reminderTriggered` | TASK/GOAL | NORMAL | Pengingat |

Semua method melakukan pengecekan `shouldNotify` — jika preferensi kategori dimatikan, notifikasi tidak dibuat.

## Routes

### User Routes

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/notifications` | Required | Paginated + filterable notifications |
| GET | `/api/notifications/unread` | Required | Unread notifications |
| GET | `/api/notifications/:id` | Required | Single notification |
| PUT | `/api/notifications/:id/read` | Required | Mark as read |
| PUT | `/api/notifications/read-all` | Required | Mark all as read |
| DELETE | `/api/notifications/:id` | Required | Delete notification |
| GET | `/api/notification-preferences` | Required | Get preferences |
| PUT | `/api/notification-preferences` | Required | Update preferences |
| GET | `/api/announcements` | Required | List announcements |
| GET | `/api/announcements/active` | Public | Active announcements |
| GET | `/api/announcements/:id` | Required | Single announcement (auto-mark read) |
| GET | `/api/reminders` | Required | List reminders |
| POST | `/api/reminders/:id/dismiss` | Required | Dismiss reminder |
| POST | `/api/reminders/:id/complete` | Required | Complete reminder |

### Admin Routes

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/admin/announcements` | Admin | List all announcements |
| POST | `/api/admin/announcements` | Admin | Create announcement |
| GET | `/api/admin/announcements/:id` | Admin | Announcement detail |
| PUT | `/api/admin/announcements/:id` | Admin | Update announcement |
| DELETE | `/api/admin/announcements/:id` | Admin | Delete announcement |
| GET | `/api/admin/notification-templates` | Admin | List all templates |
| POST | `/api/admin/notification-templates` | Admin | Create template |
| GET | `/api/admin/notification-templates/:id` | Admin | Template detail |
| PUT | `/api/admin/notification-templates/:id` | Admin | Update template |
| DELETE | `/api/admin/notification-templates/:id` | Admin | Delete template |
| GET | `/api/admin/communication-analytics` | Admin | Communication analytics |

## Security

- **authGuard** — semua route user (kecuali `/api/announcements/active`)
- **authGuard + adminGuard** — semua route admin
- **Ownership validation** — NotificationService memastikan user hanya bisa mengakses notifikasi miliknya sendiri
- **Ownership validation** — ReminderService memastikan user hanya bisa dismiss/complete reminder miliknya sendiri
- **Tidak ada exposure data pribadi** — Announcement bersifat publik/broadcast, tidak mengandung data user spesifik
- **Unique key enforcement** — NotificationTemplate key bersifat unique (409 conflict jika duplikat)

## Integration Points

Notification generator siap diintegrasikan ke service existing dengan memanggil method `NotificationGeneratorService`:

```typescript
// Contoh di task.service.ts setelah task completed:
const generator = new NotificationGeneratorService();
await generator.taskCompleted(userId, task.title, task.id);
```

Event yang sudah siap:
1. Task completed → `generator.taskCompleted()`
2. Goal achieved → `generator.goalAchieved()`
3. Goal progress milestone → `generator.goalProgressMilestone()`
4. Trip ready (≤ X days) → `generator.tripReady()`
5. Wishlist ready to buy → `generator.wishlistReadyToBuy()`
6. Subscription expiring → `generator.subscriptionExpiring()`
7. AI quota low → `generator.aiQuotaLow()`
8. AI quota exhausted → `generator.aiQuotaExhausted()`
9. System notification → `generator.systemNotification()`
10. Reminder triggered → `generator.reminderTriggered()`

## Future Considerations

| Feature | Status | Notes |
|---------|--------|-------|
| WebSocket/SSE real-time push | Planned | Polling endpoint available |
| Email channel | Prepared | DeliveryService & Preference ready |
| Push notification channel | Prepared | DeliveryService & Preference ready |
| WhatsApp/Telegram channel | Prepared | DeliveryService & Preference ready |
| Reminder scheduler (cron) | Planned | Cron job to check remindAt |
| Template rendering engine | Prepared | NotificationTemplateService ready |
| Notification history retention | Future | TTL/cleanup policy |
