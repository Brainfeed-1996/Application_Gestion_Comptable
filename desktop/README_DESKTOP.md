# Application Comptable - Build Desktop

Ce dossier contient les scripts et la configuration pour créer un exécutable Windows autonome (`Application_Comptable.exe`) qui embarque :

- **Backend FastAPI** (uvicorn) avec base SQLite locale
- **Frontend Next.js standalone** (v2 : visuel cabinet vert/or) servi par un runtime Node.js embarqué (`node.exe`)
- **Données démo** seedées automatiquement au premier lancement
- **Mode v2 sans connexion** : aucune dépendance réseau externe requise au runtime

## Architecture de l'exécutable

```
Application_Comptable.exe (onefile PyInstaller)
├── Python runtime + Backend: app/ (FastAPI + SQLAlchemy + aiosqlite)
├── Frontend: frontend_standalone/ (Next.js standalone) + node.exe embarqué
├── Launcher: launcher.py (orchestration + proxy same-origin)
└── Dépendances: uvicorn, aiosqlite, pyinstaller, + backend requirements
```

### Flux au lancement

1. **Détection ressources** : `sys._MEIPASS` (mode PyInstaller) ou dossier projet (dev)
2. **Port libre** : Scan 8000→8137, bind 127.0.0.1
3. **Environnement** :
   - `DATABASE_URL=sqlite+aiosqlite:///%APPDATA%/Application_Comptable/comptable.db`
   - `AUTH_DISABLED=true` (accès direct sans login, mode same-origin donc pas de CORS à configurer)
4. **Backend** : `uvicorn.Server` dans un thread daemon, `app.main:app`
5. **Frontend** : le launcher démarre `node.exe` sur un port interne (3100+) avec le bundle Next.js standalone, puis proxifie same-origin : pages/assets vers Next.js, `/api/v1` + `/health` + `/docs` vers FastAPI (un seul port public, aucun CORS requis)
6. **Health check** : Attente `/health` (max 90s)
7. **Seed démo** : Si DB vide → crée utilisateur demo@comptable.com + org + comptes + catégories
8. **Navigateur** : `webbrowser.open(http://127.0.0.1:<port>/)` (sauf `--no-browser`)
9. **Arrêt propre** : `SIGINT`/`SIGTERM` → `server.should_exit = True` → `join()`

## Fichiers

| Fichier | Description |
|---------|-------------|
| `launcher.py` | Point d'entrée principal (orchestration backend + frontend + navigateur) |
| `build_exe.ps1` | Script de build complet (venv, deps, frontend, PyInstaller, copy) |
| `build_exe.bat` | Wrapper Windows pour lancer le .ps1 (ExecutionPolicy Bypass) |
| `Application_Comptable.spec` | Spec PyInstaller (datas : backend/app + frontend_standalone + node.exe) |
| `requirements-desktop.txt` | Dépendances desktop (pyinstaller, uvicorn, aiosqlite, -r ../backend/requirements.txt) |
| `README_DESKTOP.md` | Ce fichier |

## Prérequis

- **Windows 10/11** (x64)
- **Python 3.10+** (depuis python.org ou Microsoft Store)
- **Node.js 18+** + npm (requis pour builder le frontend standalone ; le `node.exe` copié dans l'exe sert ensuite le frontend sur le poste utilisateur)
- **Git** (optionnel, pour cloner)

## Build rapide

```powershell
# Depuis la racine du projet
cd desktop
.\build_exe.bat
```

Ou directement PowerShell :
```powershell
cd desktop
powershell -ExecutionPolicy Bypass -File build_exe.ps1
```

### Options de build

```powershell
# Nettoyage complet avant build
.\build_exe.ps1 -Clean

# Skip build frontend (réutilise le bundle standalone déjà assemblé sous TEMP)
.\build_exe.ps1 -SkipFrontend

# Skip install backend deps (si venv déjà à jour)
.\build_exe.ps1 -SkipBackendDeps

# Dossier de sortie personnalisé
.\build_exe.ps1 -OutputDir "..\mon_dossier_sortie"
```

## Sortie

L'exécutable final est copié dans :
```
C:\Users\SCOTT_~1\AppData\Local\Temp\kilo\repo-push\dist_exe\Application_Comptable.exe
```

### Build produit v2.2.3 (référence)

| Attribut | Valeur |
|----------|--------|
| Fichier | `dist_exe\Application_Comptable.exe` |
| Version | v2.2.3 (tranche 14 : erreur React #301 « Too many re-renders » corrigée — `setCurrentDraft` appelé pendant le rendu supprimé sur le détail bilan, détail chargé par `GET /drafts/{id}`, `onChange` du template-editor sorti de `useMemo` ; données existantes affichables partout : normalisation unique des transactions snake→camel (détail ne crash plus, colonnes compte/catégorie peuplées via `account_name`/`category_name` backend en `selectinload`, filtres en paramètres backend), `formatFrenchDate` null-safe, détail client normalisé (n° fiscal/adresse/dates/statut réels, factures découplées filtrées par `customer_name`), coercions listes clients/factures ; backend : `/quick` renvoie le vrai `draft_id`, `calculate` depuis `items[]` ; build exe : `npm install --legacy-peer-deps`). Hérite v2.2.2 (launcher durci, payments CRUD, quotes, toasts) et v2.2.1 (pagination `limit=200`, thème). |
| APP_VERSION | 2.2.3 |
| Date de build | 2026-12-15 |
| Taille | **87,22 MB** (91 459 118 octets) |
| SHA256 | `6E88049B3D64BF857E9BE826593904E35ED598D91BE7AB9ACAEAAA0A8712249B` |
| Signature | Non signé (exe unsigned — voir la note SmartScreen ci-dessous) |
| Port détecté | 8000-8137 (auto, premier libre ; utiliser --port 18099 si 8000 occupé) |

Historique (résumé) :
- **v2.2.3** : tranche 14 — React #301 (setter en rendu bilan) corrigé + affichage des données existantes (normalisation transactions, détail client/détail transaction réparés, `quick` draft_id réel, calculate depuis items) ; build exe `--legacy-peer-deps`.
- **v2.2.2** : tranche 13 — correctifs « ça ne se lance pas » (launcher : port réservé, `SystemExit` catchée, zéro orphelin Node) et boutons morts (devis, conversion, payments CRUD complet y compris routes backend PUT/DELETE, cash-flow, toasts) ; `ToastProvider` racine.
- **v2.2.1** : correctifs signalés utilisateur (tranche 12) — 422 pagination `limit=200` sur clients/invoices/accounts (plafond 1000), crash thème `JSON.parse("light")` (settings via `getTheme()`), mapping params accounts (`pageSize→limit`, `type→account_type`).
- **v2.2.0** : vague analytics/facture pro FR/échéancier/relances/stats client/cash-flow réel (tranche 11) ; endpoints `/stats/*` (fix SQLite `date_trunc`), lignes facture persistées, `GET /clients/{id}/stats`.
- **v2.1.3** : correction du proxy (`more_body`) qui tronquait les pages (`Unexpected ASGI message 'http.response.body'`) ; durcissement du launcher (logs `launcher.log` et `frontend-node.log`, verrou instance unique `application.lock`, console maintenue ouverte, health check porté à 90 s).
- **v2.1.2** : release historique conservée telle quelle ; elle contient le bug proxy corrigé en v2.1.3 — ne pas la présenter comme remplacée ni comme à jour.

> **Limite GitHub** : 87,22 MB est sous le plafond de 100 MB par fichier mais au-dessus du seuil d'alerte de 50 MB. Pour distribution, déposez l'exe comme **GitHub Release Asset** (release **v2.2.3** avec asset exe + `SHA256SUMS.txt` au format `<SHA256>  Application_Comptable.exe`, soit `6E88049B3D64BF857E9BE826593904E35ED598D91BE7AB9ACAEAAA0A8712249B  Application_Comptable.exe`). Ne commitez pas le .exe (aucun fichier > 50 Mo dans git).

Taille typique : **~87 MB** (91 459 118 octets ; onefile PyInstaller + backend complet + frontend standalone Next.js + node.exe embarqué).

## Téléchargement et utilisation (utilisateur final)

1. **Téléchargez** `Application_Comptable.exe` (depuis la Release ou le dossier `dist_exe/`).
2. **Si Windows SmartScreen bloque le lancement** (« Windows a protégé votre PC », exe téléchargé et non signé) : cliquez « Informations complémentaires » → « Exécuter quand même ». Récupéré depuis la Release, débloquez aussi via clic droit sur le fichier → Propriétés → cocher « Débloquer ». Si la console affiche des erreurs puis se referme, relancez depuis une fenêtre PowerShell pour lire le message, et consultez `%APPDATA%\Application_Comptable\launcher.log`.
3. **Double-cliquez** sur l'exe. Une console s'ouvre et **reste ouverte** le temps d'utilisation, puis votre navigateur par défaut s'ouvre sur `http://127.0.0.1:<port>/` (port auto-détecté, 8000-8137). Un seul lancement à la fois : un second double-clic affiche un message clair au lieu de corrupter la base.
4. **Première fois** : la base SQLite est créée dans `%APPDATA%\Application_Comptable\comptable.db` et les données démo sont seedées automatiquement.
   - Utilisateur démo : `demo@comptable.local` (accès direct, aucun mot de passe requis — `AUTH_DISABLED=true`).
5. **Pare-feu Windows** : si une alerte s'affiche, autorisez l'accès réseau pour `Application_Comptable.exe` (accès localhost uniquement, pas d'exposition internet).
6. **Arrêt** : fermez la console ou faites `Ctrl+C`. L'extraction et l'arrêt sont propres.

### Lancement en ligne de commande

```powershell
# Normal (ouvre le navigateur)
Application_Comptable.exe

# Sans navigateur (tests / tête-less)
Application_Comptable.exe --no-browser

# Port forcé
Application_Comptable.exe --port 8080

# Aide
Application_Comptable.exe --help
```

### Données persistantes

- **Base de données** : `%APPDATA%\Application_Comptable\comptable.db` (SQLite, jamais dans le dossier d'installation)
- **Seed démo** : créée au premier lancement si la DB est vide

## Données persistantes

- **Base de données** : `%APPDATA%\Application_Comptable\comptable.db` (SQLite + aiosqlite)
- **Jamais** dans le dossier d'installation (Program Files, etc.)
- **Seed démo** : Au premier lancement si DB vide :
- User démo : `demo@comptable.local` (accès direct, `AUTH_DISABLED=true`, aucun mot de passe requis)
- Organisation : "Ma PME (démo)"
- 3 comptes (courant, caisse, épargne)
- 12 catégories de transactions

## Intégration Frontend Next.js

Le packaging desktop utilise le mode **standalone** de Next.js (l'export statique `output: 'export'` a été abandonné : les routes dynamiques types `/transactions/[id]`, `/bilan/[id]/export` ne peuvent pas y être pré-rendues).

`build_exe.ps1` automatise tout :

1. Copie les sources `frontend/` vers un dossier de build sous `%TEMP%\kilo\comptable\frontend-build` (les `node_modules` et `.next` restent hors de la clé/disque projet)
2. Force `output: 'standalone'` dans la `next.config.js` de cette copie
3. `npm run build`, puis assemble `%TEMP%\kilo\comptable\frontend-standalone` (`.next/standalone` + `.next/static` + `public/`)
4. PyInstaller embarque ce bundle (`frontend_standalone/`) et le `node.exe` système (résolu via `NODE_EXE_PATH`, `node` dans le PATH, ou `C:\Program Files\nodejs\node.exe`)

Au lancement, `launcher.py` démarre le serveur Node standalone sur un port interne et proxifie same-origin vers FastAPI pour `/api/v1`, `/health` et `/docs`. Le frontend utilise des URLs API relatives (`/api/v1`) : il fonctionne donc quel que soit le port public attribué.

## Dépannage

### PyInstaller : "ModuleNotFoundError" au runtime
- Vérifier `hiddenimports` dans `Application_Comptable.spec`
- Ajouter les modules manquants (ex: `app.models.xxx`, `app.api.v1.endpoints.xxx`)

### Antivirus bloque l'exécutable
- Onefile PyInstaller extrait en temp → faux positifs possibles
- Solution : signer le code (codesign) ou distribuer via installateur MSI/NSIS
- Alternative : `--onedir` au lieu de `--onefile` (plus gros, moins suspect)

### aiosqlite / SQLite verrouillé
- Une seule instance à la fois (fichier DB verrouillé)
- Vérifier qu'aucun autre processus n'accède à `%APPDATA%\Application_Comptable\comptable.db`

### Frontend non servi (page minimale affichée)
- Vérifier que le bundle standalone existe : `%TEMP%\kilo\comptable\frontend-standalone\server.js`
- Vérifier que `node.exe` est trouvable (installation Node.js sur la machine de build)
- Relancer `.\build_exe.ps1` sans `-SkipFrontend` pour reconstruire le bundle

### Port déjà utilisé
- L'exécutable scanne 8000-8137
- Forcer : `Application_Comptable.exe --port 8080`

## Développement / Debug

```powershell
# Mode dev (sans PyInstaller) - depuis racine projet
cd desktop
python launcher.py --log-level DEBUG

# Avec backend/frontend sources locales
# (nécessite venv avec deps installées)
```

## Structure des dossiers à l'exécution

```
%APPDATA%\Application_Comptable\
├── comptable.db          # SQLite database (persistante)
├── application.lock      # verrou instance unique du launcher
├── launcher.log          # journal du launcher
└── frontend-node.log     # journal du frontend Node.js
```

## Sécurité

- **AUTH_DISABLED=true** : Pas d'authentification (mode kiosque/local)
- **CORS ouvert localhost** : Nécessaire pour frontend servi par même origine
- **Secret keys** : Valeurs par défaut (changer en production via variables d'env)
- **Base locale** : Données restent sur la machine utilisateur

## Licence

Propriétaire - Usage interne uniquement.