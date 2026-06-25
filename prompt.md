# Phase 15 — Frontend ↔ Backend Contract Integrity Audit & CRUD Stabilization

## Objective

This phase is **NOT** about fixing only the currently visible errors.

The objective is to perform a **complete contract integrity audit** across the entire application and eliminate every frontend ↔ backend mismatch that can cause runtime errors, Zod validation failures, invalid payloads, inconsistent CRUD behavior, or production instability.

All CRUD operations throughout the application must work correctly using the existing Prisma schema and database.

---

# Critical Rules

## DO NOT

* Do NOT modify Prisma schema.
* Do NOT modify database structure.
* Do NOT create new migrations.
* Do NOT change database relationships.
* Do NOT reset the database.
* Do NOT introduce mock data.
* Do NOT introduce fake payloads.
* Do NOT bypass validation.
* Do NOT disable Zod validation.
* Do NOT skip validation just to make requests pass.
* Do NOT build Docker images.
* Do NOT run Docker locally.
* Do NOT execute production builds.
* Do NOT modify GitHub Actions workflow.

Build and deployment are handled separately through GitHub Actions and GHCR.

---

# Primary Mission

Perform a complete audit of every CRUD module inside the application.

For every feature:

Frontend
↓
API Client
↓
Route Handler
↓
Validator (Zod)
↓
Service
↓
Repository
↓
Prisma
↓
Database

must represent one consistent contract.

---

# Audit Scope

Audit ALL modules.

Including but not limited to:

* Authentication
* Dashboard
* Accounts
* Wallet
* Finance
* Categories
* Transactions
* Savings
* Debt
* Receivables
* Goals
* Investments
* Budgets
* Reports
* Activities
* Calendar
* Team
* Profile
* Settings
* Notifications
* Admin
* Any remaining CRUD endpoint

Do NOT stop after fixing only the pages that currently throw errors.

---

# Contract Audit

For every API endpoint verify:

## Request Payload

Compare

Frontend payload

against

Zod validator

Field by field.

Verify:

* field names
* optional fields
* nullable fields
* required fields
* string
* number
* boolean
* decimal
* bigint
* enum
* UUID
* datetime
* arrays
* nested objects

No mismatch is allowed.

---

## Response Payload

Compare

Service output

against

Frontend expectation.

Remove every inconsistency.

---

# UUID Audit

Every field validated as UUID must originate from an actual UUID column.

Reject any place where frontend sends:

* integer
* empty string
* slug
* undefined
* null (when UUID required)

Trace UUID from:

Database

↓

Prisma

↓

Repository

↓

Service

↓

Route

↓

Frontend

Fix the entire flow.

---

# Enum Audit

All enums must originate from a single source of truth.

There must NOT exist duplicated enum definitions between:

* frontend
* validators
* services
* Prisma

Examples:

Account Type

Transaction Type

Debt Type

Goal Status

Investment Type

Notification Type

etc.

If duplicate enums exist,
replace them with shared definitions.

---

# Zod Validation Audit

Audit every validator.

Remove all mismatches between:

Frontend

↓

Validator

↓

Prisma

Every validator should accurately represent the underlying model.

Never weaken validation.

Correct the payload instead.

---

# CRUD Verification

Verify every operation.

Create

Read

Update

Delete

Every CRUD path must be executable without:

* ZodError
* invalid enum
* invalid UUID
* invalid datetime
* undefined payload
* missing required fields
* type mismatch

---

# Authentication Audit

Verify:

Login

Register

Refresh Token

JWT

Session

Authorization

Permissions

Role Guards

Profile loading

Ensure no background authentication request continuously produces 401 responses unless expected.

---

# Source of Truth

Database remains the only source of truth.

Frontend must never invent:

* IDs
* enums
* timestamps
* defaults

Everything must originate from backend contracts.

---

# Logging

Improve server logs.

When validation fails, log:

Endpoint

Incoming payload

Validation result

Expected schema

Received schema

Reason for rejection

without exposing secrets.

---

# Deliverables

Create documentation inside:

docs-backend/

Generate:

phase-15-contract-audit.md

Include:

* audited modules
* endpoints checked
* payload mismatches found
* UUID issues
* enum issues
* validator issues
* CRUD issues
* fixes performed
* architectural improvements
* remaining issues (if any)
* final completion summary

---

# Completion Criteria

This phase is complete only when:

* All CRUD operations use consistent contracts.
* No frontend/backend payload mismatch exists.
* No duplicate enum definitions remain.
* UUID flow is fully consistent.
* Zod validation passes with correct payloads.
* CRUD works without validation errors.
* Database remains unchanged.
* Prisma schema remains unchanged.
* Documentation is complete.
* No Docker build is executed.
* No production build is executed.
* GitHub Actions workflow is untouched.

Focus on producing a stable, production-ready contract layer across the entire application instead of fixing isolated runtime errors.
