# Phase 16 — Next.js App Router Architecture Refactor & Component Decomposition

## Objective

Refactor the entire frontend architecture into a scalable, maintainable, enterprise-grade structure while preserving **100% existing functionality**.

This phase focuses on architectural improvements only.

No feature behavior may change.

The application must produce the exact same output before and after refactoring.

---

# Primary Goals

1. Refactor the App Router directory structure using Next.js Route Groups.
2. Separate Marketing, User, and Admin modules into independent application domains.
3. Decompose oversized `page.tsx` files into reusable components.
4. Reduce coupling.
5. Improve readability.
6. Improve maintainability.
7. Improve scalability.
8. Standardize folder conventions across the project.
9. Prepare the project for future feature growth.

---

# Critical Rules

## DO NOT

* Do NOT change application behavior.
* Do NOT modify business logic.
* Do NOT modify Prisma.
* Do NOT modify database schema.
* Do NOT modify API contracts.
* Do NOT modify Zod validators.
* Do NOT modify backend architecture.
* Do NOT rename API endpoints.
* Do NOT change URL paths.
* Do NOT change authentication flow.
* Do NOT change permissions.
* Do NOT introduce breaking changes.
* Do NOT remove existing functionality.
* Do NOT delete pages.
* Do NOT build Docker.
* Do NOT execute Docker Compose.
* Do NOT run production builds.
* Do NOT modify GitHub Actions.

Only refactor frontend architecture and folder organization.

---

# Phase 1 — App Router Restructuring

Refactor `src/app` using Route Groups.

Current application should become:

```text
src/
└── app/
    ├── (marketing)/
    │   ├── page.tsx
    │   ├── about/
    │   ├── pricing/
    │   ├── docs/
    │   ├── download/
    │   └── contact/
    │
    ├── (user)/
    │   ├── dashboard/
    │   ├── finance/
    │   ├── accounts/
    │   ├── billing/
    │   ├── budgets/
    │   ├── savings/
    │   ├── goals/
    │   ├── investments/
    │   ├── debts/
    │   ├── receivables/
    │   ├── wallet/
    │   ├── reports/
    │   ├── profile/
    │   ├── settings/
    │   └── notifications/
    │
    ├── (admin)/
    │   ├── dashboard/
    │   ├── users/
    │   ├── roles/
    │   ├── permissions/
    │   ├── campaigns/
    │   ├── analytics/
    │   └── settings/
    │
    ├── api/
    └── layout.tsx
```

Use Route Groups only.

Do not change public URLs.

---

# Phase 2 — Component Decomposition

Large page files are prohibited.

Every feature should follow this architecture.

Example:

```text
billing/
│
├── page.tsx
├── BillingView.tsx
├── hooks/
├── services/
├── utils/
├── constants/
├── types/
└── components/
    ├── BillingHeader.tsx
    ├── BillingTable.tsx
    ├── BillingSummary.tsx
    ├── BillingFilters.tsx
    ├── BillingForm.tsx
    ├── BillingChart.tsx
    ├── BillingEmpty.tsx
    ├── BillingLoading.tsx
    └── BillingDialogs.tsx
```

---

# page.tsx Rules

Every `page.tsx` must become extremely small.

Example:

```tsx
import BillingView from "./BillingView";

export default function BillingPage() {
    return <BillingView />;
}
```

No business logic should remain inside `page.tsx`.

---

# View Layer

Create one View component per feature.

Examples:

```
FinanceView.tsx
AccountsView.tsx
BudgetView.tsx
WalletView.tsx
DashboardView.tsx
```

The View component becomes the feature entry point.

Responsibilities:

* compose UI
* manage local state
* orchestrate hooks
* call feature services

---

# Component Rules

Split every major UI element into independent components.

Examples:

Tables

Forms

Cards

Charts

Dialogs

Modals

Toolbars

Filters

Headers

Pagination

Statistics

Empty States

Loading States

Action Buttons

Side Panels

Tabs

Never leave 1000+ line JSX inside one file.

---

# Hooks

Move reusable logic into hooks.

Examples:

```
hooks/
    useBilling.ts
    useFinance.ts
    useDashboard.ts
    useWallet.ts
```

Hooks should contain:

* fetching
* pagination
* filters
* sorting
* mutations
* derived state

---

# Services

Feature-specific API calls should be isolated.

```
services/
    billing.service.ts
```

Components should never call fetch directly.

---

# Types

Create feature-local types.

```
types/
```

Avoid duplicated interfaces.

---

# Constants

Move all constants into:

```
constants/
```

Examples:

* table columns
* default filters
* default values
* menu items

---

# Utilities

Move helper functions into:

```
utils/
```

Avoid utility functions inside React components.

---

# Import Cleanup

Replace deep relative imports when possible.

Avoid:

```
../../../../components
```

Prefer project aliases.

---

# Component Quality

Each component should have a single responsibility.

Avoid giant components.

Keep component complexity low.

---

# Code Quality

Reduce:

* duplicated JSX
* duplicated hooks
* duplicated utility functions
* duplicated constants

Extract reusable UI whenever appropriate.

---

# Naming Convention

Use PascalCase.

Examples:

```
DashboardView.tsx
FinanceTable.tsx
AccountDialog.tsx
WalletCard.tsx
GoalProgress.tsx
```

Avoid generic names like:

```
Component.tsx
Data.tsx
Index.tsx
```

---

# Folder Consistency

Every feature should have a consistent internal architecture.

Do not create different folder structures between modules.

---

# Routing Compatibility

Maintain complete backward compatibility.

Existing URLs must continue working.

No route should break.

---

# Documentation

Generate documentation:

```
docs-frontend/
```

Create:

```
frontend-architecture-refactor-v1.md
```

Document:

* previous structure
* new structure
* Route Groups
* folder hierarchy
* decomposition strategy
* component responsibilities
* hooks created
* services extracted
* reusable components introduced
* architectural improvements
* remaining technical debt
* migration summary

---

# Completion Criteria

The phase is complete only when:

* All features are organized using Route Groups.
* Marketing, User, and Admin are fully separated.
* Every oversized `page.tsx` has been decomposed.
* Every `page.tsx` is a lightweight routing entry.
* Feature views are isolated.
* Components follow single responsibility.
* Hooks, services, constants, types, and utilities are properly organized.
* No business logic remains inside `page.tsx`.
* No functionality changes.
* No routing changes.
* No API changes.
* No Prisma changes.
* No database changes.
* No Docker build executed.
* No production build executed.
* Complete documentation has been generated.


# Phase 17 — Backend Clean Architecture Refactor (Express-Style Architecture on Next.js App Router)

## Objective

Refactor the backend architecture into an enterprise-grade layered architecture inspired by Express.js while fully preserving Next.js App Router.

This phase focuses on architecture only.

The application must behave exactly the same after refactoring.

Do NOT migrate to Express.

Do NOT replace Next.js Route Handlers.

Instead, reorganize the codebase into a familiar Express-style layered architecture.

---

# Critical Rules

## DO NOT

* Do NOT replace Next.js App Router.
* Do NOT introduce Express.
* Do NOT introduce NestJS.
* Do NOT modify Prisma schema.
* Do NOT modify database structure.
* Do NOT modify migrations.
* Do NOT modify authentication flow.
* Do NOT modify API contracts.
* Do NOT change API URLs.
* Do NOT change frontend behavior.
* Do NOT change business rules.
* Do NOT build Docker.
* Do NOT execute production build.
* Do NOT execute GitHub Actions.

Only refactor backend architecture.

---

# Architectural Goal

Current:

Route

↓

Business Logic

↓

Prisma

Target:

Route

↓

Controller

↓

Service

↓

Repository

↓

Prisma

---

# Desired Backend Structure

```text
src/

server/

├── controllers/
│
├── services/
│
├── repositories/
│
├── validators/
│
├── middlewares/
│
├── dto/
│
├── mappers/
│
├── lib/
│
├── constants/
│
├── types/
│
├── utils/
│
├── errors/
│
├── auth/
│
├── permissions/
│
├── database/
│
├── cache/
│
├── logger/
│
└── modules/
```

---

# Modules

Group backend by feature.

Example:

```text
modules/

auth/

accounts/

wallet/

transactions/

budgets/

goals/

debts/

reports/

notifications/

profile/

settings/
```

Each module contains:

```text
accounts/

AccountController.ts

AccountService.ts

AccountRepository.ts

AccountValidator.ts

AccountMapper.ts

AccountDTO.ts
```

---

# Route Handler

Route Handlers should become extremely small.

Example:

```ts
export async function POST(request: Request) {
    return AccountController.create(request);
}
```

No business logic.

No Prisma query.

No validation.

No transformation.

No permissions.

Route handlers only forward requests.

---

# Controller Layer

Responsibilities:

* Receive Request
* Parse Request
* Call Validator
* Call Service
* Return Response

Controllers must not communicate with Prisma.

---

# Service Layer

Contains:

Business Rules

Transactions

Permission checks

Workflow orchestration

Business calculations

No HTTP knowledge.

No Request objects.

---

# Repository Layer

Contains:

Prisma queries only.

No business logic.

Every Prisma operation must live here.

Examples:

findById()

findByEmail()

create()

update()

delete()

list()

---

# Validator Layer

Every request must have its own validator.

Examples:

CreateAccountValidator

UpdateAccountValidator

DeleteAccountValidator

TransferValidator

Never duplicate schemas.

---

# DTO Layer

Create request and response DTOs.

Examples:

CreateAccountDTO

UpdateProfileDTO

CreateTransactionDTO

RegisterDTO

LoginDTO

---

# Mapper Layer

Convert between:

Prisma

↓

Domain

↓

DTO

↓

API Response

Never expose Prisma objects directly.

---

# Middleware Layer

Move reusable middleware.

Examples:

Authentication

Authorization

Permission

Role

Rate Limiting

Audit Logging

Validation

---

# Error Layer

Centralize errors.

Examples:

BadRequestError

UnauthorizedError

ForbiddenError

NotFoundError

ConflictError

ValidationError

InternalServerError

Avoid throwing generic Error.

---

# Logger

Centralize logging.

Do not use scattered console.log.

Create structured logger.

---

# Database

Move Prisma Client initialization.

One singleton only.

---

# Constants

Move:

Roles

Permissions

Enum helpers

Application constants

Magic strings

Magic numbers

---

# Types

Create shared backend types.

Avoid duplicated interfaces.

---

# Utilities

Move reusable helper functions.

Examples:

Date

Currency

Number

UUID

Pagination

Formatting

---

# Dependency Direction

Allowed:

Route

↓

Controller

↓

Service

↓

Repository

↓

Prisma

Forbidden:

Repository → Controller

Validator → Repository

Controller → Prisma

Route → Prisma

Component → Prisma

---

# Naming Convention

PascalCase

Examples:

AccountController

WalletService

FinanceRepository

ProfileValidator

GoalMapper

NotificationDTO

---

# Documentation

Generate:

```text
docs-backend/
```

Create:

```text
backend-clean-architecture-refactor.md
```

Include:

* Previous architecture
* New architecture
* Folder hierarchy
* Layer responsibilities
* Module breakdown
* Controller responsibilities
* Service responsibilities
* Repository responsibilities
* Validation flow
* Request lifecycle
* Dependency diagram
* Technical debt removed
* Remaining improvements

---

# Completion Criteria

The phase is complete only when:

* Every API follows Route → Controller → Service → Repository.
* Prisma is accessed only from repositories.
* Business logic exists only in services.
* Route handlers are minimal.
* Validation is centralized.
* DTOs are implemented.
* Mappers are implemented.
* Error handling is centralized.
* Logging is centralized.
* No duplicated validators.
* No duplicated Prisma queries.
* No duplicated business logic.
* No API behavior changes.
* No frontend changes.
* No database changes.
* No Prisma schema changes.
* No Docker build executed.
* No production build executed.
* Documentation has been generated.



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
