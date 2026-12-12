# RAPPORT D'AUDIT DE SÉCURITÉ - Application Gestion Comptable

**Date :** 2026-12-12  
**Scope :** Backend (FastAPI), Frontend (Next.js), Infrastructure (Docker/Nginx)  
**Méthodologie :** Analyse statique du code, configuration, dépendances, architecture  

---

## SYNTHÈSE EXÉCUTIVE

| Niveau | Nombre | Description |
|--------|--------|-------------|
| **P0 - Critique** | 8 | Faille d'authentification par défaut, injection SQL, absence de chiffrement tokens bancaires, JWT faible, pas de rate limiting applicatif |
| **P1 - Élevé** | 10 | Secrets en dur, CORS permissif, pas de rotation refresh tokens, 2FA/WebAuthn non implémentés, OAuth2 absent |
| **P2 - Moyen** | 7 | Headers de sécurité manquants, Docker root, pas de verrouillage compte, audit log incomplet |

**Écart documentation vs implémentation :** Le document `docs/architecture/securite_architecture.md` décrit RS256, OAuth2, WebAuthn, AES-256, rate limiting applicatif — **aucune de ces mesures n'est implémentée dans le code**.

---

## PROBLÈMES P0 - CRITIQUES

### P0-1 : Authentification désactivée par défaut (`auth_disabled=True`)
**Fichier :** `backend/app/config.py:10`  
**Risque :** Accès complet à l'API sans authentification (création user demo admin, lecture/écriture toutes données).  
**Correction :** Mettre `auth_disabled: bool = False` par défaut ; forcer activation via variable d'env explicite `AUTH_DISABLED=false` en production.

### P0-2 : Injection SQL dans endpoint `/system/stats`
**Fichier :** `backend/app/api/v1/endpoints/system.py:62`  
**Code :** `result = await db.execute(text(f"SELECT count(*) FROM {table}"))`  
**Risque :** Table name non validé — injection possible si `tables` devient contrôlable utilisateur.  
**Correction :** Utiliser liste blanche statique ou `sqlalchemy.inspect()` pour valider noms de tables.

### P0-3 : Tokens bancaires non chiffrés (champ `encrypted_token` vide)
**Fichiers :**  
- `backend/app/models/bank_connection.py:88` — colonne `encrypted_token: Mapped[str | None]`  
- `backend/app/schemas/bank_connection.py:55` — retourne `encrypted_token` en clair  
**Risque :** Tokens d'API bancaire (Plaid, Budget Insight, Nordigen) stockés en clair en base. Fuite = compromission comptes bancaires clients.  
**Correction :** Implémenter chiffrement AES-256-GCM (via `cryptography.fernet` ou `libsodium`) au write/read ; clé dérivée de `SECRET_KEY` + salt par organisation.

### P0-4 : JWT algorithme symétrique faible (HS256) + clé par défaut faible
**Fichiers :**  
- `backend/app/config.py:13-14` — `jwt_secret_key: str = "secret-key-change-in-production"`, `jwt_algorithm: str = "HS256"`  
- `backend/app/core/security.py:49,62` — `jwt.encode(..., settings.jwt_secret_key, algorithm=settings.jwt_algorithm)`  
**Risque :** Clé par défaut prévisible ; HS256 ne permet pas rotation de clé sans invalider tous tokens ; pas de séparation clé signature/chiffrement.  
**Correction :** Passer en RS256 (générer paire RSA) ; stocker clé privée en variable d'env / vault ; clé publique pour vérification ; rotation programmée.

### P0-5 : Absence de rate limiting applicatif (backend)
**Fichiers :** `backend/requirements.txt` (pas de `slowapi`), `backend/app/main.py` (pas de middleware rate limit)  
**Risque :** Brute-force login, énumération endpoints, DoS applicatif. Nginx a rate limiting mais contournable (direct backend:8000).  
**Correction :** Intégrer `slowapi` (limiteur Redis) sur `/auth/*` (5 req/min), `/api/*` (60 req/min) ; respecter `X-Forwarded-For`.

### P0-6 : CORS headers trop permissifs (`allow_headers=["*"]`)
**Fichiers :**  
- `backend/app/config.py:32` — `cors_headers: list[str] = ["*"]`  
- `backend/app/main.py:44` — `allow_headers=settings.cors_headers`  
**Risque :** Expose headers sensibles (Authorization, cookies) à origines non contrôlées ; facilite CSRF/XSS.  
**Correction :** Restreindre à `["Authorization", "Content-Type", "Accept", "X-Requested-With"]`.

### P0-7 : Pas de rotation / invalidation refresh tokens
**Fichiers :** `backend/app/core/security.py:52-62` (création), `backend/app/api/v1/endpoints/auth.py:145-161` (logout blacklist access token seulement)  
**Risque :** Refresh token volé = accès permanent (7 jours) ; pas de révocation à changement mot de passe / déconnexion globale.  
**Correction :** Stocker hash refresh token en base (famille token) ; rotation à chaque utilisation ; invalider famille à logout/password change.

### P0-8 : Secrets en dur dans `docker-compose.yml` (dev) et `.env.example` pré-remplis
**Fichiers :**  
- `docker-compose.yml:10-12,45-46` — `POSTGRES_PASSWORD=changeme_secure_password`, `SECRET_KEY=super_secret_jwt_key_change_in_production_32chars_min`  
- `.env.example` lignes 23, 35, 48, 100 — mots de passe par défaut identifiables  
**Risque :** Déploiement accidentel avec credentials connus ; `.env.production` contient placeholders mais structure identifie toutes clés requises.  
**Correction :** `docker-compose.yml` ne doit contenir AUCUN secret ; utiliser `.env` local (gitignoré) + secrets Docker / vault en prod.

---

## PROBLÈMES P1 - ÉLEVÉS

### P1-1 : OAuth2 Google/Microsoft configuré mais non implémenté
**Fichiers :** `backend/app/config.py:24-27` — `google_client_id`, `google_client_secret`, `microsoft_client_id`, `microsoft_client_secret`  
**Risque :** Fausse impression de SSO disponible ; endpoints `/auth/google`, `/auth/microsoft` inexistants.  
**Correction :** Implémenter `authlib` / `httpx-oauth` pour flux Authorization Code + PKCE ; stocker `state` en Redis courte durée.

### P1-2 : WebAuthn / FIDO2 modèle présent mais non implémenté
**Fichiers :**  
- `backend/app/models/user.py:62-65` — `mfa_method`, `webauthn_credential` (JSONB)  
- `backend/app/core/security.py:197-207` — seulement TOTP (`pyotp`)  
**Risque :** Admin/comptables sans MFA fort ; conformité PCI-DSS / RGPD affaiblie.  
**Correction :** Intégrer `webauthn-rp` ou `py_webauthn` ; endpoints `/auth/webauthn/register`, `/auth/webauthn/authenticate`.

### P1-3 : Codes de secours 2FA stockés en clair
**Fichier :** `backend/app/models/user.py:61` — `two_factor_backup_codes: Mapped[list[str] | None] = mapped_column(ARRAY(String()))`  
**Risque :** Fuite base = contournement 2FA complet.  
**Correction :** Stocker hash bcrypt/argon2 de chaque code (comme mots de passe) ; comparer via `verify_password()`.

### P1-4 : Pas de verrouillage compte après échecs login
**Fichiers :** `backend/app/models/user.py:74-77` — champs `failed_login_count`, `locked_until` présents mais **jamais utilisés** dans `auth.py:login()`  
**Risque :** Brute-force illimité sur `/auth/login`.  
**Correction :** Incrémenter `failed_login_count` à chaque échec ; verrouiller 15 min après 5 échecs ; réinitialiser à succès.

### P1-5 : Pas de rotation clé JWT / pas de `kid` (Key ID)
**Fichier :** `backend/app/core/security.py:40-62` — tokens sans `kid` ; clé unique statique.  
**Risque :** Impossible de rotater clé sans invalider toutes sessions ; compromis clé = tous tokens forgés.  
**Correction :** Ajouter `kid` dans header JWT ; supporter multiples clés (actuelle + précédente) ; rotation mensuelle.

### P1-6 : Mots de passe : pas de complexité (seule longueur ≥ 8)
**Fichiers :** `backend/app/schemas/user.py:19-26, 67-78` — validateur longueur seulement  
**Risque :** Mots de passe faibles acceptés (`Password123`).  
**Correction :** Exiger majuscule, minuscule, chiffre, spécial ; vérifier liste fuites (HaveIBeenPwned API ou liste locale) ; utiliser `zxcvbn` pour score.

### P1-7 : Tokens JWT retournés dans body JSON (pas HttpOnly cookies)
**Fichier :** `backend/app/api/v1/endpoints/auth.py:60-63, 113-116` — `TokenResponse` avec `access_token`, `refresh_token` en clair  
**Risque :** Vol via XSS (localStorage accessible JS) ; pas de protection `Secure; HttpOnly; SameSite=Strict`.  
**Correction :** Option A : HttpOnly cookies (recommandé) + CSRF token double-submit ; Option B : garder body mais documenter stockage sécurisé frontend (memory only).

### P1-8 : Pas de validation email vérifié avant accès complet
**Fichier :** `backend/app/models/user.py:43-45` — `email_verified` défaut `false` ; jamais vérifié dans `get_current_user()`  
**Risque :** Comptes créés avec emails tiers ; récupération compte impossible.  
**Correction :** Envoyer email vérification à inscription ; bloquer actions sensibles si `email_verified=False`.

### P1-9 : Pas de `Content-Security-Policy` header (nginx + FastAPI)
**Fichiers :** `nginx/nginx.conf` (headers lignes 97-100, 145-148) — CSP absent  
**Risque :** XSS non atténué en défense en profondeur ; injection scripts tiers.  
**Correction :** Ajouter `add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://api.example.com;" always;` (ajuster domaines).

### P1-10 : Dépendances backend potentiellement datées
**Fichier :** `backend/requirements.txt` — versions non épinglées (`>=`) ; pas de `pip-audit` en CI (seulement workflow weekly)  
**Risque :** Vulnérabilités connues non détectées en dev (ex: `python-jose<3.3.0` CVE-2022-39227).  
**Correction :** Épingler versions exactes (`==`) ; ajouter `pip-audit` en pre-commit / CI à chaque PR ; `dependabot.yml` déjà présent mais reviewing requis.

---

## PROBLÈMES P2 - MOYENS

### P2-1 : Dockerfile backend exécute en root
**Fichier :** `backend/Dockerfile` — pas de `USER` non-root  
**Risque :** Échappement conteneur = root hôte ; écriture fichiers système.  
**Correction :** Ajouter `RUN adduser --disabled-password --gecos "" appuser && chown -R appuser:appuser /app` + `USER appuser`.

### P2-2 : Headers de sécurité manquants dans FastAPI (défense en profondeur)
**Fichier :** `backend/app/main.py` — pas de middleware security headers  
**Risque :** Si nginx bypassé (dev, internal), pas de `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`.  
**Correction :** Ajouter middleware `starlette.middleware.security.SecurityHeadersMiddleware` ou custom.

### P2-3 : Audit logs incomplets (pas d'IP, user-agent, géolocalisation)
**Fichier :** `backend/app/models/audit_log.py` — champs `action`, `resource_type`, `resource_id`, `old_value`, `new_value` seulement  
**Risque :** Investigations post-incident limitées ; pas de corrélation IP suspecte.  
**Correction :** Ajouter `ip_address`, `user_agent`, `request_id` ; peupler via middleware request.

### P2-4 : Pas de `Secure` / `HttpOnly` / `SameSite` sur cookies (si migration cookies)
**Fichier :** `backend/app/core/security.py` — pas de gestion cookies  
**Risque :** Si passage cookies futur, configuration par défaut insécure.  
**Correction :** Définir constantes `COOKIE_SECURE=True`, `COOKIE_HTTPONLY=True`, `COOKIE_SAMESITE="strict"` en config.

### P2-5 : Pas de `X-Forwarded-Proto` / `X-Real-IP` trusté dans FastAPI
**Fichier :** `backend/app/main.py` — pas de `ProxyHeadersMiddleware`  
**Risque :** `request.client.host` = IP nginx interne ; rate limiting / logs IP réels impossibles.  
**Correction :** Ajouter `from starlette.middleware.proxy_headers import ProxyHeadersMiddleware` + `app.add_middleware(ProxyHeadersMiddleware, trusted_hosts="10.10.0.0/16")`.

### P2-6 : Frontend dépendances potentiellement vulnérables
**Fichier :** `frontend/package.json` — `next": "^14.2.0"`, `react": "^18.2.0"` (versions non épinglées)  
**Risque :** CVE Next.js / React non patchées (ex: Next.js < 14.2.3 middleware bypass).  
**Correction :** Épingler versions exactes ; `npm audit` + `npm audit fix` en CI ; surveiller `github.com/advisories`.

### P2-7 : Endpoint `/system/stats` accessible par tout user authentifié (pas admin only)
**Fichier :** `backend/app/api/v1/endpoints/system.py:53-55` — `@router.get("/stats")` avec `Depends(get_current_user)` seulement  
**Risque :** Fuite métriques internes (nombre users, organisations, factures) à tout employé.  
**Correction :** Ajouter `Depends(require_role("admin", "superadmin"))`.

---

## MATRICE RÉSUMÉ PAR CATÉGORIE

| Catégorie | P0 | P1 | P2 | Statut Implémentation |
|-----------|----|----|----|----------------------|
| Auth JWT / Refresh | 3 | 2 | 1 | ❌ Incomplet (HS256, pas rotation, pas cookies) |
| 2FA TOTP / WebAuthn | 0 | 2 | 0 | ⚠️ TOTP seul, WebAuthn modèle seul |
| OAuth2 Google/Microsoft | 0 | 1 | 0 | ❌ Config seulement, pas d'endpoints |
| RBAC / Multi-tenant | 1 | 0 | 1 | ⚠️ Isolation org via `organization_id` OK, mais `auth_disabled` casse tout |
| Rate Limiting | 1 | 0 | 0 | ❌ Nginx seulement, pas applicatif |
| CORS / Headers | 1 | 1 | 1 | ⚠️ CORS trop ouvert, CSP absent |
| Chiffrement tokens bancaires | 1 | 0 | 0 | ❌ Champ présent, logique absente |
| Hachage mots de passe | 0 | 1 | 0 | ⚠️ Bcrypt OK, complexité absente |
| Secrets / .env | 1 | 0 | 0 | ❌ Secrets en dur docker-compose |
| Validation entrées (Pydantic) | 0 | 0 | 0 | ✅ Correct (extra=forbid, validateurs) |
| Upload / OCR | 0 | 0 | 0 | ℹ️ Pas d'endpoints OCR trouvés |
| Injection SQL | 1 | 0 | 0 | ❌ 1 occurrence `text(f"...")` |
| XSS Frontend | 0 | 1 | 0 | ✅ Pas de `dangerouslySetInnerHTML`, CSP manquant |
| Dépendances | 0 | 1 | 1 | ⚠️ Versions non épinglées, audit weekly seulement |

---

## RECOMMANDATIONS PRIORITAIRES (TOP 5)

1. **Immédiat (P0) :** Mettre `auth_disabled=False` par défaut ; déployer correction injection SQL système.
2. **Immédiat (P0) :** Implémenter chiffrement AES-256-GCM pour `BankConnection.encrypted_token` avant toute mise en prod.
3. **Critique (P0) :** Intégrer `slowapi` rate limiting Redis sur tous endpoints `/api/*` et `/auth/*`.
4. **Critique (P0) :** Passer JWT en RS256 avec rotation clés ; stocker clé privée en vault / variable d'env sécurisée.
5. **Élevé (P1) :** Implémenter verrouillage compte après 5 échecs login + codes 2FA hashés.

---

## CONFORMITÉ DOCUMENTATION vs CODE

| Mesure documentée (`securite_architecture.md`) | Implémentée ? | Preuve |
|------------------------------------------------|---------------|--------|
| JWT RS256 asymétrique | ❌ | `jwt_algorithm="HS256"` (config.py:14) |
| Access token 15 min | ❌ | `access_token_expire_minutes=30` (config.py:15) |
| Refresh token rotation | ❌ | Pas de rotation dans `security.py` / `auth.py` |
| HttpOnly cookies Secure SameSite=Strict | ❌ | Tokens dans body JSON |
| OAuth2 Google/Microsoft/Apple/GitHub | ❌ | Config seulement, pas endpoints |
| WebAuthn/FIDO2 obligatoire admins | ❌ | Modèle seul, pas implémentation |
| AES-256 données sensibles | ❌ | Champ `encrypted_token` non chiffré |
| Rate limiting Redis + slowapi | ❌ | Nginx seulement, pas `slowapi` dans requirements |
| CSP headers | ❌ | Absent nginx.conf |
| Docker non-root | ❌ | Dockerfile sans USER |
| SAST/SCA/DAST CI | ✅ | `.github/workflows/security.yml` complet |

---

## CONCLUSION

L'application présente **des failles critiques bloquantes pour une mise en production** (P0-1, P0-3, P0-4, P0-5). L'écart entre l'architecture de sécurité documentée et l'implémentation réelle est total sur les piliers auth, chiffrement, rate limiting. 

**Ne pas déployer en production avant correction de tous les P0.** Estimation effort correction P0 : ~2-3 semaines développeur senior (auth, chiffrement, rate limit, JWT RS256, tests).