# Additional Backend Requirement — Domain Separation (User, Admin, Shared)

## Backend Domain Separation

Refactor the backend so that every business module clearly belongs to one of the following domains:

* Shared
* User
* Admin

The ownership of every module must be obvious from its folder location.

---

# Target Backend Structure

```text
src/

server/

├── shared/
│   ├── auth/
│   ├── cache/
│   ├── constants/
│   ├── database/
│   ├── dto/
│   ├── errors/
│   ├── lib/
│   ├── logger/
│   ├── middlewares/
│   ├── permissions/
│   ├── types/
│   ├── utils/
│   └── validators/
│
├── user/
│   ├── accounts/
│   ├── wallet/
│   ├── finance/
│   ├── budgets/
│   ├── goals/
│   ├── investments/
│   ├── debts/
│   ├── reports/
│   ├── profile/
│   ├── notifications/
│   └── settings/
│
└── admin/
    ├── dashboard/
    ├── users/
    ├── roles/
    ├── permissions/
    ├── campaigns/
    ├── analytics/
    ├── audit/
    ├── settings/
    └── system/
```

---

# Feature Module Structure

Every feature must have the exact same internal architecture.

Example:

```text
wallet/

WalletController.ts

WalletValidator.ts

WalletUseCase.ts

WalletService.ts

WalletRepository.ts

WalletMapper.ts

WalletDTO.ts
```

Example:

```text
admin/users/

AdminUserController.ts

AdminUserValidator.ts

AdminUserUseCase.ts

AdminUserService.ts

AdminUserRepository.ts

AdminUserMapper.ts

AdminUserDTO.ts
```

Every module must follow the same convention.

---

# Shared Layer

Shared is infrastructure only.

Allowed:

* Authentication
* Authorization
* Database
* Prisma
* Logger
* Error Handling
* Constants
* Utilities
* Common Types
* Shared Validators
* Shared DTO
* Middleware
* Cache

Forbidden:

* Wallet business logic
* Finance business logic
* Campaign business logic
* Report business logic
* User business logic
* Admin business logic

Business logic must never exist inside Shared.

---

# Module Isolation Rules

Allowed:

User Module

↓

Shared

Allowed:

Admin Module

↓

Shared

Forbidden:

User Module

↓

Admin Module

Forbidden:

Admin Module

↓

User Module

If communication is required, it must happen through Shared abstractions rather than direct imports.

---

# API Ownership

Every endpoint must have a clear owner.

Examples:

User API

* Accounts
* Wallet
* Finance
* Budgets
* Goals
* Investments
* Debts
* Reports
* Profile

Admin API

* User Management
* Role Management
* Permission Management
* Analytics
* Campaign Management
* Audit
* System Configuration

Shared API

* Authentication
* Health Check
* Upload
* Notification Infrastructure

No endpoint should have ambiguous ownership.

---

# Naming Convention

Admin classes:

AdminUserController

AdminDashboardService

AdminAnalyticsRepository

AdminCampaignUseCase

User classes:

WalletController

FinanceService

BudgetRepository

GoalUseCase

Avoid generic names that hide ownership.

---

# Authorization

Authorization must be centralized.

Admin modules must enforce admin permissions.

User modules must enforce user permissions.

Avoid scattered role checks throughout services.

---

# Documentation

Generate:

docs-backend/backend-domain-separation.md

Document:

* Shared architecture
* User architecture
* Admin architecture
* Folder hierarchy
* Dependency rules
* Module ownership
* API ownership
* Authorization flow
* Technical debt removed

---

# Completion Criteria

This phase is complete only when:

* User backend is fully isolated.
* Admin backend is fully isolated.
* Shared contains infrastructure only.
* No business logic exists inside Shared.
* Every module has clear ownership.
* Cross-imports between User and Admin business modules are eliminated.
* Every feature follows the same architecture.
* No API behavior changes.
* No API contract changes.
* No Prisma changes.
* No database changes.
* No Docker build executed.
* No production build executed.
* Documentation has been generated.
