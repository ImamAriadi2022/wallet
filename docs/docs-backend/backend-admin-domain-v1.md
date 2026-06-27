# Backend Admin Domain — v1

## Architecture

Admin routes are consolidated under `/api/admin/*` and protected by `authGuard` + `adminGuard`. The admin system follows a Trust Center philosophy — admin can see metadata and statistics but NOT user private data (tasks, goals, finance records, etc.).

## Permission Model

| Role | Access Level |
|------|-------------|
| ADMIN | Full admin access to all management routes |
| SUPER_ADMIN | Full admin access + system configuration power |

- `admin.guard.ts` — checks for ADMIN or SUPER_ADMIN role
- `superAdminGuard()` — checks for SUPER_ADMIN specifically

## Routes

### M1: Dashboard
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/admin/dashboard` | Total users, active users, new today, teams, projects, goals, trips, wishlist, feedback, testimonials, AI requests, active subs, revenue, system health |

### M2: User Management
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/admin/users` | Paginated user list with search/status filter |
| GET | `/api/admin/users/:id` | User detail with profile, subscription, AI quota |
| PUT | `/api/admin/users/:id` | Update user name/email/status |

### M3: User Moderation
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/admin/users/:id/suspend` | Suspend user account |
| POST | `/api/admin/users/:id/activate` | Activate user account |
| POST | `/api/admin/users/:id/reset-ai-quota` | Reset user daily AI quota to 0 |
| POST | `/api/admin/users/:id/reset-subscription` | Reset user to Free plan |

### M4: Plan Management
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/admin/plans` | List all plans |
| POST | `/api/admin/plans` | Create new plan |
| PUT | `/api/admin/plans/:id` | Update plan |
| DELETE | `/api/admin/plans/:id` | Delete plan |

### M5: Subscription Management
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/admin/subscriptions` | List all subscriptions |
| PUT | `/api/admin/subscriptions/:id` | Update subscription |

### M6: Coupon Management
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/admin/coupons` | List all coupons |
| POST | `/api/admin/coupons` | Create coupon |
| PUT | `/api/admin/coupons/:id` | Update coupon |
| DELETE | `/api/admin/coupons/:id` | Delete coupon |

### M7: Feature Flag Management
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/admin/feature-flags` | List all flags |
| POST | `/api/admin/feature-flags` | Create flag |
| PUT | `/api/admin/feature-flags/:id` | Toggle/update flag |
| DELETE | `/api/admin/feature-flags/:id` | Delete flag |

### M8: AI Management
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/admin/ai-usage` | AI usage logs |
| GET | `/api/admin/ai-feedback` | AI feedback list |
| GET | `/api/admin/prompt-registry` | List prompts |
| POST | `/api/admin/prompt-registry` | Create prompt |
| PUT | `/api/admin/prompt-registry/:id` | Update prompt |
| DELETE | `/api/admin/prompt-registry/:id` | Delete prompt |
| GET | `/api/admin/ai-analytics` | AI analytics (requests, top users, plan distribution) |

### M9: Feedback Management
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/admin/feedback` | List all feedback |
| GET | `/api/admin/feedback/:id` | Get feedback detail |
| PUT | `/api/admin/feedback/:id` | Update feedback (status, admin response) |

### M10: Testimonial Management
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/admin/testimonials` | List all testimonials |
| PUT | `/api/admin/testimonials/:id` | Update testimonial status (APPROVED/REJECTED) |

### M11: Survey Management
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/admin/surveys` | List all surveys |
| POST | `/api/admin/surveys` | Create survey |
| GET | `/api/admin/surveys/:id` | Get survey detail |
| PUT | `/api/admin/surveys/:id` | Update survey |
| DELETE | `/api/admin/surveys/:id` | Delete survey |

### M12: Campaign Management
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/admin/campaigns` | List all campaigns |
| POST | `/api/admin/campaigns` | Create campaign |
| GET | `/api/admin/campaigns/:id` | Get campaign detail |
| PUT | `/api/admin/campaigns/:id` | Update campaign |
| DELETE | `/api/admin/campaigns/:id` | Delete campaign |

### M13: Audit Center
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/admin/audit-logs` | Paginated audit logs with filters (userId, action, resource, date range, search) |
| GET | `/api/admin/audit-logs/:id` | Get single audit log |

### M14: System Health
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/admin/system-health` | DB status, Node version, env, memory, plans count |

### M15: Analytics
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/admin/analytics` | User growth, subscription growth, revenue trend, feedback trend, AI usage trend, campaign/survey/testimonial stats |

### M16: Social Analytics
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/admin/social-analytics` | Teams, members, feedback, testimonials, surveys, campaigns |

## Services

| Service | File | Purpose |
|---------|------|---------|
| DashboardService | `services/dashboard.service.ts` | Aggregate dashboard stats |
| AdminUserService | `services/admin-user.service.ts` | User CRUD + moderation |
| AdminAnalyticsService | `services/admin-analytics.service.ts` | AI + social analytics |

## Trust Center Rules

Admin CAN read:
- User metadata (email, username, name, status, joined date)
- Subscription status and plan
- AI usage counts and feature distribution
- Feedback and testimonial content (public by design)
- Survey and campaign metadata
- Audit logs

Admin CANNOT read:
- Task contents
- Goal details and milestones
- Financial records (transactions, accounts, holdings, debts)
- Travel details and itinerary
- Wishlist items
- AI conversation prompts and responses (user-specific)
- Private notes and settings
