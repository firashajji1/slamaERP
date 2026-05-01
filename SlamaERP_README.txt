SlamaERP

SlamaERP est une application ERP web modulaire destinée à centraliser la gestion d’une entreprise :
administration, utilisateurs, ressources humaines, stock, articles, achats, ventes, paramètres ERP,
notifications, tâches et rapports.

Stack technique :
- Backend : NestJS, Prisma, PostgreSQL
- Frontend : React, Material UI, Redux Toolkit / RTK Query
- Authentification : JWT + cookies httpOnly
- Gestion des accès : rôles globaux, rôles modules et permissions

============================================================
1. OBJECTIF DU PROJET
============================================================

SlamaERP vise à fournir une plateforme centralisée pour gérer les principaux processus d’une entreprise :

- gestion des utilisateurs ;
- gestion des rôles et permissions ;
- gestion des employés ;
- ressources humaines ;
- stock matières premières / PSF / PF ;
- catalogue articles ;
- achats ;
- ventes ;
- paramètres ERP ;
- notifications ;
- tâches ;
- rapports.

Chaque responsable métier accède uniquement aux modules qui le concernent.

Exemples :
- Responsable RH : accès au module RH.
- Responsable Stock : accès au module Stock.
- Responsable Achats : accès au module Achats.
- Responsable Ventes : accès au module Ventes.
- Super Admin : accès total à la plateforme.

============================================================
2. ARCHITECTURE GÉNÉRALE
============================================================

Le projet contient deux applications principales :

pfe/
├── slamaERP-feature-binome/
│   └── applications/
│       └── api/                  Backend NestJS + Prisma
│
└── fullstack-admin-master/
    └── client/                   Frontend React + MUI

Backend principal :
slamaERP-feature-binome/applications/api

Frontend principal :
fullstack-admin-master/client

============================================================
3. STRUCTURE BACKEND
============================================================

applications/api/
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
│
├── src/
│   ├── app.module.ts
│   ├── main.ts
│   ├── commun/
│   │   ├── prisma/
│   │   ├── securite/
│   │   ├── filtres/
│   │   └── interceptors/
│   │
│   └── modules/
│       ├── authentification/
│       ├── utilisateurs/
│       ├── mon_profil/
│       ├── rh/
│       ├── stock/
│       ├── articles/
│       ├── achats/
│       ├── ventes/
│       ├── parametres/
│       ├── notifications/
│       ├── mes_taches/
│       ├── recherche/
│       └── journal_audit/
│
├── package.json
└── .env

Le backend gère :
- authentification ;
- sécurité ;
- permissions ;
- règles métier ;
- validation DTO ;
- accès Prisma ;
- transactions ;
- notifications ;
- calculs métiers ;
- imports / exports ;
- communication avec PostgreSQL.

============================================================
4. STRUCTURE FRONTEND
============================================================

client/
├── src/
│   ├── App.js
│   ├── navigation.js
│   ├── security.js
│   ├── theme.js
│   │
│   ├── state/
│   │   ├── api.js
│   │   └── index.js
│   │
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── Sidebar.jsx
│   │   ├── ERPDataTable.jsx
│   │   ├── NotificationCenter.jsx
│   │   ├── GlobalSearchPanel.jsx
│   │   ├── ModuleNavigation.jsx
│   │   └── PageCard.jsx
│   │
│   └── scenes/
│       ├── login/
│       ├── dashboard/
│       ├── profil/
│       ├── changer-mot-de-passe/
│       ├── admin-it/
│       ├── rh/
│       ├── stock/
│       ├── articles/
│       ├── achats/
│       ├── ventes/
│       ├── parametres/
│       ├── mes-taches/
│       ├── action-center/
│       └── rapports/
│
├── package.json
└── .env

Le frontend gère :
- interface utilisateur ;
- navigation ;
- routes protégées ;
- sidebar ;
- navbar ;
- tableaux ;
- formulaires ;
- notifications ;
- appels API avec RTK Query ;
- affichage selon rôles et permissions.

============================================================
5. MODULES PRINCIPAUX
============================================================

5.1 Authentification

Endpoints :
- POST /api/authentification/connexion
- POST /api/authentification/deconnexion
- POST /api/authentification/rafraichir
- GET  /api/authentification/profil

Fonctions :
- connexion ;
- déconnexion ;
- récupération profil ;
- refresh token ;
- changement obligatoire mot de passe ;
- protection des routes.

------------------------------------------------------------

5.2 Administration / Admin IT

Routes :
- /admin-it
- /admin-it/creation-compte-module
- /utilisateurs
- /employes
- /modules-metiers
- /admin-it/journal-audit

Fonctions :
- gestion utilisateurs ;
- gestion employés ;
- gestion modules métiers ;
- gestion rôles et permissions ;
- création comptes responsables modules ;
- journal audit.

------------------------------------------------------------

5.3 Ressources Humaines

Routes :
- /rh
- /rh/absences
- /profil

Fonctions :
- dashboard RH ;
- employés ;
- absences ;
- congés maladie ;
- profil RH ;
- validation/refus absences.

------------------------------------------------------------

5.4 Mon Profil

Endpoints :
- GET    /api/mon-profil
- PATCH  /api/mon-profil
- POST   /api/mon-profil/photo
- DELETE /api/mon-profil/photo

Fonctions :
- consultation profil ;
- modification informations personnelles ;
- photo de profil ;
- suppression photo ;
- avatar navbar ;
- fallback initiales.

------------------------------------------------------------

5.5 Stock

Routes :
- /stock
- /stock/matieres
- /stock/psf
- /stock/pf
- /stock/mouvements
- /stock/transformations
- /stock/recettes
- /stock/import-catalogue

Fonctions :
- matières premières ;
- PSF ;
- PF ;
- mouvements ;
- transformations ;
- recettes ;
- import catalogue.

Endpoints principaux :
- GET  /api/stock/matieres
- POST /api/stock/matieres
- PATCH /api/stock/matieres/:code
- GET  /api/stock/psf
- POST /api/stock/psf
- PATCH /api/stock/psf/:code
- GET  /api/stock/pf
- POST /api/stock/pf
- PATCH /api/stock/pf/:code
- POST /api/stock/entree
- POST /api/stock/sortie
- GET  /api/stock/mouvements
- POST /api/stock/transformation/psf
- POST /api/stock/transformation/pf

Exemple :
PSF : B0005505
PF  : B0005505-4216

Un PSF peut être lié à plusieurs PF.

------------------------------------------------------------

5.6 Articles

Routes :
- /articles
- /articles/familles
- /articles/familles/nouveau
- /articles/nouveau
- /articles/import
- /articles/:codeArticle

Fonctions :
- familles d’articles ;
- articles ;
- prix achat ;
- prix vente ;
- TVA ;
- marge ;
- liaison article avec stock.

Sources stock possibles :
- MATIERE
- PSF
- PF
- SERVICE

------------------------------------------------------------

5.7 Achats

Routes :
- /achats
- /achats/fournisseurs
- /achats/fournisseurs/import
- /achats/commandes
- /achats/receptions
- /achats/planification
- /achats/factures
- /achats/avoirs

Workflow cible :
Fournisseur
→ Bon de commande achat
→ Bon de réception
→ Facture fournisseur
→ Paiement fournisseur

------------------------------------------------------------

5.8 Ventes

Routes :
- /ventes
- /ventes/clients
- /ventes/clients/nouveau
- /ventes/clients/:codeClient
- /ventes/devis
- /ventes/devis/nouveau
- /ventes/devis/:numero
- /ventes/commandes
- /ventes/commandes/nouveau
- /ventes/commandes/:numero
- /ventes/livraisons
- /ventes/livraisons/nouveau
- /ventes/livraisons/:numero
- /ventes/factures
- /ventes/factures/nouveau
- /ventes/factures/:numero
- /ventes/avoirs
- /ventes/encaissements

Workflow cible :
Client
→ Devis
→ Commande client
→ Bon de livraison
→ Facture
→ Encaissement

------------------------------------------------------------

5.9 Paramètres ERP

Route :
- /parametres

Endpoints :
- GET   /api/parametres/entreprise
- PATCH /api/parametres/entreprise
- GET   /api/parametres/numerotation
- PATCH /api/parametres/numerotation

Fonctions :
- informations société ;
- logo ;
- numérotation documents ;
- TVA ;
- modes paiement ;
- banques ;
- conditions paiement.

------------------------------------------------------------

5.10 Notifications

Endpoints :
- GET   /api/notifications
- PATCH /api/notifications/:id/lire
- PATCH /api/notifications/tout-lire

Ciblage possible :
- utilisateur précis ;
- rôle global ;
- module métier ;
- tous les employés.

Exemples :
- stock sous seuil ;
- rupture stock ;
- commande achat à réceptionner ;
- absence à valider ;
- nouveau compte créé ;
- notification globale.

------------------------------------------------------------

5.11 Mes tâches

Route :
- /mes-taches

Exemples :
- absence à valider ;
- stock sous seuil ;
- commande achat à réceptionner ;
- facture à traiter ;
- profil employé incomplet.

------------------------------------------------------------

5.12 Recherche globale

Endpoint :
- GET /api/recherche?q=

Recherche possible :
- articles ;
- stock ;
- fournisseurs ;
- clients ;
- employés ;
- commandes ;
- factures.

============================================================
6. RÔLES ET PERMISSIONS
============================================================

Rôles globaux :
- SUPER_ADMIN
- ADMIN_IT

Rôles modules :
- RESPONSABLE_RH
- RESPONSABLE_STOCK
- RESPONSABLE_ARTICLES
- RESPONSABLE_ACHATS
- RESPONSABLE_VENTES

Règles générales :

SUPER_ADMIN :
- voit tous les modules ;
- peut tout administrer.

ADMIN_IT :
- gère les comptes et les accès ;
- ne doit pas forcément voir le contenu métier sensible.

RESPONSABLE_RH :
- voit RH, Profil, Mes tâches.

RESPONSABLE_STOCK :
- voit Stock, Profil, Mes tâches.

RESPONSABLE_ACHATS :
- voit Achats, Profil, Mes tâches.

RESPONSABLE_VENTES :
- voit Ventes, Profil, Mes tâches.

============================================================
7. BASE DE DONNÉES
============================================================

Fichier principal :
slamaERP-feature-binome/applications/api/prisma/schema.prisma

Modèles principaux :

Sécurité / Administration :
- Entreprise
- Departement
- Utilisateur
- Employe
- ModuleMetier
- RoleGlobal
- RoleModule
- Permission
- RoleModulePermission
- AffectationModule
- AffectationRoleGlobal
- Notification
- NotificationLecture
- JournalAudit

Stock :
- MatierePremiere
- ProduitSemiFini
- ProduitFini
- ImportCatalogueStock
- MouvementStock
- RecettePsf
- RecettePf
- TransformationStock

Articles :
- FamilleArticle
- Article

Achats :
- Fournisseur
- BonCommandeAchat
- LigneCommandeAchat
- BonReceptionAchat
- LigneBonReceptionAchat
- FactureAchat
- AvoirAchat

Ventes :
- Client
- DevisVente
- LigneDevisVente
- CommandeVente
- LigneCommandeVente
- BonLivraisonVente
- LigneBonLivraisonVente
- FactureVente
- LigneFactureVente
- AvoirVente
- LigneAvoirVente
- EncaissementClient

Paramètres :
- ParametreEntreprise
- RegleNumerotation
- ModePaiement
- Banque
- ConditionPaiement

============================================================
8. RELATIONS IMPORTANTES
============================================================

Utilisateur / Employé :
- Utilisateur → Employe
- Utilisateur → AffectationModule
- Utilisateur → AffectationRoleGlobal
- Utilisateur → NotificationLecture

Modules / Permissions :
- ModuleMetier → RoleModule
- RoleModule → Permission
- Utilisateur → AffectationModule → RoleModule

Stock :
- ProduitSemiFini → ProduitFini
- ProduitSemiFini → RecettePsf
- ProduitFini → RecettePf
- MatierePremiere → RecettePsf
- MouvementStock → Matiere/PSF/PF
- TransformationStock → PSF/PF

Articles :
- FamilleArticle → Article
- Article → Source stock
- Article → Lignes achats
- Article → Lignes ventes

Achats :
- Fournisseur → BonCommandeAchat
- BonCommandeAchat → LigneCommandeAchat
- BonCommandeAchat → BonReceptionAchat
- BonReceptionAchat → LigneBonReceptionAchat

Ventes :
- Client → DevisVente
- Client → CommandeVente
- Client → BonLivraisonVente
- Client → FactureVente
- Client → EncaissementClient

============================================================
9. INSTALLATION BACKEND
============================================================

Aller dans le backend :

cd C:\Users\chame\OneDrive\Desktop\pfe\slamaERP-feature-binome\applications\api

Installer les dépendances :

npm install

ou :

pnpm install

Configurer .env :

DATABASE_URL="postgresql://slamaerp:slamaerp@localhost:5433/slamaerp?schema=public"
JWT_ACCESS_SECRET="change-this-access-secret"
JWT_REFRESH_SECRET="change-this-refresh-secret"
ACCESS_TOKEN_EXPIRES_IN="15m"
REFRESH_TOKEN_EXPIRES_IN="7d"
COOKIE_SECURE=false
COOKIE_SAME_SITE=lax

Démarrer PostgreSQL :

cd C:\Users\chame\OneDrive\Desktop\pfe\slamaERP-feature-binome
docker compose up -d postgres

Vérifier Docker :

docker compose ps

Valider Prisma :

cd applications/api
npx prisma validate

Générer Prisma :

npx prisma generate

Appliquer migrations :

npx prisma migrate dev

Si les migrations historiques sont bloquées en local :

npx prisma db push

Lancer seed :

npm run prisma:seed

Lancer backend :

npm run start:dev

API :
http://localhost:3000/api

============================================================
10. INSTALLATION FRONTEND
============================================================

Aller dans le frontend :

cd C:\Users\chame\OneDrive\Desktop\pfe\fullstack-admin-master\client

Installer :

npm install

Configurer .env :

REACT_APP_API_URL=http://localhost:3000/api
PORT=3001

Démarrer frontend :

npm start

Frontend :
http://localhost:3001

============================================================
11. COMMANDES UTILES
============================================================

Backend :

npx prisma validate
npx prisma generate
npx prisma migrate dev
npm run prisma:seed
npm run build
npm run start:dev

Prisma Studio :

cd C:\Users\chame\OneDrive\Desktop\pfe\slamaERP-feature-binome\applications\api
npx prisma studio

Adresse :
http://localhost:5555

Si le port est occupé :

npx prisma studio --port 5556

Frontend :

npm run build
npm start

============================================================
12. COMPTES DE TEST
============================================================

SUPER ADMIN
Email : superadmin@slamaerp.local
Mot de passe : SlamaERP@2026

ADMIN IT
Email : adminit@slamaerp.local
Mot de passe : SlamaERP@2026

RESPONSABLE RH
Email : rh@slamaerp.local
Mot de passe : SlamaERP@2026

RESPONSABLE STOCK
Email : stock@slamaerp.local
Mot de passe : SlamaERP@2026

RESPONSABLE ACHATS
Email : achats@slamaerp.local
Mot de passe : SlamaERP@2026

RESPONSABLE VENTES
Email : ventes@slamaerp.local
Mot de passe : SlamaERP@2026

RESPONSABLE ARTICLES
Email : articles@slamaerp.local
Mot de passe : SlamaERP@2026

============================================================
13. SCÉNARIOS DE TEST
============================================================

13.1 Test connexion Super Admin

1. Ouvrir http://localhost:3001
2. Se connecter avec superadmin@slamaerp.local
3. Vérifier dashboard
4. Vérifier sidebar
5. Vérifier modules visibles

13.2 Test création responsable module

1. Se connecter en Super Admin
2. Aller sur /admin-it/creation-compte-module
3. Créer un responsable Stock, Achats ou Ventes
4. Se déconnecter
5. Se connecter avec le compte créé
6. Changer le mot de passe si demandé
7. Vérifier les modules visibles

13.3 Test Stock

1. Aller sur /stock
2. Créer une matière première
3. Créer un PSF
4. Créer un PF
5. Faire une entrée stock
6. Faire une sortie stock
7. Vérifier /stock/mouvements

13.4 Test Articles

1. Aller sur /articles/familles
2. Créer une famille
3. Aller sur /articles/nouveau
4. Créer un article lié à un PF
5. Créer un article service
6. Vérifier prix HT, TVA, TTC et marge

13.5 Test Achats

1. Aller sur /achats/fournisseurs
2. Créer un fournisseur
3. Aller sur /achats/commandes
4. Créer une commande achat
5. Ajouter des lignes
6. Valider la commande
7. Créer une réception
8. Vérifier impact stock

13.6 Test Ventes

1. Aller sur /ventes/clients
2. Créer un client
3. Aller sur /ventes/devis
4. Créer un devis
5. Créer une commande vente
6. Créer une livraison
7. Créer une facture
8. Créer un encaissement

13.7 Test Notifications

1. Se connecter en Super Admin
2. Vérifier cloche notification
3. Se connecter en Responsable Stock
4. Vérifier notifications STOCK
5. Se connecter en Responsable Achats
6. Vérifier notifications ACHATS
7. Marquer une notification comme lue
8. Vérifier compteur

13.8 Test Profil

1. Aller sur /profil
2. Modifier informations personnelles
3. Ajouter photo de profil
4. Vérifier avatar navbar
5. Supprimer photo
6. Vérifier retour initiales

============================================================
14. ÉTAT ACTUEL DU PROJET
============================================================

Le projet contient un socle fonctionnel large :

- Authentification ;
- Admin IT ;
- RH ;
- Stock ;
- Articles ;
- Achats ;
- Ventes ;
- Paramètres ERP ;
- Notifications ;
- Mes tâches ;
- Recherche globale ;
- Profil utilisateur.

Points à stabiliser :

- migrations Prisma ;
- synchronisation schema.prisma / PostgreSQL ;
- cohérence multi-entreprise ;
- numérotation centralisée ;
- sécurité JWT/cookies ;
- tests backend ;
- découpage des gros services ;
- clarification modules partiels.

============================================================
15. POINTS FORTS
============================================================

- Architecture modulaire ;
- backend NestJS structuré ;
- Prisma riche ;
- frontend React protégé par rôles ;
- rôles globaux et rôles modules ;
- permissions métier ;
- gestion avancée du stock ;
- cycle achat ;
- cycle vente ;
- notifications ;
- journal d’audit ;
- changement obligatoire du mot de passe ;
- profil self-service ;
- photo de profil ;
- paramètres ERP.

============================================================
16. POINTS À AMÉLIORER
============================================================

Priorité critique :
1. Réparer les migrations Prisma.
2. Stabiliser la base de données.
3. Corriger les risques multi-entreprise.
4. Centraliser la numérotation documents.
5. Durcir les secrets JWT et cookies.

Priorité importante :
1. Découper les gros services backend.
2. Découper client/src/state/api.js.
3. Ajouter tests d’intégration.
4. Corriger les messages d’erreur utilisateur.
5. Stabiliser création compte module.

Priorité UX :
1. Clarifier les modules partiels.
2. Ne pas afficher de faux modules complets.
3. Améliorer les formulaires.
4. Améliorer les tables.
5. Améliorer login/profil.

Priorité long terme :
1. Comptabilité complète.
2. Production.
3. Qualité.
4. Multi-dépôt.
5. Reporting avancé.

============================================================
17. DOCUMENTATION RECOMMANDÉE
============================================================

Créer progressivement :

docs/ARCHITECTURE.md
docs/DATABASE.md
docs/API.md
docs/FRONTEND.md
docs/ROLES_PERMISSIONS.md
docs/TESTS_MANUELS_SLAMAERP.md
docs/CRITIQUE_ET_AMELIORATIONS_SLAMAERP.md
docs/CONVENTIONS_TECHNIQUES.md
docs/MODE_ENTREPRISE_SLAMAERP.md

============================================================
18. REMARQUES IMPORTANTES
============================================================

Ne pas utiliser sans sauvegarde :

npx prisma migrate reset

Cette commande supprime les données.

En développement local, si les migrations historiques sont bloquées :

npx prisma db push

peut synchroniser rapidement la base avec schema.prisma.

Mais ce n’est pas une vraie stratégie de migration production.

Ports utilisés :
- Backend : http://localhost:3000/api
- Frontend : http://localhost:3001
- Prisma Studio : http://localhost:5555
- PostgreSQL : localhost:5433

============================================================
19. LICENCE
============================================================

Projet développé dans un contexte pédagogique / PFE.

============================================================
20. AUTEUR
============================================================

Projet SlamaERP
Développement fullstack ERP
Backend NestJS / Prisma
Frontend React / MUI
