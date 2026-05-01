# UX Import / Export SlamaERP

## Perimetre de cette premiere passe

- Migration des listes restantes critiques vers `ERPDataTable`
- Standardisation des exports CSV via `erpExport.js`
- Ajout d'une impression PDF navigateur plus riche via `businessPrint.js`
- Ajout des exports PDF metier sur les ecrans detail achat, article, fournisseur et employe
- Mise en place d'un `Action Center` exportable

## Tables migrees vers ERPDataTable

- `/rh/absences`
- `/stock/matieres`
- `/stock/psf`
- `/stock/pf`
- `/articles/familles`

## Comportement export liste

- CSV: export des lignes visibles avec les colonnes configurees par page
- PDF: ouverture d'une fenetre d'impression navigateur avec meta des filtres et tableau propre
- Les filtres actifs sont injectes dans `meta` quand ils existent

## Comportement export document / fiche

Les impressions metier utilisent `openBusinessPrintDocument` pour generer:

- en-tete SlamaERP
- blocs d'information
- tableau de lignes ou resume
- bloc totaux si necessaire
- zone signature / cachet
- notes de bas de page

## Limites connues

- Les PDF sont des impressions navigateur, pas des PDF binaires generes cote client
- Les preferences utilisateur sont stockees localement tant que le backend n'expose pas encore leur persistance

## Deuxieme passe backend

### Imports reels branches

- `/stock/import-catalogue` appelle maintenant:
  - `POST /api/stock/import-catalogue/preview`
  - `POST /api/stock/import-catalogue/confirm`
- `/articles/import` appelle maintenant:
  - `POST /api/articles/import/preview`
  - `POST /api/articles/import/confirm`
- `/achats/fournisseurs/import` appelle maintenant:
  - `POST /api/achats/fournisseurs/import/preview`
  - `POST /api/achats/fournisseurs/import/confirm`

### Formats CSV attendus

- Stock catalogue:
  - `codePsf`
  - `codePf`
  - `designation`
  - `prix` optionnel
- Articles:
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
- Fournisseurs:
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

### UX des imports

- meme parcours pour les trois ecrans:
  - choix du fichier
  - preview backend
  - erreurs par ligne
  - confirmation import
  - rapport final
  - export CSV du rapport d'erreurs
