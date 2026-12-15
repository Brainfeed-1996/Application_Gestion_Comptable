# Application Comptable

> **SaaS de gestion comptable intelligente, scalable et ultra-sÃ©curisÃ©e**

Application comptable complÃ¨te conÃ§ue pour les professionnels du secteur comptable et les PME, offrant une gestion unifiÃ©e des comptes, transactions, factures, devis, taxes, rapports financiers et connexions bancaires.

---

## Table des matiÃ¨res

- [TÃ©lÃ©charger l'application (Windows)](#tÃ©lÃ©charger-lapplication-windows)
- [DÃ©marrage rapide](#dÃ©marrage-rapide)
- [Lancer en local (dÃ©veloppeurs)](#lancer-en-local-dÃ©veloppeurs)
- [Ã‰tat rÃ©el du projet](#Ã©tat-rÃ©el-du-projet)
- [FonctionnalitÃ©s](#fonctionnalitÃ©s)
- [Architecture](#architecture)
- [Structure du projet](#structure-du-projet)
- [PrÃ©requis](#prÃ©requis)
- [Installation](#installation)
- [Configuration](#configuration)
- [DÃ©veloppement](#dÃ©veloppement)
- [Tests](#tests)
- [API](#api)
- [Base de donnÃ©es](#base-de-donnÃ©es)
- [DÃ©ploiement](#dÃ©ploiement)
- [Documentation](#documentation)
- [SÃ©curitÃ©](#sÃ©curitÃ©)
- [Support](#support)
- [Licence](#licence)

---

## TÃ©lÃ©charger l'application (Windows)

L'application est publiÃ©e sur GitHub : le dÃ©pÃ´t est [Brainfeed-1996/Application_Gestion_Comptable](https://github.com/Brainfeed-1996/Application_Gestion_Comptable), et les versions (releases) sont disponibles sur la page des releases : <https://github.com/Brainfeed-1996/Application_Gestion_Comptable/releases>.

ProcÃ©dure :

1. TÃ©lÃ©charger `Application_Comptable.exe` (asset de la derniÃ¨re release, ~80 Mo) depuis la derniÃ¨re release ci-dessus.
2. Double-cliquer sur l'exe. Une console s'ouvre briÃ¨vement, puis le navigateur s'ouvre automatiquement.
3. Aucune installation Python ni Node n'est requise : l'exe embarque le runtime Python, le backend FastAPI et le frontend Next.js standalone (node.exe embarquÃ©).

Comportement au premier lancement :

- La base SQLite est crÃ©Ã©e dans `%APPDATA%\Application_Comptable\comptable.db` (jamais dans le dossier d'installation).
- Les donnÃ©es de dÃ©monstration sont seedÃ©es automatiquement (utilisateur `demo@comptable.local`, organisation Â« Ma PME (dÃ©mo) Â», comptes et catÃ©gories).
- ArrÃªt propre : fermer la console ou `Ctrl+C` dans celle-ci.

DÃ©tails complets (taille, SHA256, options de lancement, dÃ©pannage) : voir [desktop/README_DESKTOP.md](desktop/README_DESKTOP.md).

---

## DÃ©marrage rapide

### Avec Docker Compose (recommandÃ©)

```bash
# 1. Clonez le dÃ©pÃ´t
git clone <repository-url>
cd Application_Comptable

# 2. Copiez le fichier d'environnement
cp .env.example .env

# 3. DÃ©marrez l'environnement de dÃ©veloppement
make dev
```

> **Backend** : http://localhost:8000  
> **Frontend** : http://localhost:3000  
> **API Docs (Swagger)** : http://localhost:8000/docs  
> **API Docs (ReDoc)** : http://localhost:8000/redoc  
> **PostgreSQL** : localhost:5432  
> **Redis** : localhost:6379  
> **MailHog** : http://localhost:8025  
> **pgAdmin** : http://localhost:5050

### Sans Docker (dÃ©veloppeurs)

Voir la section [Lancer en local (dÃ©veloppeurs)](#lancer-en-local-dÃ©veloppeurs).

---

## Lancer en local (dÃ©veloppeurs)

Deux options : sans Docker (backend + frontend sÃ©parÃ©s) ou Docker Compose.

### Backend (sans Docker)

Le dÃ©pÃ´t contient dÃ©jÃ  un environnement virtuel : `backend/.venv314` (Python 3.14.6).

```bash
cd backend
.venv314\Scripts\python.exe -m uvicorn app.main:app --port 8001
```

Notes :

- Port 8000 est souvent occupÃ© sur ce poste (un autre processus, ex. BouclierReseau.exe, Ã©coute sur 8000) ; le backend local tourne donc sur le port 8001.
- La base de donnÃ©es par dÃ©faut est SQLite (`backend/comptable.db`) ; PostgreSQL/Redis peuvent Ãªtre configurÃ©s via `backend/.env` (`DATABASE_URL`, `REDIS_URL`).
- Scripts d'assistance : `scripts/lancer-local.ps1` et `scripts/arreter-local.ps1` (PowerShell) â€” ils gÃ¨rent le port backend, attendent le health check `/health` puis arrÃªtent proprement.

Tests backend (250 tests) :

```bash
cd backend
.venv314\Scripts\python.exe -m pytest app/tests -q
```

### Frontend (sans Docker)

```bash
cd frontend
npm ci --legacy-peer-deps   # requis (--legacy-peer-deps Ã©vite le conflit de peer deps de @radix-ui/react-label)
npm run build
npm run start               # port 3000
```

Alternative en dev : `npm run dev` (port 3000).

> **Backend sur le port 8001 (ce poste)** : les rewrites Next sont figées au build (`.next/routes-manifest.json`). Si le backend tourne sur 8001 et pas 8000, buildez avec `BACKEND_URL=http://127.0.0.1:8001` avant `npm run build` (PowerShell : `$env:BACKEND_URL="http://127.0.0.1:8001"; npm run build`), sinon la page se charge mais les appels API via le proxy `:3000/api/v1` échouent. Le script `scripts/lancer-local.ps1 -BackendPort 8001 -Demo -Build` fait cela automatiquement. Les ports **5100 et 8100 ne sont utilisés par rien dans ce projet** : les URL à ouvrir sont `http://127.0.0.1:3000` (frontend) et `http://127.0.0.1:8001/health` (backend dev).

> **Note disque** : le build Next.js nÃ©cessite un volume de travail important ; sur NTFS, un disque saturÃ© peut provoquer ENOSPC. VÃ©rifiez l'espace libre (node_modules + .next + build).

### Docker (alternative)

```bash
docker compose -f infra/docker/docker-compose.yml up --build -d
```

Ports : backend 8000, frontend 3000, PostgreSQL 5432, Redis 6379, nginx 80/443, MailHog 8025, pgAdmin 5050.

---

## Ã‰tat rÃ©el du projet

Fonctionne aujourd'hui :

- **Authentification** : JWT (HS256, access token 30 min) + refresh tokens (7 jours) avec rotation et blacklist des tokens rÃ©voquÃ©s (`/api/v1/auth/login`, `register`, `refresh`, `logout`, `me`).
- **Factures et paiements** : crÃ©ation, Ã©dition, paiement partiel, statut (`pending`/`processing`/`completed`/`failed`), mise Ã  jour de statut d'une facture ou d'un paiement.
- **Bilan** : endpoints de bilan/compte de rÃ©sultat (`/balance-sheet` : templates, brouillons, calcul rapide, finalisation, validation) et services associÃ©s.
- **Rapports** : dashboard (`/reports/dashboard`), Ã©tat des rÃ©sultats (`/reports/income-statement`), cash-flow (`/reports/cashflow`), rapports TVA/CR/FEC et autres modules mÃ©tier (voir la section [API](#api)).

Limites connues (Ã  vÃ©rifier avant de promettre des fonctionnalitÃ©s) :

- **2FA / OAuth backend absents** : il n'existe pas d'endpoints backend dÃ©diÃ©s Ã  la 2FA ou Ã  l'OAuth (Google/Microsoft). En revanche, des helpers TOTP existent (`generate_otp`/`verify_otp` dans `backend/app/core/security.py`) et des champs de modÃ¨le (`two_factor_enabled`, `mfa_method`, `webauthn_credential`) sont prÃ©sents, mais sans endpoint d'activation.
- **TypeScript frontend** : le type check (`npx tsc --noEmit`) est vert (0 erreur, vÃ©rifiÃ© le 2026-12-12 ; `ignoreBuildErrors` a Ã©tÃ© retirÃ© de `next.config.js`). En revanche, ESLint reste ignorÃ© pendant le build (`ignoreDuringBuilds: true`, ~177 erreurs lint prÃ©existantes). Voir l'onglet **Actions** du dÃ©pÃ´t pour l'Ã©tat des CI.
- **mypy non bloquant** : il signale ~795 erreurs prÃ©existantes ; seuls `ruff check` bloque.
- **Port 8000** : occupÃ© sur le poste de dev (BouclierReseau.exe) ; le backend local documentÃ© utilise le port 8001.
- **Redis** : le fallback mÃ©moire (blacklist locale) suffit sans Redis ; Redis est requis pour une blacklist partagÃ©e.

---

## FonctionnalitÃ©s

| CatÃ©gorie | FonctionnalitÃ©s |
|-----------|----------------|
| **Authentification** | JWT, refresh tokens (rotation + blacklist), 2FA (helpers TOTP uniquement, aucun endpoint) |
| **Organisation** | Multi-tenant (rÃ´le admin/superuser, isolation organisation), gestion des membres |
| **Comptes** | Comptes, catÃ©gories, journaux, relevÃ©s de solde |
| **Transactions** | Saisie, import, catÃ©gorisation, relevÃ©s de bilan |
| **Factures** | CrÃ©ation, Ã©dition, paiement partiel, suivi d'Ã©chÃ©ance, statut |
| **Devis** | CrÃ©ation, conversion en facture |
| **Paiements** | CrÃ©ation, mise Ã  jour de statut (`PUT /payments/{id}/status`) |
| **Taxes** | TVA, TVA dÃ©ductible, rapports |
| **Rapports** | Bilan, compte de rÃ©sultat, cash-flow, dashboard, modules FEC/CR/TVA/PCG (API) |
| **Audit** | Journal d'audit |
| **SÃ©curitÃ©** | RBAC (`require_role`), bcrypt, blacklist JWT |

> Les fonctionnalitÃ©s listÃ©es ci-dessus sont celles rÃ©ellement exposÃ©es par l'API. Les modules prÃ©vus dans la feuille de route (OAuth, 2FA complÃ¨te, OCR bancaire, etc.) ne sont pas tous implÃ©mentÃ©s â€” voir [Ã‰tat rÃ©el du projet](#Ã©tat-rÃ©el-du-projet).

---

## Architecture

### Principles

- **FastAPI** backend (ASGI) + **Next.js 14** frontend (App Router), API sous prÃ©fixe `/api/v1`
- **ModÃ¨les SQLAlchemy** avec tables crÃ©Ã©es au dÃ©marrage (`create_tables`) ; isolation par organisation (`organization_id`)
- **JWT** avec blacklist Redis (fallback mÃ©moire si Redis absent)
- **Mode sans connexion** (`AUTH_DISABLED=true`) : accÃ¨s direct avec utilisateur/organisation dÃ©mo

### Architecture en bref

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”   HTTP API (JWT)   â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚   Frontend   â”‚â—„â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â–ºâ”‚   Backend    â”‚
â”‚ Next.js 14  â”‚                    â”‚  FastAPI     â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜                    â””â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”˜
                                        â”‚ SQLite / PostgreSQL
                                        â–¼
                              â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
                              â”‚  Base de     â”‚
                              â”‚  donnÃ©es     â”‚
                              â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

DÃ©tails et documents : [docs/roadmap/roadmap_complexe.md](docs/roadmap/roadmap_complexe.md), [docs/INDEX.md](docs/INDEX.md), [desktop/README_DESKTOP.md](desktop/README_DESKTOP.md).

### Technologies

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Backend** | Python | 3.14 (venv `.venv314`) | Language |
| | FastAPI | >=0.110 | Web framework (ASGI) |
| | SQLAlchemy | >=2.0 | ORM (async) |
| | Pydantic | >=2.6 | Data validation |
| | Uvicorn | >=0.29 | Serveur ASGI |
| | PostgreSQL / SQLite | 16 / SQLite | Base de donnÃ©es |
| | Redis | >=5 | Blacklist JWT, cache |
| | Alembic | >=1.13 | Migrations |
| **Frontend** | TypeScript | ^5.3 | Language |
| | Next.js | ^14.2 | React framework (App Router) |
| | React | 18 | UI library |
| | Tailwind CSS | 3.4 | Styling |
| | Jest | 29 | Tests |
| **Infrastructure** | Docker | 24+ | Containerization |
| | Docker Compose | 2.20+ | Orchestration (dev) |

---

## Structure du projet

```
Application_Comptable/
â”œâ”€â”€ backend/                    # API FastAPI (FastAPI + SQLAlchemy)
â”‚   â”œâ”€â”€ app/
â”‚   â”‚   â”œâ”€â”€ api/v1/endpoints/   # Route handlers (auth, users, orgs, accounts, transactions, invoices, quotes, payments, taxes, reports, balance-sheet, audits, roadmap_modules, health, system)
â”‚   â”‚   â”œâ”€â”€ core/               # Security (JWT, refresh, blacklist, TOTP helpers), exceptions, validators, pagination
â”‚   â”‚   â”œâ”€â”€ models/             # SQLAlchemy models
â”‚   â”‚   â”œâ”€â”€ repositories/       # Data access layer
â”‚   â”‚   â”œâ”€â”€ services/           # Business logic layer
â”‚   â”‚   â””â”€â”€ tests/              # Tests (unit, integration, e2e)
â”‚   â”œâ”€â”€ alembic/                # Migrations
â”‚   â”œâ”€â”€ Dockerfile
â”‚   â”œâ”€â”€ Makefile
â”‚   â””â”€â”€ requirements.txt
â”œâ”€â”€ frontend/                  # Application Next.js 14 (App Router)
â”‚   â”œâ”€â”€ src/                   # Pages, composants, hooks, services, types
â”‚   â”œâ”€â”€ Dockerfile
â”‚   â”œâ”€â”€ package.json
â”‚   â””â”€â”€ jest.config.js
â”œâ”€â”€ desktop/                   # Packaging de l'exe Application_Comptable.exe (voir desktop/README_DESKTOP.md)
â”œâ”€â”€ shared/                    # Types et constantes partagÃ©s
â”œâ”€â”€ docs/                      # Documentation (INDEX, ADR, guides, architecture, roadmap)
â”œâ”€â”€ infra/                     # Docker Compose (dev, prod, test), K8s manifests, monitoring, scripts
â”œâ”€â”€ nginx/                    # Configuration nginx
â”œâ”€â”€ scripts/                   # Scripts utilitaires (lancer-local.ps1, arreter-local.ps1, deploy.sh)
â”œâ”€â”€ alembic/                   # Migrations (racine)
â”œâ”€â”€ docker-compose.yml         # Root compose (quick start)
â”œâ”€â”€ docker-compose.prod.yml    # Root compose prod
â”œâ”€â”€ Makefile                   # Root make commands
â”œâ”€â”€ .env.example
â””â”€â”€ README.md
```

---

## PrÃ©requis

| Outil | Version minimale |
|-------|-----------------|
| Docker | 24.0+ |
| Docker Compose | 2.20+ |
| Node.js | 20.0+ |
| Python | 3.14 (backend/.venv314 contient Python 3.14.6) |
| Git | 2.30+ |

---

## Installation

### Option 1: Docker Compose (recommandÃ©)

```bash
make dev          # DÃ©marrer tous les services
```

> `make logs`, `make db-migrate`, `make db-reset` et `make db-backup` ne sont pas disponibles dans le `Makefile` racine ; voir [DÃ©veloppement](#dÃ©veloppement).

### Option 2: Installation manuelle (voir [Lancer en local (dÃ©veloppeurs)](#lancer-en-local-dÃ©veloppeurs))

---

## Configuration

### Fichiers d'environnement

| File | Scope | Description |
|------|-------|-------------|
| `.env` | Root | Variables globales pour Docker Compose |
| `backend/.env` | Backend | Optionnel ; lu depuis `backend/` (DATABASE_URL, REDIS_URL, JWT secret, AUTH_DISABLED) |

### Variables clÃ©s

```bash
# Backend (backend/.env ou variables d'environnement)
DATABASE_URL=sqlite+aiosqlite:///./comptable.db   # dÃ©faut : SQLite
REDIS_URL=redis://localhost:6379/0
JWT_SECRET_KEY=...            # secret JWT (min 32 chars en pratique)
AUTH_DISABLED=true           # mode sans connexion (accÃ¨s direct, utilisateur dÃ©mo)
```

> **Important** : Toutes les clÃ©s sensibles doivent Ãªtre changÃ©es en production. Voir [SÃ©curitÃ©](#sÃ©curitÃ©).

---

## DÃ©veloppement

### Commandes utiles (Makefile racine)

```bash
make dev          # Start development environment (docker compose -f infra/docker/docker-compose.yml up --build -d)
make build       # Build all Docker images
make test        # Backend tests (cd backend && pytest app/tests -v --cov=app --cov-report=html)
make test-frontend # Frontend tests (jest --coverage)
make test-all    # Run all tests
make lint        # Lint backend (ruff + mypy)
make lint-frontend # Lint frontend (eslint ; tsc --noEmit vert, voir Actions)
make down        # Stop and remove Docker Compose services
make clean      # Clean all artifacts
```

### Workflow de dÃ©veloppement

1. CrÃ©er une branche depuis `main` : `git checkout -b feat/nom-fonctionnalite`
2. DÃ©veloppement avec tests
3. Passer le linting : `make lint && make lint-frontend`
4. ExÃ©cuter les tests : `make test && make test-frontend`
5. Commit avec convention Conventional Commits
6. Push et crÃ©er une PR

Voir le [guide de dÃ©veloppement](docs/guides/development.md) pour plus de dÃ©tails.

---

## Tests

```bash
# Backend tests (250 tests)
cd backend
.venv314\Scripts\python.exe -m pytest app/tests -q

# Frontend tests (Jest)
cd frontend
npm test
```

| Suite | Nombre de tests |
|-------|-----------------|
| Backend (pytest) | 250 |
| Frontend (Jest) | 8 |

---

## API

### Documentation interactive

- **Swagger UI** : `http://localhost:8000/docs`
- **ReDoc** : `http://localhost:8000/redoc`
- **OpenAPI Spec** : [docs/api/openapi.yaml](docs/api/openapi.yaml)

### Authentification

L'API utilise **JWT Bearer tokens**. AprÃ¨s connexion via `/api/v1/auth/login`, utilisez le token dans l'en-tÃªte `Authorization: Bearer <token>`. Le refresh token (`POST /api/v1/auth/refresh`) renvoie un nouveau couple access/refresh ; l'ancien access token est blacklistÃ©.

### Endpoints

| Module | Routes clÃ©s |
|--------|-------------|
| Auth | `POST /auth/login`, `POST /auth/register`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me` |
| Users | `GET /users/`, `GET /users/{id}`, `POST /users/`, `PUT/PATCH/DELETE /users/{id}` |
| Organizations | `GET /organizations/`, `POST /organizations/`, `GET /organizations/{id}`, `GET /organizations/{id}/members` |
| Accounts | `GET /accounts/`, `POST /accounts/`, `GET/PUT/DELETE /accounts/{id}` |
| Transactions | `GET /transactions/`, `POST /transactions/`, `POST /transactions/import`, `GET /transactions/categories` |
| Invoices | `GET /invoices/`, `POST /invoices/`, `GET /invoices/{id}`, `PUT /invoices/{id}/status` |
| Quotes | `GET /quotes/`, `POST /quotes/`, `GET /quotes/{id}`, `POST /quotes/{id}/convert` |
| Payments | `GET /payments/`, `POST /payments/`, `PUT /payments/{id}/status` |
| Taxes | `GET /taxes/`, `GET /taxes/report` |
| Reports | `GET /reports/dashboard`, `GET /reports/income-statement`, `GET /reports/cashflow` |
| Bilan (balance-sheet) | `GET /balance-sheet/templates`, `GET /balance-sheet/drafts`, `POST /balance-sheet/quick`, `POST /balance-sheet/drafts/{id}/calculate`, `POST /balance-sheet/drafts/{id}/finalize` |
| Roadmap modules | `GET /roadmap-modules/fec`, `GET /roadmap-modules/tva/rates`, `GET /roadmap-modules/tva/ca3`, `GET /roadmap-modules/tresorerie`, `GET /roadmap-modules/cashflow/projection`, `GET /roadmap-modules/budgets`, `GET /roadmap-modules/recurring`, `GET /roadmap-modules/relances`, etc. |
| Audit Logs | `GET /audit-logs/` |
| Health | `GET /health` (racine), `GET /api/v1/health/`, `GET /api/v1/system/health/db`, `GET /api/v1/system/health/redis` |

Voir la [documentation API complÃ¨te](docs/api/openapi.yaml) pour les schÃ©mas dÃ©taillÃ©s.

---

## Base de donnÃ©es

### SchÃ©ma

La base de donnÃ©es contient les tables dÃ©finies par les modÃ¨les SQLAlchemy (`backend/app/models/`), organisÃ©es par modules : users, organizations, accounts, transactions, invoices, quotes, payments, taxes, audit_logs, notifications, bilan, dashboard, recurring, bank_connections, etc.

Voir le [schÃ©ma de base de donnÃ©es](docs/architecture/schema_base_donnees.md) pour le schÃ©ma ER complet.

### Migrations

```bash
# CrÃ©er une migration
cd backend
.venv314\Scripts\python.exe -m alembic revision --autogenerate -m "nom_de_la_migration"

# Appliquer les migrations
.venv314\Scripts\python.exe -m alembic upgrade head

# Rollback
.venv314\Scripts\python.exe -m alembic downgrade -1
```

---

## DÃ©ploiement

### Docker Compose (Production)

```bash
docker compose -f infra/docker/docker-compose.prod.yml up -d --build
```

### Kubernetes

```bash
# Build images
docker build -t registry.example.com/accounting/backend:v1.0.0 -f backend/Dockerfile .
docker build -t registry.example.com/accounting/frontend:v1.0.0 -f frontend/Dockerfile .

# Deploy
kubectl apply -k infra/kubernetes/overlays/prod
```

Voir le [guide de dÃ©ploiement](docs/guides/deployment.md) et le [guide Kubernetes](docs/guides/kubernetes-deployment.md) pour plus de dÃ©tails.

---

## Documentation

| Document | Description |
|----------|-------------|
| [Index de la documentation](docs/INDEX.md) | Vue d'ensemble complÃ¨te |
| [Guide de dÃ©veloppement](docs/guides/development.md) | Setup, workflow, conventions |
| [Guide de contribution](docs/guides/contribution.md) | Comment contribuer |
| [Guide de testing](docs/guides/testing.md) | StratÃ©gie de tests |
| [Guide de dÃ©ploiement](docs/guides/deployment.md) | Docker, K8s, CI/CD |
| [Documentation API](docs/api/openapi.yaml) | SpÃ©cification OpenAPI 3.0 |
| [SchÃ©ma de la base](docs/architecture/schema_base_donnees.md) | Diagramme ER, tables |
| [Architecture](docs/architecture/) | Documents d'architecture |
| [ADRs](docs/adr/) | Architecture Decision Records |
| [Roadmap complÃ¨te](docs/roadmap/roadmap_complexe.md) | Feuille de route du projet |
| [Desktop (exe)](desktop/README_DESKTOP.md) | Packaging et usage de l'exe Application_Comptable.exe |

---

## SÃ©curitÃ©

- **Authentification** : JWT (HS256, 30 min) + refresh tokens (7 jours) avec rotation et blacklist (Redis ; fallback mÃ©moire si Redis absent)
- **Mots de passe** : bcrypt
- **RBAC** : contrÃ´le d'accÃ¨s basÃ© sur les rÃ´les (`require_role`, admin/superuser)
- **2FA** : helpers TOTP prÃ©sents (`generate_otp`/`verify_otp`) mais aucun endpoint d'activation
- **Rate limiting** : non implÃ©mentÃ©
- **CORS** : configurÃ© via `CORS_ORIGINS` / `settings.cors_origins`

Voir le [document de sÃ©curitÃ©](docs/architecture/securite_architecture.md) pour plus de dÃ©tails.

---

## Support

- **Issues GitHub** : [github.com/Brainfeed-1996/Application_Gestion_Comptable/issues](https://github.com/Brainfeed-1996/Application_Gestion_Comptable/issues)

---

## Licence

PropriÃ©taire â€” Voir le fichier [LICENSE](LICENSE) pour les dÃ©tails.

---

*Document mis Ã  jour le 2026-12-12*
