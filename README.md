# slamaERP

slamaERP est un monorepo ERP moderne construit avec `pnpm workspaces`, `React + Vite + TypeScript`, `NestJS`, `Prisma`, `PostgreSQL` et un service IA `FastAPI`.

## Structure

```text
applications/
  api/           API NestJS modulaire
  web/           Frontend React ERP
services/
  ia/            Service IA FastAPI
packages/
  types-communs/
  config-typescript/
  config-eslint/
  config-prettier/
infrastructure/
  scripts/
```

## Socle livré

- Authentification JWT avec refresh token et cookies HttpOnly.
- CRUD branché pour utilisateurs, employés, modules métiers.
- Gestion des rôles globaux, rôles de module, permissions et affectations.
- Journal d’audit automatique sur les actions non `GET`.
- Notifications minimales lu / non lu.
- Modèles IA et historique de prédictions.
- Schéma Prisma complet en français avec UUID, audit et suppression logique.
- Seed initial avec entreprise, super admin, admin IT, départements, modules et permissions.
- Frontend ERP avec sidebar, topbar, routes protégées et écrans connectés au backend.

## Identifiants initiaux

- `superadmin@slamaerp.local` / `SlamaERP@2026`
- `adminit@slamaerp.local` / `SlamaERP@2026`

## Installation locale

1. Copier les variables d’environnement :

```powershell
Copy-Item .env.example .env
Copy-Item applications\api\.env.example applications\api\.env
Copy-Item applications\web\.env.example applications\web\.env
Copy-Item services\ia\.env.example services\ia\.env
```

2. Installer les dépendances :

```powershell
pnpm.cmd install
```

3. Démarrer PostgreSQL avec Docker :

```powershell
docker compose up -d postgres pgadmin
```

4. Générer Prisma, migrer et injecter le seed :

```powershell
pnpm.cmd --filter api exec prisma generate
pnpm.cmd --filter api exec prisma migrate dev --name initial
pnpm.cmd --filter api exec prisma db seed
```

5. Lancer les services :

```powershell
pnpm.cmd dev:web
pnpm.cmd dev:api
cd services\ia
python -m uvicorn app.main:app --host 0.0.0.0 --port 8001 --reload
```

Version Python recommandée pour le service IA en local : `3.12`.

## Lancement Docker complet

```powershell
docker compose up --build
```

Services exposés :

- Frontend : `http://localhost:5173`
- API : `http://localhost:3000/api`
- Swagger : `http://localhost:3000/api/docs`
- IA : `http://localhost:8001/sante`
- pgAdmin : `http://localhost:5050`

## Scripts utiles

- `pnpm.cmd dev`
- `pnpm.cmd build`
- `pnpm.cmd lint`
- `pnpm.cmd test`
- `pnpm.cmd prisma:generate`
- `pnpm.cmd prisma:migrate`
- `pnpm.cmd seed`
- `powershell -ExecutionPolicy Bypass -File infrastructure/scripts/demarrer.ps1`
- `powershell -ExecutionPolicy Bypass -File infrastructure/scripts/migrer.ps1`
- `powershell -ExecutionPolicy Bypass -File infrastructure/scripts/seed.ps1`

## Modules backend

- `src/modules/authentification`
- `src/modules/utilisateurs`
- `src/modules/employes`
- `src/modules/modules_metiers`
- `src/modules/autorisations`
- `src/modules/journal_audit`
- `src/modules/notifications`
- `src/modules/ia`
- `src/commun`

## Base de données

Le schéma Prisma couvre les tables demandées :

- `entreprise`
- `departement`
- `employe`
- `utilisateur`
- `session_connexion`
- `role_global`
- `permission`
- `role_global_permission`
- `affectation_role_global`
- `module_metier`
- `role_module`
- `role_module_permission`
- `affectation_module`
- `journal_audit`
- `notification`
- `modele_ia`
- `prediction_ia`
- `piece_jointe`

## Validation effectuée

- Build API NestJS : OK
- Build frontend Vite : OK
- Tests unitaires backend : 3 tests OK

## Points manuels à vérifier

- Exécuter la migration Prisma contre une base PostgreSQL locale propre.
- Vérifier les flux de connexion cookie entre `5173` et `3000` selon l’environnement.
- Ajuster les permissions de menu et les formulaires si de nouveaux modules métier sont ajoutés.
- Remplacer les secrets par des valeurs sûres hors développement.
