# Backend Productivity Domain v1.0 — NEXAI OS

## Domain Overview

Productivity Domain mengelola Tasks, Projects, Goals, dan Milestones. Domain ini menjadi fondasi Workspace Dashboard, AI Planner, dan fitur produktivitas utama NEXAI.

---

## Entity Diagram

```
User (1) ──→ (N) Task
User (1) ──→ (N) TaskLabel
User (1) ──→ (N) Project
User (1) ──→ (N) Goal
Goal (1) ──→ (N) GoalMilestone

Task (N) ↔ (N) TaskLabel  (Many-to-Many)
Project (1) ──→ (N) Task  (One-to-Many, nullable)
```

---

## Business Rules

### Task
- Setiap Task dimiliki oleh satu User.
- Task opsional terhubung ke satu Project.
- Task dapat memiliki banyak Label (Many-to-Many).
- Status: TODO, IN_PROGRESS, REVIEW, DONE, CANCELLED.
- Priority: LOW, MEDIUM, HIGH, URGENT.

### TaskLabel
- Setiap Label dimiliki oleh satu User.
- Label digunakan untuk kategorisasi task.
- Satu label bisa dipakai banyak task, satu task bisa punya banyak label.

### Project
- Setiap Project dimiliki oleh satu User.
- Status: PLANNING, ACTIVE, ON_HOLD, COMPLETED, CANCELLED.
- Project selesai otomatis set completedAt.

### Goal
- Setiap Goal dimiliki oleh satu User.
- Status: ACTIVE, COMPLETED, CANCELLED, PAUSED.
- Category: FINANCE, CAREER, EDUCATION, TRAVEL, HEALTH, PROJECT, PERSONAL, OTHER.
- Jika status diubah ke COMPLETED, currentValue diset ke targetValue.

### GoalMilestone
- Setiap Milestone dimiliki oleh satu Goal.
- Order otomatis increment.
- Jika isCompleted=true, completedAt diisi otomatis.

### Ownership
- User hanya bisa melihat/mengubah/menghapus data miliknya sendiri.
- Task tidak boleh terhubung ke Project milik user lain.
- Milestone tidak boleh terhubung ke Goal milik user lain.

---

## API Documentation

Semua endpoint wajib **Auth Guard (Bearer JWT)**.

### Tasks

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | List tasks (filtered/paginated) |
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks/:id` | Get task detail |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

**Query Parameters (GET):**
| Parameter | Description |
|-----------|-------------|
| status | Filter by status |
| priority | Filter by priority |
| projectId | Filter by project |
| labelId | Filter by label |
| startDate/endDate | Date range filter |
| q | Search (title, description) |
| page/limit | Pagination |
| sortBy/sortOrder | Sorting |

**Payload (POST/PUT):**
```json
{
  "title": "Implementasi login",
  "description": "Buat halaman login",
  "status": "TODO",
  "priority": "HIGH",
  "dueDate": "2026-07-01T00:00:00Z",
  "projectId": "uuid-project",
  "labelIds": ["uuid-label1", "uuid-label2"]
}
```

### Task Labels

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks/labels` | List all labels |
| POST | `/api/tasks/labels` | Create label |
| PUT | `/api/tasks/labels/:id` | Update label |
| DELETE | `/api/tasks/labels/:id` | Delete label |

### Projects

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects` | List projects |
| POST | `/api/projects` | Create project |
| GET | `/api/projects/:id` | Get project detail |
| PUT | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project |
| GET | `/api/projects/:id/tasks` | Get project's tasks |

### Goals

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/goals` | List goals (with milestones) |
| POST | `/api/goals` | Create goal |
| GET | `/api/goals/:id` | Get goal detail |
| PUT | `/api/goals/:id` | Update goal |
| DELETE | `/api/goals/:id` | Delete goal |

### Goal Milestones

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/goals/:id/milestones` | List milestones for a goal |
| POST | `/api/goals/:id/milestones` | Create milestone |
| PUT | `/api/goals/milestones/:id?goalId=` | Update milestone |
| DELETE | `/api/goals/milestones/:id?goalId=` | Delete milestone |

### Productivity Summary

**GET** `/api/workspace/productivity-summary`

```json
{
  "totalTasks": 10,
  "completedTasks": 4,
  "pendingTasks": 5,
  "overdueTasks": 1,
  "activeProjects": 2,
  "completedProjects": 1,
  "activeGoals": 3,
  "completedGoals": 1,
  "completionRate": 40
}
```

---

## Repository Architecture

| Repository | Methods |
|------------|---------|
| TaskRepository | findWithFilters (pagination, search, filter by status/priority/project/label/date), findByIdAndUser, updateWithLabels |
| TaskLabelRepository | findAllByUserId, findByIdAndUser |
| ProjectRepository | findAllByUserId (with task count), findByIdAndUser |
| GoalRepository | findAllByUserId (with milestones), findByIdAndUser |
| GoalMilestoneRepository | findByGoalIdAndUser, findByIdAndGoal, findMaxOrder |

---

## Service Architecture

| Service | Key Methods |
|---------|-------------|
| TaskService | getAll (filtered), getById, create (with labels), update (with labels), delete |
| TaskLabelService | CRUD |
| ProjectService | CRUD, getTasksByProject |
| GoalService | CRUD (auto-set completedAt, currentValue) |
| GoalMilestoneService | getAllByGoal, create (auto-order), update (auto-completedAt), delete |
| ProductivitySummaryService | getSummary (aggregate counts + completion rate) |

---

## Validation Rules

| Schema | Key Validations |
|--------|----------------|
| TaskSchema | title required, status/priority enum, labelIds optional UUID[] |
| TaskLabelSchema | name required, color optional |
| ProjectSchema | name required, status enum |
| GoalSchema | title required, category enum, targetValue >= 0 |
| GoalMilestoneSchema | title required, order int >= 0 |

---

## Workspace Summary Rules

| Metric | Formula |
|--------|---------|
| totalTasks | COUNT(Task) |
| completedTasks | COUNT(Task WHERE status=DONE) |
| pendingTasks | COUNT(Task WHERE status=TODO or IN_PROGRESS) |
| overdueTasks | COUNT(Task WHERE dueDate < now AND status != DONE AND status != CANCELLED) |
| activeProjects | COUNT(Project WHERE status=ACTIVE or PLANNING) |
| completedProjects | COUNT(Project WHERE status=COMPLETED) |
| activeGoals | COUNT(Goal WHERE status=ACTIVE) |
| completedGoals | COUNT(Goal WHERE status=COMPLETED) |
| completionRate | (completedTasks / totalTasks) * 100 |

---

## File Structure

```
src/server/
  repositories/
    task.repository.ts
    task-label.repository.ts
    project.repository.ts
    goal.repository.ts
    goal-milestone.repository.ts
  services/
    task.service.ts
    task-label.service.ts
    project.service.ts
    goal.service.ts
    goal-milestone.service.ts
    productivity-summary.service.ts
  validators/
    productivity.validator.ts
src/app/api/
  tasks/
    route.ts (GET, POST)
    [id]/route.ts (GET, PUT, DELETE)
    labels/route.ts (GET, POST)
    labels/[id]/route.ts (PUT, DELETE)
  projects/
    route.ts (GET, POST)
    [id]/route.ts (GET, PUT, DELETE)
    [id]/tasks/route.ts (GET)
  goals/
    route.ts (GET, POST)
    [id]/route.ts (GET, PUT, DELETE)
    [id]/milestones/route.ts (GET, POST)
    milestones/[id]/route.ts (PUT, DELETE)
  workspace/
    productivity-summary/route.ts (GET)
```

---

## Future Integrations
- Task → Goal linking
- AI Task Breakdown generation
- AI Goal Roadmap generation
- Team collaboration (shared projects/tasks)
- Recurring tasks
- Task dependencies
