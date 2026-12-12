# Backend — Application Comptable (FastAPI)

Stack : Python 3.11+, FastAPI, SQLAlchemy (async), PostgreSQL, Redis, Alembic, Pydantic v2.

## Lancement local (uvicorn)

```bash
cd backend
python -m venv .venv
# Windows : .venv\Scripts\activate
# macOS/Linux : source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # puis éditer DATABASE_URL / REDIS_URL
uvicorn app.main:app --reload --port 8000
```

API : http://localhost:8000 — Swagger : http://localhost:8000/docs

## Tests

Tests situés dans `app/tests/` (pyproject `testpaths`).

```bash
python -m pytest app/tests -q -p no:cacheprovider --cov=app --cov-report=term-missing
```

## Environnement virtuel (venv)

Créer et activer le venv avant d'installer les dépendances ou de lancer les tests, afin d'isoler les paquets du projet.
