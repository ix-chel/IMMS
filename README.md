# TBB App — Toya Bumi Bersih

> **A full-stack water-treatment facility maintenance management system** built with **Laravel 12**, **React 19**, **Inertia.js**, and **TailwindCSS 4**.

---

## Table of Contents

- [Overview](#overview)
- [Visual User Guide](USER_GUIDE.md)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [User Roles & Permissions](#user-roles--permissions)
- [Database Schema](#database-schema)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [Available Scripts](#available-scripts)
- [Testing](#testing)
- [CI/CD](#cicd)
- [Deployment](#deployment)
- [Project Structure](#project-structure)
- [Contributing](#contributing)

---

## Overview

**TBB App** (Toya Bumi Bersih) helps water treatment teams coordinate filter maintenance across client locations. Administrators manage companies, branches, inventory, QR codes, and technician assignments. Technicians update their assigned work, and clients can open their branch details and follow up on service through feedback.

The [visual user guide (Bahasa Indonesia)](USER_GUIDE.md) follows a browser simulation for all four roles, from creating and assigning a visit to finishing and deleting it. It also covers branch QR access, inventory, and the client feedback workflow.

The mobile companion experience for technicians is located in the `tbb-mobile/` directory (React Native).

---

## Features

| Module | Capabilities |
|---|---|
| **Authentication** | Email/password login, password reset, email verification, role-based session management |
| **Role & Permission Management** | Granular permissions via Spatie Laravel-Permission (super-admin, admin, technician, client) |
| **Company Management** | CRUD for client companies; link companies to users |
| **Store Management** | CRUD for store/location records; contact fields; linked to companies |
| **QR Code — Filter QR** | Generate, download, and print QR codes for filter assets; scan QR to log maintenance; request revision workflow |
| **QR Code — Store QR** | Per-store QR code generation and management |
| **QR Scan History** | Audit trail of every QR code scan event |
| **Maintenance Reports** | Create, review, approve, and reject maintenance reports; photo documentation; approval workflow |
| **Maintenance Scheduling** | Create and assign maintenance visits, update their status, and filter the schedule |
| **Inventory Management** | Track inventory items by type; consumption logging linked to maintenance |
| **Feedback** | Clients and internal users can submit feedback |
| **Dashboard** | Role-specific navigation and example operational charts (Recharts) |

---

## Tech Stack

### Backend
| Technology | Version | Purpose |
|---|---|---|
| PHP | ^8.2 | Runtime |
| Laravel | ^12.0 | HTTP framework, ORM, queues, scheduler |
| Inertia.js (Laravel adapter) | ^2.0 | Server-driven SPA bridge |
| Laravel Sanctum | ^4.2 | API token & session authentication |
| Spatie Laravel-Permission | ^6.17 | Role & permission management |
| Endroid QR Code | ^6.0 | QR code generation |
| Doctrine DBAL | ^4.2 | Database schema inspection |

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | 19.1 | UI library |
| TypeScript | ^5.7 | Type safety |
| Inertia.js (React adapter) | ^2.0 | SPA routing without a separate API |
| TailwindCSS | ^4.0 | Utility-first CSS |
| shadcn/ui (Radix UI) | various | Accessible component primitives |
| Recharts | ^3.1 | Data visualization |
| Zustand | ^5.0 | Client-side state management |
| Axios | ^1.11 | HTTP client |
| Vite | ^6.0 | Build tool & dev server |

### Dev Tools
- ESLint + Prettier — code quality & formatting
- PHPUnit ^11 — backend unit & feature tests
- Laravel Pint — PHP code style fixer
- Concurrently — run PHP & Vite servers together

---

## Architecture

```
Browser / Mobile
      │
      ▼
┌─────────────────────────────────────────┐
│  Laravel 12 (PHP 8.2)                   │
│  ┌──────────┐  ┌────────────────────┐   │
│  │ Inertia  │  │  REST API Routes   │   │
│  │ Routes   │  │  (api.php)         │   │
│  └────┬─────┘  └────────┬───────────┘   │
│       │                 │               │
│  ┌────▼─────────────────▼────────────┐  │
│  │  Controllers (HTTP Layer)         │  │
│  └────────────────┬──────────────────┘  │
│                   │                    │
│  ┌────────────────▼──────────────────┐  │
│  │  Models (Eloquent ORM)            │  │
│  │  Company · Store · User ·         │  │
│  │  FilterQR · StoreQR · Inventory   │  │
│  │  MaintenanceReport · Schedule     │  │
│  └────────────────┬──────────────────┘  │
│                   │                    │
│  ┌────────────────▼──────────────────┐  │
│  │  Database (PostgreSQL / SQLite)        │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
      │
      ▼ (Inertia page props as JSON)
┌─────────────────────────────────────────┐
│  React 19 + TypeScript (Vite)           │
│  Components · Pages · Zustand Store     │
└─────────────────────────────────────────┘
```

The application uses **Inertia.js** for the web frontend, which removes the need for a separate REST API for the main web UI—Laravel renders the initial page and passes typed props directly to React components. A separate `api.php` layer handles the mobile app.

---

## User Roles & Permissions

| Role | Key Capabilities |
|---|---|
| **super-admin** | Manage companies, stores, accounts, schedules, inventory, QR codes, and feedback across companies |
| **admin** | Manage schedules, stores, and inventory. Account administration, store QR access, and feedback moderation are company-scoped |
| **technician** | View and update assigned schedules, work with inventory, and submit feedback when linked to a company |
| **client** | Open branch details for their company and submit, view, or delete their own feedback |

Permissions are managed through **Spatie Laravel-Permission** and seeded via `database/seeders/`.

Assign an admin to a company before they manage its users or moderate its feedback. Clients and technicians can see their own feedback for stores in their company. A super-admin can review feedback across companies.

Create a new super-admin from a trusted application terminal with `php artisan imms:create-super-admin <email>`. Enter a unique password at the hidden prompt and store it in your password manager.

---

## Database Schema

| Table | Description |
|---|---|
| `users` | Application users, linked to company, role via Spatie |
| `companies` | Client company records |
| `stores` | Store/location records linked to companies |
| `store_qrs` | QR codes assigned to store locations |
| `filter_qrs` | QR codes for individual filter assets; stores contact & revision metadata |
| `qr_scan_histories` | Audit log of every QR scan event |
| `maintenance_reports` | Maintenance job reports with status & approval workflow |
| `maintenance_schedules` | Planned maintenance jobs |
| `inventory_items` | Inventory tracking with item type |
| `feedback` | User-submitted feedback |
| `roles` / `permissions` | Spatie permission tables |
| `personal_access_tokens` | Laravel Sanctum token store (for mobile API) |
| `sessions` / `cache` / `jobs` | Laravel infrastructure tables |

---

## Prerequisites

Before setting up, make sure the following are installed:

- **PHP** 8.4  (`php -v`)
- **Composer** 2+ (`composer --version`)
- **Node.js** 22 (`node -v`)
- **npm** 9+ (`npm -v`)
- **PostgreSQL** 16 or SQLite for local development
- **Git** (`git --version`)

---

## Installation

### 1. Clone the repository

```bash
git clone <REPOSITORY_URL> tbb-app
cd tbb-app
```

### 2. Install PHP dependencies

```bash
composer install
```

### 3. Install Node dependencies

```bash
npm install
```

### 4. Configure environment

```bash
cp .env.example .env
php artisan key:generate
```

Then edit `.env` to match your local environment (see [Environment Variables](#environment-variables)).

### 5. Set up the database

**SQLite (quick local dev):**
```bash
touch database/database.sqlite
```
Ensure `DB_CONNECTION=sqlite` in `.env`.

**PostgreSQL:**
```sql
CREATE DATABASE tbb_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
Update `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` in `.env`.

### 6. Run migrations and seeders

```bash
php artisan migrate
php artisan db:seed
php artisan imms:create-super-admin <email>
```

For optional local demo data, run `php artisan db:seed --class=DemoDataSeeder`.

### 7. Create storage symlink

```bash
php artisan storage:link
```

---

## Environment Variables

Key variables in `.env` (see `.env.example` for the full list):

```dotenv
APP_NAME=Toya_Bumi_Bersih
APP_ENV=local          # local | production
APP_KEY=               # auto-filled by php artisan key:generate
APP_DEBUG=true         # false in production
APP_URL=http://localhost

# Database
DB_CONNECTION=sqlite   # sqlite | mysql
# DB_HOST=127.0.0.1
# DB_PORT=5432
# DB_DATABASE=tbb_app
# DB_USERNAME=root
# DB_PASSWORD=

# Session & Cache
SESSION_DRIVER=database
QUEUE_CONNECTION=database
CACHE_STORE=database

# Mail (use log for local dev)
MAIL_MAILER=log
# MAIL_MAILER=smtp
# MAIL_HOST=smtp.gmail.com
# MAIL_PORT=587
# MAIL_USERNAME=your-email@gmail.com
# MAIL_PASSWORD=your-app-password

# Vite
VITE_APP_NAME="${APP_NAME}"
```

---

## Running the Application

### Development (recommended — runs all services concurrently)

```bash
composer run dev
```

This starts:
- `php artisan serve` on http://localhost:8000
- `php artisan queue:listen`
- `npm run dev` (Vite) on http://localhost:5173

Or run each service manually in separate terminals:

```bash
# Terminal 1 — Laravel
php artisan serve

# Terminal 2 — Queue
php artisan queue:listen --tries=1

# Terminal 3 — Vite
npm run dev
```

Open **http://localhost:8000** in your browser (Inertia serves everything through Laravel).

### SSR mode

```bash
composer run dev:ssr
```

---

## Available Scripts

### PHP / Composer

| Command | Description |
|---|---|
| `composer run dev` | Start all dev services concurrently |
| `composer run dev:ssr` | Start all services in SSR mode |
| `composer run test` | Clear config cache + run PHPUnit tests |
| `php artisan migrate` | Run database migrations |
| `php artisan db:seed` | Initialize roles and permissions |
| `php artisan imms:create-super-admin <email>` | Provision a new super-admin with a hidden password prompt |
| `php artisan tinker` | Interactive REPL |
| `php artisan pint` | Fix PHP code style |

### Node / npm

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Build production assets |
| `npm run build:ssr` | Build assets + SSR bundle |
| `npm run format` | Format `resources/` with Prettier |
| `npm run format:check` | Check formatting |
| `npm run lint` | Lint and auto-fix with ESLint |
| `npm run types` | Type-check TypeScript (no emit) |

---

## Testing

The project uses **PHPUnit 11** for backend tests.

```bash
# Run all tests
composer run test

# Or directly
php artisan test

# Run a specific test file
php artisan test --filter=ExampleTest

# With coverage (requires Xdebug or PCOV)
php artisan test --coverage
```

Test suites are configured in `phpunit.xml`. GitHub Actions (`.github/workflows/tests.yml`) runs these on every push/PR.

---

## Store QR API

Send a Sanctum bearer token and `Accept: application/json`. The QR identifier in resource URLs is the numeric ID. Scan requests accept the printed URL or the raw code.

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/stores/{store}/qrcode/generate` | Create an active code for a verified store |
| GET | `/api/stores/{store}/qrcodes` | List codes for a store |
| GET | `/api/stores/qrcode/{qr}` | Read code metadata |
| GET | `/api/stores/qrcode/{qr}/download` | Download the PNG |
| PATCH | `/api/stores/qrcode/{qr}/toggle-status` | Set `status` to `active` or `inactive`. An empty body toggles the status |
| POST | `/api/qrcode/scan` | Record a scan with `qr_code` and optional `notes` |
| GET | `/api/qrcode/{qr}/history` | Read scan history with optional `per_page` from 1 to 100 |

Company admins manage their own stores' codes and history. Same-company admins, technicians, and clients can scan. Super-admins can work across companies. An unknown or inactive code returns HTTP 404 on scan.

## CI/CD

The CI workflow runs on PRs and pushes to `IMMS-App`, `main`, and `develop`. It checks changed PHP files with Pint, checks frontend lint and types, builds assets, runs PHPUnit and dependency audits, and rehearses migration rollback and restore on PostgreSQL 16.

## Deployment

Production uses PHP 8.4, PostgreSQL 16, Redis 7, and the verified CI artifact from `IMMS-App`. See the [production deployment guide](DEPLOYMENT.md) for rollout, smoke checks, and rollback.

---

## Project Structure

```
tbb-app/
├── app/
│   ├── Http/
│   │   ├── Controllers/       # CompanyController, StoreController, MaintenanceController, FilterQRController, etc.
│   │   └── Middleware/
│   ├── Models/                # Company, Store, User, FilterQR, StoreQR, MaintenanceReport, InventoryItem, Feedback, ...
│   ├── Policies/              # Authorization policies per model
│   └── Providers/
├── bootstrap/
├── config/                    # Laravel config files
├── database/
│   ├── factories/             # Model factories for testing
│   ├── migrations/            # Database migrations
│   └── seeders/               # Role, permission, and default data seeders
├── public/                    # Web root (Vite-compiled assets symlinked here)
├── resources/
│   ├── css/                   # Global styles / Tailwind entry point
│   ├── js/                    # React components and pages (TypeScript)
│   └── views/                 # Blade root template (app.blade.php for Inertia)
├── routes/
│   ├── web.php                # Main web routes (role-guarded)
│   ├── api.php                # API routes (Sanctum, for mobile)
│   ├── auth.php               # Authentication routes
│   └── settings.php           # Settings routes
├── storage/                   # Logs, file uploads, compiled views
├── tests/                     # PHPUnit Feature & Unit tests
├── tbb-mobile/                # React Native mobile app (technician client)
├── .env.example               # Environment template
├── .github/workflows/         # CI: tests.yml, lint.yml
├── composer.json
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
├── INSTALLATION_GUIDE.md      # Detailed installation & deployment guide (Bahasa Indonesia)
└── USER_GUIDE.md              # End-user guide for all roles (Bahasa Indonesia)
```

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes following conventional commits: `git commit -m "feat: add QR bulk download"`
4. Ensure lint and tests pass:
   ```bash
   npm run lint && npm run types
   composer run test
   ```
5. Push and open a Pull Request

---

*For end-user documentation in Bahasa Indonesia, see [USER_GUIDE.md](./USER_GUIDE.md).*  
*For detailed installation and deployment instructions, see [INSTALLATION_GUIDE.md](./INSTALLATION_GUIDE.md).*
