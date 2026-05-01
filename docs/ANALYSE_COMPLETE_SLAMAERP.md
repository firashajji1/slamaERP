# ANALYSE COMPLETE SLAMAERP

## 1. Introduction

Cette documentation couvre l'analyse technique du projet **SlamaERP** sur les dossiers suivants :

- Backend principal : `slamaERP-feature-binome/applications/api`
- Frontend principal : `fullstack-admin-master/client`
- Base de donnees / ORM : `slamaERP-feature-binome/applications/api/prisma`

Perimetre de l'analyse :

- lecture seule du code source
- aucune correction appliquee
- aucune migration creee
- aucun endpoint modifie
- aucun refactoring lance

Le projet implemente un ERP modulaire avec :

- backend `NestJS` + `Prisma` + `PostgreSQL`
- frontend `React` + `Material UI` + `Redux Toolkit` + `RTK Query`
- securite par JWT, roles globaux, roles modules et permissions fines

---

## 2. Architecture Generale

### 2.1 Vue d'ensemble

Le projet est separe en trois couches principales :

| Couche | Emplacement | Role |
| --- | --- | --- |
| Backend | `slamaERP-feature-binome/applications/api/src` | API REST NestJS, logique metier, securite, audit, imports |
| Base de donnees | `slamaERP-feature-binome/applications/api/prisma` | schema Prisma, migrations SQL, seed, scripts de maintenance |
| Frontend | `fullstack-admin-master/client/src` | interface React, routes, ecrans metier, appels API RTK Query |

### 2.2 Backend

Le backend est organise par modules NestJS :

- `authentification`
- `utilisateurs`
- `mon_profil`
- `employes`
- `departements`
- `absences`
- `autorisations`
- `modules_metiers`
- `notifications`
- `journal_audit`
- `stock`
- `articles`
- `achats`
- `ventes`
- `parametres`
- `mes_taches`
- `recherche`
- `ia`

Les guards `JwtAuthGuard` et `PermissionsGuard` sont enregistrés globalement dans [`app.module.ts`]( /C:/Users/chame/OneDrive/Desktop/pfe/slamaERP-feature-binome/applications/api/src/app.module.ts ).

### 2.3 Frontend

Le frontend suit une architecture React classique :

- [`src/App.js`]( /C:/Users/chame/OneDrive/Desktop/pfe/fullstack-admin-master/client/src/App.js ) : routes principales
- [`src/state/api.js`]( /C:/Users/chame/OneDrive/Desktop/pfe/fullstack-admin-master/client/src/state/api.js ) : tous les appels API RTK Query
- [`src/security.js`]( /C:/Users/chame/OneDrive/Desktop/pfe/fullstack-admin-master/client/src/security.js ) : regles d'acces frontend
- [`src/navigation.js`]( /C:/Users/chame/OneDrive/Desktop/pfe/fullstack-admin-master/client/src/navigation.js ) : menus sidebar et navigation module
- `src/scenes/` : pages
- `src/components/` : composants reutilisables

### 2.4 Communication frontend/backend

Le frontend appelle l'API via `fetchBaseQuery` avec :

- `baseUrl = REACT_APP_API_BASE_URL || http://localhost:3000/api`
- `credentials: "include"`
- rafraichissement automatique de session sur `401`
- redirection vers `/login` si le refresh echoue

L'authentification repose sur :

- `access_token` cookie HTTP only
- `refresh_token` cookie HTTP only
- endpoint de refresh `POST /api/authentification/rafraichir`

### 2.5 Authentification, roles et permissions

Le modele de securite combine :

- roles globaux : `SUPER_ADMIN`, `ADMIN_IT`
- roles modules : `RESPONSABLE_RH`, `RESPONSABLE_STOCK`, `RESPONSABLE_ARTICLES`, `RESPONSABLE_ACHATS`, `RESPONSABLE_VENTES`, `RESPONSABLE_COMPTABILITE`
- permissions techniques et metier : `stock.lecture`, `achats.reception`, `ventes.facturation`, etc.

`SUPER_ADMIN` bypass les controles du `PermissionsGuard`.

### 2.6 Base de donnees

Prisma expose :

- `52` modeles
- `25` enums
- historique de migrations SQL versionne
- seed initial pour socle entreprise, utilisateurs, roles, modules, notifications, parametres, RH et matieres premieres

---

## 3. Architecture Backend

### 3.1 Arborescence commentee

#### `applications/api/src`

- [`main.ts`]( /C:/Users/chame/OneDrive/Desktop/pfe/slamaERP-feature-binome/applications/api/src/main.ts ) : point d'entree NestJS, prefixe global `/api`, CORS, validation globale, audit global, Swagger, dossier `uploads/`
- [`app.module.ts`]( /C:/Users/chame/OneDrive/Desktop/pfe/slamaERP-feature-binome/applications/api/src/app.module.ts ) : module racine, importe tous les modules metier, enregistre les guards globaux
- `commun/` : services transverses
- `modules/` : modules fonctionnels

#### `applications/api/src/commun`

- `prisma/`
  - [`prisma.service.ts`]( /C:/Users/chame/OneDrive/Desktop/pfe/slamaERP-feature-binome/applications/api/src/commun/prisma/prisma.service.ts ) : client Prisma central et hooks de shutdown
  - [`prisma.module.ts`]( /C:/Users/chame/OneDrive/Desktop/pfe/slamaERP-feature-binome/applications/api/src/commun/prisma/prisma.module.ts ) : exporte `PrismaService`
- `segurite/`
  - [`jwt-auth.guard.ts`]( /C:/Users/chame/OneDrive/Desktop/pfe/slamaERP-feature-binome/applications/api/src/commun/segurite/jwt-auth.guard.ts ) : bloque tout endpoint non `@Public`
  - [`permissions.guard.ts`]( /C:/Users/chame/OneDrive/Desktop/pfe/slamaERP-feature-binome/applications/api/src/commun/segurite/permissions.guard.ts ) : verifie `@Permissions` et `@PermissionsUneParmi`
- `decorateurs/`
  - `public.decorator.ts` : marque un endpoint public
  - `permissions.decorator.ts` : stocke les permissions requises
  - `utilisateur-courant.decorator.ts` : lit le payload JWT
  - `sans-journal-audit.decorator.ts` : exclut un endpoint du journal automatique
- `intercepteurs/`
  - [`journal-audit.interceptor.ts`]( /C:/Users/chame/OneDrive/Desktop/pfe/slamaERP-feature-binome/applications/api/src/commun/intercepteurs/journal-audit.interceptor.ts ) : journalise les requetes non GET
- `filtres/`
  - [`http-exception.filter.ts`]( /C:/Users/chame/OneDrive/Desktop/pfe/slamaERP-feature-binome/applications/api/src/commun/filtres/http-exception.filter.ts ) : format unifie des erreurs HTTP
- `imports/`
  - [`import-utils.ts`]( /C:/Users/chame/OneDrive/Desktop/pfe/slamaERP-feature-binome/applications/api/src/commun/imports/import-utils.ts ) : parsing CSV/TXT, hash fichier, conversions, statut global d'import
- `dto/`
  - `pagination.dto.ts` : pagination standard backend

#### `applications/api/prisma`

- [`schema.prisma`]( /C:/Users/chame/OneDrive/Desktop/pfe/slamaERP-feature-binome/applications/api/prisma/schema.prisma ) : modele canonique Prisma
- [`seed.ts`]( /C:/Users/chame/OneDrive/Desktop/pfe/slamaERP-feature-binome/applications/api/prisma/seed.ts ) : jeu de donnees initial
- `migrations/` : scripts SQL chronologiques
- scripts utilitaires :
  - `import-catalogue-stock.ts`
  - `diagnostic-comptes-modules.ts`
  - `reparer-affectation-module.ts`
  - `reset-mot-de-passe-compte.ts`

### 3.2 Configuration backend

[`package.json`]( /C:/Users/chame/OneDrive/Desktop/pfe/slamaERP-feature-binome/applications/api/package.json ) declare :

- `start`, `start:dev`, `build`, `test`
- `prisma:generate`, `prisma:migrate`, `prisma:seed`
- `stock:import-catalogue`

`.env` present :

- `PORT_API=3000`
- `CORS_ORIGIN=http://localhost:3001`
- `DATABASE_URL` vers PostgreSQL local
- secrets JWT avec valeurs par defaut de dev (`change-me-*`)
- `IA_SERVICE_URL=http://localhost:8001`

Remarque :

- la documentation ne recopie pas les secrets au-dela de ce niveau
- les secrets observes sont des valeurs de developpement non securisees

---

## 4. Modules Backend

### 4.1 Authentification

**Dossier** : `src/modules/authentification`

Fichiers importants :

- [`authentification.controller.ts`]( /C:/Users/chame/OneDrive/Desktop/pfe/slamaERP-feature-binome/applications/api/src/modules/authentification/authentification.controller.ts ) : endpoints login, refresh, logout, profil, changement mot de passe
- [`authentification.service.ts`]( /C:/Users/chame/OneDrive/Desktop/pfe/slamaERP-feature-binome/applications/api/src/modules/authentification/authentification.service.ts ) : verification identifiant/email, hash bcrypt, session refresh, generation JWT
- `dto/connexion.dto.ts` : identifiant/login + motDePasse
- `dto/changement-mot-de-passe.dto.ts` : mot de passe actuel et nouveau
- `strategies/jwt.strategy.ts` : validation Passport JWT

Endpoints :

- `POST /api/authentification/connexion`
- `POST /api/authentification/rafraichir`
- `POST /api/authentification/deconnexion`
- `GET /api/authentification/profil`
- `POST /api/authentification/changer-mot-de-passe`

Modeles Prisma utilises :

- `Utilisateur`
- `SessionConnexion`
- `AffectationRoleGlobal`
- `AffectationModule`
- `RoleGlobalPermission`
- `RoleModulePermission`

Points d'attention :

- authentification par `email` ou `nomUtilisateur`
- hash refresh token stocke dans `session_connexion`
- `motDePasseHash` ne doit jamais etre expose
- `changementMotDePasseObligatoire` pilote la redirection frontend

### 4.2 Utilisateurs

**Dossier** : `src/modules/utilisateurs`

Fichiers importants :

- [`utilisateurs.controller.ts`]( /C:/Users/chame/OneDrive/Desktop/pfe/slamaERP-feature-binome/applications/api/src/modules/utilisateurs/utilisateurs.controller.ts ) : CRUD utilisateurs, activation, verrouillage, sessions, creation complete RH/module
- [`utilisateurs.service.ts`]( /C:/Users/chame/OneDrive/Desktop/pfe/slamaERP-feature-binome/applications/api/src/modules/utilisateurs/utilisateurs.service.ts ) : logique de provisioning complet, generation codes, creation departement implicite, audit manuel
- `dto/creer-utilisateur.dto.ts`
- `dto/modifier-utilisateur.dto.ts`
- `dto/creation-complete-module.dto.ts`
- `dto/creation-complete-rh.dto.ts`

Endpoints :

- `GET /api/utilisateurs`
- `POST /api/utilisateurs`
- `POST /api/utilisateurs/creation-complete-rh`
- `POST /api/utilisateurs/creation-complete-module`
- `GET /api/utilisateurs/:id`
- `PATCH /api/utilisateurs/:id`
- `PATCH /api/utilisateurs/:id/actif`
- `PATCH /api/utilisateurs/:id/verrouillage`
- `GET /api/utilisateurs/:id/sessions`
- `DELETE /api/utilisateurs/:id`

Modeles Prisma utilises :

- `Utilisateur`
- `Employe`
- `Departement`
- `AffectationModule`
- `AffectationRoleGlobal`
- `RoleGlobal`
- `RoleModule`
- `ModuleMetier`
- `Notification`
- `JournalAudit`

Remarques :

- workflow specialise pour creation de responsables de module
- creation automatique de departement si absent
- attribution sensible `SUPER_ADMIN` / `ADMIN_IT` reservee au Super Admin
- audit manuel car endpoints exclus du journal automatique via `@SansJournalAudit`

### 4.3 Mon profil

**Dossier** : `src/modules/mon_profil`

Fichiers importants :

- [`mon-profil.controller.ts`]( /C:/Users/chame/OneDrive/Desktop/pfe/slamaERP-feature-binome/applications/api/src/modules/mon_profil/mon-profil.controller.ts ) : lecture, modification, upload photo, suppression photo
- [`mon-profil.service.ts`]( /C:/Users/chame/OneDrive/Desktop/pfe/slamaERP-feature-binome/applications/api/src/modules/mon_profil/mon-profil.service.ts ) : synchronise `Utilisateur` et `Employe`, gere le stockage dans `uploads/profils`
- `dto/modifier-mon-profil.dto.ts`

Endpoints :

- `GET /api/mon-profil`
- `PATCH /api/mon-profil`
- `POST /api/mon-profil/photo`
- `DELETE /api/mon-profil/photo`

Modeles Prisma utilises :

- `Utilisateur`
- `Employe`
- `Departement`

Remarques :

- limite upload : `2 Mo`
- formats acceptes : `jpg`, `png`, `webp`
- suppression physique du precedent fichier photo

### 4.4 Employes

**Dossier** : `src/modules/employes`

- `employes.controller.ts` : CRUD employes
- `employes.service.ts` : pagination, validation relations, verification unicites
- DTO : `creer-employe`, `modifier-employe`, `lister-employes`

Endpoints :

- `GET /api/employes`
- `POST /api/employes`
- `GET /api/employes/:id`
- `PATCH /api/employes/:id`
- `DELETE /api/employes/:id`

Modeles Prisma :

- `Employe`
- `Departement`
- `Utilisateur`

### 4.5 RH / Absences / Departements

**Absences** : `src/modules/absences`

- endpoints `GET/POST/GET:id/PATCH`
- verifie chevauchements, dates et rattachement employe
- utilise `Absence`, `Employe`

**Departements** : `src/modules/departements`

- endpoints `GET/POST/PATCH/DELETE`
- utilise `Departement`, `Employe`

### 4.6 Modules metiers

**Dossier** : `src/modules/modules_metiers`

- expose la liste et le CRUD des modules metiers
- endpoints :
  - `GET /api/modules-metiers`
  - `POST /api/modules-metiers`
  - `GET /api/modules-metiers/:id`
  - `PATCH /api/modules-metiers/:id`
  - `DELETE /api/modules-metiers/:id`

Modeles :

- `ModuleMetier`
- `AffectationModule`
- `RoleModule`

### 4.7 Autorisations

**Dossier** : `src/modules/autorisations`

Role :

- expose permissions, roles globaux, roles modules et affectations

Endpoints :

- `GET /api/autorisations/permissions`
- `GET /api/autorisations/roles-globaux`
- `POST /api/autorisations/roles-globaux`
- `GET /api/autorisations/roles-modules`
- `POST /api/autorisations/roles-modules`
- `GET /api/autorisations/affectations-modules`
- `POST /api/autorisations/affectations-role-global`
- `POST /api/autorisations/affectations-modules`

Modeles :

- `Permission`
- `RoleGlobal`
- `RoleGlobalPermission`
- `RoleModule`
- `RoleModulePermission`
- `AffectationRoleGlobal`
- `AffectationModule`

### 4.8 Journal audit

**Dossier** : `src/modules/journal_audit`

- [`journal-audit.service.ts`]( /C:/Users/chame/OneDrive/Desktop/pfe/slamaERP-feature-binome/applications/api/src/modules/journal_audit/journal-audit.service.ts ) : insertion et listing audit
- `journal-audit.controller.ts` : `GET /api/journal-audit`
- `journal-audit.interceptor.ts` : journal automatique des mutations hors endpoints exclus

Modele :

- `JournalAudit`

### 4.9 Notifications

**Dossier** : `src/modules/notifications`

Role :

- notifications utilisateur
- creation en lot
- ciblage par permission ou module
- de-duplication sur 6 heures pour notifications non lues similaires

Endpoints :

- `GET /api/notifications`
- `POST /api/notifications`
- `PATCH /api/notifications/:id/lu`
- `PATCH /api/notifications/tout-lire`

Modeles :

- `Notification`
- `Utilisateur`

### 4.10 Recherche globale

**Dossier** : `src/modules/recherche`

Role :

- recherche federée par module avec filtrage par permissions

Endpoint :

- `GET /api/recherche?q=...`

Modules recherches :

- articles
- stock
- achats
- RH

Retour :

- `groups` contenant jeux de resultats par domaine
- liens frontend deja prepares

### 4.11 Mes taches

**Dossier** : `src/modules/mes_taches`

Role :

- calcule une liste de taches derivees des donnees et des droits utilisateur

Endpoint :

- `GET /api/mes-taches`

Sources :

- stock
- achats
- RH
- admin IT

Modeles :

- `MatierePremiere`
- `ProduitSemiFini`
- `ProduitFini`
- `MouvementStock`
- `BonCommandeAchat`
- `BonReceptionAchat`
- `Fournisseur`
- `Absence`
- `Employe`
- `Utilisateur`
- `ImportExecution`

### 4.12 Parametres ERP

**Dossier** : `src/modules/parametres`

Role :

- parametres entreprise
- regles de numerotation
- modes de paiement, banques, conditions paiement

Endpoints :

- `GET /api/parametres/entreprise`
- `PATCH /api/parametres/entreprise`
- `GET /api/parametres/numerotation`
- `PATCH /api/parametres/numerotation`
- `GET /api/parametres/paiement`
- `POST /api/parametres/paiement`
- `PATCH /api/parametres/paiement`

Modeles :

- `ParametreEntreprise`
- `RegleNumerotation`
- `ModePaiement`
- `Banque`
- `ConditionPaiement`

### 4.13 Stock

**Dossier** : `src/modules/stock`

Fichiers importants :

- `stock.controller.ts` : expose dashboard, catalogue stock, recettes, mouvements, transformations, capacites, imports
- `stock.service.ts` : logique metier stock complete
- `stock-import.service.ts` : import catalogue PSF/PF
- DTO : matieres, PSF, PF, recettes, mouvements, transformations, capacites, listes

Endpoints principaux :

- `GET /api/stock/dashboard`
- `GET /api/stock/matieres`
- `GET /api/stock/psf`
- `GET /api/stock/psf/:code`
- `GET /api/stock/pf`
- `GET /api/stock/pf/:code`
- `GET /api/stock/pf-par-psf/:codePsf`
- `GET /api/stock/recettes/psf`
- `GET /api/stock/recettes/psf/:codePsf`
- `POST /api/stock/recettes/psf`
- `PATCH /api/stock/recettes/psf/:id`
- `DELETE /api/stock/recettes/psf/:id`
- `GET /api/stock/recettes/pf`
- `GET /api/stock/recettes/pf/:codePf`
- `POST /api/stock/recettes/pf`
- `PATCH /api/stock/recettes/pf/:id`
- `DELETE /api/stock/recettes/pf/:id`
- `POST /api/stock/matieres`
- `PATCH /api/stock/matieres/:code`
- `POST /api/stock/psf`
- `PATCH /api/stock/psf/:code`
- `POST /api/stock/pf`
- `PATCH /api/stock/pf/:code`
- `POST /api/stock/entree`
- `POST /api/stock/sortie`
- `GET /api/stock/mouvements`
- `GET /api/stock/resoudre-code`
- `POST /api/stock/import-catalogue/preview`
- `POST /api/stock/import-catalogue/confirm`
- `POST /api/stock/transformation/psf`
- `POST /api/stock/transformation/pf`
- `GET /api/stock/capacite/psf/:codePsf`
- `GET /api/stock/capacite/pf/:codePf`

Modeles Prisma :

- `MatierePremiere`
- `ProduitSemiFini`
- `ProduitFini`
- `MouvementStock`
- `RecettePsf`
- `RecettePf`
- `TransformationStock`
- `ImportCatalogueStock`
- `ImportExecution`
- `Article`
- `Notification`

### 4.14 Articles

**Dossier** : `src/modules/articles`

Role :

- familles articles
- catalogue articles
- lien article -> source stock
- import CSV/TXT

Endpoints :

- `GET /api/articles/familles`
- `GET /api/articles/familles/:code`
- `POST /api/articles/familles`
- `PATCH /api/articles/familles/:code`
- `DELETE /api/articles/familles/:code`
- `GET /api/articles/resoudre-stock-source`
- `GET /api/articles`
- `POST /api/articles/import/preview`
- `POST /api/articles/import/confirm`
- `GET /api/articles/:codeArticle`
- `POST /api/articles`
- `PATCH /api/articles/:codeArticle`
- `DELETE /api/articles/:codeArticle`

Modeles :

- `FamilleArticle`
- `Article`
- `MatierePremiere`
- `ProduitSemiFini`
- `ProduitFini`
- `ImportExecution`

### 4.15 Achats

**Dossier** : `src/modules/achats`

Role :

- dashboard achats
- fournisseurs
- bons de commande achat
- bons de reception
- import fournisseurs
- impact stock a la validation des receptions

Endpoints :

- `GET /api/achats/dashboard`
- `GET /api/achats/fournisseurs`
- `GET /api/achats/fournisseurs/:code`
- `POST /api/achats/fournisseurs`
- `PATCH /api/achats/fournisseurs/:code`
- `DELETE /api/achats/fournisseurs/:code`
- `POST /api/achats/fournisseurs/import/preview`
- `POST /api/achats/fournisseurs/import/confirm`
- `GET /api/achats/commandes`
- `GET /api/achats/commandes/:numero`
- `POST /api/achats/commandes`
- `PATCH /api/achats/commandes/:numero`
- `POST /api/achats/commandes/:numero/valider`
- `POST /api/achats/commandes/:numero/annuler`
- `GET /api/achats/receptions`
- `GET /api/achats/receptions/:numero`
- `POST /api/achats/receptions`
- `PATCH /api/achats/receptions/:numero`
- `POST /api/achats/receptions/:numero/valider`
- `POST /api/achats/receptions/:numero/annuler`
- `POST /api/achats/commandes/:numero/creer-reception`

Modeles :

- `Fournisseur`
- `BonCommandeAchat`
- `LigneBonCommandeAchat`
- `BonReceptionAchat`
- `LigneBonReceptionAchat`
- `Article`
- `MouvementStock`
- `ImportExecution`

### 4.16 Ventes

**Dossier** : `src/modules/ventes`

Role :

- dashboard ventes
- clients
- devis
- commandes vente
- livraisons
- factures
- avoirs
- encaissements
- numerotation automatique
- impact stock a la validation livraison

Endpoints :

- `GET /api/ventes`
- `GET /api/ventes/clients`
- `GET /api/ventes/clients/:codeClient`
- `POST /api/ventes/clients`
- `PATCH /api/ventes/clients/:codeClient`
- `DELETE /api/ventes/clients/:codeClient`
- `GET /api/ventes/devis`
- `GET /api/ventes/devis/:numero`
- `POST /api/ventes/devis`
- `PATCH /api/ventes/devis/:numero`
- `POST /api/ventes/devis/:numero/valider`
- `POST /api/ventes/devis/:numero/annuler`
- `GET /api/ventes/commandes`
- `GET /api/ventes/commandes/:numero`
- `POST /api/ventes/commandes`
- `PATCH /api/ventes/commandes/:numero`
- `POST /api/ventes/commandes/:numero/valider`
- `POST /api/ventes/commandes/:numero/annuler`
- `GET /api/ventes/livraisons`
- `GET /api/ventes/livraisons/:numero`
- `POST /api/ventes/livraisons`
- `PATCH /api/ventes/livraisons/:numero`
- `POST /api/ventes/livraisons/:numero/valider`
- `GET /api/ventes/factures`
- `GET /api/ventes/factures/:numero`
- `POST /api/ventes/factures`
- `PATCH /api/ventes/factures/:numero`
- `POST /api/ventes/factures/:numero/valider`
- `POST /api/ventes/factures/:numero/annuler`
- `GET /api/ventes/avoirs`
- `POST /api/ventes/avoirs`
- `GET /api/ventes/encaissements`
- `POST /api/ventes/encaissements`

Modeles :

- `Client`
- `DevisVente`
- `LigneDevisVente`
- `CommandeVente`
- `LigneCommandeVente`
- `BonLivraisonVente`
- `LigneBonLivraisonVente`
- `FactureVente`
- `LigneFactureVente`
- `AvoirVente`
- `LigneAvoirVente`
- `EncaissementClient`
- `Article`
- `RegleNumerotation`
- `MouvementStock`

### 4.17 IA

**Dossier** : `src/modules/ia`

Role :

- expose modeles IA et predictions
- module secondaire, non relie au frontend principal observe

Endpoints :

- `GET /api/ia/modeles`
- `POST /api/ia/modeles`
- `GET /api/ia/predictions`
- `POST /api/ia/predictions`

Modeles :

- `ModeleIa`
- `PredictionIa`

---

## 5. Prisma Schema

### 5.1 Resume

[`schema.prisma`]( /C:/Users/chame/OneDrive/Desktop/pfe/slamaERP-feature-binome/applications/api/prisma/schema.prisma ) contient :

- `52` modeles
- `25` enums
- mapping DB via `@@map` / `@map`
- tres forte normalisation des documents achats/ventes

### 5.2 Modeles de base / securite

| Modele | Table | Role | Champs cles | Relations / contraintes |
| --- | --- | --- | --- | --- |
| `Entreprise` | `entreprise` | racine multi-modules | `code`, `nom`, `actif` | parent de la plupart des entites |
| `Departement` | `departement` | structure RH | `entrepriseId`, `code`, `nom` | `code` unique, lie a `Employe` |
| `Utilisateur` | `utilisateur` | compte de connexion | `codeUtilisateur`, `email`, `nomUtilisateur`, `motDePasseHash`, `photoProfilUrl`, `changementMotDePasseObligatoire` | `email`, `nomUtilisateur`, `codeUtilisateur` uniques |
| `SessionConnexion` | `session_connexion` | sessions refresh | `utilisateurId`, `jetonRefreshHash`, `expireLe`, `revoqueeLe` | index `utilisateurId + expireLe` |
| `Employe` | `employe` | fiche RH | `matricule`, `code`, `departementId`, `utilisateurId`, `poste`, `statutEmploye` | `matricule`, `code` uniques, `utilisateurId` unique |
| `Absence` | `absence` | absences RH | `employeId`, `typeAbsence`, `statut`, `dateDebut`, `dateFin` | index entreprise/employe/type/statut |
| `RoleGlobal` | `role_global` | role transversal | `code`, `nom`, `actif` | `code` et `nom` uniques |
| `Permission` | `permission` | permission fine | `code`, `moduleCible`, `action` | `code` unique, `moduleCible + action` unique |
| `RoleGlobalPermission` | `role_global_permission` | jointure role global / permission | `roleGlobalId`, `permissionId` | unique composite |
| `AffectationRoleGlobal` | `affectation_role_global` | affecte role global a utilisateur | `utilisateurId`, `roleGlobalId`, `actif` | unique composite |
| `ModuleMetier` | `module_metier` | catalogue des modules | `codeModule`, `nom`, `statut`, `actif` | `codeModule` unique |
| `RoleModule` | `role_module` | role par module | `moduleMetierId`, `code`, `nom` | `code` unique, `moduleMetierId + nom` unique |
| `RoleModulePermission` | `role_module_permission` | jointure role module / permission | `roleModuleId`, `permissionId` | unique composite |
| `AffectationModule` | `affectation_module` | affecte un module a un utilisateur | `utilisateurId`, `moduleMetierId`, `roleModuleId` | unique `utilisateurId + moduleMetierId` |
| `JournalAudit` | `journal_audit` | traçabilite | `action`, `ressource`, `ressourceId`, `details` | index `ressource + creeLe` |
| `Notification` | `notification` | notifications in-app | `utilisateurId`, `module`, `niveau`, `etat`, `lienCible` | index `utilisateurId + etat` et `utilisateurId + module + creeLe` |

### 5.3 Parametrage ERP

| Modele | Table | Role | Contraintes |
| --- | --- | --- | --- |
| `ParametreEntreprise` | `parametre_entreprise` | identite societe | `entrepriseId` unique |
| `RegleNumerotation` | `regle_numerotation` | numerotation documents | unique `entrepriseId + codeDocument` |
| `ModePaiement` | `mode_paiement` | paiements | unique `entrepriseId + code` |
| `Banque` | `banque` | banques | unique `entrepriseId + code` |
| `ConditionPaiement` | `condition_paiement` | delais de paiement | unique `entrepriseId + code` |

### 5.4 IA et documents

| Modele | Table | Role |
| --- | --- | --- |
| `ModeleIa` | `modele_ia` | referentiel modeles IA |
| `PredictionIa` | `prediction_ia` | executions / predictions IA |
| `PieceJointe` | `piece_jointe` | documents attaches |
| `ImportExecution` | `import_execution` | journal d'import generique |

### 5.5 Stock

| Modele | Table | Role | Relations importantes |
| --- | --- | --- | --- |
| `ProduitSemiFini` | `produit_semi_fini` | PSF | lie a `ProduitFini`, `RecettePsf`, `RecettePf`, `TransformationStock` |
| `ProduitFini` | `produit_fini` | PF | lie a PSF parent via `codePsf` |
| `MatierePremiere` | `matiere_premiere` | matieres | liee a `RecettePsf`, `MouvementStock` |
| `ImportCatalogueStock` | `import_catalogue_stock` | trace import catalogue PSF/PF | hash fichier unique |
| `MouvementStock` | `mouvement_stock` | toutes les entrees / sorties / ajustements | type + element + reference + utilisateur |
| `RecettePsf` | `recette_psf` | composition matiere -> PSF | relie `codePsf` et `codeMatiere` |
| `RecettePf` | `recette_pf` | composition PSF -> PF | relie `codePf` et `codePsf` |
| `TransformationStock` | `transformation_stock` | transformations physiques | trace sources, destination et quantites |

### 5.6 Articles

| Modele | Table | Role | Contraintes |
| --- | --- | --- | --- |
| `FamilleArticle` | `famille_article` | classification | `code` unique |
| `Article` | `article` | referentiel commercial | `codeArticle` unique, lien optionnel vers stock source |

### 5.7 Ventes

| Modele | Table | Role |
| --- | --- | --- |
| `Client` | `client` | tiers client |
| `DevisVente` | `devis_vente` | entete devis |
| `LigneDevisVente` | `ligne_devis_vente` | lignes devis |
| `CommandeVente` | `commande_vente` | entete commande |
| `LigneCommandeVente` | `ligne_commande_vente` | lignes commande |
| `BonLivraisonVente` | `bon_livraison_vente` | entete livraison |
| `LigneBonLivraisonVente` | `ligne_bon_livraison_vente` | lignes livraison |
| `FactureVente` | `facture_vente` | entete facture |
| `LigneFactureVente` | `ligne_facture_vente` | lignes facture |
| `AvoirVente` | `avoir_vente` | entete avoir |
| `LigneAvoirVente` | `ligne_avoir_vente` | lignes avoir |
| `EncaissementClient` | `encaissement_client` | paiements client |

### 5.8 Achats

| Modele | Table | Role |
| --- | --- | --- |
| `Fournisseur` | `fournisseur` | tiers fournisseur |
| `BonCommandeAchat` | `bon_commande_achat` | entete commande achat |
| `LigneBonCommandeAchat` | `ligne_bon_commande_achat` | lignes commande |
| `BonReceptionAchat` | `bon_reception_achat` | entete reception |
| `LigneBonReceptionAchat` | `ligne_bon_reception_achat` | lignes reception |

### 5.9 Risques schema

- `motDePasseHash` et `jetonRefreshHash` sont sensibles
- plusieurs tables utilisent des references par `numero` ou `code` et non uniquement par UUID
- forte dependance des modules achats/ventes a la coherence de `RegleNumerotation`
- le schema est plus avance que certaines parties du seed et du frontend

---

## 6. Relations Base de Donnees

### 6.1 Securite et RH

- `Utilisateur` peut etre lie a zero ou un `Employe`
- `Employe` peut appartenir a zero ou un `Departement`
- `Utilisateur` a plusieurs `SessionConnexion`
- `Utilisateur` a plusieurs `AffectationRoleGlobal`
- `Utilisateur` a plusieurs `AffectationModule`

### 6.2 Roles et modules

- `ModuleMetier` contient les modules `RH`, `STOCK`, `ARTICLES`, `ACHATS`, `VENTES`, `COMPTABILITE`, etc.
- `RoleModule` appartient a un `ModuleMetier`
- `RoleModulePermission` relie `RoleModule` a `Permission`
- `RoleGlobalPermission` relie `RoleGlobal` a `Permission`
- `AffectationModule` relie `Utilisateur + ModuleMetier + RoleModule`

### 6.3 Stock

- `ProduitFini.codePsf` rattache un PF a son PSF parent
- `RecettePsf` relie un `ProduitSemiFini` a plusieurs `MatierePremiere`
- `RecettePf` relie un `ProduitFini` a un ou plusieurs `ProduitSemiFini`
- `MouvementStock` trace toutes les entrees/sorties par `TypeElementStock`
- `TransformationStock` relie consommation source et production destination

### 6.4 Articles

- `Article` appartient optionnellement a `FamilleArticle`
- `Article` peut pointer vers une source stock :
  - `MATIERE_PREMIERE`
  - `PSF`
  - `PF`
- les services n'ont pas de source stock obligatoire

### 6.5 Achats

- `Fournisseur` -> plusieurs `BonCommandeAchat`
- `BonCommandeAchat` -> plusieurs `LigneBonCommandeAchat`
- `BonReceptionAchat` peut etre lie a `BonCommandeAchat`
- `LigneBonReceptionAchat` peut pointer sur `LigneBonCommandeAchat`
- validation reception -> impact `MouvementStock`

### 6.6 Ventes

- `Client` -> devis, commandes, livraisons, factures, avoirs, encaissements
- `CommandeVente` peut provenir d'un `DevisVente`
- `BonLivraisonVente` peut provenir d'une `CommandeVente`
- `FactureVente` peut provenir d'une commande ou d'une livraison
- `EncaissementClient` peut etre rattache a `FactureVente`

---

## 7. Enums Prisma

| Enum | Valeurs principales | Usage |
| --- | --- | --- |
| `StatutModule` | `BROUILLON`, `ACTIF`, `INACTIF`, `ARCHIVE` | `ModuleMetier` |
| `EtatNotification` | `NON_LU`, `LU` | `Notification` |
| `NiveauNotification` | `INFO`, `WARNING`, `ERROR`, `SUCCESS` | `Notification` |
| `ModuleNotification` | `SYSTEME`, `RH`, `STOCK`, `ARTICLES`, `ACHATS`, `VENTES`, `ADMIN_IT`, `PARAMETRES`, `IMPORT` | `Notification` |
| `EtatModeleIa` | `BROUILLON`, `ACTIF`, `INACTIF`, `ARCHIVE` | `ModeleIa` |
| `StatutEmploye` | `ACTIF`, `INACTIF`, `EN_CONGE`, `SUSPENDU`, `SORTI` | `Employe` |
| `TypeAbsence` | `ABSENCE_SIMPLE`, `CONGE_MALADIE` | `Absence` |
| `StatutAbsence` | `EN_ATTENTE`, `VALIDEE`, `REFUSEE` | `Absence` |
| `UniteStock` | `KG`, `G`, `L`, `PIECE` | stock, articles |
| `TypeElementStock` | `MATIERE_PREMIERE`, `PSF`, `PF` | `MouvementStock`, `TransformationStock` |
| `TypeMouvementStock` | `ENTREE`, `SORTIE`, `AJUSTEMENT`, `TRANSFORMATION_ENTREE`, `TRANSFORMATION_SORTIE` | `MouvementStock` |
| `TypeTransformationStock` | `MATIERES_VERS_PSF`, `PSF_VERS_PF` | `TransformationStock` |
| `TypeArticle` | `MATIERE_PREMIERE`, `PSF`, `PF`, `SERVICE`, `AUTRE` | `Article` |
| `TypeStockSource` | `MATIERE_PREMIERE`, `PSF`, `PF` | `Article`, `LigneBonReceptionAchat` |
| `TauxTvaArticle` | `TVA_0`, `TVA_7`, `TVA_12`, `TVA_19` | articles, achats, ventes, parametres |
| `StatutBonCommandeAchat` | `BROUILLON`, `VALIDEE`, `PARTIELLEMENT_RECEPTIONNEE`, `RECEPTIONNEE`, `ANNULEE` | achats |
| `StatutBonReceptionAchat` | `BROUILLON`, `VALIDEE`, `ANNULEE` | achats |
| `StatutDevisVente` | `BROUILLON`, `ENVOYE`, `ACCEPTE`, `REFUSE`, `ANNULE`, `TRANSFORME` | ventes |
| `StatutCommandeVente` | `BROUILLON`, `VALIDEE`, `PARTIELLEMENT_LIVREE`, `LIVREE`, `FACTUREE`, `ANNULEE` | ventes |
| `StatutBonLivraisonVente` | `BROUILLON`, `VALIDEE`, `ANNULEE` | ventes |
| `StatutFactureVente` | `BROUILLON`, `VALIDEE`, `PAYEE`, `PARTIELLEMENT_PAYEE`, `ANNULEE` | ventes |
| `StatutAvoirVente` | `BROUILLON`, `VALIDEE`, `ANNULEE` | ventes |
| `ModeEncaissementClient` | `ESPECE`, `CHEQUE`, `TRAITE`, `VIREMENT`, `CARTE`, `AUTRE` | encaissements |
| `TypeImportExecution` | `STOCK_CATALOGUE`, `ARTICLES`, `FOURNISSEURS` | imports |
| `StatutImportExecution` | `SUCCES`, `PARTIEL`, `ECHEC` | imports |

---

## 8. Migrations Prisma

### 8.1 Liste chronologique

| Migration | Role |
| --- | --- |
| `20260422233914_first` | socle initial securite, RH, notifications, modules, IA |
| `20260423093000_add_employe_contact_fields` | ajoute email pro / telephone / date embauche / statut employe |
| `20260423113000_add_password_change_required` | ajoute `changement_mot_de_passe_obligatoire` |
| `20260423160000_add_rh_absences` | ajoute `absence` et enums RH |
| `20260426121000_add_catalogue_stock_models` | ajoute catalogue stock initial |
| `20260426131347_add_achat_receptions` | rename index isole sur `transformation_stock` |
| `20260426153000_add_stock_module` | ajoute recettes, mouvements, transformations |
| `20260426182000_add_articles_module` | ajoute familles et articles |
| `20260426193000_add_achats_base` | ajoute `fournisseur` |
| `20260426201000_add_achat_commandes` | ajoute commandes achat et lignes |
| `20260426203000_add_achat_receptions` | ajoute receptions achat et lignes |
| `20260428212000_add_advanced_backend_features` | ajoute parametres ERP, imports, enrichissement notifications |
| `20260430000100_add_ventes_and_profile_photo` | gros snapshot incluant ventes et redefinition large du schema |

### 8.2 Points notables

#### `20260426131347_add_achat_receptions`

Contenu observe :

- uniquement `ALTER INDEX ... RENAME TO ...`

Analyse :

- le nom suggere un ajout de receptions achats
- le contenu reel ne cree aucune table de reception
- la vraie migration receptions est `20260426203000_add_achat_receptions`

Conclusion :

- migration trompeuse dans son nom
- risque de confusion historique

#### `20260430000100_add_ventes_and_profile_photo`

Analyse :

- cree de nombreux enums et tables deja presentes dans l'historique
- contient `photo_profil_url`, `logo_url`, tables ventes, mais aussi des objets anterieurs comme `fournisseur`
- volumetrie anormalement elevee : `52 CREATE TABLE`, `91 ALTER TABLE`

Conclusion :

- ressemble a une migration **snapshot / re-baseline** plus qu'a une migration incrementalement minimale
- risque eleve de conflit si rejouee sur une base deja migree

### 8.3 Risques migration

- historique peu lisible a partir de `20260430000100`
- re-baseline probable
- divergence semantique entre nom de migration et contenu pour `20260426131347`
- plusieurs modules recents dependent d'un schema parfaitement synchronise

---

## 9. Seed

### 9.1 Fichier

[`prisma/seed.ts`]( /C:/Users/chame/OneDrive/Desktop/pfe/slamaERP-feature-binome/applications/api/prisma/seed.ts )

### 9.2 Donnees creees

- entreprise `SLAMA`
- departements :
  - `DEP-RH`
  - `DEP-FIN`
  - `DEP-OPS`
  - `DEP-ADM`
- modules :
  - `UTILISATEURS`
  - `RH`
  - `IA`
  - `STOCK`
  - `ARTICLES`
  - `ACHATS`
  - `VENTES`
  - `COMPTABILITE`
- roles globaux :
  - `SUPER_ADMIN`
  - `ADMIN_IT`
- roles modules :
  - `RESPONSABLE_RH`
  - `RESPONSABLE_STOCK`
  - `RESPONSABLE_ARTICLES`
  - `RESPONSABLE_ACHATS`
  - `RESPONSABLE_VENTES`
  - `RESPONSABLE_COMPTABILITE`
- permissions fines sur utilisateurs, RH, stock, articles, achats, ventes, comptabilite
- notifications de bienvenue
- parametres entreprise, numerotation, mode de paiement, banque, condition paiement
- un modele IA et une prediction d'exemple
- une absence RH de test
- des matieres premieres initiales

### 9.3 Comptes de test

Mot de passe de test observe explicitement :

- `SlamaERP@2026`

Comptes :

| Email | Identifiant | Role | Module |
| --- | --- | --- | --- |
| `superadmin@slamaerp.local` | `super_admin` | `SUPER_ADMIN` | tous |
| `adminit@slamaerp.local` | `admin_it` | `ADMIN_IT` | administration, affectation RH seedee |
| `rh@slamaerp.local` | `responsable_rh` | role module RH | `RH` |

Remarques :

- aucun hash n'est recopie ici
- le seed ne cree pas de jeu riche pour achats, ventes et articles
- le seed couvre surtout le socle de securite, RH, parametres et stock de base

---

## 10. Endpoints Backend

### 10.1 Structure generale

Le backend expose environ `163` routes decorées (`@Get/@Post/@Patch/@Delete`), dont les principales familles sont :

| Module | Prefixe | Types d'operations |
| --- | --- | --- |
| Authentification | `/api/authentification` | login, refresh, profil, mdp |
| Profil | `/api/mon-profil` | lecture, edition, photo |
| Utilisateurs | `/api/utilisateurs` | CRUD, sessions, provisioning |
| RH | `/api/employes`, `/api/departements`, `/api/rh/absences` | CRUD et validation RH |
| Stock | `/api/stock` | catalogue, recettes, mouvements, transformations, imports |
| Articles | `/api/articles` | familles, articles, import |
| Achats | `/api/achats` | dashboard, fournisseurs, commandes, receptions |
| Ventes | `/api/ventes` | dashboard, clients, documents, encaissements |
| Parametres | `/api/parametres` | entreprise, numerotation, paiement |
| Notifications | `/api/notifications` | centre notifications |
| Mes taches | `/api/mes-taches` | taches calculees |
| Recherche | `/api/recherche` | recherche globale |
| Audit | `/api/journal-audit` | consultation |
| IA | `/api/ia` | modeles et predictions |

### 10.2 Permissions backend

Patterns :

- `@Public()` : endpoints publics
- `@Permissions('x.y')` : toutes les permissions listees sont requises
- `@PermissionsUneParmi('x.y', 'a.b')` : au moins une permission parmi la liste

### 10.3 Erreurs backend recurrentes

Codes observes / probables selon les services :

- `400` : validation DTO, module/role invalide, CSV invalide, relation stock incoherente
- `401` : identifiants invalides, session refresh invalide
- `403` : compte desactive, verrouille, permission insuffisante
- `404` : ressource inexistante
- `409` : doublon email / identifiant / matricule / reference
- `500` : schema Prisma non synchronise, erreurs inattendues

---

## 11. Architecture Frontend

### 11.1 Arborescence commentee

#### `src/`

- [`App.js`]( /C:/Users/chame/OneDrive/Desktop/pfe/fullstack-admin-master/client/src/App.js ) : arbre complet des routes protégees
- [`index.js`]( /C:/Users/chame/OneDrive/Desktop/pfe/fullstack-admin-master/client/src/index.js ) : bootstrap React
- [`theme.js`]( /C:/Users/chame/OneDrive/Desktop/pfe/fullstack-admin-master/client/src/theme.js ) : palette et tokens
- [`navigation.js`]( /C:/Users/chame/OneDrive/Desktop/pfe/fullstack-admin-master/client/src/navigation.js ) : sidebar globale et navigation intra-module
- [`security.js`]( /C:/Users/chame/OneDrive/Desktop/pfe/fullstack-admin-master/client/src/security.js ) : calculs d'acces frontend

#### `src/state`

- [`api.js`]( /C:/Users/chame/OneDrive/Desktop/pfe/fullstack-admin-master/client/src/state/api.js ) : RTK Query, hooks et invalidations
- [`index.js`]( /C:/Users/chame/OneDrive/Desktop/pfe/fullstack-admin-master/client/src/state/index.js ) : slice global, mode light/dark, preferences locales

#### `src/components`

Composants structurants :

- `Navbar.jsx`
- `Sidebar.jsx`
- `Header.jsx`
- `ERPDataTable.jsx`
- `DataGridCustomToolbar.jsx`
- `GlobalSearchPanel.jsx`
- `NotificationCenter.jsx`
- `ModuleNavigation.jsx`
- `PageView.jsx`
- `PageCard.jsx`
- `MonProfilCard.jsx`
- `ImportWorkflow.jsx`
- `documents/*`
- `erpExport.js`
- `businessPrint.js`

#### `src/scenes`

Pages principales :

- `login`
- `dashboard`
- `profil`
- `changer-mot-de-passe`
- `admin-it`
- `rh`
- `stock`
- `articles`
- `achats`
- `ventes`
- `parametres`
- `mes-taches`
- `action-center`
- `rapports`
- `calendrier`

Pages residuelles du template d'origine :

- `admin`
- `customers`
- `products`
- `transactions`
- `overview`
- `breakdown`
- `daily`
- `monthly`
- `geography`
- `performance`

Ces scenes ne sont pas routees dans `App.js` pour le coeur ERP actuel.

---

## 12. Fichiers Frontend Importants

### 12.1 Racine

| Fichier | Role | Attention |
| --- | --- | --- |
| [`src/App.js`]( /C:/Users/chame/OneDrive/Desktop/pfe/fullstack-admin-master/client/src/App.js ) | routes globales, protection, redirections, pages ventes generiques | centralise presque tout le routage |
| [`src/security.js`]( /C:/Users/chame/OneDrive/Desktop/pfe/fullstack-admin-master/client/src/security.js ) | permissions frontend | depend du format `profil` backend |
| [`src/navigation.js`]( /C:/Users/chame/OneDrive/Desktop/pfe/fullstack-admin-master/client/src/navigation.js ) | menu lateral et navigation module | contient aussi placeholders compta/travail |
| [`src/theme.js`]( /C:/Users/chame/OneDrive/Desktop/pfe/fullstack-admin-master/client/src/theme.js ) | theming MUI | theme light/dark |

### 12.2 State

| Fichier | Role |
| --- | --- |
| [`src/state/api.js`]( /C:/Users/chame/OneDrive/Desktop/pfe/fullstack-admin-master/client/src/state/api.js ) | tous les endpoints REST, hooks RTK Query, invalidation tags |
| [`src/state/index.js`]( /C:/Users/chame/OneDrive/Desktop/pfe/fullstack-admin-master/client/src/state/index.js ) | mode UI et preferences persistees |

Points notables de `api.js` :

- login/logout/change password
- profil et mon profil
- CRUD RH
- modules, roles, audit
- stock, articles, achats, ventes
- parametres
- notifications
- recherche globale
- mes taches

### 12.3 Composants transverses

| Fichier | Role |
| --- | --- |
| `Navbar.jsx` | barre haute, logout, recherche, notifications |
| `Sidebar.jsx` | menu lateral selon permissions |
| `ERPDataTable.jsx` | table standardisee autour de MUI DataGrid |
| `GlobalSearchPanel.jsx` | popup de recherche globale, `useGlobalSearchQuery` |
| `NotificationCenter.jsx` | menu notifications, lecture individuelle / totale |
| `MonProfilCard.jsx` | edition self-service du profil |
| `ImportWorkflow.jsx` | workflow standard preview/confirm CSV/TXT |
| `documents/ExportButton.jsx` | bouton export PDF/Excel |
| `erpExport.js` | export CSV et impression simple |
| `businessPrint.js` | impression document metier HTML -> navigateur/PDF |

---

## 13. Routes Frontend

Le frontend definit environ `80` routes dans `App.js`, dont les plus importantes sont :

| Route | Page | Protegee | Permission / role |
| --- | --- | --- | --- |
| `/login` | `scenes/login/index.jsx` | Non | Public |
| `/changer-mot-de-passe` | `scenes/changer-mot-de-passe/index.jsx` | Oui | utilisateur connecte |
| `/dashboard` | `scenes/dashboard/index.jsx` | Oui | admin / super admin |
| `/action-center` | `scenes/action-center/index.jsx` | Oui | utilisateur connecte |
| `/mes-taches` | `scenes/mes-taches/index.jsx` | Oui | utilisateur connecte |
| `/profil` | `scenes/profil/index.jsx` | Oui | utilisateur connecte |
| `/parametres` | `scenes/parametres/index.jsx` | Oui | `parametres.lecture` / super admin |
| `/admin-it` | `scenes/admin-it/index.jsx` | Oui | admin IT / super admin |
| `/utilisateurs` | `scenes/utilisateurs/index.jsx` | Oui | `utilisateurs.lecture` |
| `/employes` | `scenes/employes/index.jsx` | Oui | `employes.lecture` |
| `/modules-metiers` | `scenes/modules-metiers/index.jsx` | Oui | `modules_metiers.lecture` |
| `/admin-it/creation-compte-module` | `scenes/admin-it/creation-compte-module/index.jsx` | Oui | admin IT / super admin |
| `/journal-audit` | `scenes/journal-audit/index.jsx` | Oui | `journal_audit.lecture` |
| `/rh` | `scenes/rh/index.jsx` | Oui | module RH |
| `/rh/employes` | `scenes/rh/employes/index.jsx` | Oui | `employes.lecture` |
| `/rh/absences` | `scenes/rh/absences/index.jsx` | Oui | `absences.lecture` |
| `/rh/conges-maladie` | `scenes/rh/absences/index.jsx` | Oui | `absences.lecture` |
| `/rh/departements` | `scenes/rh/departements/index.jsx` | Oui | `employes.lecture` |
| `/stock` | `scenes/stock/index.jsx` | Oui | stock |
| `/stock/matieres` | `scenes/stock/matieres.jsx` | Oui | stock |
| `/stock/psf` | `scenes/stock/psf.jsx` | Oui | stock |
| `/stock/pf` | `scenes/stock/pf.jsx` | Oui | stock |
| `/stock/mouvements` | `scenes/stock/mouvements.jsx` | Oui | stock |
| `/stock/transformations` | `scenes/stock/transformations.jsx` | Oui | stock |
| `/stock/recettes` | `scenes/stock/recettes.jsx` | Oui | stock |
| `/stock/import-catalogue` | `scenes/stock/import-catalogue.jsx` | Oui | stock |
| `/articles` | `scenes/articles/index.jsx` | Oui | articles |
| `/articles/import` | `scenes/articles/import.jsx` | Oui | articles |
| `/articles/familles` | `scenes/articles/familles/index.jsx` | Oui | articles |
| `/achats` | `scenes/achats/index.jsx` | Oui | achats |
| `/achats/fournisseurs` | `scenes/achats/fournisseurs/index.jsx` | Oui | achats |
| `/achats/fournisseurs/import` | `scenes/achats/fournisseurs/import.jsx` | Oui | achats |
| `/achats/commandes` | `scenes/achats/commandes/index.jsx` | Oui | achats |
| `/achats/receptions` | `scenes/achats/receptions/index.jsx` | Oui | achats |
| `/achats/factures` | `ModulePlaceholderPage` | Oui | achats |
| `/achats/avoirs` | `ModulePlaceholderPage` | Oui | achats |
| `/ventes` | `scenes/ventes/index.jsx` | Oui | ventes |
| `/ventes/clients` | `scenes/ventes/clients/index.jsx` | Oui | ventes |
| `/ventes/devis` | `scenes/ventes/document-list.jsx` | Oui | ventes |
| `/ventes/commandes` | `scenes/ventes/document-list.jsx` | Oui | ventes |
| `/ventes/livraisons` | `scenes/ventes/document-list.jsx` | Oui | ventes |
| `/ventes/factures` | `scenes/ventes/document-list.jsx` | Oui | ventes |
| `/ventes/avoirs` | `scenes/ventes/avoirs/index.jsx` | Oui | ventes |
| `/ventes/encaissements` | `scenes/ventes/encaissements/index.jsx` | Oui | ventes |
| `/comptabilite*` | `ModulePlaceholderPage` | Oui | comptabilite |
| `/travail` | `ModulePlaceholderPage` | Oui | module `TRAVAIL` |

---

## 14. Cartographie Frontend / Backend

| Module | Frontend | Backend | Endpoints majeurs | Prisma |
| --- | --- | --- | --- | --- |
| Auth | `login`, `changer-mot-de-passe`, `Navbar` | `authentification` | `/authentification/*` | `Utilisateur`, `SessionConnexion` |
| Profil | `profil`, `MonProfilCard` | `mon_profil` | `/mon-profil`, `/authentification/profil` | `Utilisateur`, `Employe` |
| Utilisateurs | `utilisateurs`, `admin-it/creation-compte-module` | `utilisateurs`, `autorisations`, `modules_metiers` | `/utilisateurs/*`, `/autorisations/*`, `/modules-metiers/*` | securite + RH |
| RH | `rh`, `rh/employes`, `rh/absences`, `rh/departements` | `employes`, `absences`, `departements` | `/employes`, `/rh/absences`, `/departements` | `Employe`, `Absence`, `Departement` |
| Stock | `stock/*` | `stock` | `/stock/*` | `MatierePremiere`, `ProduitSemiFini`, `ProduitFini`, `MouvementStock`, `Recette*`, `TransformationStock` |
| Articles | `articles/*` | `articles` | `/articles/*` | `FamilleArticle`, `Article` |
| Achats | `achats/*` | `achats` | `/achats/fournisseurs`, `/achats/commandes`, `/achats/receptions` | `Fournisseur`, `BonCommandeAchat`, `BonReceptionAchat` |
| Ventes | `ventes/*` | `ventes` | `/ventes/*` | `Client`, `DevisVente`, `CommandeVente`, `BonLivraisonVente`, `FactureVente`, `AvoirVente`, `EncaissementClient` |
| Parametres | `parametres` | `parametres` | `/parametres/*` | `ParametreEntreprise`, `RegleNumerotation`, `ModePaiement`, `Banque`, `ConditionPaiement` |
| Notifications | `NotificationCenter` | `notifications` | `/notifications/*` | `Notification` |
| Mes taches | `mes-taches`, `action-center` | `mes_taches` | `/mes-taches` | multi-modules |
| Recherche | `GlobalSearchPanel` | `recherche` | `/recherche` | multi-modules |
| Audit | `journal-audit` | `journal_audit` | `/journal-audit` | `JournalAudit` |

---

## 15. Permissions et Roles

### 15.1 Roles globaux detectes

- `SUPER_ADMIN`
- `ADMIN_IT`

### 15.2 Roles modules detectes

- `RESPONSABLE_RH`
- `RESPONSABLE_STOCK`
- `RESPONSABLE_ARTICLES`
- `RESPONSABLE_ACHATS`
- `RESPONSABLE_VENTES`
- `RESPONSABLE_COMPTABILITE`

### 15.3 Permissions principales

Exemples :

- `utilisateurs.lecture`, `utilisateurs.creation`, `utilisateurs.modification`, `utilisateurs.suppression`
- `employes.lecture`, `employes.creation`, `employes.modification`
- `absences.lecture`, `absences.creation`, `absences.modification`
- `stock.lecture`, `stock.creation`, `stock.modification`, `stock.mouvement`, `stock.transformation`
- `articles.lecture`, `articles.creation`, `articles.modification`, `articles.suppression`
- `achats.lecture`, `achats.creation`, `achats.modification`, `achats.validation`, `achats.reception`
- `ventes.lecture`, `ventes.creation`, `ventes.modification`, `ventes.validation`, `ventes.livraison`, `ventes.facturation`, `ventes.encaissement`
- `parametres.lecture`, `parametres.modification`
- `journal_audit.lecture`
- `notifications.lecture`, `notifications.creation`

### 15.4 Tableau roles / acces

| Role | Modules visibles | Permissions principales | Pages accessibles |
| --- | --- | --- | --- |
| `SUPER_ADMIN` | tous | toutes | toute plateforme |
| `ADMIN_IT` | administration + selon affectations | utilisateurs, employes, autorisations, audit, notifications, parametres | `/dashboard`, `/admin-it`, `/utilisateurs`, `/journal-audit`, etc. |
| `RESPONSABLE_RH` | RH | `employes.*`, `absences.*`, `notifications.lecture` | `/rh/*`, `/profil` |
| `RESPONSABLE_STOCK` | Stock | `stock.*` + `articles.lecture` | `/stock/*` |
| `RESPONSABLE_ARTICLES` | Articles | `articles.*` | `/articles/*` |
| `RESPONSABLE_ACHATS` | Achats | `achats.*` + `articles.lecture` | `/achats/*` |
| `RESPONSABLE_VENTES` | Ventes | `ventes.*` + `articles.lecture` | `/ventes/*` |
| `RESPONSABLE_COMPTABILITE` | Comptabilite | `comptabilite.lecture` | placeholders compta |

### 15.5 Bypass et logique frontend

- backend : `SUPER_ADMIN` bypass dans `PermissionsGuard`
- frontend : `security.js` reconstruit des acces lisibles a partir du profil
- `routeParDefaut()` envoie :
  - vers `/changer-mot-de-passe` si obligatoire
  - sinon `/dashboard` pour admin / super admin
  - sinon premiere route metier accessible

---

## 16. Imports / Exports / Documents

### 16.1 Imports pris en charge

| Domaine | Frontend | Backend | Endpoint preview | Endpoint confirm |
| --- | --- | --- | --- | --- |
| Stock catalogue | `scenes/stock/import-catalogue.jsx` | `stock-import.service.ts` | `POST /api/stock/import-catalogue/preview` | `POST /api/stock/import-catalogue/confirm` |
| Articles | `scenes/articles/import.jsx` | `articles-import.service.ts` | `POST /api/articles/import/preview` | `POST /api/articles/import/confirm` |
| Fournisseurs | `scenes/achats/fournisseurs/import.jsx` | `fournisseurs-import.service.ts` | `POST /api/achats/fournisseurs/import/preview` | `POST /api/achats/fournisseurs/import/confirm` |

### 16.2 Formats attendus

**Stock catalogue**

- `codePsf`
- `codePf`
- `designation`
- `prix`

Regles observees :

- `codePf` doit commencer par `codePsf`
- dernier `codePsf` peut etre reutilise pour lignes suivantes

**Articles**

Colonnes attendues selon le service :

- `codeArticle`
- `designation`
- `familleArticleCode`
- `typeArticle`
- `typeStockSource`
- `codeStockSource`
- `prixAchatHt`
- `prixVenteHt`
- `tauxTva`
- `unite`
- `seuilAlerte`
- `disponible`
- `actif`

**Fournisseurs**

- `codeFournisseur`
- `nom`
- `nomEntreprise`
- `matriculeFiscal`
- `rib`
- `telephone`
- `email`
- `adresse`
- `ville`
- `pays`
- `plafondCredit`
- `soldeCourant`
- `actif`
- `notes`

### 16.3 Rapports d'import

Le workflow `ImportWorkflow.jsx` fournit :

- preview backend
- rapport CSV local des erreurs
- compteurs `total / valides / ignorees / doublons / statut`

### 16.4 Exports et documents

Composants :

- `documents/ExportButton.jsx`
- `erpExport.js`
- `businessPrint.js`
- `documents/DocumentHeader.jsx`
- `documents/DocumentLinesTable.jsx`
- `documents/DocumentTotals.jsx`
- `documents/DocumentFooter.jsx`

Etat :

- export CSV front local disponible
- export PDF via impression navigateur disponible
- generation PDF serveur non observee

---

## 17. Problemes Detectes

### 17.1 Problemes critiques

| Probleme | Fichier / zone | Cause probable | Impact | Priorite | Recommandation |
| --- | --- | --- | --- | --- | --- |
| Migration `20260430000100` ressemble a un snapshot massif | `prisma/migrations/20260430000100_add_ventes_and_profile_photo/migration.sql` | re-baseline plutot qu'increment | risque de collision sur base deja migree | Critique | revalider la strategie de migration avant tout deploiement |
| Nom de migration trompeur `20260426131347_add_achat_receptions` | `prisma/migrations/20260426131347_add_achat_receptions/migration.sql` | migration vide fonctionnellement, simple rename index | confusion historique, debug plus difficile | Haute | documenter explicitement cette anomalie avant maintenance DB |
| Endpoints/template RTK Query inexistants dans scenes residuelles | `src/scenes/admin/index.jsx`, `customers`, `products`, `transactions`, `breakdown`, `overview`, `daily`, `monthly`, `geography`, `performance` | reliquat du template admin initial | build ou maintenance risquent d'etre trompeurs si ces scenes sont rebranchees | Haute | isoler clairement legacy vs ERP actif |
| Secrets JWT de dev et URL DB locales visibles | `.env` backend | configuration de dev non securisee | usage accidentel hors dev | Haute | externaliser secrets par environnement |

### 17.2 Problemes importants

| Probleme | Fichier / zone | Cause probable | Impact | Priorite | Recommandation |
| --- | --- | --- | --- | --- | --- |
| Frontend/Backend non totalement alignes sur les modules seedes | seed + frontend | seed surtout securite/RH/stock de base | demos achats/ventes/articles peu remplies | Haute | enrichir jeux de test par module |
| CORS cible `localhost:3001` alors que React CRA utilise souvent `3000` | `.env`, `client/package.json` | mismatch environnement local | risque de blocage session/CORS selon ports reels | Haute | standardiser les ports dev documentes |
| `ParametresController` expose `GET /parametres/entreprise` en public | `src/modules/parametres/parametres.controller.ts` | besoin page login | exposition volontaire mais a encadrer | Moyenne | documenter la surface publique et son contenu autorise |
| Encodage texte degrade dans certains messages / labels | `utilisateurs.service.ts`, `navigation.js` | probleme d'encodage source | UI / logs avec caracteres corrompus | Moyenne | normaliser encodage UTF-8 |
| Route `/travail` reference un module `TRAVAIL` absent du seed principal | `security.js`, `App.js`, seed | placeholder de futur module | route jamais visible sans donnees specifiques | Moyenne | documenter comme reserve/non implemente |
| Pages achats factures/avoirs et comptabilite sont des placeholders | `App.js`, `ModulePlaceholderPage` | module non finalise | couverture fonctionnelle partielle | Moyenne | ne pas les presenter comme completes |
| Notifications gerent explicitement schema non synchronise | `notifications.service.ts` | DB parfois en retard par rapport au schema | les notifications peuvent se vider silencieusement | Moyenne | verifier synchro DB avant recette |
| `global.userId` hardcode | `client/src/state/index.js` | reliquat template | confusion potentielle si reutilise | Moyenne | supprimer ou documenter comme non utilise |

### 17.3 Ameliorations

| Sujet | Zone | Observation | Recommandation |
| --- | --- | --- | --- |
| Login design / UX | `scenes/login` | fonctionnel mais base simple | clarifier statut session, erreurs et compte de test |
| Dashboard | `scenes/dashboard` | riche mais surtout admin | ajouter vues orientees RH/stock/achats/ventes |
| PDF / documents | `components/documents`, `businessPrint.js` | impression navigateur utile mais basique | passer a un pipeline PDF stabilise si besoin legal |
| Validations | DTO + formulaires | couverture correcte mais heterogene | harmoniser messages et validations front/back |
| Light/Dark mode | state/theme | present | verifier coherence visuelle globale en mode light |

---

## 18. Recommandations

### 18.1 Court terme

1. Revalider l'historique Prisma avant toute evolution DB, en particulier `20260430000100`.
2. Stabiliser une base de reference unique entre schema, migrations et environnement local.
3. Verifier les workflows critiques :
   - login / refresh / logout
   - creation compte module
   - notifications
   - mes taches
4. Enrichir le seed pour achats, articles et ventes afin de tester l'application reellement.
5. Documenter officiellement les ports locaux backend/frontend et le CORS attendu.

### 18.2 Moyen terme

1. Finaliser les modules placeholder :
   - factures achat
   - avoirs achat
   - comptabilite
2. Finaliser la chaine documentaire PDF/exports.
3. Stabiliser les imports et leurs formats de reference.
4. Nettoyer les scenes legacy non connectees au coeur ERP.

### 18.3 Long terme

1. Etendre la comptabilite complete.
2. Ajouter production / qualite / reporting avance.
3. Structurer eventuellement un vrai mode multi-entite ou multi-depot.
4. Industrialiser les tests e2e sur flux metier critiques.

---

## 19. Prochaines Etapes

1. Utiliser ce document comme base de cartographie technique.
2. Valider l'etat reel de la base PostgreSQL par rapport au schema et aux migrations.
3. Prioriser les correctifs de coherence avant d'ajouter de nouvelles fonctionnalites.
4. Completer les jeux de test et les specifications fonctionnelles par module.

---

## 20. Resume Executif

- Le projet dispose d'un **socle ERP solide** sur NestJS/Prisma/React.
- Les modules les plus aboutis dans le code sont : **authentification, utilisateurs, RH, stock, articles, achats, ventes, parametres**.
- La **securite role/permission** est bien structuree des deux cotes.
- La **base Prisma est riche**, mais l'historique des migrations doit etre fiabilise avant toute suite.
- Le frontend contient encore des **restes du template initial** a distinguer du coeur ERP actif.
- Les modules **achats factures**, **avoirs achat**, **comptabilite** et certains exports restent partiels ou placeholder.

