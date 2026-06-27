# Backend Finance Domain v1.0 — NEXAI OS

## Domain Overview

Finance Domain mengelola seluruh data keuangan pengguna: akun/sumber dana, transaksi, aset (holdings), dan utang/piutang. Domain ini menjadi fondasi untuk Travel, Wishlist, Goals, Dashboard, dan AI Advisor.

---

## Entity Diagram

```
User (1) ──→ (N) Account
Account (1) ──→ (N) Transaction
User (1) ──→ (N) Holding
User (1) ──→ (N) Debt
```

### Account → Transaction: One-to-Many
### Transaction.toAccountId: Self-reference untuk TRANSFER

---

## Business Rules

### Account Balance
- Balance **tidak boleh disimpan manual**.
- Balance dihitung dari transaksi (INCOME menambah, EXPENSE mengurangi).
- Cached balance digunakan untuk optimasi performa.
- Saat transaksi dibuat/dihapus, balance account diupdate via Prisma transaction.

### Transfer
- Transfer bersifat **atomic** — menggunakan Prisma `$transaction`.
- Account asal berkurang, account tujuan bertambah dalam satu transaksi DB.
- Jika transfer gagal, tidak ada saldo yang berubah sebagian.

### Ownership
- Seluruh data finance hanya bisa diakses oleh pemiliknya (userId dari JWT).

---

## API Documentation

Semua endpoint menggunakan prefix `/api/finance` dan **Auth Guard (Bearer JWT)**.

### Accounts

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/finance/accounts` | List semua accounts |
| POST | `/api/finance/accounts` | Buat account baru |
| GET | `/api/finance/accounts/:id` | Detail account |
| PUT | `/api/finance/accounts/:id` | Update account |
| DELETE | `/api/finance/accounts/:id` | Hapus account |

**Account Schema:**
```json
{
  "name": "Bank BCA",
  "type": "BANK",
  "balance": 0,
  "currency": "IDR",
  "color": "#6366f1",
  "icon": "wallet",
  "isArchived": false
}
```

**Type enum:** `CASH | BANK | EWALLET | INVESTMENT | CRYPTO | OTHER`

---

### Transactions

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/finance/transactions` | List transaksi (dengan filter) |
| POST | `/api/finance/transactions` | Buat transaksi baru |
| GET | `/api/finance/transactions/:id` | Detail transaksi |
| PUT | `/api/finance/transactions/:id` | Update transaksi |
| DELETE | `/api/finance/transactions/:id` | Hapus transaksi |

**Query Parameters (GET):**
| Parameter | Type | Description |
|-----------|------|-------------|
| accountId | string | Filter by account |
| type | string | INCOME / EXPENSE / TRANSFER |
| category | string | Filter by category |
| startDate | string | Start date (YYYY-MM-DD) |
| endDate | string | End date (YYYY-MM-DD) |
| q | string | Search (description, notes, category) |
| page | number | Page number (default: 1) |
| limit | number | Items per page (default: 10) |
| sortBy | string | Sort field (default: transactionDate) |
| sortOrder | asc/desc | Sort order (default: desc) |

**Transaction Schema:**
```json
{
  "accountId": "uuid-account",
  "type": "EXPENSE",
  "amount": 50000,
  "description": "Makan siang",
  "category": "Food",
  "transactionDate": "2026-06-23T10:00:00Z",
  "notes": "Di restoran A"
}
```

**Transfer:**
```json
{
  "accountId": "uuid-sumber",
  "toAccountId": "uuid-tujuan",
  "type": "TRANSFER",
  "amount": 100000,
  "description": "Transfer ke tabungan"
}
```

**Type enum:** `INCOME | EXPENSE | TRANSFER`

**Balance Effect:**
| Tipe | Account Asal | Account Tujuan |
|------|-------------|----------------|
| INCOME | +amount | - |
| EXPENSE | -amount | - |
| TRANSFER | -amount | +amount |

---

### Holdings

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/finance/holdings` | List semua holdings |
| POST | `/api/finance/holdings` | Buat holding baru |
| GET | `/api/finance/holdings/:id` | Detail holding |
| PUT | `/api/finance/holdings/:id` | Update holding |
| DELETE | `/api/finance/holdings/:id` | Hapus holding |

**Holding Schema:**
```json
{
  "name": "Emas Antam",
  "type": "GOLD",
  "quantity": 10,
  "averagePrice": 1000000,
  "currentPrice": 1100000,
  "notes": "Beli 2025"
}
```

**Type enum:** `GOLD | CRYPTO | STOCK | MUTUAL_FUND | PROPERTY | OTHER`

---

### Debts

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/finance/debts` | List semua debts |
| POST | `/api/finance/debts` | Buat debt baru |
| GET | `/api/finance/debts/:id` | Detail debt |
| PUT | `/api/finance/debts/:id` | Update debt |
| DELETE | `/api/finance/debts/:id` | Hapus debt |

**Debt Schema:**
```json
{
  "name": "Pinjaman BCA",
  "type": "DEBT",
  "amount": 10000000,
  "remainingAmount": 5000000,
  "dueDate": "2026-12-31",
  "status": "ACTIVE",
  "notes": "Pinjaman KPR"
}
```

**Type enum:** `DEBT | RECEIVABLE`
**Status enum:** `ACTIVE | PAID | OVERDUE`

---

### Financial Summary

**GET** `/api/finance/summary`

Response:
```json
{
  "totalBalance": 15000000,
  "totalIncome": 50000000,
  "totalExpense": 35000000,
  "netWorth": 80000000,
  "totalHoldings": 11000000,
  "totalDebt": 5000000,
  "totalReceivable": 2000000
}
```

---

### Dashboard Stats

**GET** `/api/finance/dashboard`

Response:
```json
{
  "monthlyIncome": 5000000,
  "monthlyExpense": 3500000,
  "monthlySavings": 1500000,
  "topCategories": [
    { "category": "Food", "total": 1500000 },
    { "category": "Transport", "total": 500000 }
  ],
  "recentTransactions": [],
  "accountDistribution": []
}
```

---

## Repository Architecture

| Repository | Extends | Methods |
|------------|---------|---------|
| AccountRepository | BaseRepository | findAllByUserId, findByIdAndUser, updateBalance |
| TransactionRepository | BaseRepository | findWithFilters (pagination, search, filter), findByIdAndUser |
| HoldingRepository | BaseRepository | findAllByUserId, findByIdAndUser |
| DebtRepository | BaseRepository | findAllByUserId, findByIdAndUser |

---

## Service Architecture

| Service | Key Methods |
|---------|-------------|
| AccountService | getAll, getById, create, update, delete |
| TransactionService | getAll (with filters), getById, create (atomic with balance), update, delete (atomic balance reversal) |
| HoldingService | getAll, getById, create, update, delete |
| DebtService | getAll, getById, create, update, delete |
| FinanceSummaryService | getSummary (aggregate calculations), getDashboard (monthly stats) |

---

## Validation Rules

| Schema | Key Validations |
|--------|----------------|
| AccountSchema | name required, type enum, balance >= 0 |
| AccountUpdateSchema | semua optional, partial update |
| TransactionSchema | accountId UUID, type enum, amount > 0, category required |
| TransactionUpdateSchema | semua optional |
| HoldingSchema | name required, type enum, quantity >= 0 |
| DebtSchema | name required, type enum, amount > 0, status enum |

---

## Summary Calculation Rules

| Metric | Formula |
|--------|---------|
| totalBalance | SUM(Account.balance) where isArchived = false |
| totalIncome | SUM(Transaction.amount) where type = INCOME |
| totalExpense | SUM(Transaction.amount) where type = EXPENSE |
| netWorth | totalBalance + totalHoldings + totalReceivable - totalDebt |
| totalHoldings | SUM(Holding.quantity * Holding.currentPrice) |
| totalDebt | SUM(Debt.remainingAmount) where type = DEBT |
| totalReceivable | SUM(Debt.remainingAmount) where type = RECEIVABLE |

---

## Dashboard Calculation Rules

| Metric | Formula |
|--------|---------|
| monthlyIncome | SUM(Transaction.amount) where type=INCOME AND month=current |
| monthlyExpense | SUM(Transaction.amount) where type=EXPENSE AND month=current |
| monthlySavings | monthlyIncome - monthlyExpense |
| topCategories | GROUP BY category, SUM(amount), ORDER BY DESC, LIMIT 5 |
| recentTransactions | FIND 5 latest by transactionDate DESC |
| accountDistribution | All accounts with id, name, balance, currency, color, icon, type |

---

## File Structure

```
src/server/
  repositories/
    account.repository.ts
    transaction.repository.ts
    holding.repository.ts
    debt.repository.ts
  services/
    account.service.ts
    transaction.service.ts
    holding.service.ts
    debt.service.ts
    finance-summary.service.ts
  validators/
    finance.validator.ts
src/app/api/finance/
  accounts/
    route.ts          (GET, POST)
    [id]/route.ts     (GET, PUT, DELETE)
  transactions/
    route.ts          (GET, POST)
    [id]/route.ts     (GET, PUT, DELETE)
  holdings/
    route.ts          (GET, POST)
    [id]/route.ts     (GET, PUT, DELETE)
  debts/
    route.ts          (GET, POST)
    [id]/route.ts     (GET, PUT, DELETE)
  summary/route.ts    (GET)
  dashboard/route.ts  (GET)
```

---

## Future Improvements
- Realtime price integration for holdings
- Recurring transactions
- Budget planning
- Financial goals tracking
- Export to CSV/PDF
- Category management (custom categories)
- Multi-currency support with exchange rates
