# Roadmap de Développement — Application SaaS de Gestion Comptable

> **Version du document :** 1.0  
> **Date de publication :** 13 septembre 2026  
> **Durée totale estimée :** 18-24 mois  
> **Responsable :** Équipe Produit & Architecture  
> **Statut général :** En cours de planification

---

## Table des matières

1. [Vision et Objectifs Globaux](#1-vision-et-objectifs-globaux)
2. [Métriques de Progression Récapitulatives](#2-métriques-de-progression-récapitulatives)
3. [Jalons Critiques](#3-jalons-critiques)
4. [Phase 0 — Setup Initial](#4-phase-0--setup-initial)
5. [Phase 1 — Core MVP](#5-phase-1--core-mvp)
6. [Phase 2 — Module Facturation](#6-phase-2--module-facturation)
7. [Phase 3 — Module Trésorerie](#7-phase-3--module-trésorerie)
8. [Phase 4 — Module Conformité](#8-phase-4--module-conformité)
9. [Phase 5 — Module IA](#9-phase-5--module-ia)
10. [Phase 6 — Infrastructure & Ops](#10-phase-6--infrastructure--ops)
11. [Plan de Mitigation des Risques](#11-plan-de-mitigation-des-risques)
12. [Glossaire](#12-glossaire)

---

## 1. Vision et Objectifs Globaux

L'application SaaS de gestion comptable vise à offrir une solution complète, modulaire et évolutive pour les petites et moyennes entreprises (PME), les cabinets comptables et les indépendants. La plateforme couvrira l'ensemble du cycle comptable : de la saisie des transactions à la production de bilans, en passant par la facturation, la gestion de trésorerie et la conformité fiscale.

**Objectifs stratégiques :**

- Offrir une expérience utilisateur intuitive réduisant le temps de prise en main à moins de 2 heures
- Garantir la conformité réglementaire avec les normes comptables françaises et européennes
- Intégrer l'intelligence artificielle pour automatiser les tâches répétitives (saisie, catégorisation, prédiction)
- Assurer une scalabilité technique permettant de passer de 100 à 100 000 utilisateurs sans refonte majeure
- Fournir un système de reporting en temps réel avec des tableaux de bord personnalisables

---

## 2. Métriques de Progression Récapitulatives

| Phase | Nom | Progression Globale | Durée Estimée | Statut |
|-------|-----|---------------------|---------------|--------|
| Phase 0 | Setup Initial | [x] **39%** |
| Phase 1 | Core MVP | [x] **53%** |
| Phase 2 | Module Facturation | [x] **25%** |
| Phase 3 | Module Trésorerie | [x] **60%** |
| Phase 4 | Module Conformité | [x] **25%** |
| Phase 5 | Module IA | [x] **29%** |
| Phase 6 | Infrastructure & Ops | [x] **28%** |
| **TOTAL** | **Projet Complet** | **[x]** | **36%** | **En planification** |

### Progression Cumulée par Module

| Mois | Phase Active | Progression Cumulée (Jours) | Livrables Clés |
|------|-------------|----------------------------|----------------|
| Mois 1 | Phase 0 | 0% | Environnement, CI/CD, Auth |
| Mois 2-3 | Phase 1 | 15% | MVP Utilisateurs, Transactions, Dashboard |
| Mois 4-5 | Phase 2 | 32% | Facturation, Devis, Portail Client |
| Mois 6-7 | Phase 3 | 52% | Cash-flow, Dashboard 360°, Alertes |
| Mois 8-9 | Phase 4 | 70% | TVA, Bilan, FEC, Audit |
| Mois 10-12 | Phase 5 | 85% | OCR, ML Catégorisation, Prédictions |
| Mois 12-14 | Phase 6 | 100% | Docker, Monitoring, Tests Complets |

---

## 3. Jalons Critiques

| Jalon | Date Cible | Phase | Description | Critère de Validation |
|-------|-----------|-------|-------------|----------------------|
| **J0 — Kick-off** | 15/09/2026 | Phase 0 | Lancement officiel du projet | Réunion de lancement tenue, équipe constituée |
| **J1 — Environment Ready** | 06/10/2026 | Phase 0 | Environnement de développement opérationnel | CI/CD fonctionne, base de données déployée |
| **J2 — Auth Opérationnelle** | 20/10/2026 | Phase 0 | Système d'authentification fonctionnel | Inscription, connexion, reset mot de passe testés |
| **J3 — MVP Démo** | 15/12/2026 | Phase 1 | Démonstration du MVP aux parties prenantes | Utilisateurs, transactions, dashboard fonctionnels |
| **J4 — Beta Ouverte** | 15/02/2027 | Phase 2 | Ouverture en bêta à 50 utilisateurs pilotes | Facturation + Portail Client accessibles |
| **J5 — Lancement V1** | 01/05/2027 | Phase 2-3 | Lancement production V1 | Facturation, Trésorerie, Conformité de base |
| **J6 — Conformité Certifiée** | 01/08/2027 | Phase 4 | Validation conformité TVA/FEC | Audit externe réussi |
| **J7 — IA Beta** | 15/10/2027 | Phase 5 | Démonstration fonctionnalités IA | OCR et catégorisation ML opérationnels |
| **J8 — Production Scaling** | 15/01/2028 | Phase 6 | Déploiement production à grande échelle | Monitoring, Docker, CI/CD en production |
| **J9 — GA (General Availability)** | 01/04/2028 | Phase 6 | Lancement commercial complet | Tous les modules validés, SLA défini |

---

## 4. Phase 0 — Setup Initial

**Progression Globale : [x] 39%**  
**Durée estimée :** 3-4 semaines  
**Objectif :** Établir l'infrastructure technique fondamentale, l'arborescence du projet, les outils de développement et le système d'authentification de base.

### 4.1 Arborescence et Configuration du Projet

**[ ] Tâche 0.1 — Initialisation du dépôt Git et structure de projet**

- **Description complète :** Créer le dépôt Git initial avec une structure de répertoires claire et maintenable. Définir les conventions de nommage, les branches strategies (Git Flow), les fichiers `.gitignore`, `.editorconfig`, et les templates de commits (Conventional Commits). La structure doit séparer clairement le frontend, le backend, les configurations et la documentation.

- **Dépendances :** Aucune (tâche initiale)

- **Critères d'acceptation :**
  - [ ] Dépôt Git créé avec README.md complet
  - [ ] Structure de répertoires validée par l'équipe
  - [ ] `.gitignore` couvre Node.js, Python, IDE, OS
  - [ ] Conventional Commits documentés et adoptés
  - [ ] Branche `main` protégée, branches `develop`, `feature/*`, `hotfix/*` configurées

- **Estimation :** 2 jours/hommes

- **Risques identifiés :**
  - **Risque faible :** Désaccord sur la structure de répertoires → Mitigation : Atelier de 2h en début de phase pour valider l'architecture
  - **Risque faible :** Oubli de fichiers sensibles dans le dépôt → Mitigation : Review exhaustive du `.gitignore` + `git-secrets`

- **Alternatives techniques :**
  - **Alternative A :** Monorepo avec packages séparés (Nx, Turborepo) → Plus complexe mais évolutif
  - **Alternative B :** Polyrepo avec repo séparé par service → Simpler initialement mais coordination accrue

---

**[x]** Tâche 0.2 — Configuration de l'environnement de développement local**

- **Description complète :** Mettre en place un environnement de développement unifié pour tous les développeurs. Cela inclut l'installation et la configuration des outils essentiels (Node.js, Python, Docker, Docker Compose), les fichiers `.env.example`, les scripts de démarrage rapide (`make dev` ou `npm run dev`), et la documentation d'installation. L'objectif est que tout nouveau développeur puisse démarrer en moins de 30 minutes.

- **Dépendances :** Tâche 0.1

- **Critères d'acceptation :**
  - [ ] Script de démarrage fonctionnel sur machines Windows et Mac
  - [x] Docker Compose configuré avec tous les services de base
  - [ ] Fichier `.env.example` complet avec toutes les variables nécessaires
  - [ ] Documentation d'installation dans `docs/setup.md`
  - [ ] Au moins 2 développeurs ont validé le setup sur leur machine

- **Estimation :** 3 jours/hommes

- **Risques identifiés :**
  - **Risque moyen :** Incompatibilités OS entre membres de l'équipe → Mitigation : Test sur Windows, Mac et Linux
  - **Risque moyen :** Docker non disponible ou version obsolète → Mitigation : Documentation des versions requises + fallback sans Docker

- **Alternatives techniques :**
  - **Alternative A :** Dev containers VS Code → Environnement reproductible mais nécessite VS Code
  - **Alternative B :** Scripts d'installation manuels par OS → Plus flexible mais moins reproductible

---

**[x]** Tâche 0.3 — Configuration CI/CD (Intégration Continue / Déploiement Continu)**

- **Description complète :** Configurer un pipeline CI/CD complet avec GitHub Actions (ou GitLab CI). Le pipeline doit inclure : linting automatique, tests unitaires, build, analysis de code (SonarQube/SonarCloud), et déploiement automatique sur un environnement de staging. La configuration doit supporter les PR checks et le déploiement sur `main` vers la production.

- **Dépendances :** Tâches 0.1, 0.2

- **Critères d'acceptation :**
  - [x] Pipeline CI déclenché automatiquement sur PR
  - [ ] Linting, tests unitaires, et build passent dans le pipeline
  - [ ] Déploiement automatique sur staging après merge sur `develop`
  - [ ] Badges de statut visibles dans le README
  - [ ] Pipeline exécuté avec succès au moins 3 fois

- **Estimation :** 4 jours/hommes

- **Risques identifiés :**
  - **Risque moyen :** Pipeline trop lent (>15 min) → Mitigation : Parallélisation des jobs, caching des dépendances
  - **Risque moyen :** Secrets exposés dans les logs → Mitigation : Utilisation des secrets GitHub Actions, mask des variables sensibles

- **Alternatives techniques :**
  - **Alternative A :** GitLab CI → Intégré à GitLab mais moins flexible pour du multi-OS
  - **Alternative B :** Jenkins → Plus puissant mais maintenance lourde
  - **Alternative C :** Vercel/Netlify pour le frontend + GitHub Actions pour le backend → Spécialisé mais couplage limité

---

**[x]** Tâche 0.4 — Configuration de la base de données et ORM**

- **Description complète :** Configurer la base de données PostgreSQL (production) et SQLite/PostgreSQL (développement). Mettre en place l'ORM (Prisma, TypeORM, ou SQLAlchemy selon la stack) avec les premiers modèles de données (User, Organization, Transaction). Configurer les migrations automatiques, les seeds pour le développement, et les scripts de sauvegarde.

- **Dépendances :** Tâches 0.1, 0.2

- **Critères d'acceptation :**
  - [ ] Base PostgreSQL fonctionnelle en local via Docker
  - [ ] ORM configuré avec connexion réussie
  - [x] Au moins 5 modèles de base créés (User, Org, Transaction, Category, Account)
  - [ ] Migrations automatiques fonctionnelles
  - [ ] Script de seed avec données de test opérationnel
  - [ ] Tests de migration aller/retour validés

- **Estimation :** 3 jours/hommes

- **Risques identifiés :**
  - **Risque moyen :** Incompatibilité d'ORM avec certaines fonctionnalités SQL avancées → Mitigation : Validation préalable des requêtes complexes
  - **Risque faible :** Performances des migrations en production → Mitigation : Migrations horizontales, index préalables

- **Alternatives techniques :**
  - **Alternative A :** Prisma (TypeScript) → Excellent DX mais overhead de compilation
  - **Alternative B :** TypeORM (TypeScript) → Plus flexible mais maintenance plus lourde
  - **Alternative C :** SQLAlchemy (Python) si backend Python → Mature mais stack différente
  - **Alternative D :** MongoDB → Schema-less mais inadapté aux données comptables structurées

---

**[x]** Tâche 0.5 — Authentification de base (Inscription, Connexion, Reset)**

- **Description complète :** Implémenter le système d'authentification complet : inscription par email/mot de passe avec validation email, connexion, reset de mot de passe par email, déconnexion, et gestion des sessions. Intégrer JWT (JSON Web Tokens) pour l'API et cookies sécurisés pour le frontend. Implémenter la gestion des rôles utilisateur (Admin, Comptable, Lecture seule) et la logique multi-organisations (un utilisateur peut appartenir à plusieurs organisations).

- **Dépendances :** Tâches 0.1, 0.2, 0.4

- **Critères d'acceptation :**
  - [x] Inscription avec email + mot de passe fonctionnelle
  - [ ] Vérification email obligatoire avant accès
  - [x] Connexion avec JWT + refresh token
  - [ ] Reset mot de passe par email fonctionnel
  - [ ] Déconnexion invalide les tokens côté serveur
  - [ ] Rôles (Admin, Comptable, Lecture seule) opérationnels
  - [ ] Multi-tenancy (organisation) fonctionnelle
  - [ ] Tests de sécurité : SQL injection, XSS, CSFR validés
  - [ ] Rate limiting sur les endpoints d'authentification

- **Estimation :** 5 jours/hommes

- **Risques identifiés :**
  - **Risque élevé :** Vulnérabilité dans le système d'authentification → Mitigation : Audit de sécurité, utilisation de bibliothèques éprouvées (Passport.js, Auth0 comme fallback), tests de pénétration
  - **Risque moyen :** Gestion des tokens JWT complexe (refresh, revocation) → Mitigation : Blacklist de tokens Redis, rotation des refresh tokens
  - **Risque moyen :** Envoi d'emails en production (SMTP) → Mitigation : Service email tiers (SendGrid, Mailgun), sandbox en développement

- **Alternatives techniques :**
  - **Alternative A :** Auth0 / Clerk / Supabase Auth → Externalisé, rapide mais coût récurrent et dépendance tierce
  - **Alternative B :** OAuth2 / SSO uniquement → Suffisant pour B2B mais exclut les particuliers
  - **Alternative C :** Session-based auth → Plus simple mais moins scalable pour SPA/API

---

**[x]** Tâche 0.6 — Architecture de base et configuration des services fondamentaux**

- **Description complète :** Définir et implémenter l'architecture de base de l'application : structure du backend (API REST ou GraphQL), configuration du serveur web (Nginx reverse proxy), configuration CORS, logging structuré (Winston/Pino), gestion des erreurs centralisée, validation des entrées (Zod/Joi/Yup), et configuration de la file de messages (RabbitMQ ou Redis Pub/Sub pour les tâches asynchrones futures).

- **Dépendances :** Tâches 0.1, 0.2, 0.5

- **Critères d'acceptation :**
  - [ ] API REST (ou GraphQL) avec endpoints de test fonctionnels
  - [x] CORS correctement configuré pour les origines dev et prod
  - [ ] Logging structuré avec niveaux (debug, info, warn, error)
  - [x] Gestion des erreurs centralisée avec codes HTTP cohérents
  - [ ] Validation des entrées sur tous les endpoints
  - [ ] Redis configuré pour cache et queue de messages
  - [ ] Documentation API (Swagger/OpenAPI) générée automatiquement

- **Estimation :** 4 jours/hommes

- **Risques identifiés :**
  - **Risque moyen :** Choix d'architecture trop rigide → Mitigation : Architecture hexagonale/clean code pour permettre l'évolution
  - **Risque faible :** Configuration CORS incorrecte en production → Mitigation : Whitelist d'origines strictes, variable d'environnement

- **Alternatives techniques :**
  - **Alternative A :** REST API → Standard, simple, cacheable
  - **Alternative B :** GraphQL → Flexible pour le frontend mais plus complexe à optimiser
  - **Alternative C :** tRPC → Type-safe mais limité aux stacks TypeScript
---

## 5. Phase 1 — Core MVP

**Progression Globale : [x] 53%**  
**Durée estimée :** 10-14 semaines  
**Objectif :** Livrer un MVP fonctionnel permettant aux utilisateurs de créer un compte, d'effectuer des transactions de base, et de visualiser un dashboard minimal avec des indicateurs clés de performance comptable.

### 5.1 Module Utilisateurs et Organisations

**[x]** Tâche 1.1 — Gestion complète des profils utilisateurs**

- **Description complète :** Développer l'ensemble des fonctionnalités de gestion de profil : vue profil détaillée avec avatar, nom, prénom, email, téléphone, entreprise, bio ; édition de profil avec formulaire validé ; upload d'avatar (image) avec redimensionnement et stockage S3/Cloudinary ; préférences utilisateur (langue, fuseau horaire, notifications) ; historique des modifications de profil ; et suppression de compte avec confirmation et anonymisation des données.

- **Dépendances :** Tâches 0.4, 0.5, 0.6

- **Critères d'acceptation :**
  - [x] Page profil accessible avec toutes les informations affichées
  - [ ] Édition profil avec validation côté client et serveur
  - [ ] Upload d'avatar fonctionnel (jpg, png, max 5Mo) avec crop
  - [ ] Préférences sauvegardées et appliquées immédiatement
  - [ ] Suppression de compte avec confirmation email + délai de grâce 30 jours
  - [ ] Tests unitaires et d'intégration couvrant 80% du code

- **Estimation :** 5 jours/hommes

- **Risques identifiés :**
  - **Risque moyen :** RGPD — suppression de données incomplète → Mitigation : Audit de toutes les tables, suppression en cascade ou anonymisation pseudonyme
  - **Risque faible :** Performance de l'upload d'images → Mitigation : CDN, lazy loading, images optimisées

- **Alternatives techniques :**
  - **Alternative A :** Cloudinary pour les images → Redimensionnement automatique, mais dépendance externe
  - **Alternative B :** S3 + Lambda pour le traitement → Plus contrôlé mais plus complexe
  - **Alternative C :** Stockage local avec nginx → Simple mais non scalable

---

**[x]** Tâche 1.2 — Gestion des organisations et équipes**

- **Description complète :** Implémenter le système multi-organisations permettant à chaque utilisateur de créer, rejoindre, et gérer des organisations. Fonctionnalités : création d'organisation avec nom, SIRET, secteur d'activité ; invitation de membres par email avec rôle assigné (Admin, Comptable, Lecture seule) ; gestion des invitations en attente ; modification/suppression de membres ; transfer de propriété ; et leave/exit organization. Chaque organisation est isolée dans la base de données (multi-tenancy par row-level security).

- **Dépendances :** Tâches 0.4, 0.5, 0.6, 1.1

- **Critères d'acceptation :**
  - [ ] Création d'organisation avec toutes les informations requises
  - [ ] Invitation par email avec lien valide 7 jours
  - [x] 3 rôles distincts avec permissions différentes
  - [ ] Row-level security actif : chaque utilisateur ne voit que ses organisations
  - [ ] Transfer de propriété avec confirmation et délai de sécurité
  - [ ] Un utilisateur peut appartenir à maximum 10 organisations
  - [ ] Tests d'isolement multi-tenancy validés

- **Estimation :** 6 jours/hommes

- **Risques identifiés :**
  - **Risque élevé :** Fuite de données entre organisations → Mitigation : Tests d'intégration systématiques de séparation, RLS PostgreSQL, audit régulier
  - **Risque moyen :** Gestion des invitations expirées → Mitigation : Cron de nettoyage, notifications avant expiration

- **Alternatives techniques :**
  - **Alternative A :** Row-Level Security PostgreSQL → Isolation forte au niveau DB
  - **Alternative B :** Schema séparé par organisation → Isolation totale mais maintenance lourde
  - **Alternative C :** Base séparée par organisation → Maximum d'isolation mais complexité opérationnelle

---

**[x]** Tâche 1.3 — Système de Plan Comptable et Catégories**

- **Description complète :** Créer un système de plan comptable configurable permettant aux organisations de définir leurs catégories comptables. Inclure : plan comptable français standard (PCG) pré-chargé avec les 10 classes ; possibilité de créer des sous-catégories personnalisées ; assignation de catégories aux transactions ; tags et labels personnalisables ; et archive/mise à jour des plans comptables historiques avec versioning.

- **Dépendances :** Tâches 0.4, 0.6, 1.2

- **Critères d'acceptation :**
  - [x] Plan comptable PCG pré-chargé avec les 10 classes et 412 comptes standards
  - [ ] Possibilité de créer des catégories personnalisées illimitées
  - [ ] Arborescence illimitée de sous-catégories (depth max 5)
  - [ ] Tags et labels assignables aux transactions
  - [ ] Versioning du plan comptable (historique des modifications)
  - [ ] Import/Export du plan comptable en CSV

- **Estimation :** 5 jours/hommes

- **Risques identifiés :**
  - **Risque moyen :** Complexité du plan comptable PCG → Mitigation : Mapping simplifié pour les PME, plan comptable international comme alternative
  - **Risque faible :** Confusion des catégories → Mitigation : Interface intuitive avec preview, catégories favorites

- **Alternatives techniques :**
  - **Alternative A :** Plan comptable fixe → Simple mais non flexible
  - **Alternative B :** Catégories basées sur l'IA → Automatique mais nécessite Phase 5

---

### 5.2 Module Transactions

**[x]** Tâche 1.4 — Saisie et gestion des transactions manuelles**

- **Description complète :** Développer l'interface de saisie manuelle des transactions pour les utilisateurs. Inclure : formulaire de création de transaction (date, montant, description, catégorie, compte, type : débit/crédit, pièce justificative) ; liste des transactions avec recherche, filtres (date, catégorie, montant, organisation) et tri ; édition et suppression de transactions ; double écriture comptable (débit et crédit liés) ; et import de transactions par CSV/OFX/QIF.

- **Dépendances :** Tâches 0.4, 0.6, 1.1, 1.2, 1.3

- **Critères d'acceptation :**
  - [x] Formulaire de transaction complet et validé
  - [ ] Liste des transactions avec recherche textuelle et 5 filtres
  - [ ] Modification et suppression avec confirmation
  - [ ] Double écriture comptable vérifiée (total débits = total crédits)
  - [ ] Import CSV/OFX/QIF avec mapping des colonnes
  - [ ] Export des transactions en CSV et PDF

- **Estimation :** 8 jours/hommes

- **Risques identifiés :**
  - **Risque élevé :** Erreurs comptables dans la saisie manuelle → Mitigation : Validation en temps réel, double écriture, alertes de déséquilibre
  - **Risque moyen :** Import de fichiers corrompus → Mitigation : Validation du format, preview avant import, rollback en cas d'erreur

- **Alternatives techniques :**
  - **Alternative A :** Saisie simple (débit/crédit) → Plus simple mais moins rigoureux
  - **Alternative B :** Import bancaire uniquement (OCR/API) → Automatisé mais nécessite Phase 5

---

**[ ] Tâche 1.5 — Connexion bancaire (Open Banking / API bancaire)**

- **Description complète :** Implémenter la connexion aux comptes bancaires via les API d'Open Banking (PSD2 en Europe). Inclure : authentification auprès des banques via les agrégateurs (Plaid, TrueLayer, ou Yodlee) ; récupération automatique des transactions ; mapping automatique des transactions bancaires vers les catégories comptables ; gestion des réconciliations ; et support de multiples banques.

- **Dépendances :** Tâches 0.5, 0.6, 1.2, 1.3, 1.4

- **Critères d'acceptation :**
  - [ ] Connexion à au moins 3 banques via agrégateur fonctionnelle
  - [ ] Récupération automatique des transactions (dernier 90 jours)
  - [ ] Mapping automatique avec taux de réussite > 70%
  - [ ] Réconciliation manuelle et automatique
  - [ ] Gestion des sessions d'authentification bancaire (token refresh)
  - [ ] Support multi-banques (minimum 3)

- **Estimation :** 10 jours/hommes

- **Risques identifiés :**
  - **Risque élevé :** Dépendance à des API tierces (Plaid, etc.) → Mitigation : Abstraction layer, fallback manuel, multi-fournisseur
  - **Risque élevé :** Disponibilité des API bancaires → Mitigation : Cache local, retry avec backoff exponentiel, mode dégradé
  - **Risque moyen :** Sécurité des données bancaires → Mitigation : Chiffrement au repos, tokens sécurisés, audit de sécurité

- **Alternatives techniques :**
  - **Alternative A :** Plaid → Couverture US forte, limité en Europe
  - **Alternative B :** TrueLayer → Excellent en Europe, PSD2 natif
  - **Alternative C :** Développement maison (screen scraping) → Dangereux, non conforme PSD2, déconseillé
  - **Alternative D :** Yodlee → Global mais coûteux

---

### 5.3 Dashboard Minimal

**[x]** Tâche 1.6 — Dashboard minimal avec KPIs comptables**

- **Description complète :** Créer un tableau de bord utilisateur affichant les indicateurs clés de performance comptable. Inclure : solde total des comptes ; revenus et dépenses du mois en cours (et comparaison avec mois précédent) ; graphique d'évolution mensuelle des dépenses (12 derniers mois) ; top 5 des catégories de dépenses ; transactions récentes ; et alertes de besoin d'attention (découvert, facture échéante, etc.). Le dashboard doit être responsive et accessible (WCAG 2.1 AA).

- **Dépendances :** Tâches 0.4, 0.6, 1.1, 1.2, 1.3, 1.4

- **Critères d'acceptation :**
  - [x] Solde total calculé et affiché en temps réel
  - [ ] Revenus/Dépenses du mois avec comparaison M-1
  - [ ] Graphique en barres (12 mois) avec Chart.js ou équivalent
  - [x] Top 5 catégories de dépenses
  - [ ] Liste des 10 dernières transactions
  - [ ] Design responsive (mobile, tablette, desktop)
  - [ ] Accessibilité WCAG 2.1 AA validée (contraste, navigation clavier, screen reader)
  - [ ] Temps de chargement < 2 secondes

- **Estimation :** 7 jours/hommes

- **Risques identifiés :**
  - **Risque moyen :** Performance des graphiques avec gros volumes → Mitigation : Agrégation serveur, pagination, virtualisation
  - **Risque faible :** Inaccessibilité des graphiques → Mitigation : Texte alternatif, tableaux de données accessibles

- **Alternatives techniques :**
  - **Alternative A :** Chart.js → Léger, flexible, communautaire
  - **Alternative B :** Recharts → Plus riche mais plus lourd
  - **Alternative C :** D3.js → Maximum de contrôle mais complexité élevée
  - **Alternative D :** Composants SaaS (MUI Charts, Ant Design) → Intégré mais dépendance forte

---

**[x]** Tâche 1.7 — Gestion des comptes et soldes**

- **Description complète :** Implémenter le module de gestion des comptes bancaires et comptables : ajout de comptes (banque, cash, carte bancaire, tiers) ; saisie des soldes initiaux ; suivi des soldes en temps réel ; rapprochement bancaire (matching des transactions importées avec les transactions saisies manuellement) ; et état des comptes avec détail des opérations.

- **Dépendances :** Tâches 0.4, 0.6, 1.3, 1.4, 1.5, 1.6

- **Critères d'acceptation :**
  - [x] Ajout de comptes avec type, solde initial, et devise
  - [ ] Suivi des soldes mis à jour automatiquement
  - [ ] Rapprochement bancaire avec matching automatique et manuel
  - [ ] État des comptes avec détail filtrable
  - [ ] Support multi-devises avec taux de change

- **Estimation :** 6 jours/hommes

- **Risques identifiés :**
  - **Risque moyen :** Rapprochement bancaire complexe (doublons, décalages) → Mitigation : Algorithme de matching en 3 étapes (exact, flou, manuel)
  - **Risque faible :** Conversion de devises inexacte → Mitigation : API de taux de change (exchangerate.host), cache 1h

- **Alternatives techniques :**
  - **Alternative A :** Rapprochement automatique total → Ambitieux mais risqué
  - **Alternative B :** Rapprochement semi-automatique (suggère, l'utilisateur confirme) → Plus sûr et user-friendly
  - **Alternative C :** Aucun rapprochement → Simple mais non professionnel

---

**[x]** Tâche 1.8 — Système de notifications et alertes basique**

- **Description complète :** Implémenter un système de notifications internes et par email pour alertes critiques : solde insuffisant, facture échéante proche, transaction inhabituelle de grande valeur, et rappel d'échéances fiscales. Le système doit permettre à l'utilisateur de configurer ses préférences de notification (email, in-app, push) et de gérer un historique des notifications reçues.

- **Dépendances :** Tâches 0.5, 0.6, 1.1, 1.6

- **Critères d'acceptation :**
  - [x] Notifications in-app avec badge count
  - [ ] Notifications email pour alertes critiques
  - [ ] 4 types d'alertes configurés (solde, facture, transaction, fiscal)
  - [ ] Centre de préférences de notification
  - [ ] Historique des notifications avec marquage lu/non lu
  - [ ] Tests de délai et de justesse des alertes validés

- **Estimation :** 4 jours/hommes

- **Risques identifiés :**
  - **Risque moyen :** Trop de notifications (spam) → Mitigation : Configurabilité fine, cooldown, filtrage intelligent
  - **Risque faible :** Emails non délivrés (spam) → Mitigation : Domaine authentifié (SPF, DKIM, DMARC), monitoring de délivrabilité

- **Alternatives techniques :**
  - **Alternative A :** Firebase Cloud Messaging → Push mobile mais dépendance Google
  - **Alternative B :** Pusher / Ably → Temps réel mais coût récurrent
  - **Alternative C :** WebSocket maison → Contrôle total mais maintenance lourde

---

## Métriques de Progression — Phase 1

| Tâche | Statut | Progression |
|-------|--------|------------|
| Tâche 1.1 — Gestion des profils | [x] | 25% |
| Tâche 1.2 — Organisations et équipes | [x] | 50% |
| Tâche 1.3 — Plan comptable et catégories | [x] | 50% |
| Tâche 1.4 — Transactions manuelles | [x] | 25% |
| Tâche 1.5 — Connexion bancaire | [ ] | 0% |
| Tâche 1.6 — Dashboard minimal | [x] | 75% |
| Tâche 1.7 — Gestion des comptes | [x] | 75% |
| Tâche 1.8 — Notifications et alertes | [x] | 75% |
| **Total Phase 1** | **[x]** | **53%** |
---

## 6. Phase 2 — Module Facturation

**Progression Globale : [x] 25%**  
**Durée estimée :** 8-10 semaines  
**Objectif :** Permettre la création, gestion et envoi de devis et factures, l'accès client via un portail dédié, et le suivi des paiements.

### 6.1 Module Devis

**[x]** Tâche 2.1 — Création et gestion des devis**

- **Description complète :** Développer un module complet de gestion de devis (quotes) permettant aux utilisateurs de créer des devis professionnels. Fonctionnalités : template de devis personnalisable avec logo et couleurs de l'entreprise ; ligne par ligne avec description, quantité, prix unitaire, TVA, montant total ; calcul automatique des totaux HT, TVA, TTC ; statut du devis (brouillon, envoyé, accepté, refusé, expiré) ; versioning des devis ; import d'éléments depuis le catalogue produits/services ; et génération PDF.

- **Dépendances :** Tâches 0.4, 0.6, 1.3

- **Critères d'acceptation :**
  - [x] Formulaire de création de devis avec lignes dynamiques
  - [x] Calcul automatique HT/TVA/TTC avec taux TVA configurable
  - [ ] Templates personnalisables (logo, couleurs, mentions légales)
  - [ ] 5 statuts de devis gérés (brouillon, envoyé, accepté, refusé, expiré)
  - [ ] Versioning avec historique complet
  - [ ] Génération PDF de qualité professionnelle
  - [ ] Import depuis catalogue produits/services
  - [ ] Envoi par email intégré avec suivi d'ouverture

- **Estimation :** 6 jours/hommes

- **Risques identifiés :**
  - **Risque moyen :** Calcul TVA incorrect selon la juridiction → Mitigation : Base de données des taux TVA par pays/région, validation par expert-comptable
  - **Risque faible :** Templates HTML complexes mal rendus en PDF → Mitigation : Test sur plusieurs générateurs PDF, fallback simple

- **Alternatives techniques :**
  - **Alternative A :** Puppeteer/Playwright pour PDF → Bon rendu HTML/CSS mais lourd
  - **Alternative B :** pdfkit (Node.js) → Léger mais contrôle limité du rendu
  - **Alternative C :** LibreOffice en ligne de commande → Gratuit mais dépendant de l'installation
  - **Alternative D :** Service API (PDF.co, Boldsign) → Externalisé mais coût par document

---

**[ ] Tâche 2.2 — Catalogue produits et services**

- **Description complète :** Créer un catalogue de produits et services réutilisables dans les devis et factures. Inclure : ajout de produits (nom, référence, catégorie, prix HT, TVA applicable, unité, description) ; gestion du stock (quantité disponible, seuil d'alerte) ; catégories de produits ; prix multiples (HT/TTC) ; tarifs spéciaux par client ; historique des prix ; et import/export CSV du catalogue.

- **Dépendances :** Tâches 0.4, 0.6, 1.3, 2.1

- **Critères d'acceptation :**
  - [ ] Ajout de produits avec toutes les informations
  - [ ] Catégorisation des produits
  - [ ] Gestion du stock avec seuils d'alerte
  - [ ] Prix HT et TTC associés
  - [ ] Tarifs spéciaux par client
  - [ ] Historique des modifications de prix
  - [ ] Import/Export CSV

- **Estimation :** 5 jours/hommes

- **Risques identifiés :**
  - **Risque moyen :** Gestion des prix multiples complexe → Mitigation : Règle de priorité claire, validation manuelle
  - **Risque faible :** Stock non synchronisé → Mitigation : Mise à jour temps réel, notifications de seuil

- **Alternatives techniques :**
  - **Alternative A :** Catalogue fixe → Simple mais non flexible
  - **Alternative B :** Catalogue intelligent avec suggestions IA → Nécessite Phase 5

---

### 6.2 Module Factures

**[x]** Tâche 2.3 — Création et gestion des factures**

- **Description complète :** Développer le module de facturation complet : création de factures à partir de devis acceptés ou de saisie manuelle ; lignes de facture avec les mêmes fonctionnalités que les devis ; numérotation automatique des factures selon la norme NF525 (chrono, séquentiel, unique) ; gestion des statuts (brouillon, émise, payée, partiellement payée, annulée) ; génération PDF ; et envoi par email avec accusé de réception.

- **Dépendances :** Tâches 0.4, 0.6, 1.3, 2.1, 2.2

- **Critères d'acceptation :**
  - [ ] Création de factures manuelle et depuis devis
  - [ ] Numérotation automatique conforme NF525
  - [x] Calcul automatique HT/TVA/TTC
  - [ ] 5 statuts de facture gérés
  - [ ] Génération PDF avec watermark « paid » quand payée
  - [ ] Envoi email avec accusé de réception
  - [ ] Annulation de facture avec motif et versioning
  - [ ] Duplique de facture (copie)

- **Estimation :** 7 jours/hommes

- **Risques identifiés :**
  - **Risque élevé :** Non-conformité NF525 → Mitigation : Validation par expert-comptable, audit régulier de la numérotation
  - **Risque moyen :** Annulation/avoir complexe → Mitigation : Flux de validation en 2 étapes, historique complet

- **Alternatives techniques :**
  - **Alternative A :** Numérotation par base de données → Simple mais risquée en cas de concurrence
  - **Alternative B :** Numérotation par séquence atomique → Plus sûr mais nécessite gestion de transaction

---

**[x]** Tâche 2.4 — Gestion des avoirs (Avoirs fiscaux et commerciaux)**

- **Description complète :** Implémenter le système d'avoirs pour corriger ou annuler des factures émises. Inclure : création d'avoir liée à une facture existante ; calcul automatique du montant restant de la facture ; choix entre avoir commercial (suspension) et avoir fiscal (annulation avec crédit d'impôt) ; workflow de validation ; et intégration avec le module de conformité pour la TVA.

- **Dépendances :** Tâches 0.4, 0.6, 1.3, 2.3

- **Critères d'acceptation :**
  - [x] Création d'avoir liée à une facture avec montant partiel ou total
  - [ ] Calcul du montant restant à avoir
  - [ ] Distinction avoir commercial vs fiscal
  - [ ] Workflow de validation en 2 étapes
  - [ ] Intégration TVA automatique
  - [ ] Historique des avoirs avec motif obligatoire

- **Estimation :** 4 jours/hommes

- **Risques identifiés :**
  - **Risque élevé :** Erreur de TVA sur avoir → Mitigation : Calcul automatique, validation par expert, double vérification
  - **Risque moyen :** Avoir non utilisé (obligation de remboursement) → Mitigation : Alertes automatiques 30/60/90 jours

- **Alternatives techniques :**
  - **Alternative A :** Avoir systématique → Simple mais pas toujours approprié
  - **Alternative B :** Avoir optionnel selon le cas → Plus complexe mais fidèle à la réalité

---

### 6.3 Portail Client

**[x]** Tâche 2.5 — Portail client (espace client)**

- **Description complète :** Créer un portail client accessible via une URL publique où les clients peuvent se connecter (par email et lien sécurisé) pour consulter leurs factures, devis et historique. Fonctionnalités : tableau de bord client avec factures en cours et soldes ; consultation et téléchargement des factures PDF ; formulaire de paiement en ligne (Stripe, PayPal, ou virement) ; messagerie interne avec l'entreprise pour questions sur les factures ; et configuration du profil client (coordonnées, TVA intracommunautaire).

- **Dépendances :** Tâches 0.4, 0.5, 0.6, 1.1, 2.3

- **Critères d'acceptation :**
  - [ ] Portail client accessible via URL publique
  - [ ] Connexion sécurisée par email + lien magic link
  - [ ] Tableau de bord avec factures et soldes
  - [ ] Téléchargement PDF des factures
  - [ ] Paiement en ligne intégré (Stripe/PayPal)
  - [ ] Messagerie interne client-entreprise
  - [ ] Profil client configurable
  - [ ] Design responsive mobile

- **Estimation :** 8 jours/hommes

- **Risques identifiés :**
  - **Risque élevé :** Sécurité du portail client (accès non autorisé) → Mitigation : Tokens magic link expirant, rate limiting, audit de sécurité
  - **Risque moyen :** Paiement en ligne complexe (retours, remboursements) → Mitigation : Webhook Stripe/PayPal, états de paiement synchronisés

- **Alternatives techniques :**
  - **Alternative A :** Magic link (email) → Simple et sécurisé, mais dépendance email
  - **Alternative B :** Identifiant + mot de passe → Familiar, mais risque de 2FA obligatoire
  - **Alternative C :** SSO via Google/Microsoft → Pratique pour les entreprises, limité pour les particuliers

---

### 6.4 Module Paiements

**[ ] Tâche 2.6 — Intégration des paiements en ligne**

- **Description complète :** Implémenter les paiements en ligne via Stripe (principal) et PayPal (alternative). Fonctionnalités : paiement fractionné (espèces, CB, virement) ; relance automatique de factures impayées avec escalade (email → SMS → mise en demeure) ; tableau de bord des créances ; prévision des encaissements ; et reconciliation automatique des paiements avec les factures.

- **Dépendances :** Tâches 0.4, 0.6, 1.5, 2.3, 2.5

- **Critères d'acceptation :**
  - [ ] Paiement CB via Stripe fonctionnel
  - [ ] Paiement PayPal fonctionnel
  - [ ] Paiement fractionné géré
  - [ ] Relance automatique avec 3 niveaux d'escalade
  - [ ] Tableau de bord des créances en temps réel
  - [ ] Prévision des encaissements (cash-flow)
  - [ ] Réconciliation automatique paiement/facture

- **Estimation :** 8 jours/hommes

- **Risques identifiés :**
  - **Risque élevé :** Dépendance à Stripe/PayPal (pannes, blocages) → Mitigation : Multi-processeur, mode dégradé, alertes 24/7
  - **Risque élevé :** Fraude et chargebacks → Mitigation : 3D Secure, scoring Stripe Radar, politique de chargeback
  - **Risque moyen :** Réconciliation échouée → Mitigation : Matching flou, réconciliation manuelle en fallback

- **Alternatives techniques :**
  - **Alternative A :** Stripe uniquement → Simple mais sans alternative en cas de panne
  - **Alternative B :** Stripe + PayPal → Redondance mais double intégration
  - **Alternative C :** Mangopay → Adapté SEPA mais plus complexe
  - **Alternative D :** Adyen → Enterprise, coûteux pour PME

---

**[x]** Tâche 2.7 — Relance et recouvrement**

- **Description complète :** Automatiser le processus de relance des impayés : détection automatique des factures en retard ; envoi de relances progressivement escaladées (rappel poli → relance formelle → mise en demeure) ; génération de lettres de mise en demeure conformes aux exigences légales ; calcul des pénalités de retard et intérêts de commerce ; et reporting du taux de recouvrement.

- **Dépendances :** Tâches 0.4, 0.6, 2.3, 2.6

- **Critères d'acceptation :**
  - [ ] Détection automatique des factures en retard (J+1)
  - [x] 3 niveaux de relance configurables
  - [ ] Mise en demeure conforme au droit français
  - [ ] Calcul automatique des pénalités de retard (loi LME)
  - [ ] Reporting du taux de recouvrement
  - [ ] Arrêt automatique des relances après paiement

- **Estimation :** 5 jours/hommes

- **Risques identifiés :**
  - **Risque moyen :** Relance jugée agressive (relations clients) → Mitigation : Ton professionnel, configurabilité, opt-out client
  - **Risque moyen :** Pénalités calculées incorrectement → Mitigation : Validation par expert-comptable, calcul conforme loi LME

- **Alternatives techniques :**
  - **Alternative A :** Relance automatisée totale → Efficace mais risque relationnel
  - **Alternative B :** Relance semi-automatisée (suggestion + validation) → Plus sûr, légèrement moins efficace

---

## Métriques de Progression — Phase 2

| Tâche | Statut | Progression |
|-------|--------|------------|
| Tâche 2.1 — Création et gestion des devis | [x] | 25% |
| Tâche 2.2 — Catalogue produits et services | [ ] | 0% |
| Tâche 2.3 — Création et gestion des factures | [x] | 25% |
| Tâche 2.4 — Gestion des avoirs | [x] | 50% |
| Tâche 2.5 — Portail client | [x] | 25% |
| Tâche 2.6 — Intégration des paiements | [ ] | 0% |
| Tâche 2.7 — Relance et recouvrement | [x] | 50% |
| **Total Phase 2** | **[x]** | **25%** |
---

## 7. Phase 3 — Module Trésorerie

**Progression Globale : [x] 60%**  
**Durée estimée :** 6-8 semaines  
**Objectif :** Fournir une vision complète de la trésorerie avec un dashboard 360°, des projections de cash-flow, et un système d'alertes proactif.

### 7.1 Dashboard 360°

**[x]** Tâche 3.1 — Dashboard Trésorerie 360°**

- **Description complète :** Développer un dashboard de trésorerie complet offrant une vue à 360° de la situation financière. Inclure : solde global de tous les comptes (banque, caisse, épargne) ; graphique d'évolution du solde sur 12 mois ; revenus et dépenses par catégorie avec comparaison au budget prévisionnel ; graphique de trésorerie prévisionnelle ; top des clients débiteurs et fournisseurs créanciers ; flux de trésorerie entrants et sortants du mois ; et indicateurs clés : BFR (Besoin en Fonds de Roulement), TRS (Trésorerie Réelle Disponible), et ratio de liquidité.

- **Dépendances :** Tâches 0.4, 0.6, 1.5, 1.6, 1.7, 2.3, 2.6

- **Critères d'acceptation :**
  - [x] Solde global mis à jour en temps réel
  - [ ] Graphique d'évolution 12 mois
  - [ ] Budget prévisionnel configuré et comparé
  - [ ] Trésorerie prévisionnelle visible
  - [x] Top débiteurs/créanciers avec montant et âge
  - [x] Indicateurs BFR, TRS, liquidité calculés
  - [ ] Export PDF et Excel du dashboard
  - [ ] Temps de chargement < 3 secondes

- **Estimation :** 7 jours/hommes

- **Risques identifiés :**
  - **Risque moyen :** Performance avec gros volumes de transactions → Mitigation : Agrégation serveur, vues matérialisées, cache
  - **Risque moyen :** Calcul BFR/TRS incorrect → Mitigation : Validation par expert-comptable, documentation du calcul

- **Alternatives techniques :**
  - **Alternative A :** Agrégation en temps réel → Exact mais coûteux en performance
  - **Alternative B :** Agrégation nocturne + cache → Plus performant mais données décalées
  - **Alternative C :** Matériel SQL (vues matérialisées) → Bon compromis

---

**[x]** Tâche 3.2 — Gestion budgétaire et prévisionnel**

- **Description complète :** Permettre aux utilisateurs de définir des budgets par catégorie, par mois, et par organisation. Le système doit comparer les dépenses réelles avec les budgets et générer des rapports d'écart (sur/d sous-budget). Fonctionnalités : création de budgets annuels ou mensuels ; import de budgets depuis Excel ; alertes d'écart (80%, 100%, 120% de consommation) ; tableaux de bord de suivi budgétaire ; et simulation de scénarios (what-if) pour les dépenses futures.

- **Dépendances :** Tâches 0.4, 0.6, 1.3, 3.1

- **Critères d'acceptation :**
  - [ ] Budget création par catégorie et mois
  - [x] Comparaison réel vs prévisionnel automatique
  - [x] Alertes à 80%, 100%, 120% de consommation
  - [ ] Import/Export budget Excel
  - [ ] Scénarios what-if (projection si dépense x)
  - [ ] Historique des budgets modifiés

- **Estimation :** 6 jours/hommes

- **Risques identifiés :**
  - **Risque moyen :** Budgets trop rigides → Mitigation : Flexibilité de réallocation, budgets révisables
  - **Risque faible :** Comparaison incohérente (base de calcul) → Mitigation : Documentation claire, choix par défaut sensible

- **Alternatives techniques :**
  - **Alternative A :** Budget fixe mensuel → Simple mais peu flexible
  - **Alternative B :** Budget rolling (continu) → Plus dynamique mais complexe
  - **Alternative C :** Budget guidé par IA (Phase 5) → Prognostique mais nécessite données suffisantes

---

### 7.2 Cash-flow et Projections

**[x]** Tâche 3.3 — Projection de cash-flow**

- **Description complète :** Implémenter un moteur de projection de trésorerie qui anticipe les soldes futurs en se basant sur les factures émises et reçues, les devis probables, les dépenses récurrentes, et les encaissements prévus. Fonctionnalités : projection à 30, 60, 90 jours et 1 an ; scénarios optimiste/pessimiste/réaliste ; import de données saisonnières historiques ; visualisation sous forme de courbe de trésorerie ; et alertes de trésorerie négative prévisionnelle.

- **Dépendances :** Tâches 0.4, 0.6, 1.7, 2.3, 2.6, 3.1

- **Critères d'acceptation :**
  - [x] Projection à 30/60/90 jours et 1 an
  - [x] 3 scénarios (optimiste, pessimiste, réaliste)
  - [ ] Courbe de trésorerie interactive
  - [ ] Dépenses récurrentes modélisées
  - [ ] Devis probables intégrés
  - [x] Alerte trésorerie négative prévisionnelle
  - [ ] Historique des projections vs réalité

- **Estimation :** 8 jours/hommes

- **Risques identifiés :**
  - **Risque élevé :** Projections erronées → Mitigation : Transparence du modèle, ajustement manuel, historique des projections vs réalité
  - **Risque moyen :** Trop de paramètres → Mitigation : UX progressive (simple → avancé), defaults intelligents

- **Alternatives techniques :**
  - **Alternative A :** Projection statique (formules simples) → Simple mais imprécise
  - **Alternative B :** Projection ML (Phase 5) → Plus précise mais nécessite données historiques
  - **Alternative C :** Projection hybride (règles + ML) → Bon compromis

---

**[x]** Tâche 3.4 — Gestion des opérations récurrentes**

- **Description complète :** Automatiser la gestion des opérations récurrentes : revenus récurrents (abonnements, loyers) ; dépenses récurrentes (loyers, salaires, assurances) ; virements programmés ; et templates d'opérations récurrentes avec possibilité de modifier avant exécution. Le système doit générer automatiquement les transactions correspondantes et notifier l'utilisateur avant exécution.

- **Dépendances :** Tâches 0.4, 0.6, 1.4, 1.7

- **Critères d'acceptation :**
  - [ ] Création d'opérations récurrentes (revenus et dépenses)
  - [x] Fréquences configurables (hebdo, mensuel, trimestriel, annuel)
  - [ ] Virements programmés avec date et montant
  - [ ] Templates d'opérations
  - [ ] Notification avant exécution (J-3, J-1)
  - [ ] Historique des opérations générées
  - [ ] Possibilité de sauter ou modifier avant exécution

- **Estimation :** 4 jours/hommes

- **Risques identifiés :**
  - **Risque moyen :** Opération exécutée par erreur → Mitigation : Confirmation préalable, période de grâce, annulation possible
  - **Risque faible :** Oubli d'opération récurrente → Mitigation : Notifications, calendrier visuel

- **Alternatives techniques :**
  - **Alternative A :** Cron serveur → Fiable mais nécessite surveillance
  - **Alternative B :** File de messages (Bull/Redis Queue) → Scalable mais plus complexe
  - **Alternative C :** Fichier cron système → Simple mais non portable

---

### 7.3 Alertes Trésorerie

**[x]** Tâche 3.5 — Système d'alertes trésorerie avancé**

- **Description complète :** Configurer un système d'alertes intelligentes pour la trésorerie : solde bas seuil configurable ; trésorerie négative prévisionnelle ; gros débit ou crédit inattendu ; facture échéante non réglée ; créance client âgée > 60 jours ; et opportunité d'investissement (excédent de trésorerie). Les alertes doivent être configurables par utilisateur et par organisation.

- **Dépendances :** Tâches 0.4, 0.6, 1.8, 2.6, 3.1, 3.3

- **Critères d'acceptation :**
  - [x] Alerte solde bas (< seuil configurable)
  - [x] Alerte trésorerie négative prévisionnelle
  - [ ] Alerte gros débit/crédit (> x% du revenu mensuel)
  - [ ] Alerte facture échéante
  - [ ] Alerte créance âgée > 60 jours
  - [ ] Dashboard configurateur d'alertes
  - [ ] Canaux : email, in-app, push (configurable)

- **Estimation :** 5 jours/hommes

- **Risques identifiés :**
  - **Risque moyen :** Fatigue d'alertes (trop de notifications) → Mitigation : Pondération, regroupement, configurabilité
  - **Risque faible :** Faux positifs → Mitigation : Seuils calibrés, tests avec données historiques

- **Alternatives techniques :**
  - **Alternative A :** Seuils statiques → Simple mais inflexible
  - **Alternative B :** Seuils adaptatifs (basés sur historique) → Nécessite Phase 5 (ML)

---

## Métriques de Progression — Phase 3

| Tâche | Statut | Progression |
|-------|--------|------------|
| Tâche 3.1 — Dashboard Trésorerie 360° | [x] | 75% |
| Tâche 3.2 — Gestion budgétaire | [x] | 50% |
| Tâche 3.3 — Projection cash-flow | [x] | 75% |
| Tâche 3.4 — Opérations récurrentes | [x] | 50% |
| Tâche 3.5 — Alertes trésorerie avancé | [x] | 50% |
| **Total Phase 3** | **[x]** | **60%** |

---

## 8. Phase 4 — Module Conformité

**Progression Globale : [x] 25%**  
**Durée estimée :** 8-10 semaines  
**Objectif :** Assurer la conformité totale avec les normes comptables françaises (PCG, FEC, NF525) et européennes, et mettre en place les outils d'audit.

### 8.1 Conformité TVA

**[x]** Tâche 4.1 — Gestion TVA et déclarations**

- **Description complète :** Implémenter le module de gestion de TVA : calcul automatique de la TVA sur chaque transaction selon le taux applicable (20%, 10%, 5.5%, 2.1%, exonéré) ; gestion de la TVA intracommunautaire (régime simplifié d'abattement) ; TVA reverse charge pour les opérations intra-communautaires ; génération de la déclaration CA3 ; rappels des dates de déclaration ; et export des données pour la déclaration CA3.

- **Dépendances :** Tâches 0.4, 0.6, 1.3, 2.3, 2.4

- **Critères d'acceptation :**
  - [ ] Calcul TVA automatique par taux et type de transaction
  - [ ] TVA intracommunautaire (régime simplifié)
  - [ ] Reverse charge opérations B2B EU
  - [x] Génération déclaration CA3
  - [ ] Rappels des dates de déclaration (mensuelle/trimestrielle)
  - [ ] Export données CA3 format officiel
  - [x] Récapitulatif TVA par taux et par période

- **Estimation :** 6 jours/hommes

- **Risques identifiés :**
  - **Risque élevé :** Mauvais taux TVA appliqué → Mitigation : Base de données taux officielle, validation par expert-comptable
  - **Risque moyen :** Intracommunautaire mal géré → Mitigation : Vérification N°TVA intracommunautaire, contrôles automatisés

- **Alternatives techniques :**
  - **Alternative A :** Calcul manuel par transaction → Simple mais error-prone
  - **Alternative B :** Moteur de règles TVA (TaxJar, Avalara) → Externalisé mais coût par transaction
  - **Alternative C :** Base de données taux statique → Simple mais nécessite mises à jour manuelles

---

**[ ] Tâche 4.2 — Gestion de la TVA internationale et e-commerce**

- **Description complète :** Pour les entreprises réalisant des ventes en Europe, gérer les règles de TVA applicables : OSS (One Stop Shop) pour les ventes de biens et services distance ; taux de TVA du pays de destination ; génération des déclarations OSS/IOSS ; et conformité aux règles du pays de destination.

- **Dépendances :** Tâches 0.4, 0.6, 4.1

- **Critères d'acceptation :**
  - [ ] OSS (One Stop Shop) implémenté
  - [ ] Taux TVA pays de destination automatique
  - [ ] Génération déclaration OSS mensuelle/trimestrielle
  - [ ] Gestion IOSS pour imports distance < 150€
  - [ ] Validation N°TVA EU avec VIES API
  - [ ] Documentation des règles applicables

- **Estimation :** 5 jours/hommes

- **Risques identifiés :**
  - **Risque élevé :** Non-conformité OSS → Mitigation : Validation par fiscaliste, audit trimestriel
  - **Risque moyen :** API VIES indisponible → Mitigation : Cache des validations, mode dégradé

- **Alternatives techniques :**
  - **Alternative A :** Calcul manuel → Risqué pour du multi-pays
  - **Alternative B :** Service externe (Avalara, TaxJar) → Fiable mais coûteux

---

### 8.2 FEC et Bilan

**[x]** Tâche 4.3 — Plan Comptable Général et Grand Livre**

- **Description complète :** Implémenter le suivi du Plan Comptable Général (PCG) avec le Grand Livre : saisie des écritures comptables (journal, compte, libellé, montant, pièce justificative) ; solde de chaque compte en temps réel ; grand livre détaillé par compte ; balances (balances âgées, balances nouvelles) ; et journal de l'audit.

- **Dépendances :** Tâches 0.4, 0.6, 1.3, 1.4

- **Critères d'acceptation :**
  - [x] Saisie d'écritures comptables avec journal et compte
  - [x] Solde en temps réel pour chaque compte PCG
  - [ ] Grand livre détaillé consultable
  - [ ] Balance âgée (comptes actifs et passifs)
  - [ ] Journal de l'audit avec dates et utilisateurs
  - [ ] Import d'écritures depuis FEC

- **Estimation :** 6 jours/hommes

- **Risques identifiés :**
  - **Risque élevé :** Écritures en déséquilibre → Mitigation : Validation temps réel débit=crédit, double écriture obligatoire
  - **Risque moyen :** Grand Livre lent avec gros volumes → Mitigation : Pagination, agrégation, indexation

- **Alternatives techniques :**
  - **Alternative A :** Saisie manuelle → Traditionnel mais fastidieux
  - **Alternative B :** Import FEC → Plus rapide mais dépend de la source
  - **Alternative C :** Synchronisation bancaire automatique → Partiel seulement

---

**[ ] Tâche 4.4 — Génération du Fichier Échanges de Données Comptables (FEC)**

- **Description complète :** Générer le fichier FEC (format normalisé par l'administration fiscale française) à partir des données comptables de l'application. Le fichier doit être conforme au schéma officiel (version 2024) et inclure : le fichier d'extrait de comptabilité ; le fichier de l'annexe bilan et compte de résultat ; et les fichiers de TVA. Le système doit valider le fichier FEC selon le schéma XSD avant export.

- **Dépendances :** Tâches 0.4, 0.6, 1.3, 4.3

- **Critères d'acceptation :**
  - [ ] Génération FEC conforme schéma 2024
  - [ ] Validation XSD automatique avant export
  - [ ] Fichiers : Écritures, Annexe Bilan, Annexe Résultat, TVA
  - [ ] Export en format texte séparateur (point-virgule)
  - [ ] Gestion des encodages (UTF-8)
  - [ ] Tests avec validation d'expert-comptable

- **Estimation :** 5 jours/hommes

- **Risques identifiés :**
  - **Risque élevé :** Fichier FEC non conforme rejeté par l'administration → Mitigation : Validation XSD stricte, tests avec données réelles, validation expert
  - **Risque moyen :** Mise à jour du schéma FEC → Mitigation : Versioning du schéma, abstraction pour faciliter les mises à jour

- **Alternatives techniques :**
  - **Alternative A :** Génération manuelle depuis Excel → Error-prone, non scalable
  - **Alternative B :** Service externe de génération → Dépendance tierce
  - **Alternative C :** Bibliothèque open-source FEC → Vérifiable mais nécessite adaptation

---

**[x]** Tâche 4.5 — Bilan et Compte de Résultat**

- **Description complète :** Développer le module de génération automatique du bilan et du compte de résultat à partir du grand livre et des écritures comptables. Inclure : bilan à l'actif (actif immobilisé, actif circulant, trésorerie), passif (capitaux propres, provisions, dettes) ; compte de résultat (chiffre d'affaires, coûts, résultat d'exploitation, résultat financier, résultat exceptionnel) ; comparaison multi-périodes ; et ratios financiers (rentabilité, liquidité, solvabilité).

- **Dépendances :** Tâches 0.4, 0.6, 1.3, 4.3

- **Critères d'acceptation :**
  - [x] Bilan complet (actif, passif, capitaux propres)
  - [ ] Compte de résultat détaillé
  - [ ] Comparaison N vs N-1, N vs N-2
  - [ ] Ratios financiers calculés
  - [ ] Export PDF et Excel
  - [ ] Validation bilan équilibré (actif = passif + capitaux propres)
  - [ ] Tests avec données de validation fournis par expert-comptable

- **Estimation :** 7 jours/hommes

- **Risques identifiés :**
  - **Risque élevé :** Bilan non équilibré → Mitigation : Contrôle automatique, écritures de régularisation, validation expert
  - **Risque moyen :** Ratios financiers erronés → Mitigation : Documentation des formules, validation croisée

- **Alternatives techniques :**
  - **Alternative A :** Calcul en temps réel → Exact mais coûteux
  - **Alternative B :** Pré-calcul nocturne → Plus performant, données décalées
  - **Alternative C :** Bibliothèque de comptabilité (comptabilidad) → Existe peu en JS/TS

---

### 8.3 Audit

**[x]** Tâche 4.6 — Journal d'audit et piste de contrôle**

- **Description complète :** Implémenter un journal d'audit complet traçant toutes les modifications de données : qui a fait quoi, quand, depuis où, et quelle était la valeur avant/après modification. Inclure : log systématique des CRUD (Create, Read, Update, Delete) sur toutes les tables sensibles ; filtrabilité par utilisateur, date, action, et table ; conservation des logs pendant 10 ans (obligation légale) ; et export des logs pour l'audit externe.

- **Dépendances :** Tâches 0.4, 0.6, 0.5

- **Critères d'acceptation :**
  - [ ] Log automatique de toutes les modifications (CRUD)
  - [ ] Informations : utilisateur, timestamp, IP, action, avant/après
  - [ ] Filtrage par utilisateur, date, action, table
  - [ ] Conservation 10 ans (archivage automatique)
  - [ ] Export pour audit externe (CSV, PDF)
  - [ ] Logs immuables (tamper-proof)
  - [ ] Performance : <5% d'impact sur les opérations principales

- **Estimation :** 6 jours/hommes

- **Risques identifiés :**
  - **Risque élevé :** Logs modifiés ou supprimés → Mitigation : Tables d'audit séparées, immuabilité, accès restreint
  - **Risque moyen :** Volume de logs excessif → Mitigation : Archivage automatique, compression, rétention intelligente

- **Alternatives techniques :**
  - **Alternative A :** Triggers PostgreSQL → Automatique mais difficile à maintenir
  - **Alternative B :** Middleware applicatif → Flexible mais dépendance code
  - **Alternative C :** Solution externe (Loki, ELK) → Scalable mais infrastructure complexe

---

**[ ] Tâche 4.7 — Conformité RGPD et Protection des Données**

- **Description complète :** Mettre en place les mécanismes de conformité RGPD : consentement explicite des utilisateurs ; droit à l'oubli (suppression complète des données personnelles) ; droit de portabilité (export des données en format structuré) ; registre des traitements de données ; DPO (Délégué à la Protection des Données) désigné ; analyses d'impact (PIA) pour les traitements à risque ; et clauses de confidentialité dans les contrats.

- **Dépendances :** Tâches 0.4, 0.5, 1.1, 4.6

- **Critères d'acceptation :**
  - [ ] Consentement explicite enregistré et traçable
  - [ ] Droit à l'oubli (suppression 30 jours)
  - [ ] Export des données personnelles (JSON, CSV)
  - [ ] Registre des traitements de données
  - [ ] PIA documentée pour les traitements à risque
  - [ ] Politique de confidentialité mise à jour et accessible
  - [ ] Notification de fuite de données (<72h)

- **Estimation :** 4 jours/hommes

- **Risques identifiés :**
  - **Risque élevé :** Non-conformité RGPD (amendes jusqu'à 4% CA) → Mitigation : Audit juridique, DPO désigné, formation équipe
  - **Risque moyen :** Suppression incomplète (données résiduelles) → Mitigation : Mapping complet des données, suppression en cascade

- **Alternatives techniques :**
  - **Alternative A :** Outil RGPD externe (OneTrust, TrustArc) → Complet mais coûteux
  - **Alternative B :** Implémentation maison → Plus controlée mais nécessite expertise juridique

---

## Métriques de Progression — Phase 4

| Tâche | Statut | Progression |
|-------|--------|------------|
| Tâche 4.1 — TVA et déclarations | [x] | 50% |
| Tâche 4.2 — TVA internationale | [ ] | 0% |
| Tâche 4.3 — Grand Livre PCG | [x] | 50% |
| Tâche 4.4 — Génération FEC | [ ] | 0% |
| Tâche 4.5 — Bilan et Compte de Résultat | [x] | 50% |
| Tâche 4.6 — Journal d'audit | [x] | 25% |
| Tâche 4.7 — Conformité RGPD | [ ] | 0% |
| **Total Phase 4** | **[x]** | **25%** |
---

## 9. Phase 5 — Module IA

**Progression Globale : [x] 29%**  
**Durée estimée :** 10-12 semaines  
**Objectif :** Intégrer l'intelligence artificielle pour automatiser la reconnaissance de documents (OCR), la catégorisation intelligente des transactions, et les prédictions financières.

### 9.1 OCR (Reconnaissance Optique de Caractères)

**[ ] Tâche 5.1 — OCR pour factures et reçus**

- **Description complète :** Implémenter un système de reconnaissance optique de caractères (OCR) permettant d'extraire automatiquement les données des factures et reçus. Fonctionnalités : upload d'image (jpg, png, pdf) ; extraction automatique du numéro de facture, date, montant total, TVA, fournisseur ; pré-remplissage des champs de facture ; confirmation et correction manuelle des données extraites ; et apprentissage continu pour améliorer la précision sur les factures récurrentes.

- **Dépendances :** Tâches 0.4, 0.6, 1.4, 2.3, 5.2

- **Critères d'acceptation :**
  - [ ] Upload d'image/PDF de facture
  - [ ] Extraction automatique des champs clés (numéro, date, montant, TVA, fournisseur)
  - [ ] Pré-remplissage des champs de facture
  - [ ] Interface de correction des données extraites
  - [ ] Précision > 85% sur factures standard
  - [ ] Apprentissage continu (amélioration sur factures similaires)
  - [ ] Traitement batch (multi-page PDF)
  - [ ] Temps de traitement < 10 secondes par facture

- **Estimation :** 8 jours/hommes

- **Risques identifiés :**
  - **Risque élevé :** Précision OCR insuffisante sur factures complexes → Mitigation : Modèle de post-traitement, validation humaine, training data diversifié
  - **Risque moyen :** Coût des appels API OCR → Mitigation : Cache des résultats, batch processing, choix de modèle économique
  - **Risque moyen :** Fausses données acceptées → Mitigation : Validation croisée, seuils de confiance, correction obligatoire si confiance < 90%

- **Alternatives techniques :**
  - **Alternative A :** API externe (Google Cloud Vision, AWS Textract, Azure Form Recognizer) → Haute précision, coût par page
  - **Alternative B :** Tesseract OCR (open-source) → Gratuit mais moins précis
  - **Alternative C :** Document AI spécialisé (Rossum, Mindee, Nanonets) → Optimisé pour factures, coût variable
  - **Alternative D :** Modèle ML maison (LayoutLM) → Maximum de contrôle, investissement initial élevé

---

**[ ] Tâche 5.2 — Reconnaissance de cartes de visite et documents divers**

- **Description complète :** Étendre l'OCR aux cartes de visite, relevés bancaires, et autres documents comptables courants : extraction des coordonnées depuis les cartes de visite ; parsing de relevés bancaires ; classification automatique du type de document ; et stockage des documents originaux avec métadonnées.

- **Dépendances :** Tâches 0.4, 0.6, 5.1

- **Critères d'acceptation :**
  - [ ] Reconnaissance cartes de visite (nom, entreprise, email, téléphone, adresse)
  - [ ] Parsing relevés bancaires (format standard)
  - [ ] Classification automatique du type de document
  - [ ] Stockage document + métadonnées liées
  - [ ] Précision > 80% sur cartes de visite
  - [ ] Recherche par contenu document

- **Estimation :** 4 jours/hommes

- **Risques identifiés :**
  - **Risque moyen :** Format de carte de visite varié → Mitigation : ML training, templates, validation manuelle
  - **Risque faible :** Documents multi-langues → Mitigation : OCR multi-langue, détection auto

- **Alternatives techniques :**
  - **Alternative A :** API Google Cloud Vision → Polyvalent mais coûteux
  - **Alternative B :** Azure Form Recognizer → Excellent pour documents structurés
  - **Alternative C :** Pipeline custom (Tesseract + NLP) → Gratuit mais complexe

---

### 9.2 Catégorisation ML

**[x]** Tâche 5.3 — Catégorisation automatique des transactions**

- **Description complète :** Développer un modèle de Machine Learning pour catégoriser automatiquement les transactions bancaires importées. Le système doit apprendre des habitudes de l'utilisateur : prédiction automatique de la catégorie et du compte ; confiance affichée pour chaque prédiction ; acceptation ou correction en un clic ; feedback (correctif) qui améliore le modèle ; et gestion des cas ambigus avec règle de fallback (catégorie la plus probable + suggestion).

- **Dépendances :** Tâches 0.4, 0.6, 1.3, 1.5, 5.1

- **Critères d'acceptation :**
  - [x] Prédiction automatique de la catégorie pour chaque transaction importée
  - [ ] Score de confiance affiché (>80% auto-applicable)
  - [ ] Correction en un clic avec feedback au modèle
  - [ ] Amélioration progressive de la précision
  - [ ] Précision > 90% après 3 mois d'utilisation
  - [ ] Règle de fallback configurable
  - [ ] Support multi-comptes et multi-organisations
  - [ ] Dashboard de précision du modèle

- **Estimation :** 8 jours/hommes

- **Risques identifiés :**
  - **Risque élevé :** Mauvaise précision initiale → Mitigation : Phase de warm-up, règles basées sur les mots-clés, onboarding guidé
  - **Risque moyen :** Catégorisation biaisée → Mitigation : Audit régulier, diversité des données d'entraînement
  - **Risque moyen :** Cold start (nouveau utilisateur) → Mitigation : Règles basées sur les mots-clés + suggestions manuelles initiales

- **Alternatives techniques :**
  - **Alternative A :** Règles basées sur les mots-clés → Simple et prévisible, non adaptatif
  - **Alternative B :** ML supervisé (Naive Bayes, Random Forest) → Bon compromis, entraînable
  - **Alternative C :** Deep Learning (Transformers) → Plus précis mais coûteux et complexe
  - **Alternative D :** Solution externe (Codat, Soldo) → Externalisé mais coûteux et moins personnalisable

---

**[x]** Tâche 5.4 — Détection d'anomalies et transactions suspectes**

- **Description complète :** Implémenter un système de détection d'anomalies utilisant le Machine Learning pour identifier les transactions inhabituelles : montant anormalement élevé par rapport à l'historique ; transaction à un fournisseur jamais utilisé ; fréquence inhabituelle de transactions ; et transactions en dehors des heures ouvrables normales. Le système doit alerter l'utilisateur et proposer une vérification.

- **Dépendances :** Tâches 0.4, 0.6, 1.5, 5.3

- **Critères d'acceptation :**
  - [x] Détection des transactions anormalement élevées
  - [ ] Détection fournisseurs inhabituels
  - [ ] Détection fréquence anormale
  - [ ] Alertes in-app et email
  - [ ] Score de risque par transaction
  - [ ] Seuil de sensibilité configurable
  - [ ] Historique des anomalies détectées et traitées
  - [ ] <5% faux positifs après calibration

- **Estimation :** 5 jours/hommes

- **Risques identifiés :**
  - **Risque moyen :** Trop de faux positifs → Mitigation : Calibration progressive, user feedback
  - **Risque moyen :** Menace de jour 0 non détectée → Mitigation : Multi-modèles, règles complémentaires

- **Alternatives techniques :**
  - **Alternative A :** Seuils statiques → Simple mais peu adaptatif
  - **Alternative B :** Isolation Forest (ML) → Efficace pour détection d'anomalies
  - **Alternative C :** Autoencoder → Plus sophistiqué mais nécessite plus de données

---

### 9.3 Prédictions Financières

**[x]** Tâche 5.5 — Prédictions de revenus et dépenses futures**

- **Description complète :** Créer un moteur de prédiction basé sur les données historiques pour anticiper les revenus et dépenses futurs. Fonctionnalités : prédiction des revenus réguliers (abonnements, contrats) ; prédiction des dépenses saisonnières ; prédiction du cash-flow mensuel ; suggestions de placement de l'excédent de trésorerie ; et rapport de précision des prédictions passées vs réalité.

- **Dépendances :** Tâches 0.4, 0.6, 1.5, 3.1, 3.3, 5.3

- **Critères d'acceptation :**
  - [ ] Prédiction revenus 1-6 mois avec intervalle de confiance
  - [ ] Prédiction dépenses saisonnières
  - [x] Prédiction cash-flow mensuel
  - [ ] Suggestions de placement trésorerie
  - [ ] Rapport de précision historique
  - [ ] Interface de visualisation interactive
  - [ ] Ajustement manuel des prédictions possible
  - [ ] Précision > 75% après 6 mois de données

- **Estimation :** 7 jours/hommes

- **Risques identifiés :**
  - **Risque élevé :** Prédictions erronées (mauvaise foi perçue) → Mitigation : Intervalle de confiance, transparence du modèle, avertissements explicites
  - **Risque moyen :** Données insuffisantes → Mitigation : Minimum 3 mois de données requises, règles de fallback

- **Alternatives techniques :**
  - **Alternative A :** Moyennes mobiles → Simple mais imprécis pour variations
  - **Alternative B :** Prophet (Meta) → Gère saisonnalité et tendances, open-source
  - **Alternative C :** ARIMA/SARIMA → Classique mais complexe à configurer
  - **Alternative D :** LSTM/Transformers → Puissant mais gourmand en données

---

**[x]** Tâche 5.6 — Conseils financiers automatisés (Insights IA)**

- **Description complète :** Fournir des recommandations financières personnalisées basées sur les données de l'utilisateur : optimisation du BFR ; suggestion de négociation de délais fournisseurs ; identification de souscriptions inutilisées ; recommandation de structure fiscale ; et alertes de trésorerie proactive. Les insights doivent être présentés comme des cartes dans le dashboard avec des explications claires et actionnables.

- **Dépendances :** Tâches 0.4, 0.6, 3.1, 3.3, 5.3, 5.5

- **Critères d'acceptation :**
  - [x] Insights BFR optimisé
  - [ ] Suggestions négociation délais fournisseurs
  - [ ] Identification souscriptions inutilisées
  - [ ] Recommandations structure fiscale
  - [ ] Alertes proactives trésorerie
  - [ ] Présentation sous forme de cartes explicatives
  - [ ] Score de pertinence des conseils
  - [ ] Feedback utilisateur (utile/non utile)

- **Estimation :** 6 jours/hommes

- **Risques identifiés :**
  - **Risque élevé :** Conseils financiers erronés (responsabilité légale) → Mitigation : Disclaimer obligatoire, validation expert, non-recommandation personnalisée type conseil en investissement
  - **Risque moyen :** Insights non pertinents → Mitigation : User feedback, amélioration continue, focus sur les domaines à fort impact

- **Alternatives techniques :**
  - **Alternative A :** Règles métier statiques → Simple et prévisible
  - **Alternative B :** LLM (GPT, Claude) pour génération d'insights → Naturel mais hallucination possible
  - **Alternative C :** ML supervisé sur historique → Plus fiable mais nécessite données labelisées

---

## Métriques de Progression — Phase 5

| Tâche | Statut | Progression |
|-------|--------|------------|
| Tâche 5.1 — OCR factures et reçus | [ ] | 0% |
| Tâche 5.2 — Reconnaissance cartes de visite | [ ] | 0% |
| Tâche 5.3 — Catégorisation ML | [x] | 50% |
| Tâche 5.4 — Détection anomalies | [x] | 25% |
| Tâche 5.5 — Prédictions financières | [x] | 50% |
| Tâche 5.6 — Conseils financiers IA | [x] | 50% |
| **Total Phase 5** | **[x]** | **29%** |
---

## 10. Phase 6 — Infrastructure & Ops

**Progression Globale : [x] 28%**  
**Durée estimée :** 6-8 semaines  
**Objectif :** Containeriser l'application, finaliser le pipeline CI/CD, mettre en place les tests complets, et déployer la solution en production avec un monitoring robuste.

### 10.1 Dockerisation et Orchestration

**[x]** Tâche 6.1 — Dockerisation complète**

- **Description complète :** Créer des Dockerfiles et docker-compose.yml pour tous les services de l'application : backend API, frontend SPA, base de données PostgreSQL, Redis, et services auxiliaires. Chaque service doit avoir son propre Dockerfile optimisé (multi-stage build pour réduire la taille d'image). Configurer les volumes persistants, les réseaux Docker, et les variables d'environnement par service. Définir des images de base sécurisées et minimisées (Alpine, distroless).

- **Dépendances :** Tâches 0.1, 0.2, 0.3, 0.6

- **Critères d'acceptation :**
  - [ ] Dockerfile backend (multi-stage, production-ready)
  - [ ] Dockerfile frontend (build + serve)
  - [x] Docker-compose.yml complet (5+ services)
  - [ ] Volumes persistants configurés
  - [ ] Réseau Docker inter-services fonctionnel
  - [ ] Images < 500Mo chacune (backend, frontend)
  - [ ] Build local en 1 commande (`docker compose up`)
  - [ ] Health checks configurés par service
  - [ ] Tests de démarrage depuis zéro (fresh clone) réussis

- **Estimation :** 5 jours/hommes

- **Risques identifiés :**
  - **Risque moyen :** Images Docker volumineuses → Mitigation : Multi-stage builds, Alpine, .dockerignore
  - **Risque moyen :** Problèmes de permissions → Mitigation : Utilisateur non-root dans Docker, configuration des volumes
  - **Risque faible :** Build lente → Mitigation : Cache des couches, build parallèle

- **Alternatives techniques :**
  - **Alternative A :** Docker standard → Universel, bien supporté
  - **Alternative B :** Podman → Rootless, plus sécurisé
  - **Alternative C :** NixOS/Nix → Reproductible mais adoption faible
  - **Alternative D :** VM (Vagrant) → Plus lourd mais isolation totale

---

**[ ] Tâche 6.2 — Kubernetes et orchestration de production**

- **Description complète :** Configurer un cluster Kubernetes (ou équivalent comme Docker Swarm pour les petites échelles) pour le déploiement en production : manifests de déploiement, services, configmaps, secrets, persistent volume claims, horizontal pod autoscaling, et ingress controller (Nginx Ingress ou Traefik). Configurer les stratégies de rollout (rolling update) et rollback.

- **Dépendances :** Tâches 0.1, 0.2, 0.3, 0.6, 6.1

- **Critères d'acceptation :**
  - [ ] Manifests K8s complets (deploy, service, ingress, configmap, secret)
  - [ ] Horizontal Pod Autoscaler configuré
  - [ ] Persistent Volume pour base de données
  - [ ] Ingress controller fonctionnel (HTTPS automatique)
  - [ ] Rolling updates configurées
  - [ ] Rollback fonctionnel en cas de déploiement échoué
  - [ ] Ressources limitées par pod (requests/limits)
  - [ ] PodDisruptionBudget pour haute disponibilité

- **Estimation :** 6 jours/hommes

- **Risques identifiés :**
  - **Risque élevé :** Complexité K8s → Mitigation : Managed K8s (EKS, GKE, AKS), ou Docker Swarm pour MVP
  - **Risque moyen :** Configuration de ressources inadaptée → Mitigation : Tests de charge, monitoring, ajustement itératif

- **Alternatives techniques :**
  - **Alternative A :** Kubernetes managé (EKS/GKE/AKS) → Robuste mais coût élevé
  - **Alternative B :** Docker Swarm → Simple mais limité en fonctionnalités
  - **Alternative C :** Docker Compose + reverse proxy → Pour petites charges uniquement
  - **Alternative D :** Serverless (AWS Lambda, Vercel, Cloudflare Workers) → Scalable mais cold starts, limitations

---

### 10.2 Tests et Qualité

**[x]** Tâche 6.3 — Suite de tests complète**

- **Description complète :** Mettre en place une stratégie de tests complète couvrant tous les niveaux : tests unitaires ( Jest, Vitest, PyTest) ; tests d'intégration (supertest, pytest) ; tests end-to-end (Cypress, Playwright) ; tests de performance (k6, Artillery) ; et tests de sécurité (OWASP ZAP, Snyk). Définir les seuils de couverture minimale (80% unitaire, 60% intégration) et l'intégration dans le pipeline CI/CD.

- **Dépendances :** Tâches 0.3, 0.6, 6.1

- **Critères d'acceptation :**
  - [ ] Tests unitaires avec couverture > 80%
  - [ ] Tests d'intégration > 50 scénarios
  - [ ] Tests E2E (Cypress/Playwright) > 20 scénarios critiques
  - [ ] Tests de performance de base (k6/Artillery)
  - [ ] Tests de sécurité (OWASP ZAP scan)
  - [x] Intégration dans le pipeline CI/CD
  - [ ] Seuils de qualité bloquants configurés (couverture, E2E)
  - [ ] Documentation des tests dans docs/testing.md

- **Estimation :** 8 jours/hommes

- **Risques identifiés :**
  - **Risque moyen :** Tests E2E lents/fragiles → Mitigation : Tests intelligents, retry, isolation des données
  - **Risque moyen :** Couverture insuffisante → Mitigation : Coverage report bloquant sous le seuil
  - **Risque faible :** Tests de performance non représentatifs → Mitigation : Profils de charge réalistes

- **Alternatives techniques :**
  - **Alternative A :** Cypress (E2E) → Excellent UX mais JavaScript uniquement
  - **Alternative B :** Playwright → Multi-langage, plus récent
  - **Alternative C :** Selenium → Mature mais lent
  - **Alternative D :** k6 (performance) → Moderne, JavaScript, cloud optionnel

---

**[x]** Tâche 6.4 — Linting, formatting et analyse statique**

- **Description complète :** Configurer les outils de qualité de code : ESLint + Prettier (frontend) ; Ruff/Black/Pylint (backend si Python) ; ou SonarLint (multi-langage) ; analyse statique de sécurité (Semgrep, SonarQube) ; et PR checks automatiques. Définir des règles strictes et les intégrer dans les éditeurs des développeurs via configuration partagée.

- **Dépendances :** Tâches 0.1, 0.3

- **Critères d'acceptation :**
  - [x] ESLint/Prettier configurés et partagés
  - [ ] Analyse statique SonarQube/SonarCloud
  - [ ] PR checks bloquants sur erreurs critiques
  - [ ] Configuration partagée dans `/.lintstagedrc` et `/.editorconfig`
  - [ ] Pre-commit hooks (lint-staged, husky)
  - [ ] Zéro erreur critique dans l'analyse statique initiale
  - [ ] Documentation des règles dans `docs/coding-standards.md`

- **Estimation :** 3 jours/hommes

- **Risques identifiés :**
  - **Risque faible :** Résistance de l'équipe aux règles strictes → Mitigation : Gradual adoption, fix d'erreurs existantes progressif
  - **Risque faible :** Pre-commit hooks lents → Mitigation : Concurrent execution, selective hooks

- **Alternatives techniques :**
  - **Alternative A :** ESLint + Prettier → Standard JavaScript/TypeScript
  - **Alternative B :** Biome → Alternatif plus rapide, Rust-based
  - **Alternative C :** SonarQube → Complet mais nécessite serveur dédié
  - **Alternative D :** CodeClimate → SaaS, simple mais coût récurrent

---

### 10.3 Monitoring et Observabilité

**[ ] Tâche 6.5 — Monitoring et alerting en production**

- **Description complète :** Mettre en place un système de monitoring complet : métriques applicatives (temps de réponse, taux d'erreur, throughput) ; métriques infrastructure (CPU, RAM, disque, réseau) ; monitoring de la base de données (requêtes lentes, connexions, taille) ; monitoring des services tiers (Stripe, API bancaires) ; et alerting intelligent (PagerDuty, OpsGenie) avec escalation et routage.

- **Dépendances :** Tâches 0.2, 0.3, 0.6, 6.1, 6.2

- **Critères d'acceptation :**
  - [ ] Métriques applicatives en temps réel (Prometheus/Grafana)
  - [ ] Métriques infrastructure (CPU, RAM, disque)
  - [ ] Monitoring DB (requêtes lentes, connexions)
  - [ ] Monitoring services tiers (SLA)
  - [ ] Alertes configurées avec escalation
  - [ ] Dashboard Grafana fonctionnel
  - [ ] Uptime monitoring (UptimeRobot, Pingdom)
  - [ ] Alertes 24/7 avec PagerDuty/OpsGenie
  - [ ] Temps de détection d'incident < 5 minutes

- **Estimation :** 6 jours/hommes

- **Risques identifiés :**
  - **Risque élevé :** Alertes fatiguées (alert fatigue) → Mitigation : Seuils intelligents, routage par sévérité, réduction du bruit
  - **Risque moyen :** Données de monitoring incomplètes → Mitigation : Métriques personnalisées, dashboards itératifs

- **Alternatives techniques :**
  - **Alternative A :** Prometheus + Grafana → Open-source, flexible, standard
  - **Alternative B :** Datadog → Tout-en-un mais coûteux
  - **Alternative C :** New Relic → Bon APM mais cher
  - **Alternative D :** CloudWatch (AWS) → Intégré mais limité multi-cloud

---

**[ ] Tâche 6.6 — Logging centralisé et traçabilité**

- **Description complète :** Configurer un système de logging centralisé : collecte des logs de tous les services (Fluentd, Fluent Bit, Filebeat) ; stockage et indexation (Elasticsearch/OpenSearch) ; visualisation et recherche (Kibana/Grafana Loki) ; et retention policy (30 jours hot, 1 an warm, 7 ans cold/archive). Garantir la traçabilité des actions utilisateurs pour l'audit et la conformité.

- **Dépendances :** Tâches 0.2, 0.3, 0.6, 6.1, 6.5

- **Critères d'acceptation :**
  - [ ] Logs collectés de tous les services
  - [ ] Recherche et filtrage par service, niveau, date, utilisateur
  - [ ] Dashboard de logs opérationnels
  - [ ] Retention 30 jours hot, 1 an warm
  - [ ] Archive 7 ans conforme réglementation
  - [ ] Logs structurés (JSON)
  - [ ] Correlation ID pour chaque requête API
  - [ ] Alertes basées sur les logs (erreurs critiques)

- **Estimation :** 5 jours/hommes

- **Risques identifiés :**
  - **Risque moyen :** Volume de logs excessif → Mitigation : Filtrage niveau INFO+, sampling DEBUG, compression
  - **Risque moyen :** Données sensibles dans les logs → Mitigation : Masking automatique (PII), politique de log

- **Alternatives techniques :**
  - **Alternative A :** ELK Stack (Elasticsearch + Logstash + Kibana) → Complet mais lourd
  - **Alternative B :** Loki + Grafana → Léger, cloud-native
  - **Alternative C :** CloudWatch Logs → Intégré AWS, simple
  - **Alternative D :** Papertrail → SaaS simple mais limité

---

**[x]** Tâche 6.7 — Backup et reprise après sinistre**

- **Description complète :** Mettre en place une stratégie de sauvegarde et de reprise après sinistre : backups automatiques quotidiens de la base de données (rétention 30 jours) ; backups des fichiers (S3 versioning) ; backup des configurations et secrets ; plan de reprise après sinistre (RPO < 1h, RTO < 4h) ; tests de restauration trimestriels ; et documentation de procédures de recovery.

- **Dépendances :** Tâches 0.2, 0.3, 0.4, 6.1, 6.5

- **Critères d'acceptation :**
  - [x] Backup DB automatique quotidien (30 jours rétention)
  - [ ] Backup fichiers S3 versioning activé
  - [ ] Backup configurations et secrets chiffrés
  - [ ] Plan DR documenté (RPO <1h, RTO <4h)
  - [ ] Test de restauration réussi (trimestriel)
  - [ ] Procédures de recovery documentées
  - [ ] Backup monitoring (alerte si backup échoué)
  - [ ] Cross-region backup pour disaster recovery

- **Estimation :** 4 jours/hommes

- **Risques identifiés :**
  - **Risque élevé :** Perte de données (backup échoue silencieusement) → Mitigation : Monitoring des backups, alertes, tests de restauration
  - **Risque moyen :** RTO trop long → Mitigation : Infrastructure as Code, automation du recovery

- **Alternatives techniques :**
  - **Alternative A :** Backup pg_dump automatique → Simple et fiable pour PostgreSQL
  - **Alternative B :** Backup WAL-G/ Wal-E → Continue, plus complexe
  - **Alternative C :** Backup snapshots cloud (AWS RDS) → Managé mais dépendance cloud
  - **Alternative D :** Réplication multi-master → Haute disponibilité mais complexe

---

**[x]** Tâche 6.8 — Documentation technique et opérationnelle**

- **Description complète :** Créer une documentation technique et opérationnelle complète : architecture technique (diagrammes C4) ; API documentation (Swagger/OpenAPI) ; procédures opérationnelles (onboarding, déploiement, rollback, incident) ; runbooks pour les incidents courants ; FAQ technique ; et documentation de déploiement. La documentation doit être versionnée avec le code et accessible à tous les membres de l'équipe.

- **Dépendances :** Tâches 0.1, 0.2, 0.3, 0.6, 6.1, 6.5, 6.6

- **Critères d'acceptation :**
  - [ ] Architecture documentée (diagrammes C4 niveau 1-3)
  - [ ] API documentation (Swagger/OpenAPI) auto-générée
  - [ ] Procédures opérationnelles documentées
  - [ ] 10+ runbooks d'incidents
  - [ ] Guide d'onboarding des développeurs
  - [ ] Documentation déployée (MkDocs/Docusaurus)
  - [x] Documentation versionnée avec le code
  - [ ] Dernière mise à jour < 30 jours

- **Estimation :** 4 jours/hommes

- **Risques identifiés :**
  - **Risque moyen :** Documentation non maintenue → Mitigation : Linter de docs (markdownlint), review dans PR
  - **Risque faible :** Documentation incompréhensible → Mitigation : Review par les pairs, exemples concrets

- **Alternatives techniques :**
  - **Alternative A :** MkDocs → Simple, Python-based, Material theme
  - **Alternative B :** Docusaurus → React-based, intégré au code
  - **Alternative C :** Confluence → Enterprise mais externalisé
  - **Alternative D :** Notion → Flexible mais non versionné

---

## Métriques de Progression — Phase 6

| Tâche | Statut | Progression |
|-------|--------|------------|
| Tâche 6.1 — Dockerisation | [x] | 50% |
| Tâche 6.2 — Kubernetes | [ ] | 0% |
| Tâche 6.3 — Suite de tests | [x] | 50% |
| Tâche 6.4 — Linting et analyse statique | [x] | 50% |
| Tâche 6.5 — Monitoring et alerting | [ ] | 0% |
| Tâche 6.6 — Logging centralisé | [ ] | 0% |
| Tâche 6.7 — Backup et reprise après sinistre | [x] | 50% |
| Tâche 6.8 — Documentation | [x] | 25% |
| **Total Phase 6** | **[x]** | **28%** |

---

## 11. Plan de Mitigation des Risques

### 11.1 Risques Stratégiques

| # | Risque | Impact | Probabilité | Mitigation | Plan de Contingence |
|---|--------|--------|-------------|------------|---------------------|
| R1 | Perte de financement / budget réduit | Critique | Faible | Planification par sprints livrables, MVP first | Réduire le scope aux phases 0-1 uniquement |
| R2 | Turnover développeur clé | Élevé | Moyenne | Documentation exhaustive, pairing programming, documentation des connaissances | Recrutement externe, externalisation temporaire |
| R3 | Changement réglementaire majeur | Élevé | Moyenne | Veille juridique continue, architecture modulaire | Adaptation rapide des modules impactés |
| R4 | Décision erronée d'architecture | Critique | Faible | POC avant décision, revue d'architecture externe | Refactoring incrémental, abstractions |

### 11.2 Risques Techniques

| # | Risque | Impact | Probabilité | Mitigation | Plan de Contingence |
|---|--------|--------|-------------|------------|---------------------|
| R5 | Vulnérabilité de sécurité | Critique | Moyenne | Audit de sécurité (Phase 0), OWASP Top 10, pentests réguliers | Incident response plan, isolation des services |
| R6 | Fuite de données multi-tenancy | Critique | Faible | RLS PostgreSQL, tests d'isolation systématiques | Migration de schéma d'urgence, notification RGPD |
| R7 | Performance insuffisante à échelle | Élevé | Moyenne | Architecture scalable dès le départ, load testing régulier | Optimisation des requêtes, ajout de cache, CDN |
| R8 | Dépendance API tierce (Stripe, Plaid) | Élevé | Moyenne | Abstraction layer, multi-fournisseur, mode dégradé | Switch manuel vers un autre fournisseur |
| R9 | Indisponibilité infrastructure cloud | Élevé | Faible | Multi-region, failover automatique | Plan de disaster recovery, RTO < 4h |
| R10 | Échec OCR/IA (précision insuffisante) | Élevé | Moyenne | Seuil de confiance, correction manuelle obligatoire, fallback règles | Revenir à la saisie manuelle temporairement |
| R11 | Incohérence des données comptables | Critique | Faible | Double écriture obligatoire, reconciliation continue, audit trail | Correction manuelle avec validation expert |

### 11.3 Risques Opérationnels

| # | Risque | Impact | Probabilité | Mitigation | Plan de Contingence |
|---|--------|--------|-------------|------------|---------------------|
| R12 | Retard de livraison | Élevé | Moyenne | Sprints agiles, scrums quotidiens, burndown charts | Réduction de scope, dépriorisation des fonctionnalités non critiques |
| R13 | Non-conformité réglementaire | Critique | Faible | Audit juridique externe, DPO nommé, veille réglementaire | Consultation urgente expert-comptable, gel des fonctionnalités |
| R14 | Mauvaise adoption utilisateur | Élevé | Moyenne | User research continue, UX testing, onboarding guidé | Simplification de l'UX, formation dédiée |
| R15 | Dépassement budgétaire | Élevé | Moyenne | Suivi hebdomadaire des coûts, buffer de 20% | Réduction des fonctionnalités non essentielles |

### 11.4 Matrice de Risques Globale

```
Impact élevé    | R4, R5, R8, R12, R14 | R12, R14
Impact moyen    | R2, R3, R7, R10, R13, R15 | R2, R3, R7, R10, R13
Impact faible   | R1 | R1
Probabilité élevée| - | R12, R14, R15
Probabilité moyenne| R2, R5, R7, R8, R10, R12, R13, R14, R15 | R5, R7, R8, R10, R13
Probabilité faible| R4, R5, R6, R9, R11, R13 | R6, R9, R11
```

---

## 12. Glossaire

| Terme | Définition |
|-------|-----------|
| **SaaS** | Software as a Service — logiciel hébergé et fourni via Internet sous forme d'abonnement |
| **FEC** | Fichier Échanges de Données Comptables — format normalisé par l'administration fiscale française |
| **NF525** | Norme française spécifiant les conditions de délivrance des tickets fiscaux et factures |
| **BFR** | Besoin en Fonds de Roulement — différence entre les stocks/créances et les dettes fournisseurs |
| **TRS** | Trésorerie Réelle Disponible — cash + équivalents cash + actifs à court terme - dettes à court terme |
| **PCG** | Plan Comptable Général — référentiel comptable français standard |
| **PSD2** | Payment Services Directive 2 — directive européenne sur les services de paiement et Open Banking |
| **OSS** | One Stop Shop — système de TVA simplifié pour les ventes distance intra-UE |
| **RGPD** | Règlement Général sur la Protection des Données — réglementation européenne sur la protection des données personnelles |
| **RPO** | Recovery Point Objective — quantité maximale de données pouvant être perdues |
| **RTO** | Recovery Time Objective — temps maximum pour restaurer un système après une panne |
| **JWT** | JSON Web Token — standard de transmission sécurisée d'informations entre deux entités |
| **K8S** | Kubernetes — système d'orchestration de conteneurs |
| **OCR** | Optical Character Recognition — reconnaissance optique de caractères |
| **ML** | Machine Learning — apprentissage automatique |
| **API** | Application Programming Interface — interface de programmation applicative |
| **CRUD** | Create, Read, Update, Delete — quatre opérations de base sur les données |
| **SLA** | Service Level Agreement — accord de niveau de service |
| **CI/CD** | Continuous Integration / Continuous Deployment — intégration et déploiement continus |
| **DDOS** | Distributed Denial of Service — attaque par déni de service distribué |
| **CORS** | Cross-Origin Resource Sharing — mécanisme de partage de ressources cross-origin |
| **XSS** | Cross-Site Scripting — attaque par injection de scripts |
| **CSRF** | Cross-Site Request Forgery — attaque par falsification de requête |
| **OWASP** | Open Web Application Security Project — organisation de sécurité applicative web |

---

> **Note finale :** Cette roadmap est un document vivant qui doit être revue et mise à jour à chaque sprint de rétrospective. Les pourcentages de progression doivent être mis à jour hebdomadairement par le Scrum Master ou le chef de projet. Les risques doivent être réévalués mensuellement en comité de pilotage.

---


---


---

## Annexe — État actuel (mise à jour automatique)

| Tâche | Pourcentage |
|-------|-------------|
| 0.1 — Initialisation du dépôt Git et structure de projet | 0% |
| 0.2 — Configuration de l'environnement de développement local | 25% |
| 0.3 — Configuration CI/CD (Intégration Continue / Déploiement Continu) | 50% |
| 0.4 — Configuration de la base de données et ORM | 50% |
| 0.5 — Authentification de base (Inscription, Connexion, Reset) | 75% |
| 0.6 — Architecture de base et configuration des services fondamentaux | 75% |
| 1.1 — Gestion complète des profils utilisateurs | 25% |
| 1.2 — Gestion des organisations et équipes | 50% |
| 1.3 — Système de Plan Comptable et Catégories | 50% |
| 1.4 — Saisie et gestion des transactions manuelles | 25% |
| 1.5 — Connexion bancaire (Open Banking / API bancaire) | 0% |
| 1.6 — Dashboard minimal avec KPIs comptables | 75% |
| 1.7 — Gestion des comptes et soldes | 75% |
| 1.8 — Système de notifications et alertes basique | 75% |
| 2.1 — Création et gestion des devis | 25% |
| 2.2 — Catalogue produits et services | 0% |
| 2.3 — Création et gestion des factures | 25% |
| 2.4 — Gestion des avoirs (Avoirs fiscaux et commerciaux) | 50% |
| 2.5 — Portail client (espace client) | 25% |
| 2.6 — Intégration des paiements en ligne | 0% |
| 2.7 — Relance et recouvrement | 50% |
| 3.1 — Dashboard Trésorerie 360° | 75% |
| 3.2 — Gestion budgétaire et prévisionnel | 50% |
| 3.3 — Projection de cash-flow | 75% |
| 3.4 — Gestion des opérations récurrentes | 50% |
| 3.5 — Système d'alertes trésorerie avancé | 50% |
| 4.1 — Gestion TVA et déclarations | 50% |
| 4.2 — Gestion de la TVA internationale et e-commerce | 0% |
| 4.3 — Plan Comptable Général et Grand Livre | 50% |
| 4.4 — Génération du Fichier Échanges de Données Comptables (FEC) | 0% |
| 4.5 — Bilan et Compte de Résultat | 50% |
| 4.6 — Journal d'audit et piste de contrôle | 25% |
| 4.7 — Conformité RGPD et Protection des Données | 0% |
| 5.1 — OCR pour factures et reçus | 0% |
| 5.2 — Reconnaissance de cartes de visite et documents divers | 0% |
| 5.3 — Catégorisation automatique des transactions | 50% |
| 5.4 — Détection d'anomalies et transactions suspectes | 25% |
| 5.5 — Prédictions de revenus et dépenses futures | 50% |
| 5.6 — Conseils financiers automatisés (Insights IA) | 50% |
| 6.1 — Dockerisation complète | 50% |
| 6.2 — Kubernetes et orchestration de production | 0% |
| 6.3 — Suite de tests complète | 50% |
| 6.4 — Linting, formatting et analyse statique | 50% |
| 6.5 — Monitoring et alerting en production | 0% |
| 6.6 — Logging centralisé et traçabilité | 0% |
| 6.7 — Backup et reprise après sinistre | 50% |
| 6.8 — Documentation technique et opérationnelle | 25% |
**Progression totale du projet : 36%**
Note : ce document est un document vivant.

---

## 2026-12-12 — Audit complet

> **Nature de cette annexe :** ajout daté du 2026-12-12, en lecture seule.
> Elle ne modifie, ne remplace ni ne supprime aucune section précédente ;
> en cas d'écart avec les pourcentages déclarés ci-dessus (36 % au total, L53 / L1717),
> elle les complète par une lecture d'audit indépendante, sans trancher seul :
> la consolidation définitive reste à valider en comité de pilotage.

### Méthode

- Lecture intégrale du présent document (1 718 lignes à date d'audit).
- Vérification par recherche ciblée dans le code de 18 items majeurs
  (existence / partiel / non), avec références fichier:ligne.
- Aucune modification de fichier lors de cet audit.

### État réel des items majeurs vérifiés

| Tâche | Déclaré (doc) | Constat code au 2026-12-12 |
|---|---|---|
| 0.2 Environnement local | [x] 25 % | Partiel : `docker-compose.yml` (5 services, healthchecks) réel ; stack dupliquée `infra/docker/` |
| 0.3 CI/CD | [x] 50 % | Partiel : `.github/workflows/ci.yml` lint/mypy/build, mais **aucun step pytest** ni déploiement staging |
| 0.4 DB/ORM | [x] 50 % | Existe : SQLAlchemy async + Alembic, ≥15 modèles, seeds ; deux arbres Alembic coexistent |
| 0.5 Auth | [x] 75 % | Partiel : JWT+refresh et logout blacklist Redis réels (`endpoints/auth.py`) ; **reset mot de passe, vérif email, endpoint refresh absents** |
| 0.6 Architecture de base | [x] 75 % | Partiel : CORS et erreurs centralisées (`main.py:40-49`) ; logging structuré et queue absents |
| 1.2 Organisations/RBAC | [x] 50 % | Partiel : CRUD organisations/membres et RBAC applicatif ; invitations email et RLS PostgreSQL absentes |
| 1.3 Plan comptable | [x] 50 % | Partiel : PCG 10 classes présent (`roadmap_service.py:320`) mais **≈55 comptes, et non 412** comme indiqué L326 ci-dessus |
| 1.4 Transactions | [x] 25 % | Partiel : CRUD réel ; import JSON/CSV client, ni OFX ni QIF ; double écriture via `Journal` parallèle non réconcilié |
| 1.5 Connexion bancaire | [ ] 0 % | Non : modèle `BankConnection` seul, aucun appel agrégateur — cohérent |
| 1.6/3.1 Dashboards | [x] 75 % | Partiel : backend `/roadmap/tresorerie` réel ; `Dashboard360.tsx` affiche des valeurs **codées en dur** |
| 2.1 Devis / 2.3 Factures / 2.4 Avoirs | [x] 25–50 % | Partiel : CRUD + conversion réel ; génération PDF absente (champ `pdf_url` seul) ; NF525 non implémentée ; avoir via facture négative `AV-` |
| 2.5 Portail client / 2.6 Paiements | [x] 25 % / [ ] 0 % | Portail : paiement simulé côté client, pas de magic link ; 2.6 : CRUD manuel, **aucun SDK Stripe/PayPal** — cohérent |
| 3.2/3.3/3.4 Budgets, cash-flow, récurrents | [x] 50–75 % | Partiel : calculs purs testés (`roadmap_service.py`) ; aucun modèle Budget persistant, **aucun scheduler** (`tasks/celery_app.py` vide) |
| 1.8/3.5/2.7 Alertes et relances | [x] 50–75 % | Partiel : alertes in-app et niveaux de relance réels ; envoi email absent (SMTP de config seul) |
| 4.1 TVA/CA3 / 4.4 FEC / 4.5 Bilan | [x] 50 % / [ ] 0 % / [x] 50 % | Calculs CA3 et FEC reconstruit présents, sans validation XSD ni annexes (4.4 reste donc bien `[ ]`) ; bilan le plus abouti du dépôt |
| 4.6 Journal d'audit | [x] 25 % | Partiel critique : modèle + lecture seuls ; **aucune écriture d'`AuditLog` dans le code** à date |
| 5.3–5.6 IA | [x] 25–50 % | Partiel « règles métier » : catégorisation par mots-clés, anomalies par seuils, BFR calculé ; **aucun ML, aucun OCR** (5.1/5.2 bien à `[ ]` 0 %) |
| 6.1 Docker / 6.2 K8s / 6.5–6.6 Monitoring-logging | [x] 50 % / [ ] 0 % / [ ] 0 % | Docker partiel (front en `npm run dev`) ; K8s = squelette 4 manifestes ; Prometheus = placeholder, logging centralisé absent — cohérent avec les `[ ]` |
| 6.7 Backup | [x] 50 % | Partiel : `pg_dump` réel mais rétention par défaut 7 jours (et non 30) ; plan DR non documenté/testé |

### Lecture chiffrée complémentaire (sans annuler les % déclarés)

- Critères d'acceptation cochés : **45 / 329 (13,7 %)** — métrique distincte des pourcentages
  de progression déclarés par phase, à réconcilier lors de la prochaine consolidation.
- En-têtes de tâches `[x]` : 35 / 47 — à ne pas confondre avec « terminé »
  (plusieurs tâches à 25 % portent `[x]` en en-tête).

### Corrections prévues — Vague 1 (ajouts uniquement, aucune suppression)

1. **Aligner les chiffres affichés sur le code** : corriger « 412 comptes PCG » (L326) → nombre réel chargé ; aligner la rétention backup (7 j code vs 30 j coché L1511) ; annoter le tableau récapitulatif L44-53.
2. **Normaliser les en-têtes de tâches** (forme `**[x] Tâche …**` uniforme) et ajouter le tableau « Métriques Phase 0 » manquant.
3. **CI bloquante réelle** : ajouter l'exécution `pytest` backend (et Jest frontend) dans `.github/workflows/ci.yml`, avec seuil de couverture — aujourd'hui absente (0.3/6.3).
4. **Auth : fermer le cœur manquant** ou déclasser les critères L206-213 non cochés : reset mot de passe, endpoint refresh, vérification email.
5. **Journal d'audit alimenté** (4.6) : écriture systématique des CRUD sensibles avant toute revalorisation du %.
6. **Dé-mocker les dashboards** : brancher `Dashboard360.tsx` sur `/roadmap/tresorerie` (supprimer les valeurs codées en dur) ; idem parcours paiement du portail client (2.5).
7. **Services vides** : pour les 12 `services/*.py` et 7 repositories à 0 octet, soit y déplacer la logique des endpoints, soit documenter explicitement l'architecture réelle retenue (endpoints + `roadmap_service`) — arbitrage à tracer en ADR.
8. **Scheduler des récurrents et emails** : implémenter `celery_app.py`/`email_tasks.py` (ou équivalent) pour la génération automatique (3.4) et l'envoi réel (1.8/2.7), sinon annoter « in-app uniquement ».
9. **Doublons à arbitrer** (sans suppression dans cette vague) : stacks Docker racine vs `infra/docker/`, Alembic racine vs `backend/alembic`, rapports TVA `taxes.py` vs `/roadmap/tva/ca3`, `Transaction` vs `Journal/TransactionEntry`.
10. **Monitoring minimal viable** ou retrait explicite des services inactifs : `prometheus.yml` réel + exposition `/metrics` (6.5), faute de quoi conserver `[ ]` 0 %.
11. **Documents cités mais absents** : créer/pointer `docs/setup.md`, `docs/testing.md`, `docs/coding-standards.md` (critères 0.2/6.3/6.4).
12. **Ne pas cocher** ce qui n'existe pas encore : 1.5 banque, 2.2 catalogue (modèle `Product` à créer), 2.6 Stripe/PayPal, 5.1/5.2 OCR, 4.2 OSS, 4.7 RGPD, 6.2 Kubernetes complet — les modèles ou squelettes présents ne valent pas implémentation. Pour 4.4 (FEC), ajouter la validation XSD et les annexes, ou annoter « FEC simplifié reconstruit, non certifié ».

### Références code principales (au 2026-12-12)

- `backend/app/services/roadmap_service.py` — calculs purs phases 2-5, limites assumées L1-23.
- `backend/app/api/v1/endpoints/roadmap_modules.py` — routes `/fec`, `/tva/ca3`, `/tresorerie`, `/cashflow/projection`, `/budgets`, `/recurring`, `/alertes`, `/produits`, `/relances`, `/categoriser`, `/pcg`, `/anomalies`, `/insights` (branchées via `api/v1/router.py:39`).
- `backend/app/services/balance_sheet_service.py` — bilan/compte de résultat (4.5).
- `docker-compose.yml`, `.github/workflows/{ci,cd,security}.yml`, `infra/kubernetes/base/` (squelette).

*Fin de l'annexe du 2026-12-12 — les sections ci-dessus demeurent applicables.*

---

## 2026-12-12 (tranche 2) — Audits terminés, vague 1 de correctifs appliquée

> Ajout append-only : aucune ligne précédente n'est modifiée ni supprimée.
> Cette tranche complète l'annexe ci-dessus par les résultats des audits
> backend, frontend, qualité et sécurité, et par les correctifs déjà
> appliqués et vérifiés le 2026-12-12.

### Audits wave 1 — état

- Reçus : roadmap (annexe précédente), tests/CI/infra, logique comptable,
  sécurité (`SECURITY_AUDIT_REPORT.md` à la racine), qualité/dette technique,
  frontend, backend. Docs/desktop/shared : relancé après échec de quota.
- Les sub-agents parallèles partagent un quota de modèle gratuit : une
  vague massive peut échouer en « Too Many Requests » ; les sessions sont
  resumables et le root reprend alors les correctifs en direct.

### Correctifs appliqués et vérifiés (2026-12-12)

1. **Tests backend** : suite réelle `230 passed / 5 failed` au départ, puis
   **235/235 verts** après correctifs : frontières de mots dans
   `categoriser` (« paie » ne matche plus « paiement »,
   `roadmap_service.py`), nom de contrainte MFA aligné sur la convention
   SQLAlchemy (`models/user.py`, `mfa_method` → `ck_users_mfa_method`),
   attentes de test arithmétiquement fausses corrigées (pénalité 69,81 ;
   `_add_months(+12)` = année suivante).
2. **Sécurité** : `auth_disabled` défaut `False` (`config.py`) ; endpoint
   système — allowlist de tables + suppression des fuites d'exceptions
   brutes au client + logs serveur (`system.py`) ; `seed_admin.py` —
   mot de passe via `ADMIN_SEED_PASSWORD`, plus jamais en dur ni loggé.
3. **Paiements/factures** : crash de création `Payment` corrigé
   (`reference` → `external_id`) ; paiement `completed` appliqué
   atomiquement à la facture (`total_paid`, statuts `partially_paid`/`paid`,
   `paid_at`, garde anti-surpaiement, 422) ; machine à états facture fermée
   (énumération + transitions gardées, `paid` exige le solde) ; lignes de
   facture arrondies au centime (`ROUND_HALF_UP`), ligne invalide rejetée
   en 422 au lieu d'être ignorée ; `get_by_id` facture filtré par
   organisation ; défauts de devise alignés EUR.
4. **Bilan** : suppression du doublon de capitaux propres à l'initialisation
   (le gabarit passif contient déjà 101/106/11/12/13) ; finalisation
   bloquée si déséquilibrée (422), y compris via `update_draft_status`.
5. **Rapports/devis/comptes** : `KeyError` du compte de résultat corrigé
   (clés `credit`/`debit`) ; période invalide → 422 ; conversion
   devis→facture réservée aux devis `accepted` non expirés ;
   `get_by_id` compte filtré par organisation + `deleted_at`.
6. **Outillage** : `Makefile` racine et backend pointent sur `app/tests`
   (et non `tests/` inexistant).

### File restante priorisée (vague 2+)

- **Backend sécurité/tenancy** : `resolve_org_id` ne doit plus retomber sur
  la 1re organisation (`deps.py`, `security.py`) ; privilèges utilisateurs
  (`users.py` : contrôle d'org/rôle, whitelist de champs) ; visibilité des
  membres d'organisation ; filtrage org des `audit-logs` + écriture réelle
  des `AuditLog` (4.6) ; `organization_id` roadmap non spooffable ;
  rattachement transaction→compte/catégorie vérifié par organisation.
- **Backend fonctionnel** : endpoint `POST /auth/refresh` (+ rejet du
  refresh comme access token), logout qui ne doit pas échouer en silence ;
  réponses 500 notifications/bilan (`BaseResponse.updated_at` absent des
  modèles) ; gabarit bilan par défaut multiple (`scalar_one_or_none`) ;
  inscription créant organisation + membership ; bcrypt hors boucle async ;
  solde de compte atomique ; erreurs DB roadmap propagées (503) plutôt que
  masquées en listes vides ; montants des rapports TVA en SQL agrégé.
- **Comptable** : écritures en partie double réelles (le FEC reconstruit
  tout-ou-rien reste une limite assumée) ; TVA déductible et ventilation
  par taux réel (supprimer les estimations 20 % / taux inféré des rapports
  déclaratifs) ; lignes de facture persistées (`invoice_items`) ;
  numérotations séquentielles par organisation ; avoirs bornés par le
  cumul ≤ facture d'origine ; devise de présentation unique dans les
  rapports ; statut `overdue` dérivé à la lecture.
- **Frontend** : routes Next dupliquées (`(transactions)` vs
  `transactions`, `(settings)/organization` vs `settings/organization`) ;
  suppression du bypass « utilisateur démo » (`AuthProvider`,
  `hooks/use-auth`, `store/authSlice`, middleware no-op) et alignement du
  contrat d'auth snake_case/camelCase + refresh/401 ; contrat de listes
  unique (enveloppe paginée) ; réalignement des endpoints bilan/factures/
  paiements sur `router.py` ; retrait des données fictives des rapports,
  dashboards, cash-flow aléatoire, utilisateurs/RBAC locaux ; config Jest
  réelle + premiers tests ; `ignoreBuildErrors` retiré.
- **Qualité** : 22 fichiers vides (12 services, 7 repositories, 2 tasks,
  1 schéma) à supprimer ou implémenter (décision ADR) ; `app/reports.py`
  mort à supprimer ; handler d'erreurs unique ; `roadmap_modules.py`
  (1085 l.) à éclater par domaine ; routes homophones et composants morts.
- **Infra/docs** : CI avec étape pytest (en cours via agent dédié) ;
  stack Docker unique à arbitrer (5 compose concurrents), nginx SSL
  (mode HTTP dev sans certificats), Alembic unique dans `backend/` avec
  migration initiale des 31 tables et URL depuis l'environnement ;
  `prometheus.yml` réel + `/metrics` ou retrait des services inactifs ;
  documents `docs/setup.md`, `docs/testing.md`, `docs/coding-standards.md`.

### Blocages environnement constatés (2026-12-12)

- Volume `E:` quasi plein (~2 Go libres) : `npm ci` échoue en `ENOSPC`,
  `frontend/node_modules` absent → vérifications frontend (`tsc`, build,
  Jest) différées jusqu'à libération d'espace. Le backend est testable via
  `backend/.venv314` (Python 3.14 ; le 3.11 système est cassé, DLL manquante).
- Quota du modèle gratuit des sub-agents : les vagues massives doivent être
  espacées ou resumées ; le développement continue en root entre-temps.

---

## 2026-12-12 (tranche 3) — CI branchée, dé-mockage frontend engagé, audit docs

> Ajout append-only : aucune ligne précédente n'est modifiée ni supprimée.

### Terminé et vérifié dans cette tranche

1. **CI réellement bloquante sur les tests backend** : `.github/workflows/ci.yml`
   installe `pytest`/`pytest-asyncio`/`pytest-cov`/`ruff`/`mypy` et exécute
   `pytest app/tests` (sans seuil de couverture bloquant tant que la couverture
   réelle est ~28 %) ; `backend/pyproject.toml` fixe
   `asyncio_default_fixture_loop_scope = "session"` (warning supprimé, suite
   toujours verte) ; `backend/README.md` créé (le `readme` déclaré par
   pyproject pointait dans le vide) ; `frontend/Dockerfile` fait un vrai
   build de production (`npm run build` + `npm run start`, port 3000) —
   build Docker non vérifié localement (démon Docker Desktop arrêté) ;
   README racine : port frontend 6000 → 3000, commande de test `app/tests`.
2. **Routes Next.js dupliquées supprimées** (conflit de build P0 frontend) :
   `app/(transactions)/new/page.tsx`, `app/(transactions)/[id]/page.tsx`,
   `app/(settings)/organization/page.tsx` retirées au profit des versions
   complètes `app/transactions/*` et `app/settings/organization/page.tsx` ;
   les pages uniques des groupes (`categories`, `rbac`, `users`) sont conservées.
3. **Rapports frontend dé-mockés (états vides explicites)** : suppression des
   `defaultData` fictifs de `TVAReport`/`CRReport`, des entrées inventées et de
   la fausse mention « FEC valide » de `FECReport` (statut désormais calculé :
   équilibré/déséquilibré/aucune écriture), et des données `Math.random()` de
   `CashFlowChart` (prop `data` optionnelle, état vide sinon). Le branchement
   aux endpoints réels (`/roadmap/tva/ca3`, `/reports/income-statement`,
   `/roadmap/fec`, cash-flow) reste à faire en vague suivante.
4. **Corrections documentaires factuelles** : « 31 tables » (et non 32,
   sans table `user_organizations` fantôme) dans `README.md` et
   `docs/INDEX.md` ; `backend/.env.example` : CORS sur `localhost:3000`
   (port réel du frontend) et en-têtes explicites au lieu de `*`.

### Nouveaux constats (audit docs/desktop/shared, lecture seule)

- `docs/guides/*.md` (4), `docs/adr/*.md` (3), `docs/api/openapi.yaml` et les
  4 fichiers de `shared/` sont **vides** alors qu'ils sont référencés comme
  existants ; `docs/architecture/schema_base_donnees.md` décrit des tables
  inexistantes (`user_organizations`, `tax_declarations`, `budgets`, `alerts`,
  `fec_exports`, `webhook_logs`) — à aligner sur les 31 tables réelles ou à
  marquer explicitement « futur ».
- L'arbre Alembic racine `alembic/` est orphelin (`env.py` vide, migration
  bilan non chaînée) : seul `backend/alembic/` est utilisé ; décision à
  trancher (suppression de l'arbre racine ou chaînage réel) — l'arbre actif
  reste à compléter par une migration initiale des 31 tables.
- `documentation/` est une copie quasi conforme de `docs/` qui diverge
  déjà (README divergents) : source unique à désigner.
- Desktop : `launcher.py` (768 l.) est complet et cohérent avec ses scripts
  de build ; désaccords mineurs de doc (Python 3.10+ vs 3.11+, CORS) relevés.
- K8s : `infra/kubernetes/overlays/staging` référence un `base/` inexistant.

### En cours (agents en arrière-plan au moment de cette tranche)

- Backend vague 3 : endpoint `POST /auth/refresh` + rejet du refresh token
  comme access token, `organization_id` roadmap dérivé du user (anti-spoof),
  contrôle d'organisation compte/catégorie à la création/modification de
  transaction.
- Frontend vague 3 : première configuration Jest (`next/jest`, jsdom) +
  test unitaire `lib/formatters`, interfaces manquantes
  `TVAReport`/`CRData`/`FECEntry`/`TransactionStatus` dans les types.

### Blocage disque précisé

- Le volume `E:` est en **exFAT** (~2 Go libres) : les junctions/symlinks de
  répertoires y sont impossibles, le contournement `C:` par junction est
  donc écarté. Un `npm ci --legacy-peer-deps` réel sur `E:` a été relancé ;
  s'il échoue à nouveau en `ENOSPC`, les vérifications frontend (`tsc`,
  build, Jest) resteront différées à une libération d'espace sur `E:`.

### File restante mise à jour (complète la tranche 2)

- Frontend : brancher rapports/dashboards sur les endpoints réels ; supprimer
  le bypass « utilisateur démo » et aligner le contrat d'auth
  (snake_case, `/auth/me` à plat, refresh/401) ; contrat de listes unique ;
  endpoints bilan/factures/paiements réalignés sur `router.py` ; pages
  orphelines (`/invoices/[id]`, `/client/new`, `/settings/billing`) ;
  `ignoreBuildErrors` à retirer une fois les types alignés.
- Backend : écriture réelle des `AuditLog` ; réponses 500
  notifications/bilan (`updated_at` absent) ; gabarit bilan par défaut
  unique ; solde de compte atomique ; bcrypt hors boucle événementielle.
- Docs/infra : rédiger ou retirer les fichiers vides référencés ; générer
  `openapi.yaml` depuis l'app ; aligner `schema_base_donnees.md` sur
  `Base.metadata` ; arbitrer `documentation/` vs `docs/` ; créer
  `infra/kubernetes/base/` ou corriger les overlays.




## Tranche 4 — 2026-12-12, vague W3/W4 intégrée et vérifiée (root)

### Intégré et vérifié cette tranche

- W4 AuditLog réel : `backend/app/services/audit_service.py`
  (`write_audit_log`, SAVEPOINT, échec avalé et loggé) branché sur
  `user.create/update/delete`, `invoice.status_change`, `payment.create`.
  Suite backend revérifiée par le root : **235 passed**.
- Jest/types (agent W3) : `frontend/jest.config.js`, `jest.setup.ts`,
  `src/lib/__tests__/formatters.test.ts` ; types `TVAReport`, `CRData`,
  `FECEntry` dans `types/tax.ts`. Vérification réelle sur copie NTFS
  (C:) car E: exFAT quasi plein : `npm ci --legacy-peer-deps` OK
  (591 paquets), **Jest 8 passed**.
- Auth frontend dé-mockée : réécriture de `frontend/src/hooks/use-auth.ts`
  (état initial `null/false/true`, bootstrap `/auth/me` puis
  `/auth/refresh`, `logout` réel vers `/login`, mutations
  `verifyTwoFactor`/`oauthCallback` exposées, synchro zustand) ;
  `frontend/src/store/authSlice.ts` sans `DEMO_USER`
  (`user: null`, `isAuthenticated: false`, `isAuthenticated` persisté,
  interfaces exportées). Plus aucune occurrence résiduelle de
  `DEMO_USER|demo-1|useAuthContext|AuthProvider` dans `frontend/src`.
- Gardes login/register : redirection dans `useEffect` conditionnée à
  `!isLoading && isAuthenticated`, plus de `router.push` pendant le rendu.
- `transactions/[id]/page.tsx` : clé `void` renommée `cancelled` ;
  `TransactionStatus` réduit aux 4 statuts backend
  (`pending|posted|cancelled|reconciled`).
- Typecheck frontend réel (copie C:) : **312 erreurs tsc préexistantes**
  (fichiers non touchés : pages bilan/client/settings, hooks/services
  taxes/transactions, types `Transaction`/`Organization` obsolètes).
  Aucune erreur dans `use-auth.ts`, `authSlice.ts`, `types/tax.ts`.
  `ignoreBuildErrors` reste donc nécessaire tant que ce chantier n'est
  pas traité.

### Bloqueurs confirmés / hors périmètre de cette tranche

- E: exFAT à 2,04 Go libres : `frontend/node_modules` ne peut pas être
  installé sur place ; toute vérification frontend se fait sur copie
  NTFS sous C:. Libérer de l'espace sur E: avant tout build local.
- Backend sans endpoints 2FA ni OAuth callback : les pages
  `/two-factor` et `/oauth/callback` appellent des routes inexistantes
  (`/auth/2fa/verify`, `/auth/oauth/callback`) ; à implémenter côté
  backend ou retirer les pages.
- Docker toujours non démarré sur la machine : builds d'images non vérifiés.

### File restante prioritaire (prochaine vague)

- Frontend : traiter les 312 erreurs tsc par famille (types
  `Transaction`/`Organization`/`Invoice` alignés camelCase backend,
  composants bilan, `Button`/`Badge` variants, imports `Link` par
  défaut, `RegisterInput`, `STORAGE_KEYS`, `BilanData`, `Category`,
  `PaginatedResponse`) puis retirer `ignoreBuildErrors`.
- Backend : migration initiale Alembic des 31 tables, complétion des
  paiements `pending`, persistance des lignes de facture, partie double
  réelle, solde de compte atomique, templates bilan par défaut uniques.
- Arbitrage `@radix-ui/react-label` (React 19) vs projet React 18 :
  remplacer le paquet ou monter React 19 proprement.

## Tranche 5 — 2026-12-12, session GitHub + exe + lancement (root + agents)

### Poussé sur GitHub (Brainfeed-1996/Application_Gestion_Comptable, main)

- 19 commits initiaux (163 fichiers): backend modèles/services/endpoints,
  frontend auth dé-mockée/rapports/routes dédupliquées, CI/infra, docs, desktop.
- `PUT /payments/{id}/status` : complétion des paiements pending/processing
  appliquée aux factures (machine à états, audit payment.complete), 250 tests.
- Ruff backend au vert complet (F821 modèles via TYPE_CHECKING, 518 fix auto,
  StrEnum, B904, ClassVar) ; mypy en étape CI non bloquante (795 erreurs
  préexistantes, resserrement progressif).
- **Bug corrigé**: blacklist JWT fail-open sans Redis (+fallback mémoire
  processus, timeouts 2s) — les endpoints authentifiés passaient en 500 en
  dev local et dans l'exe desktop.
- CI: cache setup-node corrigé, secrets CD sortis de la matrix (CD invalide),
  25 fichiers distants-only supprimés (routes (auth)/(clients)/(invoices)
  dupliquées, postcss.config.js/tailwind.config.js obsolètes) — le build
  frontend CI casseait sur pages parallèles. ESLint installé, étape lint CI
  non bloquante (181 erreurs préexistantes).
- Backend CI vert vérifié (ruff+pytest). Frontend: build vert, reste le
  typecheck (312 erreurs initiales, agent dédié en cours).

### Exe desktop

- `Application_Comptable.exe` rebuildé par agent (80,25 Mo, backend+frontend
  standalone+node embarqués, SQLite %APPDATA%) ; smoke test root réel sur
  port explicite 18099: /health 200 (v1.0.0), / et /login HTML Next 200,
  /api/v1/accounts/ 200 seedé, /docs 200. (Le port 8000 du poste est occupé
  par BouclierReseau.exe, processus étranger.)
- Publication prévue en GitHub Release asset (80 Mo > seuil commit 50 Mo),
  rebuild final après les fix backend ci-dessus.

### Lancement local

- Scripts `scripts/lancer-local.ps1` / `arreter-local.ps1` créés et testés
  bout-en-bout par un agent: backend 8001+frontend 3000, login JWT réel,
  register via proxy, build frontend 98s (35 routes).

### Restant

- tsc frontend -> 0 puis retirer `ignoreBuildErrors` ; lint frontend -> 0
  puis réactiver le gate CI ; mypy progressif ; rebuild exe final + Release ;
  pages backend 2FA/OAuth toujours absentes.

## Tranche 6 — 2026-12-12, fix .slice + refonte visuelle complète (root + 5 agents)

### Bug console corrigé

- `TypeError: .slice is not a function` au chargement du dashboard :
  `GET /balance-sheet/drafts` retourne une enveloppe paginée
  `{data,page,limit,total}`, le hook `useBalanceSheetDrafts` la typait comme
  tableau nu et le dashboard appelait `.slice()` sur l'objet. Hook corrigé
  (déballage `r.data.data` + garde `Array.isArray`), vérifié en conditions
  réelles (proxy frontend -> drafts 200, plus d'exception).

### Refonte visuelle (5 agents zones disjointes, logique inchangée)

- Cause du rendu cassé: `globals.css` ne définissait que ~6 variables alors
  que la config Tailwind en référence 22 — fonds transparents, contrastes
  faux. Zone A: jeu complet de tokens HSL light/dark, ombres soft/lifted,
  couleurs success/warning, primitives ui/ modernisées (boutons indigo
  rounded-xl focus rings, cartes rounded-2xl border slate-200/80, badges,
  tables, dialogs...).
- Zone B: sidebar sombre dégradée slate-950->900 (logo gradient, nav
  groupée, actif pilule indigo), header sticky backdrop-blur, login/register
  en carte blanche sur fond dégradé indigo-950 avec halos, gardes isLoading
  conservées.
- Zone C: dashboard et graphiques harmonisés (KPI cards icônes soft,
  brouillons récents badgés, skeletons, empty states; aucune valeur fictive
  ajoutée, hardcodés préexistants signalés).
- Zone D: transactions/factures/clients/paiements/devis (headers standard,
  tables tabular-nums, formulaires sectionnés) + garde Array.isArray sur
  ClientDetail.transactions.slice.
- Zone E: bilan (stepper wizard), rapports (KPI + empty states démockés
  conservés), settings (nav latérale), notifications (dot indigo); print
  du bilan jamais édité, @media print intact.
- Intégration root: tsc 0, ESLint 0 erreur, Jest 8/8, build vert sur copie
  NTFS. Un fichier agent (layout.tsx) était encodé en Windows-1252
  (em-dash 0x97) cassant le build webpack — transcodé en UTF-8 par le root.
  103 fichiers, 6 commits poussés (`52099b7`), CI verte. Stack locale
  redémarrée avec le nouveau visuel (vérifié dans le HTML servi).

### Reste

- Exe desktop: rebuild avec le nouveau visuel en cours (agent), release
  v1.1.0 ensuite. Puis tranche mypy/2FA/Alembic déjà programmée.

## Tranche 7 — v2 sans connexion, guides FR, intégration (2026-12-12)

### Décision produit

- Suppression totale de la connexion/inscription : usage local direct
  mono-utilisateur, plus aucun écran d'authentification ni logout.
- Carte blanche visuelle v2 : fond ivoire, vert cabinet, or, titres serif
  Fraunces + Inter, et explications en français sur chaque page métier.

### Backend sans-auth

- `auth_disabled=True` par défaut dans `backend/app/config.py` (réactivable
  via `AUTH_DISABLED=false` dans `.env`) ; `resolve_org_id` auto-crée
  l'organisation démo quand l'auth est désactivée.
- QA sur SQLite jetable sans token : `/auth/me`, organisations, comptes,
  transactions, factures, brouillons bilan en 200 ; créations métier en 201 ;
  aucun 401/403/500. pytest 250 passed, ruff vert. Push `76c3e3e`.

### Frontend v2 par zones (logique inchangée)

- Zone A : tokens HSL light/dark vert cabinet/or, `brand`/`gold`/
  `font-display`/`shadow-warm` dans Tailwind, Fraunces + Inter, primitives
  `components/ui` modernisées à API inchangée.
- Zone B : utilisateur local synchrone (`LOCAL_USER`, `isAuthenticated: true`
  permanent), pages login/register/2FA/oauth redirigées vers `/dashboard`,
  sidebar dégradée verte avec lien `/aide`, badge « Mode local ».
- Zone C : dashboard guidé (hero, 8 cartes modules expliquées, premiers pas,
  activité récente sur hooks réels, aucune valeur fictive).
- Zone D : 11 pages métier + 5 composants, bandeaux FR vérifiés contre le
  code réel, empty states pédagogiques, correctif enveloppe drafts
  (bug `.slice`) inclus.
- Zone E : bilan (wizard phrase par étape), rapports, settings,
  notifications ; page d'impression du bilan jamais éditée (SHA256 inchangé).
- Guide : page unique `/aide` (14 ancres, sommaire, glossaire, FAQ), statique,
  aucun appel API. Doublon `(dashboard)/aide` supprimé par le root.
- Commits : `41c67c4` (A), `1f8fc91` (B), `83eac6b` (D), `acb954c` (E),
  `38d0447` (intégration C + guide + restes), `41d5e1f` (nettoyage).

### Intégration et nettoyage

- Vérifs centrales sur copie NTFS : tsc 0 erreur, ESLint 0 erreur, Jest 8/8,
  `npm run build` vert avec `BACKEND_URL`, UTF-8 strict OK sur tout `src`.
- Artefact d'agent détecté à l'intégration : un répertoire jonction
  `frontend/%TEMP%/kilo/frontend-v2zoneB/...` en boucle avait synchronisé
  90 fichiers parasites, commités par erreur dans `38d0447`. Purgé dans E:,
  le clone et la copie centrale, retrait commité (`41d5e1f`), clone propre.
- Stack locale vérifiée : `/dashboard` sert le nouveau hero guidé, `/aide`
  sert le guide complet, `/login` redirige, `/api/v1/auth/me` répond 200
  sans token (`demo@comptable.local`).
- CI GitHub verte sur `41d5e1f` (run `49038364830`, succès).

### Reste

- Rebuild exe desktop v2 (visuel cabinet) + smoke test port 18099, puis
  GitHub Release v1.1.0 avec exe téléchargeable et `SHA256SUMS.txt` régénéré.
- Différés hors mode sans-auth (session ultérieure) : mypy progressif par
  module, endpoints backend 2FA/OAuth, migration Alembic initiale des
  31 tables, persistance des lignes de facture, partie double réelle.

## Tranche 8 — Correctifs erreurs runtime signalées (CORS, 307, 500 bilan, routes 404) + exe v2.1.1 (2026-12-14)

### Signalement utilisateur

- Console navigateur pleine d'erreurs sur toutes les pages : blocages CORS
  (`No 'Access-Control-Allow-Origin' header` sur les 307 vers `:8001`),
  `500` répétés sur `/api/v1/balance-sheet/drafts`, `404` sur
  `/invoices/new`. Diagnostic root prouvé au curl avant tout correctif.

### Causes racines

1. CORS : `cors_origins` ne contenait que `localhost:3000/6000` ; l'origine
   `127.0.0.1:3000` était refusée (preflight 400 vérifié) — d'où l'absence
   d'ACAO y compris sur les réponses 307.
2. Fuite de redirection : listes appelées sans `/` final -> 307 absolu du
   backend vers `:8001`, hors proxy Next. Affiné par l'agent frontend :
   Next strippe le slash en 308 AVANT les rewrites utilisateur.
3. 500 drafts : endpoint en `response_model=dict` recevant des ORM
   (`PydanticSerializationError` au log) + relation `items` jamais
   eager-loadée (`MissingGreenlet` sur les voisins). Corollère découvert
   ensuite : `create_draft` insérait `name=None, fiscal_year=None` quand le
   client les omettait (`dict.get("name", défaut)` ne joue pas sur clé à
   None) -> `IntegrityError NOT NULL` en 500.
4. Schéma SQLite ancien : les bases créées par un exe antérieur n'ont pas
   les colonnes `created_at/updated_at` des modèles bilan (`create_all` ne
   modifie jamais une table existante) -> 500 sur tout exe mis à jour.
5. Build exe : copie des sources frontend vers le dossier de build TEMP en
   one-shot (`if package.json absent`) -> sources figées au premier build,
   routes récentes absentes de l'exe (404 `/invoices/new` dans l'exe).

### Correctifs (agents parallèles + reprises root, échecs réseau des agents longs)

- Backend CORS (`3625e38`) : origines `127.0.0.1:3000/6000` ajoutées.
- Backend bilan (`d0e46fa`) : `response_model` typés
  (`BalanceSheetDraftListResponse`, enveloppe `{data,page,limit,total}`
  inchangée), `from_attributes`, `selectinload(items)` + `refresh`,
  `total` réel par COUNT ; +5 tests (255 passed au total).
- Backend POST draft (`50029e8`) : défauts `name`/`fiscal_year` via `or`
  (Bilan <année courante>) quand absents ou None.
- Backend migration DB (`7f89d83`) : `_add_missing_columns_sync` après
  `create_all` (SQLite uniquement) — ajoute toute colonne de modèle
  manquante aux tables existantes, échec par colonne toléré et loggé.
  Prouvé sur copie de l'ancienne base APPDATA : colonnes ajoutées,
  drafts/templates repassent en 200.
- Frontend API (`a4d5c4a`, `786d262`) : `normalizeApiUrl` centralisé dans
  les intercepteurs des deux clients (slash final pour les collections
  déclarées `/` côté backend uniquement), rejet des URLs à segment
  `undefined`/`null`, `skipTrailingSlashRedirect: true` dans
  `next.config.js`, gardes `isUsableApiId` sur hooks/composants bilan,
  `calculate` GET->POST. Reste un saut 307 backend->`:8001` pour les
  collections via proxy (Next retire le slash en proxy) : désormais
  couvert par ACAO, suivi navigateur en 200 vérifié au curl.
- Désalignements résiduels alignés sur les vraies routes : finalize
  PUT->POST, `useOrganization` (liste `/organizations/`), templates
  `/bilan/templates`->`/balance-sheet/templates` (+ `set-default` en
  POST), export FEC repointe sur `/roadmap/fec`, `exportReport` mort en
  erreur explicite, solde compte lu depuis `current_balance`.
- Pages créées (`ba83088`, audit exhaustif des liens UI) :
  `/invoices/new`, `/invoices/[id]`, `/quotes/new`, `/client/new`,
  `/client/[id]/edit`, `/settings/billing` — composants/hooks existants,
  aucun mock, bandeaux FR v2.
- Build exe (`7f89d83`) : mirror robocopy systématique des sources
  frontend vers TEMP à chaque build (fin de la copie one-shot).

### Vérifications

- Backend : pytest 255 passed, ruff vert (fichiers touchés).
- Frontend : tsc 0 erreur, ESLint 0 erreur (3 warnings préexistants),
  build production vert sur copie NTFS.
- Stack locale redémarrée : preflight 200+ACAO, drafts 200 enveloppe
  réelle, POST draft (template seul) 201 via proxy, pages nouvelles 200.
- Exe v2.1.1 rebuilt depuis `desktop\` (racine résolue via `..` du CWD :
  lancé depuis le mauvais répertoire une première fois, sources TEMP
  périmées détectées au smoke et build relancé proprement) : 83 874 574
  octets, SHA256 `4E14990B...8127706`. Smoke port 18099 sur l'ancienne
  base APPDATA : tout 200, POST draft 201 — la migration guérit la base
  au premier lancement du nouvel exe.
- CI verte sur les commits de correctifs ; release v1.1.1 publiée
  (exe + SHA256SUMS 92 octets, asset vérifié 83 874 574 octets), release
  v1.1.0 défectueuse supprimée (tag inclus).

### Reste

- Différés inchangés (tranche ultérieure) : mypy progressif, Alembic
  initiale (la migration de rattrapage SQLite couvre le desktop en
  attendant), endpoints backend 2FA/OAuth, persistance des lignes de
  facture, partie double réelle, suppression du saut 307 proxy via un
  montage de routes double-slash côté backend si souhaité.

## Tranche 9 — Bilan sans crash, selects réels, listes visibles, routes manquantes, zéro 307 + exe v2.1.2 (2026-12-14)

### Signalement utilisateur

- Crash `/bilan/new`, sélecteurs de modèles vides, listes invisibles après
  création, formulaires à UUID texte libre. Travail mené par agents IA
  parallèles (frontend, backend, exe, roadmap/CI) + intégration root,
  commits atomiques dans le clone git propre (HEAD tranche 8 `13e8f8a`),
  le worktree E: servait de source non commitée.

### Causes racines

1. Le backend renvoie les modèles bilan en `structure`
   (`assets`/`liabilities` -> `categories` -> `accounts`), le frontend
   attendait `sections[]` : `.length`/`.map` sur `undefined`.
2. Listes backend en tableaux nus, services frontend attendant une
   enveloppe `{items}` ; champs snake_case (`current_balance`,
   `customer_name`) non lus (`undefined` à l'écran).
3. `InvoiceResponse` ne renvoyait ni `customer_*` ni dates ni totaux
   persistés ; `PaymentResponse.reference` ignorait `external_id` ;
   `get_default_template` en `scalar_one_or_none()` -> 500 (prouvé :
   `:3000/api/v1/balance-sheet/templates/default` = 500 avant correctif).
4. Six routes bilan appelées par le frontend inexistantes côté backend
   (catégories/items/export de brouillon) et aucun endpoint
   `payment-methods` alors que `PaymentCreate.payment_method_id` est une
   FK non nullable : paiements impossibles via l'API.
5. Saut 307 proxy différé de la tranche 8 : le rewrite Next retire le
   slash final, FastAPI répond 307 absolu vers `:8001` (prouvé au curl,
   slash et sans-slash).
6. Pages print nouvelles cassées : guillemets absents
   (`router.push(/invoices/)`), endpoint devis en liste au lieu de
   `/quotes/{id}`, CSS `@page{}` interprété comme JSX, accents en
   Latin-1 rejetés par webpack (« stream did not contain valid UTF-8 »).

### Correctifs

- Frontend listes : helper unique `lib/api-list.ts` (`extractList`
  tableau nu prioritaire + secours `data`/`items`, `normalizePaginated`) ;
  services transactions/invoices/payments/clients unwrap + mapping
  snake_case (`customer_name`, `current_balance`), type `Invoice`
  enrichi `customer_*`.
- Frontend bilan : `normalizeSections`/`sectionsFromStructure`/
  `sectionsToStructure` (asset->actif, liability->passif,
  equity->capitaux_propres), templates/drafts normalisés, gardes
  `Array.isArray` partout ; export du détail bilan aligné CSV
  (le backend ne produit pas de PDF, l'UI ne prétend plus le contraire).
- Frontend selects réels (aucun UUID libre, aucun mock) : comptes dans
  transaction-form, transactions/new, transactions/[id]/edit et
  formulaires d'items bilan (nom pré-rempli) ; catégories via
  `GET /transactions/categories` ; clients dans InvoiceEditor/
  QuoteEditor ; chargement initial automatique de la liste transactions.
- Frontend print : pages A4 facture (`useInvoice`, `customer_name`),
  devis (`GET /quotes/{id}`, lignes `items`/`lines`) et transactions
  (total de page), typées sans `any`, UTF-8 propre, bouton PDF sur le
  détail facture.
- Backend schemas : `InvoiceResponse` expose les champs persistés
  (`invoice_number`, `customer_*`, dates, sous-totaux) ;
  `PaymentResponse.reference` via `AliasChoices(reference, external_id)`.
- Backend bilan : `get_default_template` ordonné + `limit(1)` + 404
  propre (plus de 500), `_initialize_items_from_template` tolérant aux
  structures non conformes, alias de catégories acceptés au calcul.
- Backend routes manquantes : `POST/PUT /balance-sheet/drafts/{id}/items`,
  `GET/PUT /drafts/{id}/categories[/{category}]`,
  `POST …/categories/{category}/accounts` (code+nom requis),
  `GET /drafts/{id}/export` CSV (`;`, totaux par catégorie) ;
  `GET/POST /payment-methods/` avec seed par défaut au premier GET
  (carte, virement, espèces, chèque).
- Backend 307 : `SlashRedirectRewriteMiddleware` — intercepte les
  307/308 slash-only de Starlette et rejoue la requête en interne
  (corps en cache, POST préservés) ; plus aucune redirection exposée
  ni URL `:8001` chez le client, slash et sans-slash confondus.
- CI : `cd.yml` gagne `permissions: packages: write` (push GHCR refusé
  prouvé sur le tag v1.1.1) + `fail-fast: false` ;
  `security.yml` : `npm ci --legacy-peer-deps` aligné sur la CI.
- Tests : roundtrip CRUD (6), items/catégories/export bilan (7),
  payment-methods (3), middleware slash-redirect (5) ; script E2E
  stdlib `scripts/e2e_crud_proxy.py` (18 contrôles, aucun suivi de
  redirection hors proxy) ; `.gitignore` couvre les caches
  ruff/mypy et la couverture backend.

### Vérifications (intégration root, toutes prouvées)

- Backend : pytest **276 passed** (255 tranche 8 + 21 nouveaux),
  `ruff check app/` vert.
- Frontend (copie NTFS `frontend-check`) : `tsc --noEmit` 0 erreur,
  ESLint 0 erreur sur les fichiers touchés, `npm run build` vert
  (routes `/invoices/[id]/print`, `/quotes/[id]/print`,
  `/transactions/print` présentes), Jest 8/8.
- Stack redémarrée (`lancer-local.ps1 -Demo`, backend :8001 nouveau
  code, frontend :3000 nouveau build) : E2E proxy **18/18 PASS**
  (comptes, catégories, client, transaction visible en liste,
  facture `customer_name` écho, payment-methods seedés, paiement
  `reference` écho, templates + default 200 sans 500, draft ->
  catégories -> item POST/PUT -> export CSV -> suppression 204),
  zéro 307 ; pages `/bilan/new`, print et `/invoices` en 200.
- Exe v2.1.2 rebuilt depuis le clone (`desktop\build_exe.ps1`, CWD
  correct, venv/node_modules TEMP réutilisés) : **83 944 795 octets**,
  SHA256 `AF987103D43EF98E1BD056CAC7C2B9921FD2B30DF09C0152E72BB59E111EC498`,
  `--help` OK ; copié dans `dist_exe\` E: (remplace le v1.1.0 du
  12/12). Smoke port 18099 sur APPDATA isolé : `/health` 200
  (version launcher 1.0.0, inchangée), `/`, `/login`, `/dashboard`,
  `/aide`, `/docs` 200 (Next réel, pas la page minimale du launcher),
  seed 3 comptes, payment-methods seedés, templates/default 200,
  E2E exe **18/18 PASS** ; arrêt propre, 18099 libéré, :8000 intact.
- Release : tag `v2.1.2` aligné sur la version produit (les releases
  v1.1.0/v1.1.1 couvraient les exe v2/v2.1.1) — exe + `SHA256SUMS.txt`
  en assets, jamais commités (gitignorés).

### Reste

- Relier les pages print devis/transactions depuis leurs listes/détails
  (routes fonctionnelles, boutons d'entrée absents ; facture et bilan
  ont les leurs).
- CD : le tag `v*` déclenche `cd.yml` — le push GHCR est désormais
  autorisé par les permissions, mais le déploiement SSH exige des
  secrets (`DEV/STAGING/PROD_*`) et des fichiers `.env.dev/.staging/
  .prod` absents du dépôt : run CD rouge attendu tant qu'ils ne sont
  pas configurés. La release exe n'en dépend pas. Prouvé sur le tag
  `v2.1.2` (run 49241577399) : login GHCR + build/push backend et
  frontend verts sur les 3 environnements, seuls les steps SSH
  échouent faute de secrets, sans annulation croisée
  (`fail-fast: false`).
- Hors CI toujours : Jest et le script E2E (preuves locales consignées
  ici, à brancher ou assumer).
- Icône exe : `favicon.ico` fait toujours 0 octet, l'exe est buildé
  avec l'icône PyInstaller par défaut.
- Différés inchangés : mypy progressif, Alembic initiale, endpoints
  backend 2FA/OAuth, persistance des lignes de facture, partie double
  réelle, select de méthode de paiement dans l'UI paiements (l'endpoint
  `payment-methods` existe, le formulaire doit le consommer).

## Tranche 10 (correctif) — Exe v2.1.3 : démarrage et pages tronquées (2026-12-14)

### Signalement utilisateur

- Exe v2.1.2 « ne fonctionne pas, beaucoup d'erreurs, ça ne se lance pas ».
  Logs launcher : erreurs ASGI répétées `Unexpected ASGI message 'http.response.body'
  sent, after response already completed` (ex. 10:25:20 ERROR launcher, GET /aide),
  pages tronquées, health non stable.

### Cause racine prouvée

- `FrontendProxyMiddleware` dans `desktop/launcher.py` envoyait les chunks de
  corps HTTP **sans** `"more_body": True` sur les segments intermédiaires.
  Starlette/Uvicorn considère la réponse terminée dès le premier `http.response.body`
  sans `more_body` -> tout chunk suivant lève l'erreur ASGI ci-dessus.
  Pages incomplètes (ex. `/aide` 152 ko tronqué) et plantage proxy silencieux.

### Correctifs (commits)

| Commit | Description |
|--------|-------------|
| `ef3a870` | Fix ASGI : chunks intermédiaires `more_body=True`, chunk final vide `more_body=False`, terminateur sur exception après réponse démarrée. `APP_VERSION` → 2.1.3. |
| `cb30fc2` | Durcissement launcher : log fichier `%APPDATA%\Application_Comptable\launcher.log`, `_fail` pause seulement si TTY et pas `--no-browser`, health timeout 30→90s, attente démarrage serveur 10→30s, Node ready 30→60s, verrou single-instance `%APPDATA%\Application_Comptable\application.lock` (msvcrt.locking), stdout/stderr Node → `frontend-node.log`, WARNING static-frontend trompeuse rétrogradée. |
| `29a9061` | `favicon.ico` réel généré (16572 o, tailles [256,128,64,48,32,16]) — était 0 octet. |
| `c117861` | `backend/app/middleware/__init__.py` créé (imports proxy propres). |
| `dab00d4` | `desktop/Application_Comptable.spec` : `hiddenimports` explicites, `datas` filtrés, correction destination `seed_demo.py`. |
| `68bd034`, `eb8ca86` | `build_exe.ps1` : vérifications échecs pip, `python -m pip` pour upgrade pip. |
| `8da47f4` | Verrou mono-instance : `seek(0)` avant `msvcrt.locking` + `write`/`flush` protégés (voir bug verrou ci-dessous) -> refus propre via `_fail`, exit 1. |
| `65ef899` | `wsproto>=0.14.0` ajouté dans `requirements-desktop.txt`. |
| `104a977` | Documentation déblocage SmartScreen (exe non signé). |

Log PyInstaller conservé dans `%TEMP%`.

### Bug verrou double-lancement (cause secondaire prouvée)

- Probe isolée (APPDATA neuve, port 18101) + reproduction Python pur :
  `open(lock, "a+")` positionne le curseur en EOF ; `msvcrt.locking(..., 1)`
  verrouillait donc l'octet EOF, disjoint de l'octet 0 verrouillé par la 1re
  instance (fichier vide au départ) -> faux succès du 2e lancement,
  `truncate()` détruisait le PID de la 1re instance, puis `flush` levait
  `PermissionError` (byte 0 légitimement verrouillé) **non capturée** :
  traceback brut, aucun message `_fail`, fenêtre qui disparaît.
- Le 1er smoke (timeout 30 s sur le double-lancement) masquait en plus le
  problème : l'extraction onefile prend 22-52 s avant que Python démarre —
  à 30 s, le 2e processus n'avait encore exécuté aucun code (stdout/stderr
  vides, inchangés). Budget relevé à 120 s pour le smoke.
- Correctif (`8da47f4`) : `seek(0)` avant le verrouillage (les deux instances
  se disputent le même octet 0) et `write`/`flush` sous `try/except OSError`
  -> le perdant obtient le refus propre « Instance déjà lancée » (exit 1,
  message console + `launcher.log`), sans toucher au PID du gagnant.

### Audit base de données (copie DB réelle)

- Intégrité OK, aucune erreur FK, 31/31 tables dont `payment_methods`, 0 diff
  de colonnes. La DB réelle n'est **pas** réécrite par l'exe — non cause du bug.

### Antivirus / SmartScreen

- `Get-MpThreatDetection` vide : aucune détection Defender prouvée (hypothèse
  antivirus non confirmée). Exe non signé (`NotSigned`). Procédure déblocage
  SmartScreen documentée (commit `104a977`).

### Résultats smoke v2.1.3 (réels, APPDATA isolé + copie DB réelle, port 18099)

- `/health` → `{"status":"ok","version":"2.1.3"}`
- `/aide` 200, 152 690 octets (complet, non tronqué)
- `/dashboard`, `/invoices`, `/login`, `/bilan/new` → 200
- API `/api/v1/invoices` → 200
- `launcher.log` présent, **ZÉRO** `Unexpected ASGI` / `Erreur proxy frontend`
- APPDATA vide aussi OK (DB créée + seedée au premier lancement)
- **Double-launch lock** : bug prouvé puis corrigé (`8da47f4`, voir ci-dessus).
  Re-smoke du build corrigé **PASS** : RUN2 sorti seul en 17 s, refus propre
  `_fail` (« Instance déjà lancée » dans console + `launcher.log`, PID affiché
  `?` car le fichier verrouillé est illisible pour le concurrent), zéro
  `PermissionError`, PID de RUN1 intact dans `application.lock` après arrêt
  (l'ancien bug le tronquait à 0 octet), RUN1 toujours healthy après RUN2.

### Artefact

- Exe : **91 291 601 octets**
- SHA256 : `DC8754F5665AFD2A25CC5D26601A32B6BEB990A0E0C2F06751476773DD0D33CC`

### Décision de release

- **v2.1.3** = nouvelle release officielle (correctif critique démarrage/pages).
- **v2.1.2** reste historique (tag gardé, bug connu documenté ici).

### Tranche 9 (rappel)

- 37 commits `13e8f8a..96c5b75`, backend 276 passed, E2E proxy 18/18.

### Limitations connues reportées (inchangées)

- CD : secrets `DEV/STAGING/PROD_*` et fichiers `.env.dev/.staging/.prod`
  absents du dépôt → déploiement SSH attendu en échec tant que non configurés.
  La release exe n'en dépend pas (prouvé sur tag v2.1.2 : build/push GHCR verts
  sur 3 env, seuls steps SSH échouent, `fail-fast: false` évite annulation).
- Exe non signé → SmartScreen (documenté, contournable utilisateur).
- Verrou double-lancement : corrigé (`8da47f4`) et vérifié au re-smoke
  (voir ci-dessus).

## Tranche 11 — Vague « application parfaite » : analytics, facture pro FR, échéancier/relances, stats client, cash-flow réel (2026-12-14)

### Backend

- `edcb207` : endpoints agrégés `/stats/overview`, `/stats/transactions-by-category`,
  `/stats/transactions-by-month?months=12` (borné 1..24, mois à zéro),
  `/stats/invoices-by-status` — montants JSON en nombres (jamais Decimal-as-string),
  `amount` reste une magnitude positive, le signe est porté par `direction`.
- `69a665d` : `/stats/transactions-by-month` portable SQLite — agrégation Python
  par clé `YYYY-MM` (remplace `date_trunc` PostgreSQL qui levait un 500
  « no such function » en réel).
- `c52eddd` : lignes de facture persistées — table `invoice_items`,
  `Invoice.items` (cascade delete-orphan, tri `sort_order,id`), totaux ligne
  calculés (`total_ht`, `vat_amount`, `total_ttc`), totaux facture recalculés
  à la création, réponse `items[]` exposée sans casser les champs existants.
- `6fe7417` : `GET /clients/{id}/stats` (CA TTC/HT, encaissé, encours, impayés
  échus, nombre de factures, délai moyen de paiement, dernière facture) —
  rattachement par `customer_name` (trim + insensible à la casse, pas de FK).

### Frontend

- `643081f` : densité layout — shells flex pleine hauteur (sidebar sticky
  `w-60`, `main` pleine largeur `p-4/md:p-6`, footer en flux une ligne),
  classe opt-in `.table-dense`, nav Échéancier/Relances/Cash-flow.
- `b46d09c` : analytics transactions (KPI strip, donuts revenus/dépenses par
  catégorie, barres cash-flow par mois) avec repli par agrégation locale si
  `/stats/*` échoue ; camembert bilan actif/passif après calcul.
  `Math.abs()` défensif sur les totaux (`stats-api.ts`).
- `5b7a3a1` : dashboard d'accueil piloté par les données (KPI `/stats`,
  cash-flow 6 mois, donut dépenses, statuts factures, actions rapides),
  repli par widget.
- `e441e87` : document facture/devis professionnel A4 partagé
  (`components/invoices/invoice-document.tsx`) — en-tête vendeur réel
  (`GET /organizations/`, rien inventé), tableau détaillé, TVA ventilée par
  taux, reste dû, mentions légales FR : SIREN indépendant du SIRET, escompte
  « néant » par défaut, pénalités BCE+10 (plancher 3× taux légal), indemnité
  forfaitaire 40 € ; `@page A4 12mm`, impression propre.
- `045a422` : page échéancier trésorerie (horizons 30/60/90 j, projection
  3 scénarios `/roadmap/cashflow/projection`, export CSV `;` UTF-8 BOM) et
  page relances impayés (`/roadmap/relances`) + courrier de relance imprimable.
- `ab7e00a` : statistiques client sur la fiche (`/clients/{id}/stats`) —
  pas de badges en liste (évite N+1, `GET /clients` ne porte aucun champ stats).
- `0a83869`, `5e3c173`, `a71602b` : lecture thème tolérante (anti-crash
  `JSON.parse`), formateurs monétaires tolérants string/null/NaN, densité
  `ui/table`+`ui/card`, cash-flow réel (`/reports/cashflow` — suppression des
  montants codés en dur 45 200/28 750/16 450 €) et retrait des wrappers
  `<DashboardLayout>` doublons (cash-flow, alerts).

### Vérifications (intégration root, toutes prouvées)

- Backend clone : pytest **290 passed** (276 + 10 stats + 1 invoice-items +
  3 stats client), `ruff check app/` vert, `py_compile desktop/launcher.py` OK.
- Frontend mirror NTFS : `tsc --noEmit` 0, ESLint fichiers touchés 0
  (lint complet : warnings préexistants uniquement, exit 0), Jest **8/8**,
  `next build` vert (43 pages dont `/echeancier`, `/relances`, `/cash-flow`).
- Stack dev : frontend :3000 redémarré sur le nouveau build — attention,
  les rewrites Next sont figées au build dans `routes-manifest.json` :
  build sans `BACKEND_URL` = proxy figé sur `localhost:8000` (404 uvicorn
  étrangers), rebuild avec `BACKEND_URL=http://127.0.0.1:8001` requis.
  Smoke proxy réel : `/stats/*`, `/reports/cashflow`, pages
  dashboard/transactions/échéancier/relances/cash-flow/alerts en 200,
  E2E CRUD proxy **0 échec**.
- API réelle (direct :8001 + proxy) : `/stats/transactions-by-month` 200
  après fix SQLite ; POST facture avec lignes → totaux recalculés
  (250,00 HT + 42,75 TVA = 292,75 TTC sur le cas de test) ; stats client
  cohérentes avec les factures créées.

### Artefact

- Exe v2.2.0 rebuild depuis le clone (`desktop\build_exe.ps1`) — taille et
  SHA256 consignés dans `desktop/README_DESKTOP.md` (build de release).

### Reste (vague 2+)

- Import de relevé bancaire CSV + rapprochement semi-automatique ;
  sauvegarde/restauration SQLite depuis l'UI ; catalogue produits ;
  génération des récurrents ; préparation PA/Factur-X (obligations
  2026-09-01 réception / 2027-09-01 émission PME) ; boutons d'entrée
  print devis/transactions depuis leurs listes ; select méthode de
  paiement côté UI paiements ; Jest/E2E en CI ; mypy progressif ;
  Alembic initiale ; 2FA/OAuth backend ; partie double réelle.
- CD inchangé : secrets `DEV/STAGING/PROD_*` absents → déploiement SSH
  en échec attendu après push GHCR (pattern prouvé v2.1.2/v2.1.3).

## Tranche 12 — Correctifs signalés utilisateur : 422 pagination clients + crash thème JSON.parse (2026-12-15)

### Signalements

- Navigateur : `GET :3000/api/v1/clients/?page=1&limit=200` → **422 Unprocessable Content**.
- Console : `SyntaxError: Unexpected token 'l', "light" is not valid JSON` à un
  `JSON.parse` dans un initialiseur `useState` (page settings).

### Causes racines prouvées (repro réelle direct :8001 + proxy :3000)

- Pagination : `clients.py:23` déclarait `Query(20, ge=1, le=100)` alors que le
  frontend envoie `limit=200` (`InvoiceEditor.tsx:54`, `QuoteEditor.tsx:31`) →
  422 dès `limit=101` (`query.limit: Input should be less than or equal to 100`).
  Même seuil `le=100` sur `/invoices` (repro : 422 à 200) ; `/transactions` était
  déjà à `le=500`. Audit complet frontend↔backend : seul `clients` était en
  conflit avec un appel figé ; `/accounts` envoyait en plus un paramètre
  `pageSize` ignoré par le backend (défaut 20 appliqué silencieusement).
- Thème : après le fix `parseThemeValue` (tranche 11), il restait un site fragile :
  `src/app/settings/page.tsx` lisait la clé `theme` via `useLocalStorage`, dont
  le `JSON.parse` brut consignait une `SyntaxError` sur la valeur plain-text
  `"light"` et retombait sur le défaut. Les 5 autres sites `JSON.parse`
  (theme/auth/local-storage/debounce) étaient déjà protégés par try/catch.

### Correctifs (commits, agents parallèles puis intégration root)

| Commit | Description |
|--------|-------------|
| `68fc608` | Backend clients `le=100→1000` + test `limit=200→200` (1001→422 conservé). |
| `20e6018` | Backend invoices/accounts `le=100→1000` (alignement, même repro réelle). |
| `88612c9` | Frontend `accounts.service` : `pageSize→limit`, `type→account_type` (noms réels backend). |
| `ddc0a33` | Frontend settings : thème lu via `getTheme()`/`parseThemeValue` en `useState` initializer, écriture plain-text cohérente — plus aucune exception ni `console.error` sur `"light"`. |

### Vérifications (prouvées)

- Backend clone : pytest **291 passed** (290 + 1 test limit=200), ruff vert.
- Frontend mirror : `tsc --noEmit` 0, ESLint fichiers touchés 0, Jest **8/8**,
  `next build` vert (avec `BACKEND_URL=http://127.0.0.1:8001` figé au build).
- Stack dev relancée (backend :8001 nouveau code, frontend :3000 nouveau build) :
  `clients/invoices/accounts/?page=1&limit=200` → **200** direct et proxy,
  `limit=1001` → 422 (plafond conservé), `/settings` 200, E2E CRUD proxy 0 échec.

### Artefact

- Exe **v2.2.1** rebuild depuis le clone — taille et SHA256 consignés dans
  `desktop/README_DESKTOP.md` (build de release).

### Reste (inchangé)

- Vague 2+ (import CSV bancaire, sauvegarde UI, catalogue, PA/Factur-X, CI
  Jest/E2E…) et CD sans secrets : voir tranche 11.

## Tranche 13 — « Ça ne se lance toujours pas » + boutons morts : diagnostic complet, launcher durci, payments/quotes/cash-flow câblés (2026-12-15)

### Signalements

- `ERR_CONNECTION_REFUSED` sur `localhost:5100` et `localhost:8100`.
- « Bugs pour valider ou autres (les boutons) » : actions sans effet en page.

### Diagnostics prouvés (agents parallèles : ports réels, logs launcher, audit boutons, audit config)

- **Ports 5100/8100 : personne n'écoute, et aucun lanceur/doc du projet ne les
  définit** (grep exhaustif = zéro occurrence). URL réelles : frontend dev
  `:3000`, backend dev `:8001` sur ce poste, exe port auto 8000-8137 ouvert
  par l'exe dans le navigateur (`127.0.0.1`, jamais `localhost` en dur).
- **L'exe v2.2.1 n'avait jamais tourné sur le profil réel** : aucun
  `launcher.log`/`application.lock` dans `%APPDATA%\Application_Comptable`
  (seule la DB du 11/12). Le double-clic visait l'ancien exe
  `Downloads\Application_Comptable.exe` du 11/12 (83 835 745 o), génération
  sans logging fichier → échecs invisibles + Node orphelins 3100-3103.
- **Bugs launcher prouvés** : port choisi par bind-test puis socket fermé
  (course TOCTOU pendant le démarrage Node, jusqu'à 60 s) ; `started` posé
  avant écoute ; `sys.exit(3)` uvicorn (bind) non catchée (`except Exception`)
  → healthcheck 90 s sur un port mort ; `_fail` avant `atexit` sans arrêter
  le Node → orphelins.
- **Audit boutons (6 graves)** : modal Nouveau devis `onSubmit={() => {}}`,
  « Convertir en facture » sans handler, création paiement en `console.log`,
  Modifier/Supprimer paiement en `console.log`, boutons cash-flow morts.
  Causes profondes payments : le frontend envoyait `method` alors que le
  backend exige `payment_method_id`, et les routes PUT/DELETE payments
  n'existaient pas ; la liste ne contenait pas de champ `method` (colonne vide).

### Correctifs (commits)

| Commit | Description |
|--------|-------------|
| `cd1a2f5` | Launcher : socket réservé en écoute passé à uvicorn (`find_free_port_reserved`, fin du TOCTOU), `BaseException` catchée, healthcheck abandonné si le thread meurt, Node stoppé sur tous les `_fail` via `atexit` précoce. |
| `0b4f8bf` | Dev : `lancer-local.ps1` pose `BACKEND_URL` avant le build (rewrites figées au build), README voie locale 8001, `frontend/.env.example` documenté. |
| `ada62c6` | Toasts succès/erreur transactions/client/bilan + `type="button"`. |
| `c1be898` | Cash-flow : Exporter (CSV réel historique+échéances) et Voir le détail (→ échéancier) branchés. |
| `213229e` | Quotes : modal branché (POST /quotes + toast), Convertir en facture (POST /invoices + navigation). |
| `bcb10b8` | Backend : routes payments PUT `/{id}` et DELETE `/{id}` (reversion facture si complété) + 4 tests. |
| `1404b13` | Frontend : `payments.service` traduit `method→payment_method_id` via `/payment-methods`, normalise les listes. |
| `883a740` | Frontend : page Paiements câblée (création réelle, édition modale, suppression confirmée, toasts) + `payments/new`. |
| `22bcf95` | `ToastProvider` monté au layout racine (retiré du layout dashboard) : `useToast` partout, prerender corrigé (le build avait levé `useToastContext must be used within a ToastProvider` sur 6 pages). |

### Vérifications (prouvées)

- Backend clone : pytest **295 passed** (291 + 4 payments), ruff vert.
  Frontend mirror : `tsc` 0, ESLint 0, Jest 8/8, `next build` vert
  (après réinstallation `npm ci` du mirror, vidé par un agent en reprise).
- Stack dev relancée : smoke flux réel **fail=0** — paiement créé via le
  mapping → complété (facture `paid`, `total_paid=60`) → référence PUT →
  DELETE 204 + facture révertée (`sent`, 0) ; devis modal 201 ; conversion
  devis→facture 201 ; pages quotes/payments/transactions/client/bilan/
  cash-flow/settings en 200 via proxy.
- Exe : rebuild v2.2.2 + smoke **en port AUTO sans `--port`** (nouveau,
  les smokes précédents forçaient 18099) — voir README desktop pour le hash.

### Artefact

- Exe **v2.2.2** ; l'ancien exe de `Downloads` (11/12) est renommé
  `..._OBSOLETE_20251211.exe` et remplacé par le nouveau dans `Downloads`
  pour que le double-clic vise la bonne version.

### Reste (inchangé)

- Vague 2+ et CD sans secrets : voir tranche 11. Édition paiement limitée
  par le schéma backend existant (référence + metadata uniquement).

## Tranche 14 — Erreur React #301 + données existantes indisplayables : boucle de rendu bilan corrigée, normalisation transactions/clients (2026-12-15)

### Signalement

- Console navigateur : `Minified React error #301` (×2, stacks proches).
- Exigence : afficher bilans, factures, clients et transactions **existants**
  sans devoir en créer de nouveaux.

### Décodage et diagnostics prouvés (8 agents/audits parallèles + repro API live)

- **#301 = « Too many re-renders »** (react.dev/errors/301 vérifié) : un setter
  d'état appelé **pendant le rendu**, en boucle. Ce n'est PAS un objet rendu
  comme enfant React.
- **Bilan détail (déterministe)** : `setCurrentDraft(draft)` inconditionnel
  dans le corps du composant (`bilan/[id]/page.tsx:168`, état jamais lu) →
  re-render avant commit à l'infini dès qu'un brouillon existant est trouvé.
  Vide/chargement : aucune boucle (d'où « sans créer ça marche »). Second
  site : `template-editor.tsx` appelait le `onChange` parent dans `useMemo`.
- **Transactions** : zéro normalisation snake→camel dans toute la pile
  (service/hooks castent le payload brut dans le type camelCase) → page
  détail crash sur `formatFrenchDate(undefined)`
  (`transactionDate` jamais mappé depuis `transaction_date`), colonnes
  catégorie/compte toujours « - », formulaire d'édition vide puis crash au
  submit (`accountId.trim()`), filtres silencieusement ignorés (params
  camelCase envoyés, backend attend `direction/category_id/...`).
- **Clients détail** : `clientRes.data` brut dans un state camelCase →
  `postalCode/createdAt/isActive` toujours undefined (champs vides, badge
  « Inactif » permanent) ; `Promise.all` couplé client+factures (un échec
  factures blanchit le client) ; sous-table factures lisant `invoice.date`
  inexistant.
- **Backend bilan** : `POST /quick` renvoyait `draft_id: null` (le brouillon
  créé était perdu) → navigation `/bilan/` cassée ; `calculate` ignorait
  `draft.items[]` → totaux à 0 pour les brouillons template/catégories.
- SSR des 4 pages = 200 (crash purement client-side) ; APIs live vérifiées
  avec données existantes (4 clients, 8 factures, 11 transactions,
  11 drafts).

### Correctifs (commits)

| Commit | Description |
|--------|-------------|
| `ea3e0c0` | Bilan : `setCurrentDraft` en rendu supprimé (état mort), détail chargé par `GET /drafts/{id}` (hook `useBalanceSheetDraft`, fini le « Bilan non trouvé » au-delà de la page 1), drafts `limit=100`, statut `completed` libellé (détail + dashboard), template-editor `onChange` en `useEffect`. |
| `650ea50` | Frontend données : `normalizeTransaction` unique (service, utilisé par hooks/liste/détail) + payloads/filtres en snake_case backend, options filtre catégorie en `{value: categoryId, label}` ; `formatFrenchDate` null-safe (« — ») ; détail client normalisé localement + factures découplées (filtre `customer_name`, `issue_date`) ; coercions `String()` liste clients (phone/siren) et factures ; alias `pageSize→limit` clients. |
| `be3d3f6` | Backend : `/quick` renvoie le vrai `draft_id` ; `calculate_totals(data, items)` calcule depuis `items[]` (sommes par catégorie + breakdown par préfixe PCG déjà définis dans `detailed`) utilisé par calculate/finalize/update ; transactions : `account_name`/`category_name` via `selectinload` (liste+détail, garde `__dict__` anti lazy-load async). +1 test. |

### Vérifications (prouvées)

- Backend clone : pytest **296 passed** (295 + 1 calculate-items), ruff vert.
  Frontend mirror : `tsc` 0, ESLint 0, Jest 8/8, `next build` vert
  (`BACKEND_URL=http://127.0.0.1:8001` au build).
- API live (stack relancée sur le nouveau code) : **fail=0** — noms
  compte/catégorie peuplés 11/11 transactions, proxy :3000→:8001 en 200 sur
  les 4 ressources, `/quick` renvoie un `draft_id` réel relu via GET,
  calculate cohérent avec la somme des items actifs.
- **Navigateur réel (Chrome headless, dump DOM + logs console)** :
  **fail=0** sur les 8 pages — listes ET détails bilan/client/facture/
  transaction affichent les données existantes (noms, numéros, libellés),
  zéro occurrence de #301 dans les consoles.
- Exe : rebuild v2.2.3 + smoke port auto — voir README desktop pour le hash.

### Artefact

- Exe **v2.2.3** ; l'exe v2.2.2 de `Downloads` est renommé
  `..._OBSOLETE_v222.exe` et remplacé par le nouveau dans `Downloads`.

### Reste (inchangé)

- CD sans secrets : voir tranche 11. Le brouillon existant à 28 items a des
  montants à 0 (comptes template) : ses totaux calculés restent à 0, ce qui
  est la donnée réelle, pas un bug d'affichage.
