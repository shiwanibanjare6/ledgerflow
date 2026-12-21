# LedgerFlow

**Multi-tenant, double-entry accounting for small businesses.** One account can run the books for several organizations. Every transaction must balance before it is saved, mistakes are fixed with reversals instead of deletes, and each teammate gets a role that decides what they can see and change.

**Stack:** React · Node.js · Express · Prisma · PostgreSQL · JWT · Recharts

![LedgerFlow landing page](screenshots/landing.png)

**Try it:** on the login page, click **Try the demo account** to sign in as the Owner of a seeded "Demo Company". Seeded logins (password `12345678`): `owner@example.com`, `admin@example.com`, `analyst@example.com`, `viewer@example.com`, one per role.

---

## What it does

| | |
|---|---|
| **Double-entry ledger** | A transaction is a set of debit and credit entries. If debits and credits don't match (compared in paise, so floating-point rounding can't sneak through), the API rejects it. |
| **Atomic writes** | The transaction and all its entries are written inside one database transaction, so a failure never leaves half a transaction behind. |
| **Reversals, not deletes** | Reversing a transaction posts a new one with every debit and credit swapped, and marks the original as reversed. The history stays complete for auditing. |
| **Multi-tenant** | Every record belongs to an organization. Each request names its organization, and middleware checks that the user is a member of it before any data is read or written. |
| **Role-based access** | Owner, Admin, Analyst and Viewer roles, checked per route (for example, only Owners and Admins can post or reverse transactions). |
| **Secure sign-up** | Email OTP verification with hashed OTPs, a 3-attempt limit and a 24-hour lockout; JWTs in httpOnly cookies; passwords hashed with bcrypt. |
| **Team invites** | Owners and Admins invite teammates by email with a chosen role. |
| **Insights** | Dashboard with income vs expense, category breakdown, recent activity and account balances; per-account ledger with a running balance. |
| **CSV export** | Export every transaction in an organization (all pages) to a spreadsheet-ready CSV. |

---

## Screenshots

*Dashboard and transactions are shown with demo data.*

**Dashboard: income vs expense, category breakdown, balances**

![Dashboard](screenshots/dashboard.png)

**Transactions: status, reversals and CSV export**

![Transactions](screenshots/transactions.png)

**Login**

![Login](screenshots/login.png)

---

## How a request is checked

```text
Request ──> protect ──────> attachOrg ─────────> allowRoles(...) ──────────────> controller ──> service (Prisma)
            verifies the    reads the org from   checks the user is a member
            JWT cookie      the x-org-id header  of that org AND has one of
                                                 the allowed roles
```

Services always filter by `orgId`, so even a query that forgets a check can only see one organization's data.

## How a transaction is posted

```text
entries ──> sum debits and credits ──> equal? ── no ──> 400 "Transaction not balanced"
                                          │
                                         yes
                                          ▼
                     prisma.$transaction: create transaction + create all entries
                     (both succeed, or neither is saved)
```

---

## Data model

```text
User ──< Membership >── Organization ──< Account
                 (role)        │
                               └──< Transaction ──< Entry (account, DEBIT/CREDIT, amount)
                                        │
                                        └── reversedFrom → Transaction
```

---

## API

All routes except sign-up, login and accept-invite need the JWT cookie; organization routes also need an `x-org-id` header.

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/signup/init`, `POST /api/auth/signup/verify`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| Transactions | `POST /api/transactions`, `GET /api/transactions?page=1&limit=10` (limit capped at 100), `GET /api/transactions/:id`, `POST /api/transactions/:id/reverse` |
| Accounts | `POST /api/accounts`, `GET /api/accounts`, `GET /api/accounts/:id`, `PUT /api/accounts/:id` |
| Ledger | `GET /api/ledger/accounts/:accountId` |
| Team | `GET /api/users`, `POST /api/users/invite`, `POST /api/users/accept-invite` |
| Dashboard | `GET /api/dashboard` |

---

## Run it locally

**Backend**

```bash
cd backend
npm install
cp .env.example .env        # fill in DATABASE_URL, JWT secrets and email settings
npx prisma db push          # create the tables
npx prisma db seed          # optional demo data
npm run dev                 # http://localhost:5000
```

**Frontend**

```bash
cd frontend
npm install
echo "VITE_BACKEND_URL=http://localhost:5000/api" > .env.local
npm run dev                 # http://localhost:5173
```

## Deployment

| Part | Host | Settings |
|---|---|---|
| Database | Neon (free PostgreSQL) | Create tables and demo data once from your machine: `npx prisma db push` then `npx prisma db seed`, with `DATABASE_URL` pointing at Neon |
| Backend | Render web service | Root `backend`, build `npm install && npm run build`, start `npm start`, environment variables from `.env.example` with `NODE_ENV=production` and `FRONTEND_URL` set to the Vercel URL |
| Frontend | Vercel | Root `frontend`, framework Vite, `VITE_BACKEND_URL` = `https://<render-service>.onrender.com/api`; `vercel.json` sends every route to `index.html` |

Render's free tier blocks outbound SMTP, so in production emails go through Brevo's HTTPS API (`BREVO_API_KEY`, `EMAIL_FROM`); locally Gmail SMTP still works. Auth cookies are `Secure` and `SameSite=None` so they work between the Vercel and Render domains.

---

## Project structure

```text
backend/
  prisma/              schema, migrations, seed
  src/
    middleware/        protect (JWT), attachOrg (tenant), allowRoles (RBAC), errors
    modules/           auth, users, accounts, transactions, ledger, dashboard
                       (each: routes → controller → service)
    utils/             JWT, OTP, mailer
frontend/
  src/
    pages/             landing, login, signup, accept invite, dashboard shell
    components/        dashboard, transactions, accounts, ledger, team
    utils/format.js    ₹ formatting and CSV export
```

---


