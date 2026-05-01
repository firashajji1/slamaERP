# slamaERP - consignes projet

## Contexte
Construire un ERP web moderne, modulaire, sécurisé et extensible pour une entreprise.
Le projet s'appelle slamaERP.

## Stack imposée
- Frontend : React + TypeScript + Vite
- Backend : NestJS + TypeScript
- Base de données : PostgreSQL
- ORM : Prisma
- Service IA : Python + FastAPI
- Monorepo : pnpm workspaces

## Contraintes d’architecture
- Architecture professionnelle, modulaire et maintenable
- Pas de microservices pour le backend principal : monolithe modulaire NestJS
- Tous les noms métiers, modules, tables et colonnes doivent être en français
- Pas d’identifiants auto-incrémentés exposés
- Utiliser des UUID
- Les codes métiers humains doivent exister en plus des UUID
- CRUD complet sur le socle
- Gestion des rôles globaux et des rôles par module
- Journal d’audit obligatoire
- Validation forte des données
- Code propre, typé, testé et documenté

## Rôles à gérer
- super_admin
- admin_it
- responsable_module
- employe_module

## Règles métier du socle
- un admin IT crée les comptes
- un utilisateur peut être affecté à un ou plusieurs modules
- un utilisateur a un rôle global éventuel et/ou un rôle de module
- le super admin voit tout
- l’admin IT gère les accès, comptes, sessions, activité
- le responsable de module gère son module
- l’employé de module exécute les opérations du module

## Exigences backend
- NestJS modulaire
- Prisma
- Swagger
- DTOs
- Validation
- Authentification JWT avec refresh token
- Cookies HttpOnly si possible
- Guards d’autorisation
- Intercepteurs / filtres d’erreurs
- Logs structurés
- Seed initial
- CRUD complet du socle

## Exigences frontend
- React + TypeScript + Vite
- React Router
- Tailwind CSS
- shadcn/ui
- TanStack Query
- React Hook Form
- Zod
- architecture par fonctionnalités
- tableaux CRUD professionnels
- dashboard propre
- formulaires validés
- pages protégées par rôle

## Design UI
- style ERP moderne
- sidebar + topbar
- dashboard
- tableaux avec recherche, filtre, pagination
- modales propres
- composants réutilisables
- responsive desktop-first
- thème clair élégant

## Service IA
- FastAPI
- endpoint santé
- endpoint prédiction exemple
- structure prête à accueillir des modèles par module
- intégration via le backend NestJS

## Base de données
- tables en français
- colonnes en français
- UUID comme clés
- colonnes d’audit
- suppression logique quand pertinent
- contraintes d’unicité
- clés étrangères explicites

## Livrables attendus
1. structure monorepo complète
2. docker-compose PostgreSQL + pgAdmin + services
3. frontend opérationnel
4. backend opérationnel
5. Prisma schema initial
6. seed initial
7. pages CRUD du socle
8. README détaillé en français
9. fichiers .env.example
10. scripts de démarrage

## Interdictions
- ne pas utiliser de noms anglais pour les entités métier principales
- ne pas utiliser de id auto-incrémenté
- ne pas générer un code “prototype rapide” non structuré
- ne pas laisser des TODO critiques non traités

## Qualité
- coder comme pour un vrai projet professionnel
- nommage cohérent
- dossiers bien organisés
- commentaires utiles seulement quand nécessaires
- tests minimum sur le socle critique