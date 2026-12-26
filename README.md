# jobmarket-platform — Live MCQ Bangladesh

[![NestJS](https://img.shields.io/badge/Backend-NestJS%2011-E0234E?logo=nestjs&logoColor=white)](https://nestjs.com/)
[![Next.js](https://img.shields.io/badge/Client-Next.js%2015-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![Vite](https://img.shields.io/badge/Admin-React%2019%20%2B%20Vite-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Prisma](https://img.shields.io/badge/ORM-Prisma%206-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL%2016-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript%20Strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

A full-stack **Turborepo monorepo** for Bangladesh's job & competitive exam preparation ecosystem (**BCS, Bank Recruitment, Primary Teacher, NTRCA, 9th–20th Grade Govt Jobs, Bar Council, BJS, Railway, and University Admission**)...

---

## Screenshots

### Student Portal — Quick Demo Login (Bilingual EN / বাংলা)
![Client Login with Demo Accounts](docs/screenshots/client-login.png)

### Admin Command Center — Role-Based Staff Login
![Admin Command Center Login](docs/screenshots/admin-login.png)

### Student Registration
![Client Registration Page](docs/screenshots/client-register.png)

### Subscriptions & Payment Gateways (bKash / Nagad / SSLCommerz)
![Pricing and Subscriptions Page](docs/screenshots/client-pricing.png)

---

## Architecture Overview

```text
jobmarket-platform/
├── backend-nestjs/          # NestJS 11 API + Prisma 6 + PostgreSQL + JWT Rotation + RBAC
│                            # http://localhost:5000/api/v1  |  Swagger: /api/docs
├── client-site/             # Next.js 15 (App Router) + Framer Motion + Tailwind + Recharts
│                            # http://localhost:3000
├── admin-dashboard/         # React 19 + Vite + TypeScript + Tailwind v4 + Recharts
│                            # http://localhost:5173
├── packages/
│   └── shared-types/        # Shared TypeScript enums, roles, exam groups & DEMO_ACCOUNTS
├── docs/screenshots/        # Application preview screenshots
├── docker-compose.yml       # PostgreSQL 16 & Redis 7 services
└── turbo.json               # Turborepo pipeline configuration
```

### Core Platform Features
- **Live Examinations & Model Tests**: Daily, weekly, monthly, subject-wise, and grand model tests with server-side scoring, negative marking, randomized options/questions, and real-time leaderboards.
- **2017–2026 Previous Question Archive**: Structured archive papers with repeated-question tracking and appearance counts across BCS, Bank, Primary, and NTRCA.
- **Hierarchical Question Bank**: `Category → Subcategory → Subject → Topic → Chapter → MCQ` with versioning, bilingual English/Bangla stems & explanations, verification workflow, and issue reporting.
- **Verified Digital Attendance Cards**: Tamper-evident exam attendance verification by code (`/verify/[code]`).
- **AI Learning Tutor**: Explanations, hints, study plans, summaries, flashcards, and performance analysis.
- **Enterprise RBAC & Auth**: Access/refresh token rotation with family revocation, account lockout, audit logging, and granular resource/action permissions.
- **Subscriptions & Payments**: Plan management with coupon support (`LIVE2026`) and gateway records for **bKash, Nagad, SSLCommerz**, and manual verification.
- **One-Click Demo Accounts**: Shared `DEMO_ACCOUNTS` registry powering instant login across all 5 staff roles and 5 student profiles in both frontends.

---

## Demo Accounts (Seeded)

Both the **Student Portal** (`/login`) and **Admin Command Center** (`/login`) include one-click demo login cards, password visibility toggles, and copy-credentials helpers.

### Staff & Admin Profiles — Password: `Admin@123456!`

| Role | Name | Email | Code |
| :--- | :--- | :--- | :--- |
| `SUPER_ADMIN` | Rafiqul Islam | `admin@livemcq.bd` | `LM-ADM-0001` |
| `QUESTION_EDITOR` | Nusrat Jahan | `editor@livemcq.bd` | `LM-EDT-0002` |
| `QUESTION_VERIFIER` | Dr. Mahmudul Hasan | `verifier@livemcq.bd` | `LM-VER-0003` |
| `EXAM_MANAGER` | Kamrul Ahmed | `exammanager@livemcq.bd` | `LM-EXM-0004` |
| `MODERATOR` | Farhana Akter | `moderator@livemcq.bd` | `LM-MOD-0005` |

### Student Profiles — Password: `Student@123456!`

| Target Exam | Name | Email | Code |
| :--- | :--- | :--- | :--- |
| 47th BCS Preliminary | Tanvir Hossain | `student@livemcq.bd` | `LM-2026-1001` |
| Bangladesh Bank AD | Sadia Afrin | `sadia@livemcq.bd` | `LM-2026-1002` |
| 47th BCS Preliminary | Ariful Islam | `arif@livemcq.bd` | `LM-2026-1003` |
| Primary Assistant Teacher | Mehedi Hasan | `mehedi@livemcq.bd` | `LM-2026-1004` |
| 18th NTRCA | Taslima Nasrin | `taslima@livemcq.bd` | `LM-2026-1005` |

---

## Quick Start

### Prerequisites
- Node.js `>=20.x` & npm `>=10.x`
- Docker Desktop (for local PostgreSQL 16 & Redis 7)

### Setup & Run

```bash
# 1. Start PostgreSQL & Redis
docker compose up -d

# 2. Install all workspace dependencies
npm install

# 3. Copy environment file and configure if needed
cp backend-nestjs/.env.example backend-nestjs/.env

# 4. Generate Prisma client, push schema & seed demo data
npm run db:generate
npx prisma db push --schema=backend-nestjs/prisma/schema.prisma
npm run db:seed

# 5. Start all three applications concurrently
npm run dev
```

### Service URLs

| App | URL |
| :--- | :--- |
| Student Portal (`client-site`) | `http://localhost:3000` |
| Admin Command Center (`admin-dashboard`) | `http://localhost:5173` |
| Backend API (`backend-nestjs`) | `http://localhost:5000/api/v1` |
| Swagger API Docs | `http://localhost:5000/api/docs` |

---

## Turborepo Commands

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start backend, client site, and admin dashboard concurrently |
| `npm run dev:backend` | Start only `backend-nestjs` in watch mode |
| `npm run dev:client` | Start only `client-site` (Next.js) |
| `npm run dev:admin` | Start only `admin-dashboard` (Vite) |
| `npm run build` | Build all workspaces (`shared-types` → apps) |
| `npm run typecheck` | Strict TypeScript check across all workspaces |
| `npm run lint` | Run linters across all workspaces |
| `npm run test` | Run backend unit tests |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:migrate` | Run Prisma dev migrations |
| `npm run db:seed` | Seed roles, permissions, categories, exams, and demo accounts |

---

## Backend API Modules

`auth` · `users` · `roles` · `permissions` · `organizations` · `notifications` · `files` · `audit-logs` · `taxonomy` · `questions` · `archive` · `exams` · `attendance` · `practice` · `leaderboard` · `analytics` · `payments` · `cms` · `ai` · `health`

---

## License

Private / Proprietary — © 2026 Live MCQ Bangladesh (`jobmarket-platform`)....
