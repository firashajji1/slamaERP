# ERP Advanced Features

## Implementations reelles dans cette passe

- `ERPDataTable` uniformise sur les listes RH/Stock/Articles restantes
- `Action Center` avec filtres module/priorite/statut, action traiter, action ignorer locale, export CSV/PDF
- Exports PDF metier:
  - bon de commande achat
  - bon de reception achat
  - fiche article
  - fiche fournisseur
  - fiche employe
- Profil utilisateur enrichi:
  - photo locale frontend
  - preferences interface locales
  - favoris configurables
- Raccourci `Ctrl+K` pour la recherche globale
- Routes preparatoires:
  - `/calendrier`
  - `/rapports`

## Placeholders propres

- calendrier ERP sans faux evenements
- rapports consolides sans faux agrégats
- imports avec erreurs detaillees en attente d'API
- factures a echeance en attente du flux facture achat

## Briques partagees ajoutees

- `src/components/businessPrint.js`
- `src/utils/userPreferences.js`
- `src/components/ImportWorkflow.jsx`

## Risques residuels

- Les preferences ne pilotent pas encore toutes les grilles historiques
- La page d'accueil preferee est stockee mais pas encore appliquee comme redirection par defaut pour ne pas casser la navigation par role
- Les fiches stock avancees dediees restent a pousser plus loin si une navigation detaillee par route est souhaitee

## Deuxieme passe backend metier

### Endpoints branches cote frontend

- Notifications API reelles avec compteur non lu
- Recherche globale backend via `GET /api/recherche?q=`
- Mes taches via `GET /api/mes-taches`
- Parametres ERP via `/api/parametres/*`
- Imports reels preview/confirm pour stock, articles et fournisseurs

### Nouvelles routes frontend

- `/mes-taches`
- `/parametres`

### Limites restantes

- La page Parametres gere le referentiel paiement en edition JSON structuree pour cette passe
- Les imports ne stockent pas encore un historique de preview distinct, seulement les executions confirmees
- La recherche globale reste volontairement limitee en volume pour garder de bonnes performances
