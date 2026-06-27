# NEXAI API Endpoint Blueprint v1.0

This document plans the complete REST API interface for NEXAI OS fullstack. All responses follow the success/error standard.

---

## Response Formats

### Standard Success Response (200, 201)
```json
{
  "success": true,
  "message": "Action completed successfully",
  "data": {},
  "meta": {}
}
```

### Standard Error Response (400, 401, 403, 404, 409, 500)
```json
{
  "success": false,
  "message": "Error description",
  "error": {}
}
```

---

## 1. Authentication & Security
- All routes prefixed by `/api/auth`

| Method | Endpoint | Access | Body | Description |
|---|---|---|---|---|
| `POST` | `/api/auth/register` | Public | `Email, Password, Username, Name` | Registers a new user |
| `POST` | `/api/auth/login` | Public | `UsernameOrEmail, Password` | Logs in, sets HTTPOnly cookie containing session / returns JWT token |
| `POST` | `/api/auth/refresh` | Public | `RefreshToken` | Refreshes access token |
| `POST` | `/api/auth/logout` | User | None | Invalidates current user session |
| `POST` | `/api/auth/unlock` | User | `PIN` or `WebAuthnChallenge` | Unlocks screen session |
| `POST` | `/api/auth/recovery` | Public | `Email` | Initiates password recovery process |

---

## 2. Profile & Settings
- All routes prefixed by `/api/profile` or `/api/settings`

| Method | Endpoint | Access | Body | Description |
|---|---|---|---|---|
| `GET` | `/api/profile` | User | None | Retrieves user bio, plan details, avatar, join statistics |
| `PUT` | `/api/profile` | User | `Name, Bio, AvatarURL` | Updates user details |
| `GET` | `/api/profile/devices` | User | None | Retrieves registered trusted devices |
| `DELETE` | `/api/profile/devices/:id` | User | None | Revokes a trusted device and invalidates its sessions |
| `GET` | `/api/settings` | User | None | Retrieves application settings (flags, theme preferences) |
| `PUT` | `/api/settings` | User | `Theme, Language, Flags` | Saves app preferences |

---

## 3. Productivity Module (Tasks & Projects)
- Prefix: `/api/tasks` and `/api/projects`

| Method | Endpoint | Access | Body | Description |
|---|---|---|---|---|
| `GET` | `/api/tasks` | User | Query: `q, status, priority, projectId` | Lists user tasks with optional pagination/filter |
| `POST` | `/api/tasks` | User | `Title, Description, DueDate, Priority, Status, ProjectId, Labels` | Creates a task |
| `GET` | `/api/tasks/:id` | User | None | Gets task details |
| `PUT` | `/api/tasks/:id` | User | `Partial<Task>` | Updates task attributes/status |
| `DELETE` | `/api/tasks/:id` | User | None | Deletes a task |
| `GET` | `/api/projects` | User | Query: `status` | Lists all active projects |
| `POST` | `/api/projects` | User | `Title, Description, Status, Color` | Creates a new project |
| `PUT` | `/api/projects/:id` | User | `Partial<Project>` | Updates project metadata or status |
| `DELETE` | `/api/projects/:id` | User | None | Deletes a project |

---

## 4. Goals Module
- Prefix: `/api/goals`

| Method | Endpoint | Access | Body | Description |
|---|---|---|---|---|
| `GET` | `/api/goals` | User | None | Lists user goals with their milestone stats |
| `POST` | `/api/goals` | User | `Name, TargetAmount, CurrentAmount, Deadline, Category, Notes, SyncType, SyncId` | Creates a goal |
| `GET` | `/api/goals/:id` | User | None | Gets single goal details and its milestones |
| `PUT` | `/api/goals/:id` | User | `Partial<Goal>` | Updates goal progress/milestone |
| `DELETE` | `/api/goals/:id` | User | None | Deletes goal and associated milestones |
| `POST` | `/api/goals/:id/milestones` | User | `Title, Completed` | Adds milestone to goal |
| `PUT` | `/api/goals/milestones/:mid` | User | `Completed` | Toggles milestone completion state |
| `GET` | `/api/goals/share/:id` | Public | None | Accesses a publicly shared Goal card |

---

## 5. Travel Module (Trips)
- Prefix: `/api/travel`

| Method | Endpoint | Access | Body | Description |
|---|---|---|---|---|
| `GET` | `/api/travel` | User | None | Retrieves all active and completed travel planning trips |
| `POST` | `/api/travel` | User | `Name, Budget, StartDate, EndDate, Destination, GoalId` | Starts a new trip |
| `PUT` | `/api/travel/:id` | User | `Partial<Trip>` | Updates trip status or details |
| `DELETE` | `/api/travel/:id` | User | None | Removes trip |
| `POST` | `/api/travel/:id/checklist` | User | `Name, Category, EstimatedCost` | Adds checklist item to trip |
| `PUT` | `/api/travel/checklist/:cid` | User | `Status, Notes` | Updates checklist item status |
| `POST` | `/api/travel/:id/research` | User | `Category, Vendor, Price, Notes` | Adds price research item |
| `POST` | `/api/travel/:id/agenda` | User | `Day, StartTime, EndTime, Activity` | Adds activity agenda |
| `GET` | `/api/travel/share/:id` | Public | None | Accesses a shared travel plan |

---

## 6. Wishlist Module
- Prefix: `/api/wishlist`

| Method | Endpoint | Access | Body | Description |
|---|---|---|---|---|
| `GET` | `/api/wishlist` | User | None | Lists all user wishlist items |
| `POST` | `/api/wishlist` | User | `Name, Category, EstimatedPrice, CurrentPrice, Notes` | Creates wishlist item |
| `PUT` | `/api/wishlist/:id` | User | `Partial<WishlistItem>` | Edits wishlist item details or marks as purchased |
| `DELETE` | `/api/wishlist/:id` | User | None | Deletes wishlist item |

---

## 7. Finance Module
- Prefix: `/api/finance`

| Method | Endpoint | Access | Body | Description |
|---|---|---|---|---|
| `GET` | `/api/finance/accounts` | User | None | Lists all liquid asset accounts |
| `POST` | `/api/finance/accounts` | User | `Name, Type, Balance, Institution, Color` | Creates financial account |
| `GET` | `/api/finance/transactions` | User | Query: `accountId, type, category` | Retrieves ledger logs |
| `POST` | `/api/finance/transactions` | User | `AccountId, Title, Amount, Type, Category, Date` | Adds a ledger entry |
| `GET` | `/api/finance/holdings` | User | None | Gets crypto/stock holdings |
| `POST` | `/api/finance/holdings` | User | `Symbol, Name, AssetType, Quantity, BuyPrice` | Adds a security holding |
| `GET` | `/api/finance/debts` | User | None | Lists active debts/liabilities |
| `POST` | `/api/finance/debts` | User | `Type, Name, Amount, DueDate, AccountId` | Creates a debt ledger |

---

## 8. Feedback & Testimonials (Social Proof)
- Prefix: `/api/feedback` and `/api/testimonials`

| Method | Endpoint | Access | Body | Description |
|---|---|---|---|---|
| `GET` | `/api/feedback/campaigns` | User | None | Retrieves currently active user feedback campaigns |
| `POST` | `/api/feedback/submit` | User | `CampaignId, Answers: []` | Submits survey feedback answers |
| `POST` | `/api/testimonials` | User | `Title, Content, Rating, Category, Preferences` | Creates/resubmits user testimonial |
| `GET` | `/api/testimonials/public` | Public | None | Lists published testimonials for the landing wall |

---

## 9. Campaign Management (Engagement)
- Prefix: `/api/campaigns`

| Method | Endpoint | Access | Body | Description |
|---|---|---|---|---|
| `GET` | `/api/campaigns/active` | User | None | Gets eligible engagement popups or banner campaigns |
| `POST` | `/api/campaigns/dismiss` | User | `CampaignId, Status` | Logs user interaction (REMIND_LATER/DISMISSED) |
| `POST` | `/api/campaigns/analytics` | User | `CampaignId, Action` | Increments views/sent/clicked stats |

---

## 10. System Admin Console
- Prefix: `/api/admin`
- Security: Requires user to have `role === 'ADMIN'`

| Method | Endpoint | Access | Body | Description |
|---|---|---|---|---|
| `GET` | `/api/admin/users` | Admin | Query: `page, plan, status` | Lists all users in Directory |
| `PUT` | `/api/admin/users/:id/plan` | Admin | `Plan, Status, ExpiredAt` | Updates user subscription plan details |
| `GET` | `/api/admin/flags` | Admin | None | Gets global feature flags |
| `PUT` | `/api/admin/flags` | Admin | `Partial<ModuleFlags>` | Updates system feature status toggles |
| `GET` | `/api/admin/feedback/submissions` | Admin | None | Views all user survey submissions |
| `GET` | `/api/admin/testimonials/pending` | Admin | None | Lists submitted testimonials for moderation |
| `PUT` | `/api/admin/testimonials/:id/status` | Admin | `Status, ModerationNote, Featured` | Approves/rejects/features a testimonial |
| `GET` | `/api/admin/audit-logs` | Admin | None | Retrieves administrative audit trail logs |

---

## 11. AI Services
- Prefix: `/api/ai`

| Method | Endpoint | Access | Body | Description |
|---|---|---|---|---|
| `POST` | `/api/ai/task-breakdown` | User | `TaskId, Context` | Requests Gemini to break down task to subtasks |
| `POST` | `/api/ai/goal-roadmap` | User | `GoalId` | Generates achieves milestones for Goal |
| `POST` | `/api/ai/travel-planner` | User | `TripId, Interests` | Generates travel research proposals |
| `POST` | `/api/ai/consent` | User | `Consents` | Updates privacy permissions for AI processing |
