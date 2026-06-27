# Backend Collaboration & Social Domain v1.0 — NEXAI OS

## Domain Overview

Collaboration & Social Domain mengelola interaksi sosial antar pengguna (Team, TeamMember), umpan balik (Feedback), survei (Survey, SurveyQuestion, SurveyResponse), testimonial (Testimonial), dan kampanye (Campaign). Menyediakan fitur kolaborasi tim, pengumpulan feedback, dan engagement sosial dengan admin oversight.

---

## Entity Diagram

```
User (1) ──→ (N) Team              (as owner)
User (N) ──→ (N) Team              (via TeamMember)
User (1) ──→ (N) Feedback
User (1) ──→ (N) SurveyResponse
User (1) ──→ (1) Testimonial

Team (1) ──→ (N) TeamMember
Survey (1) ──→ (N) SurveyQuestion
Survey (1) ──→ (N) SurveyResponse
SurveyQuestion (N) ──→ (N) SurveyResponse
```

---

## Business Rules

### Team
- Setiap Team dimiliki oleh satu User (owner).
- Setiap Team memiliki inviteCode unik (8-char hex uppercase) untuk undangan.
- Owner otomatis menjadi TeamMember dengan role `OWNER`.
- Hanya OWNER yang dapat mengupdate/menghapus team.
- OWNER dan ADMIN dapat menambah/menghapus member.
- OWNER tidak dapat leave — harus transfer ownership terlebih dahulu.
- Role member: OWNER, ADMIN, MEMBER, VIEWER.

### TeamMember
- Unique constraint: `@@unique([teamId, userId])` — satu user per team sekali.
- Cascade delete saat Team atau User dihapus.

### Feedback
- Setiap Feedback dimiliki oleh satu User.
- Category: BUG, FEATURE_REQUEST, UI_UX, PERFORMANCE, GENERAL, OTHER.
- Status lifecycle: OPEN → UNDER_REVIEW → PLANNED → COMPLETED → REJECTED.
- Admin dapat memberikan `adminResponse` dan mengupdate status.
- User hanya dapat mengupdate feedback miliknya sendiri.

### Survey
- Tidak memiliki ownership — bersifat global (dibuat oleh admin).
- Memiliki banyak SurveyQuestion.
- isActive flag + optional startDate/endDate untuk periode aktif.
- Active survey: isActive = true AND (startDate <= now OR null) AND (endDate >= now OR null).

### SurveyQuestion
- Setiap Question dimiliki oleh satu Survey.
- Type: TEXT, TEXTAREA, RATING, BOOLEAN, MULTIPLE_CHOICE, SINGLE_CHOICE.
- Diurutkan berdasarkan `sortOrder`.
- Admin-only CRUD.

### SurveyResponse
- Unique constraint: `@@unique([surveyId, questionId, userId])` — satu jawaban per user per pertanyaan.
- Satu user hanya dapat respond satu kali per survey (all-at-once).
- Tidak dapat diupdate setelah disubmit.

### Testimonial
- Satu User maksimal satu Testimonial (1:1 via `userId` unique).
- Status lifecycle: PENDING → APPROVED | REJECTED | HIDDEN.
- Update oleh user akan mereset status ke PENDING (menunggu approval admin).
- Public endpoint hanya menampilkan testimonial dengan status APPROVED.

### Campaign
- Tidak memiliki ownership — bersifat global (dibuat oleh admin).
- Type: FEEDBACK, TESTIMONIAL, SURVEY, ANNOUNCEMENT.
- Target Audience: ALL_USERS, NEW_USERS, ACTIVE_USERS, PREMIUM_USERS.
- Active campaign: isActive = true + date range check (mirror survey logic).

### Admin Analytics
- Aggregate data dari seluruh entity Collaboration & Social.
- Endpoint khusus admin `/api/admin/social-analytics`.

---

## API Documentation

Semua endpoint wajib **Auth Guard (Bearer JWT)** kecuali `/api/testimonials/public` (public).

### Teams

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/teams` | List owned + joined teams | User |
| POST | `/api/teams` | Create team (auto-join as OWNER) | User |
| GET | `/api/teams/:id` | Get team detail (with members) | Member |
| PUT | `/api/teams/:id` | Update team (owner only) | Owner |
| DELETE | `/api/teams/:id` | Delete team (owner only) | Owner |
| POST | `/api/teams/join` | Join team via invite code | User |
| POST | `/api/teams/:id/leave` | Leave team | Member |
| POST | `/api/teams/:id/members` | Add member (owner/admin) | Owner/Admin |
| PUT | `/api/teams/:id/members/:memberId` | Update member role (owner only) | Owner |
| DELETE | `/api/teams/:id/members/:memberId` | Remove member (owner/admin) | Owner/Admin |

### Feedback

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/feedback` | List own feedback (admin: all) | User/Admin |
| POST | `/api/feedback` | Submit feedback | User |
| GET | `/api/feedback/:id` | Get feedback detail | User/Admin |
| PUT | `/api/feedback/:id` | Update feedback (own) or admin update (status/response) | User/Admin |
| DELETE | `/api/feedback/:id` | Delete own feedback | User |

### Surveys

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/surveys` | List all surveys | User |
| POST | `/api/surveys` | Create survey | Admin |
| GET | `/api/surveys/active` | List active surveys (by date range) | User |
| GET | `/api/surveys/:id` | Get survey detail (with questions) | User |
| PUT | `/api/surveys/:id` | Update survey | Admin |
| DELETE | `/api/surveys/:id` | Delete survey | Admin |
| GET | `/api/surveys/:id/questions` | List survey questions | User |
| POST | `/api/surveys/:id/questions` | Add question to survey | Admin |
| PUT | `/api/surveys/questions/:id?surveyId=` | Update question | Admin |
| DELETE | `/api/surveys/questions/:id?surveyId=` | Delete question | Admin |
| POST | `/api/surveys/:id/respond` | Submit survey response | User |

### Testimonials

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/testimonials` | Get own testimonial (admin: all) | User/Admin |
| POST | `/api/testimonials` | Create/submit testimonial | User |
| GET | `/api/testimonials/public` | List approved testimonials | Public |
| GET | `/api/testimonials/:id` | Get testimonial detail | User/Admin |
| PUT | `/api/testimonials/:id` | Update own testimonial or admin update status | User/Admin |
| DELETE | `/api/testimonials/:id` | Delete own testimonial | User |

### Campaigns

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/campaigns` | List all campaigns | User |
| POST | `/api/campaigns` | Create campaign | Admin |
| GET | `/api/campaigns/active` | List active campaigns | User |
| PUT | `/api/campaigns/:id` | Update campaign | Admin |
| DELETE | `/api/campaigns/:id` | Delete campaign | Admin |

### Admin Analytics

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/admin/social-analytics` | Social domain analytics | Admin |

---

## Team Join Flow

```
POST /api/teams/join
Payload: { inviteCode }

1. Validasi inviteCode — cari Team by inviteCode
2. Cek Team.isActive === true
3. Cek duplikasi membership (sudah member?)
4. Jika lolos: create TeamMember (role: MEMBER)
```

## Team Leave Flow

```
POST /api/teams/:id/leave

1. Validasi membership exists
2. Cek bukan owner (owner cannot leave)
3. Delete TeamMember record
```

## Survey Response Flow

```
POST /api/surveys/:id/respond
Payload: { answers: [{ questionId, answer }] }

1. Validasi Survey exists
2. Cek user belum pernah respond survey ini
3. Bulk insert SurveyResponse records (atomic via Promise.all)
4. Unique constraint mencegah duplikasi per questionId + userId
```

## Testimonial Public Flow

```
GET /api/testimonials/public

1. Query Testimonial WHERE status === 'APPROVED'
2. Include user profile (fullName, avatar, username)
3. Return sorted by createdAt desc
```

---

## Repository Architecture

| Repository | Methods |
|------------|---------|
| TeamRepository | findByOwnerId, findByInviteCode, findByIdWithMembers (includes user), generateInviteCode |
| TeamMemberRepository | findByTeamId, findByUserId, findMembership (unique combo), countByTeamId |
| FeedbackRepository | findByUserId, findByIdAndUser, findAllAdmin (includes user) |
| SurveyRepository | findAllWithQuestions, findActiveSurveys (date-aware), findByIdWithQuestions |
| SurveyQuestionRepository | findBySurveyId, findByIdAndSurvey, findMaxSortOrder |
| SurveyResponseRepository | findBySurveyAndUser, findBySurvey, hasUserResponded |
| TestimonialRepository | findByUserId (unique), findByIdAndUser, findAllPublic (approved only), findAllAdmin |
| CampaignRepository | findActive (date-aware) |

---

## Service Architecture

| Service | Key Methods |
|---------|-------------|
| TeamService | getAll (owned + joined, deduplicated), getById (with member access check), create (atomic with TeamMember), update, delete, join (invite code), leave, addMember, updateMember, removeMember |
| FeedbackService | getAll (user scoped), getAllAdmin (all feedbacks with user info), getById, getByIdAdmin, create, update, updateAdmin (status/response), delete |
| SurveyService | getAll (with questions), getActive (date filter), getById (with questions), create, update, delete, addQuestion (auto sortOrder), updateQuestion, deleteQuestion, respond (prevent duplicate) |
| TestimonialService | getMyTestimonial, getById, create (prevent duplicate per user), update (resets to PENDING), delete, getPublic (approved only), getAllAdmin, updateStatus |
| CampaignService | getAll, getActive (date filter), getById, create, update, delete |
| AdminAnalyticsService | getSocialAnalytics (aggregate: team counts, feedback by category/status, testimonial stats, survey completion rate, campaign counts) |

---

## Validation Rules

| Schema | Key Validations |
|--------|----------------|
| TeamSchema | name required (1-100 chars), description max 500 |
| TeamUpdateSchema | name, description, isActive optional |
| TeamJoinSchema | inviteCode required, min 1 char |
| TeamMemberUpdateSchema | role enum (ADMIN, MEMBER, VIEWER) |
| FeedbackSchema | category enum (6 values), title required max 200, message required max 2000 |
| FeedbackUpdateSchema | category/title/message optional |
| FeedbackAdminUpdateSchema | status enum (5 values), adminResponse max 2000 |
| SurveySchema | title required max 200, description max 1000, startDate/endDate datetime optional |
| SurveyUpdateSchema | title/description/isActive/startDate/endDate optional |
| SurveyQuestionSchema | question required max 500, type enum (6 values), sortOrder int min 0 |
| SurveyQuestionUpdateSchema | question/type/required/sortOrder optional |
| SurveyRespondSchema | answers array min 1 (questionId uuid, answer min 1) |
| TestimonialSchema | message required max 2000, rating int 1-5, socialLink max 500 |
| TestimonialUpdateSchema | message/rating/socialLink optional |
| TestimonialAdminUpdateSchema | status enum (4 values) |
| CampaignSchema | name required max 200, type enum (4 values), targetAudience enum (4 values), startDate/endDate datetime optional |
| CampaignUpdateSchema | name/type/isActive/startDate/endDate/targetAudience optional |

---

## File Structure

```
src/server/
  repositories/
    team.repository.ts
    team-member.repository.ts
    feedback.repository.ts
    survey.repository.ts
    survey-question.repository.ts
    survey-response.repository.ts
    testimonial.repository.ts
    campaign.repository.ts
  services/
    team.service.ts
    feedback.service.ts
    survey.service.ts
    testimonial.service.ts
    campaign.service.ts
    admin-analytics.service.ts
  validators/
    collaboration.validator.ts
src/app/api/
  teams/route.ts (GET, POST)
  teams/join/route.ts (POST)
  teams/[id]/route.ts (GET, PUT, DELETE)
  teams/[id]/leave/route.ts (POST)
  teams/[id]/members/route.ts (POST)
  teams/[id]/members/[memberId]/route.ts (PUT, DELETE)
  feedback/route.ts (GET, POST)
  feedback/[id]/route.ts (GET, PUT, DELETE)
  surveys/route.ts (GET, POST)
  surveys/active/route.ts (GET)
  surveys/[id]/route.ts (GET, PUT, DELETE)
  surveys/[id]/questions/route.ts (GET, POST)
  surveys/questions/[id]/route.ts (PUT, DELETE)
  surveys/[id]/respond/route.ts (POST)
  testimonials/route.ts (GET, POST)
  testimonials/public/route.ts (GET)
  testimonials/[id]/route.ts (GET, PUT, DELETE)
  campaigns/route.ts (GET, POST)
  campaigns/active/route.ts (GET)
  campaigns/[id]/route.ts (PUT, DELETE)
  admin/social-analytics/route.ts (GET)
```

---

## Auth Rules

| Role | Access |
|------|--------|
| **Public** | GET /api/testimonials/public only |
| **User (authenticated)** | Team CRUD (own), Feedback CRUD (own), Survey read + respond, Testimonial CRUD (own), Campaign read |
| **Admin** | All user-level + admin feedback management, survey CRUD, testimonial status management, campaign CRUD, social analytics |

Auth enforcement via `authGuard(req)` (JWT Bearer) + optional `adminGuard(user)` for admin-only endpoints.

---

## Future Integrations
- Team chat / messaging
- Team spending pools (finance integration)
- Public team profiles
- Campaign analytics dashboard
- Testimonial moderation queue UI
- Survey response analytics (per-question aggregation)
- Automated campaign targeting based on user behavior
