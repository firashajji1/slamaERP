-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "StatutModule" AS ENUM ('BROUILLON', 'ACTIF', 'INACTIF', 'ARCHIVE');

-- CreateEnum
CREATE TYPE "EtatNotification" AS ENUM ('NON_LU', 'LU');

-- CreateEnum
CREATE TYPE "NiveauNotification" AS ENUM ('INFO', 'WARNING', 'ERROR', 'SUCCESS');

-- CreateEnum
CREATE TYPE "ModuleNotification" AS ENUM ('SYSTEME', 'RH', 'STOCK', 'ARTICLES', 'ACHATS', 'VENTES', 'ADMIN_IT', 'PARAMETRES', 'IMPORT');

-- CreateEnum
CREATE TYPE "EtatModeleIa" AS ENUM ('BROUILLON', 'ACTIF', 'INACTIF', 'ARCHIVE');

-- CreateEnum
CREATE TYPE "StatutEmploye" AS ENUM ('ACTIF', 'INACTIF', 'EN_CONGE', 'SUSPENDU', 'SORTI');

-- CreateEnum
CREATE TYPE "TypeAbsence" AS ENUM ('ABSENCE_SIMPLE', 'CONGE_MALADIE');

-- CreateEnum
CREATE TYPE "StatutAbsence" AS ENUM ('EN_ATTENTE', 'VALIDEE', 'REFUSEE');

-- CreateEnum
CREATE TYPE "UniteStock" AS ENUM ('KG', 'G', 'L', 'PIECE');

-- CreateEnum
CREATE TYPE "TypeElementStock" AS ENUM ('MATIERE_PREMIERE', 'PSF', 'PF');

-- CreateEnum
CREATE TYPE "TypeMouvementStock" AS ENUM ('ENTREE', 'SORTIE', 'AJUSTEMENT', 'TRANSFORMATION_ENTREE', 'TRANSFORMATION_SORTIE');

-- CreateEnum
CREATE TYPE "TypeTransformationStock" AS ENUM ('MATIERES_VERS_PSF', 'PSF_VERS_PF');

-- CreateEnum
CREATE TYPE "TypeArticle" AS ENUM ('MATIERE_PREMIERE', 'PSF', 'PF', 'SERVICE', 'AUTRE');

-- CreateEnum
CREATE TYPE "TypeStockSource" AS ENUM ('MATIERE_PREMIERE', 'PSF', 'PF');

-- CreateEnum
CREATE TYPE "TauxTvaArticle" AS ENUM ('TVA_0', 'TVA_7', 'TVA_12', 'TVA_19');

-- CreateEnum
CREATE TYPE "StatutBonCommandeAchat" AS ENUM ('BROUILLON', 'VALIDEE', 'PARTIELLEMENT_RECEPTIONNEE', 'RECEPTIONNEE', 'ANNULEE');

-- CreateEnum
CREATE TYPE "StatutBonReceptionAchat" AS ENUM ('BROUILLON', 'VALIDEE', 'ANNULEE');

-- CreateEnum
CREATE TYPE "StatutDevisVente" AS ENUM ('BROUILLON', 'ENVOYE', 'ACCEPTE', 'REFUSE', 'ANNULE', 'TRANSFORME');

-- CreateEnum
CREATE TYPE "StatutCommandeVente" AS ENUM ('BROUILLON', 'VALIDEE', 'PARTIELLEMENT_LIVREE', 'LIVREE', 'FACTUREE', 'ANNULEE');

-- CreateEnum
CREATE TYPE "StatutBonLivraisonVente" AS ENUM ('BROUILLON', 'VALIDEE', 'ANNULEE');

-- CreateEnum
CREATE TYPE "StatutFactureVente" AS ENUM ('BROUILLON', 'VALIDEE', 'PAYEE', 'PARTIELLEMENT_PAYEE', 'ANNULEE');

-- CreateEnum
CREATE TYPE "StatutAvoirVente" AS ENUM ('BROUILLON', 'VALIDEE', 'ANNULEE');

-- CreateEnum
CREATE TYPE "ModeEncaissementClient" AS ENUM ('ESPECE', 'CHEQUE', 'TRAITE', 'VIREMENT', 'CARTE', 'AUTRE');

-- CreateEnum
CREATE TYPE "TypeImportExecution" AS ENUM ('STOCK_CATALOGUE', 'ARTICLES', 'FOURNISSEURS');

-- CreateEnum
CREATE TYPE "StatutImportExecution" AS ENUM ('SUCCES', 'PARTIEL', 'ECHEC');

-- CreateTable
CREATE TABLE "entreprise" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "adresse" TEXT,
    "telephone" TEXT,
    "email" TEXT,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,
    "supprime_le" TIMESTAMP(3),

    CONSTRAINT "entreprise_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "departement" (
    "id" UUID NOT NULL,
    "entreprise_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "description" TEXT,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,
    "supprime_le" TIMESTAMP(3),

    CONSTRAINT "departement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "utilisateur" (
    "id" UUID NOT NULL,
    "entreprise_id" UUID NOT NULL,
    "code_utilisateur" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "nom_utilisateur" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "photo_profil_url" TEXT,
    "mot_de_passe_hash" TEXT NOT NULL,
    "changement_mot_de_passe_obligatoire" BOOLEAN NOT NULL DEFAULT false,
    "telephone" TEXT,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "verrouille" BOOLEAN NOT NULL DEFAULT false,
    "dernier_acces_le" TIMESTAMP(3),
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,
    "supprime_le" TIMESTAMP(3),

    CONSTRAINT "utilisateur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session_connexion" (
    "id" UUID NOT NULL,
    "utilisateur_id" UUID NOT NULL,
    "jeton_refresh_hash" TEXT NOT NULL,
    "adresse_ip" TEXT,
    "agent_utilisateur" TEXT,
    "expire_le" TIMESTAMP(3) NOT NULL,
    "revoquee_le" TIMESTAMP(3),
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "session_connexion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employe" (
    "id" UUID NOT NULL,
    "entreprise_id" UUID NOT NULL,
    "utilisateur_id" UUID,
    "departement_id" UUID,
    "code" TEXT NOT NULL,
    "matricule" TEXT NOT NULL,
    "email_professionnel" TEXT,
    "telephone" TEXT,
    "prenom" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "poste" TEXT NOT NULL,
    "statut_employe" "StatutEmploye" NOT NULL DEFAULT 'ACTIF',
    "date_embauche" DATE,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,
    "supprime_le" TIMESTAMP(3),

    CONSTRAINT "employe_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "absence" (
    "id" UUID NOT NULL,
    "entreprise_id" UUID NOT NULL,
    "employe_id" UUID NOT NULL,
    "type_absence" "TypeAbsence" NOT NULL,
    "statut" "StatutAbsence" NOT NULL DEFAULT 'EN_ATTENTE',
    "est_conge_maladie" BOOLEAN NOT NULL DEFAULT false,
    "date_debut" DATE NOT NULL,
    "date_fin" DATE NOT NULL,
    "motif" TEXT NOT NULL,
    "commentaire" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,
    "supprime_le" TIMESTAMP(3),

    CONSTRAINT "absence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "role_global" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "description" TEXT,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "role_global_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permission" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "module_cible" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "description" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "permission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "role_global_permission" (
    "id" UUID NOT NULL,
    "role_global_id" UUID NOT NULL,
    "permission_id" UUID NOT NULL,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "role_global_permission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "affectation_role_global" (
    "id" UUID NOT NULL,
    "utilisateur_id" UUID NOT NULL,
    "role_global_id" UUID NOT NULL,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "affectation_role_global_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "module_metier" (
    "id" UUID NOT NULL,
    "entreprise_id" UUID NOT NULL,
    "code_module" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "description" TEXT,
    "statut" "StatutModule" NOT NULL DEFAULT 'ACTIF',
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,
    "supprime_le" TIMESTAMP(3),

    CONSTRAINT "module_metier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "role_module" (
    "id" UUID NOT NULL,
    "module_metier_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "description" TEXT,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "role_module_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "role_module_permission" (
    "id" UUID NOT NULL,
    "role_module_id" UUID NOT NULL,
    "permission_id" UUID NOT NULL,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "role_module_permission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "affectation_module" (
    "id" UUID NOT NULL,
    "utilisateur_id" UUID NOT NULL,
    "module_metier_id" UUID NOT NULL,
    "role_module_id" UUID,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "affectation_module_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journal_audit" (
    "id" UUID NOT NULL,
    "utilisateur_id" UUID,
    "action" TEXT NOT NULL,
    "ressource" TEXT NOT NULL,
    "ressource_id" TEXT,
    "details" JSONB,
    "adresse_ip" TEXT,
    "agent_utilisateur" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "journal_audit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification" (
    "id" UUID NOT NULL,
    "entreprise_id" UUID NOT NULL,
    "utilisateur_id" UUID NOT NULL,
    "titre" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "module" "ModuleNotification" NOT NULL DEFAULT 'SYSTEME',
    "type" TEXT NOT NULL DEFAULT 'GENERALE',
    "niveau" "NiveauNotification" NOT NULL DEFAULT 'INFO',
    "lien_cible" TEXT,
    "donnees_json" JSONB,
    "etat" "EtatNotification" NOT NULL DEFAULT 'NON_LU',
    "lu_le" TIMESTAMP(3),
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "parametre_entreprise" (
    "id" UUID NOT NULL,
    "entreprise_id" UUID NOT NULL,
    "nom_commercial" TEXT NOT NULL,
    "logo_url" TEXT,
    "adresse" TEXT,
    "matricule_fiscal" TEXT,
    "telephone" TEXT,
    "email" TEXT,
    "devise" TEXT NOT NULL DEFAULT 'TND',
    "tva_par_defaut" "TauxTvaArticle" NOT NULL DEFAULT 'TVA_19',
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "parametre_entreprise_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "regle_numerotation" (
    "id" UUID NOT NULL,
    "entreprise_id" UUID NOT NULL,
    "code_document" TEXT NOT NULL,
    "prefixe" TEXT NOT NULL,
    "inclure_annee" BOOLEAN NOT NULL DEFAULT true,
    "separateur" TEXT NOT NULL DEFAULT '-',
    "sequence_actuelle" INTEGER NOT NULL DEFAULT 0,
    "longueur_sequence" INTEGER NOT NULL DEFAULT 6,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "regle_numerotation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mode_paiement" (
    "id" UUID NOT NULL,
    "entreprise_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "libelle" TEXT NOT NULL,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mode_paiement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "banque" (
    "id" UUID NOT NULL,
    "entreprise_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "rib" TEXT,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "banque_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "condition_paiement" (
    "id" UUID NOT NULL,
    "entreprise_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "libelle" TEXT NOT NULL,
    "delai_jours" INTEGER NOT NULL DEFAULT 0,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "condition_paiement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "modele_ia" (
    "id" UUID NOT NULL,
    "entreprise_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "etat" "EtatModeleIa" NOT NULL DEFAULT 'ACTIF',
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "modele_ia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "prediction_ia" (
    "id" UUID NOT NULL,
    "entreprise_id" UUID NOT NULL,
    "module_metier_id" UUID NOT NULL,
    "utilisateur_id" UUID NOT NULL,
    "modele_ia_id" UUID,
    "entree" JSONB NOT NULL,
    "sortie" JSONB NOT NULL,
    "score_confiance" DOUBLE PRECISION NOT NULL,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "prediction_ia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "piece_jointe" (
    "id" UUID NOT NULL,
    "utilisateur_id" UUID,
    "code" TEXT NOT NULL,
    "nom_fichier" TEXT NOT NULL,
    "chemin_stockage" TEXT NOT NULL,
    "type_mime" TEXT NOT NULL,
    "taille_octets" INTEGER NOT NULL,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "piece_jointe_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "produit_semi_fini" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "designation" TEXT NOT NULL,
    "prix" DECIMAL(18,3),
    "stock_quantite" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "unite_stock" "UniteStock" NOT NULL DEFAULT 'PIECE',
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "produit_semi_fini_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "produit_fini" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "designation" TEXT NOT NULL,
    "prix" DECIMAL(18,3),
    "stock_quantite" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "unite_stock" "UniteStock" NOT NULL DEFAULT 'PIECE',
    "code_psf" TEXT NOT NULL,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "produit_fini_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "matiere_premiere" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "unite" "UniteStock" NOT NULL,
    "stock_quantite" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "seuil_alerte" DECIMAL(18,3),
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "matiere_premiere_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "import_catalogue_stock" (
    "id" UUID NOT NULL,
    "nom_fichier" TEXT NOT NULL,
    "hash_fichier" TEXT NOT NULL,
    "importe_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "nombre_psf" INTEGER NOT NULL,
    "nombre_pf" INTEGER NOT NULL,
    "erreurs_json" JSONB,

    CONSTRAINT "import_catalogue_stock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "import_execution" (
    "id" UUID NOT NULL,
    "entreprise_id" UUID NOT NULL,
    "utilisateur_id" UUID,
    "type_import" "TypeImportExecution" NOT NULL,
    "nom_fichier" TEXT NOT NULL,
    "hash_fichier" TEXT,
    "total_lignes" INTEGER NOT NULL DEFAULT 0,
    "lignes_valides" INTEGER NOT NULL DEFAULT 0,
    "lignes_importees" INTEGER NOT NULL DEFAULT 0,
    "lignes_ignorees" INTEGER NOT NULL DEFAULT 0,
    "doublons" INTEGER NOT NULL DEFAULT 0,
    "erreurs_json" JSONB,
    "statut_global" "StatutImportExecution" NOT NULL DEFAULT 'SUCCES',
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "import_execution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mouvement_stock" (
    "id" UUID NOT NULL,
    "type_element" "TypeElementStock" NOT NULL,
    "code_element" TEXT NOT NULL,
    "type_mouvement" "TypeMouvementStock" NOT NULL,
    "quantite" DECIMAL(18,3) NOT NULL,
    "unite" "UniteStock" NOT NULL,
    "motif" TEXT,
    "reference" TEXT,
    "utilisateur_id" UUID,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mouvement_stock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recette_psf" (
    "id" UUID NOT NULL,
    "code_psf" TEXT NOT NULL,
    "code_matiere" TEXT NOT NULL,
    "quantite_matiere_par_unite_psf" DECIMAL(18,3) NOT NULL,
    "unite" "UniteStock" NOT NULL,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recette_psf_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recette_pf" (
    "id" UUID NOT NULL,
    "code_pf" TEXT NOT NULL,
    "code_psf" TEXT NOT NULL,
    "quantite_psf_par_unite_pf" DECIMAL(18,3) NOT NULL DEFAULT 1,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recette_pf_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transformation_stock" (
    "id" UUID NOT NULL,
    "type_transformation" "TypeTransformationStock" NOT NULL,
    "code_source" TEXT,
    "code_destination" TEXT NOT NULL,
    "quantite_produite" DECIMAL(18,3) NOT NULL,
    "details_json" JSONB,
    "reference" TEXT,
    "commentaire" TEXT,
    "utilisateur_id" UUID,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "transformation_stock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "famille_article" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "description" TEXT,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "famille_article_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "article" (
    "id" UUID NOT NULL,
    "code_article" TEXT NOT NULL,
    "designation" TEXT NOT NULL,
    "famille_article_code" TEXT,
    "type_article" "TypeArticle" NOT NULL,
    "type_stock_source" "TypeStockSource",
    "code_stock_source" TEXT,
    "prix_achat_ht" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "prix_vente_ht" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "prix_vente_ttc" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "marge_vente" DECIMAL(18,3),
    "taux_tva" "TauxTvaArticle" NOT NULL DEFAULT 'TVA_0',
    "unite" "UniteStock" NOT NULL,
    "seuil_alerte" DECIMAL(18,3),
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "disponible" BOOLEAN NOT NULL DEFAULT true,
    "description" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "article_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "client" (
    "id" UUID NOT NULL,
    "entreprise_id" UUID NOT NULL,
    "code_client" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "nom_entreprise" TEXT,
    "matricule_fiscal" TEXT,
    "telephone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "adresse" TEXT NOT NULL,
    "ville" TEXT NOT NULL,
    "pays" TEXT NOT NULL,
    "plafond_credit" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "solde_courant" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "client_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "devis_vente" (
    "id" UUID NOT NULL,
    "entreprise_id" UUID NOT NULL,
    "numero" TEXT NOT NULL,
    "client_id" UUID NOT NULL,
    "date_document" TIMESTAMP(3) NOT NULL,
    "statut" "StatutDevisVente" NOT NULL DEFAULT 'BROUILLON',
    "total_ht" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "total_tva" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "total_ttc" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "commentaire" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "devis_vente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ligne_devis_vente" (
    "id" UUID NOT NULL,
    "devis_numero" TEXT NOT NULL,
    "article_id" UUID,
    "article_code" TEXT,
    "designation" TEXT NOT NULL,
    "quantite" DECIMAL(18,3) NOT NULL,
    "prix_unitaire_ht" DECIMAL(18,3) NOT NULL,
    "taux_tva" "TauxTvaArticle" NOT NULL,
    "total_ht" DECIMAL(18,3) NOT NULL,
    "total_tva" DECIMAL(18,3) NOT NULL,
    "total_ttc" DECIMAL(18,3) NOT NULL,
    "ordre" INTEGER,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ligne_devis_vente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "commande_vente" (
    "id" UUID NOT NULL,
    "entreprise_id" UUID NOT NULL,
    "numero" TEXT NOT NULL,
    "client_id" UUID NOT NULL,
    "devis_numero" TEXT,
    "date_document" TIMESTAMP(3) NOT NULL,
    "statut" "StatutCommandeVente" NOT NULL DEFAULT 'BROUILLON',
    "total_ht" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "total_tva" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "total_ttc" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "commentaire" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "commande_vente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ligne_commande_vente" (
    "id" UUID NOT NULL,
    "commande_numero" TEXT NOT NULL,
    "article_id" UUID,
    "article_code" TEXT,
    "designation" TEXT NOT NULL,
    "quantite" DECIMAL(18,3) NOT NULL,
    "prix_unitaire_ht" DECIMAL(18,3) NOT NULL,
    "taux_tva" "TauxTvaArticle" NOT NULL,
    "total_ht" DECIMAL(18,3) NOT NULL,
    "total_tva" DECIMAL(18,3) NOT NULL,
    "total_ttc" DECIMAL(18,3) NOT NULL,
    "ordre" INTEGER,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ligne_commande_vente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bon_livraison_vente" (
    "id" UUID NOT NULL,
    "entreprise_id" UUID NOT NULL,
    "numero" TEXT NOT NULL,
    "client_id" UUID NOT NULL,
    "commande_numero" TEXT,
    "date_document" TIMESTAMP(3) NOT NULL,
    "statut" "StatutBonLivraisonVente" NOT NULL DEFAULT 'BROUILLON',
    "total_ht" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "total_tva" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "total_ttc" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "commentaire" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bon_livraison_vente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ligne_bon_livraison_vente" (
    "id" UUID NOT NULL,
    "livraison_numero" TEXT NOT NULL,
    "commande_numero" TEXT,
    "ligne_commande_id" UUID,
    "article_id" UUID,
    "article_code" TEXT,
    "designation" TEXT NOT NULL,
    "quantite_commandee" DECIMAL(18,3),
    "quantite_deja_livree" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "quantite_livree" DECIMAL(18,3) NOT NULL,
    "prix_unitaire_ht" DECIMAL(18,3) NOT NULL,
    "taux_tva" "TauxTvaArticle" NOT NULL,
    "total_ht" DECIMAL(18,3) NOT NULL,
    "total_tva" DECIMAL(18,3) NOT NULL,
    "total_ttc" DECIMAL(18,3) NOT NULL,
    "ordre" INTEGER,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ligne_bon_livraison_vente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "facture_vente" (
    "id" UUID NOT NULL,
    "entreprise_id" UUID NOT NULL,
    "numero" TEXT NOT NULL,
    "client_id" UUID NOT NULL,
    "commande_numero" TEXT,
    "livraison_numero" TEXT,
    "date_document" TIMESTAMP(3) NOT NULL,
    "statut" "StatutFactureVente" NOT NULL DEFAULT 'BROUILLON',
    "total_ht" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "total_tva" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "total_ttc" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "montant_paye" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "commentaire" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "facture_vente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ligne_facture_vente" (
    "id" UUID NOT NULL,
    "facture_numero" TEXT NOT NULL,
    "commande_numero" TEXT,
    "livraison_numero" TEXT,
    "ligne_commande_id" UUID,
    "ligne_livraison_id" UUID,
    "article_id" UUID,
    "article_code" TEXT,
    "designation" TEXT NOT NULL,
    "quantite" DECIMAL(18,3) NOT NULL,
    "prix_unitaire_ht" DECIMAL(18,3) NOT NULL,
    "taux_tva" "TauxTvaArticle" NOT NULL,
    "total_ht" DECIMAL(18,3) NOT NULL,
    "total_tva" DECIMAL(18,3) NOT NULL,
    "total_ttc" DECIMAL(18,3) NOT NULL,
    "ordre" INTEGER,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ligne_facture_vente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "avoir_vente" (
    "id" UUID NOT NULL,
    "entreprise_id" UUID NOT NULL,
    "numero" TEXT NOT NULL,
    "client_id" UUID NOT NULL,
    "facture_numero" TEXT,
    "date_document" TIMESTAMP(3) NOT NULL,
    "statut" "StatutAvoirVente" NOT NULL DEFAULT 'BROUILLON',
    "total_ht" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "total_tva" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "total_ttc" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "commentaire" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "avoir_vente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ligne_avoir_vente" (
    "id" UUID NOT NULL,
    "avoir_numero" TEXT NOT NULL,
    "article_id" UUID,
    "article_code" TEXT,
    "designation" TEXT NOT NULL,
    "quantite" DECIMAL(18,3) NOT NULL,
    "prix_unitaire_ht" DECIMAL(18,3) NOT NULL,
    "taux_tva" "TauxTvaArticle" NOT NULL,
    "total_ht" DECIMAL(18,3) NOT NULL,
    "total_tva" DECIMAL(18,3) NOT NULL,
    "total_ttc" DECIMAL(18,3) NOT NULL,
    "ordre" INTEGER,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ligne_avoir_vente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "encaissement_client" (
    "id" UUID NOT NULL,
    "entreprise_id" UUID NOT NULL,
    "client_id" UUID NOT NULL,
    "facture_numero" TEXT,
    "mode_encaissement" "ModeEncaissementClient" NOT NULL,
    "montant" DECIMAL(18,3) NOT NULL,
    "date_encaissement" TIMESTAMP(3) NOT NULL,
    "reference_paiement" TEXT,
    "commentaire" TEXT,
    "cree_par_id" UUID,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "encaissement_client_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fournisseur" (
    "id" UUID NOT NULL,
    "code_fournisseur" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "nom_entreprise" TEXT,
    "matricule_fiscal" TEXT,
    "rib" TEXT,
    "telephone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "adresse" TEXT NOT NULL,
    "ville" TEXT NOT NULL,
    "pays" TEXT NOT NULL,
    "plafond_credit" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "solde_courant" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "fournisseur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bon_commande_achat" (
    "id" UUID NOT NULL,
    "numero" TEXT NOT NULL,
    "fournisseur_code" TEXT NOT NULL,
    "date_commande" TIMESTAMP(3) NOT NULL,
    "date_livraison_prevue" TIMESTAMP(3),
    "statut" "StatutBonCommandeAchat" NOT NULL DEFAULT 'BROUILLON',
    "total_ht" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "total_tva" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "total_ttc" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "commentaire" TEXT,
    "cree_par_id" UUID,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bon_commande_achat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ligne_bon_commande_achat" (
    "id" UUID NOT NULL,
    "bon_commande_numero" TEXT NOT NULL,
    "article_code" TEXT NOT NULL,
    "designation" TEXT NOT NULL,
    "quantite" DECIMAL(18,3) NOT NULL,
    "prix_unitaire_ht" DECIMAL(18,3) NOT NULL,
    "taux_tva" "TauxTvaArticle" NOT NULL,
    "total_ht" DECIMAL(18,3) NOT NULL,
    "total_tva" DECIMAL(18,3) NOT NULL,
    "total_ttc" DECIMAL(18,3) NOT NULL,
    "ordre" INTEGER,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ligne_bon_commande_achat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bon_reception_achat" (
    "id" UUID NOT NULL,
    "numero" TEXT NOT NULL,
    "bon_commande_numero" TEXT,
    "fournisseur_code" TEXT NOT NULL,
    "date_reception" TIMESTAMP(3) NOT NULL,
    "statut" "StatutBonReceptionAchat" NOT NULL DEFAULT 'BROUILLON',
    "commentaire" TEXT,
    "cree_par_id" UUID,
    "valide_par_id" UUID,
    "valide_le" TIMESTAMP(3),
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bon_reception_achat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ligne_bon_reception_achat" (
    "id" UUID NOT NULL,
    "bon_reception_numero" TEXT NOT NULL,
    "bon_commande_numero" TEXT,
    "ligne_commande_id" UUID,
    "article_code" TEXT NOT NULL,
    "designation" TEXT NOT NULL,
    "quantite_commandee" DECIMAL(18,3),
    "quantite_deja_recue" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "quantite_recue" DECIMAL(18,3) NOT NULL,
    "prix_unitaire_ht" DECIMAL(18,3),
    "taux_tva" "TauxTvaArticle",
    "type_stock_source" "TypeStockSource",
    "code_stock_source" TEXT,
    "ordre" INTEGER,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ligne_bon_reception_achat_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "entreprise_code_key" ON "entreprise"("code");

-- CreateIndex
CREATE UNIQUE INDEX "departement_code_key" ON "departement"("code");

-- CreateIndex
CREATE INDEX "departement_entreprise_id_idx" ON "departement"("entreprise_id");

-- CreateIndex
CREATE UNIQUE INDEX "utilisateur_code_utilisateur_key" ON "utilisateur"("code_utilisateur");

-- CreateIndex
CREATE UNIQUE INDEX "utilisateur_email_key" ON "utilisateur"("email");

-- CreateIndex
CREATE UNIQUE INDEX "utilisateur_nom_utilisateur_key" ON "utilisateur"("nom_utilisateur");

-- CreateIndex
CREATE INDEX "utilisateur_entreprise_id_actif_idx" ON "utilisateur"("entreprise_id", "actif");

-- CreateIndex
CREATE INDEX "session_connexion_utilisateur_id_expire_le_idx" ON "session_connexion"("utilisateur_id", "expire_le");

-- CreateIndex
CREATE UNIQUE INDEX "employe_utilisateur_id_key" ON "employe"("utilisateur_id");

-- CreateIndex
CREATE UNIQUE INDEX "employe_code_key" ON "employe"("code");

-- CreateIndex
CREATE UNIQUE INDEX "employe_matricule_key" ON "employe"("matricule");

-- CreateIndex
CREATE INDEX "employe_entreprise_id_departement_id_idx" ON "employe"("entreprise_id", "departement_id");

-- CreateIndex
CREATE INDEX "employe_entreprise_id_statut_employe_idx" ON "employe"("entreprise_id", "statut_employe");

-- CreateIndex
CREATE INDEX "absence_entreprise_id_employe_id_idx" ON "absence"("entreprise_id", "employe_id");

-- CreateIndex
CREATE INDEX "absence_entreprise_id_type_absence_statut_idx" ON "absence"("entreprise_id", "type_absence", "statut");

-- CreateIndex
CREATE INDEX "absence_date_debut_date_fin_idx" ON "absence"("date_debut", "date_fin");

-- CreateIndex
CREATE UNIQUE INDEX "role_global_code_key" ON "role_global"("code");

-- CreateIndex
CREATE UNIQUE INDEX "role_global_nom_key" ON "role_global"("nom");

-- CreateIndex
CREATE UNIQUE INDEX "permission_code_key" ON "permission"("code");

-- CreateIndex
CREATE UNIQUE INDEX "permission_module_cible_action_key" ON "permission"("module_cible", "action");

-- CreateIndex
CREATE UNIQUE INDEX "role_global_permission_role_global_id_permission_id_key" ON "role_global_permission"("role_global_id", "permission_id");

-- CreateIndex
CREATE UNIQUE INDEX "affectation_role_global_utilisateur_id_role_global_id_key" ON "affectation_role_global"("utilisateur_id", "role_global_id");

-- CreateIndex
CREATE UNIQUE INDEX "module_metier_code_module_key" ON "module_metier"("code_module");

-- CreateIndex
CREATE INDEX "module_metier_entreprise_id_statut_idx" ON "module_metier"("entreprise_id", "statut");

-- CreateIndex
CREATE UNIQUE INDEX "role_module_code_key" ON "role_module"("code");

-- CreateIndex
CREATE UNIQUE INDEX "role_module_module_metier_id_nom_key" ON "role_module"("module_metier_id", "nom");

-- CreateIndex
CREATE UNIQUE INDEX "role_module_permission_role_module_id_permission_id_key" ON "role_module_permission"("role_module_id", "permission_id");

-- CreateIndex
CREATE UNIQUE INDEX "affectation_module_utilisateur_id_module_metier_id_key" ON "affectation_module"("utilisateur_id", "module_metier_id");

-- CreateIndex
CREATE INDEX "journal_audit_ressource_cree_le_idx" ON "journal_audit"("ressource", "cree_le");

-- CreateIndex
CREATE INDEX "notification_utilisateur_id_etat_idx" ON "notification"("utilisateur_id", "etat");

-- CreateIndex
CREATE INDEX "notification_utilisateur_id_module_cree_le_idx" ON "notification"("utilisateur_id", "module", "cree_le");

-- CreateIndex
CREATE UNIQUE INDEX "parametre_entreprise_entreprise_id_key" ON "parametre_entreprise"("entreprise_id");

-- CreateIndex
CREATE UNIQUE INDEX "regle_numerotation_entreprise_id_code_document_key" ON "regle_numerotation"("entreprise_id", "code_document");

-- CreateIndex
CREATE UNIQUE INDEX "mode_paiement_entreprise_id_code_key" ON "mode_paiement"("entreprise_id", "code");

-- CreateIndex
CREATE UNIQUE INDEX "banque_entreprise_id_code_key" ON "banque"("entreprise_id", "code");

-- CreateIndex
CREATE UNIQUE INDEX "condition_paiement_entreprise_id_code_key" ON "condition_paiement"("entreprise_id", "code");

-- CreateIndex
CREATE UNIQUE INDEX "modele_ia_code_key" ON "modele_ia"("code");

-- CreateIndex
CREATE INDEX "modele_ia_entreprise_id_etat_idx" ON "modele_ia"("entreprise_id", "etat");

-- CreateIndex
CREATE INDEX "prediction_ia_module_metier_id_cree_le_idx" ON "prediction_ia"("module_metier_id", "cree_le");

-- CreateIndex
CREATE UNIQUE INDEX "piece_jointe_code_key" ON "piece_jointe"("code");

-- CreateIndex
CREATE UNIQUE INDEX "produit_semi_fini_code_key" ON "produit_semi_fini"("code");

-- CreateIndex
CREATE UNIQUE INDEX "produit_fini_code_key" ON "produit_fini"("code");

-- CreateIndex
CREATE INDEX "produit_fini_code_psf_idx" ON "produit_fini"("code_psf");

-- CreateIndex
CREATE UNIQUE INDEX "matiere_premiere_code_key" ON "matiere_premiere"("code");

-- CreateIndex
CREATE UNIQUE INDEX "import_catalogue_stock_hash_fichier_key" ON "import_catalogue_stock"("hash_fichier");

-- CreateIndex
CREATE INDEX "import_execution_entreprise_id_type_import_cree_le_idx" ON "import_execution"("entreprise_id", "type_import", "cree_le");

-- CreateIndex
CREATE INDEX "mouvement_stock_type_element_code_element_cree_le_idx" ON "mouvement_stock"("type_element", "code_element", "cree_le");

-- CreateIndex
CREATE INDEX "mouvement_stock_cree_le_idx" ON "mouvement_stock"("cree_le");

-- CreateIndex
CREATE INDEX "recette_psf_code_psf_idx" ON "recette_psf"("code_psf");

-- CreateIndex
CREATE INDEX "recette_psf_code_matiere_idx" ON "recette_psf"("code_matiere");

-- CreateIndex
CREATE UNIQUE INDEX "recette_psf_code_psf_code_matiere_key" ON "recette_psf"("code_psf", "code_matiere");

-- CreateIndex
CREATE INDEX "recette_pf_code_pf_idx" ON "recette_pf"("code_pf");

-- CreateIndex
CREATE INDEX "recette_pf_code_psf_idx" ON "recette_pf"("code_psf");

-- CreateIndex
CREATE UNIQUE INDEX "recette_pf_code_pf_code_psf_key" ON "recette_pf"("code_pf", "code_psf");

-- CreateIndex
CREATE INDEX "transformation_stock_type_transformation_code_destination_c_idx" ON "transformation_stock"("type_transformation", "code_destination", "cree_le");

-- CreateIndex
CREATE INDEX "transformation_stock_cree_le_idx" ON "transformation_stock"("cree_le");

-- CreateIndex
CREATE UNIQUE INDEX "famille_article_code_key" ON "famille_article"("code");

-- CreateIndex
CREATE UNIQUE INDEX "article_code_article_key" ON "article"("code_article");

-- CreateIndex
CREATE INDEX "article_famille_article_code_idx" ON "article"("famille_article_code");

-- CreateIndex
CREATE INDEX "article_type_article_taux_tva_idx" ON "article"("type_article", "taux_tva");

-- CreateIndex
CREATE INDEX "article_code_stock_source_idx" ON "article"("code_stock_source");

-- CreateIndex
CREATE UNIQUE INDEX "client_code_client_key" ON "client"("code_client");

-- CreateIndex
CREATE UNIQUE INDEX "client_matricule_fiscal_key" ON "client"("matricule_fiscal");

-- CreateIndex
CREATE INDEX "client_entreprise_id_actif_idx" ON "client"("entreprise_id", "actif");

-- CreateIndex
CREATE INDEX "client_entreprise_id_ville_idx" ON "client"("entreprise_id", "ville");

-- CreateIndex
CREATE UNIQUE INDEX "devis_vente_numero_key" ON "devis_vente"("numero");

-- CreateIndex
CREATE INDEX "devis_vente_entreprise_id_date_document_idx" ON "devis_vente"("entreprise_id", "date_document");

-- CreateIndex
CREATE INDEX "devis_vente_client_id_date_document_idx" ON "devis_vente"("client_id", "date_document");

-- CreateIndex
CREATE INDEX "devis_vente_statut_date_document_idx" ON "devis_vente"("statut", "date_document");

-- CreateIndex
CREATE INDEX "ligne_devis_vente_devis_numero_ordre_idx" ON "ligne_devis_vente"("devis_numero", "ordre");

-- CreateIndex
CREATE INDEX "ligne_devis_vente_article_id_idx" ON "ligne_devis_vente"("article_id");

-- CreateIndex
CREATE UNIQUE INDEX "commande_vente_numero_key" ON "commande_vente"("numero");

-- CreateIndex
CREATE INDEX "commande_vente_entreprise_id_date_document_idx" ON "commande_vente"("entreprise_id", "date_document");

-- CreateIndex
CREATE INDEX "commande_vente_client_id_date_document_idx" ON "commande_vente"("client_id", "date_document");

-- CreateIndex
CREATE INDEX "commande_vente_devis_numero_idx" ON "commande_vente"("devis_numero");

-- CreateIndex
CREATE INDEX "commande_vente_statut_date_document_idx" ON "commande_vente"("statut", "date_document");

-- CreateIndex
CREATE INDEX "ligne_commande_vente_commande_numero_ordre_idx" ON "ligne_commande_vente"("commande_numero", "ordre");

-- CreateIndex
CREATE INDEX "ligne_commande_vente_article_id_idx" ON "ligne_commande_vente"("article_id");

-- CreateIndex
CREATE UNIQUE INDEX "bon_livraison_vente_numero_key" ON "bon_livraison_vente"("numero");

-- CreateIndex
CREATE INDEX "bon_livraison_vente_entreprise_id_date_document_idx" ON "bon_livraison_vente"("entreprise_id", "date_document");

-- CreateIndex
CREATE INDEX "bon_livraison_vente_client_id_date_document_idx" ON "bon_livraison_vente"("client_id", "date_document");

-- CreateIndex
CREATE INDEX "bon_livraison_vente_commande_numero_idx" ON "bon_livraison_vente"("commande_numero");

-- CreateIndex
CREATE INDEX "bon_livraison_vente_statut_date_document_idx" ON "bon_livraison_vente"("statut", "date_document");

-- CreateIndex
CREATE INDEX "ligne_bon_livraison_vente_livraison_numero_ordre_idx" ON "ligne_bon_livraison_vente"("livraison_numero", "ordre");

-- CreateIndex
CREATE INDEX "ligne_bon_livraison_vente_commande_numero_idx" ON "ligne_bon_livraison_vente"("commande_numero");

-- CreateIndex
CREATE INDEX "ligne_bon_livraison_vente_ligne_commande_id_idx" ON "ligne_bon_livraison_vente"("ligne_commande_id");

-- CreateIndex
CREATE INDEX "ligne_bon_livraison_vente_article_id_idx" ON "ligne_bon_livraison_vente"("article_id");

-- CreateIndex
CREATE UNIQUE INDEX "facture_vente_numero_key" ON "facture_vente"("numero");

-- CreateIndex
CREATE INDEX "facture_vente_entreprise_id_date_document_idx" ON "facture_vente"("entreprise_id", "date_document");

-- CreateIndex
CREATE INDEX "facture_vente_client_id_date_document_idx" ON "facture_vente"("client_id", "date_document");

-- CreateIndex
CREATE INDEX "facture_vente_commande_numero_idx" ON "facture_vente"("commande_numero");

-- CreateIndex
CREATE INDEX "facture_vente_livraison_numero_idx" ON "facture_vente"("livraison_numero");

-- CreateIndex
CREATE INDEX "facture_vente_statut_date_document_idx" ON "facture_vente"("statut", "date_document");

-- CreateIndex
CREATE INDEX "ligne_facture_vente_facture_numero_ordre_idx" ON "ligne_facture_vente"("facture_numero", "ordre");

-- CreateIndex
CREATE INDEX "ligne_facture_vente_commande_numero_idx" ON "ligne_facture_vente"("commande_numero");

-- CreateIndex
CREATE INDEX "ligne_facture_vente_livraison_numero_idx" ON "ligne_facture_vente"("livraison_numero");

-- CreateIndex
CREATE INDEX "ligne_facture_vente_ligne_commande_id_idx" ON "ligne_facture_vente"("ligne_commande_id");

-- CreateIndex
CREATE INDEX "ligne_facture_vente_ligne_livraison_id_idx" ON "ligne_facture_vente"("ligne_livraison_id");

-- CreateIndex
CREATE INDEX "ligne_facture_vente_article_id_idx" ON "ligne_facture_vente"("article_id");

-- CreateIndex
CREATE UNIQUE INDEX "avoir_vente_numero_key" ON "avoir_vente"("numero");

-- CreateIndex
CREATE INDEX "avoir_vente_entreprise_id_date_document_idx" ON "avoir_vente"("entreprise_id", "date_document");

-- CreateIndex
CREATE INDEX "avoir_vente_client_id_date_document_idx" ON "avoir_vente"("client_id", "date_document");

-- CreateIndex
CREATE INDEX "avoir_vente_facture_numero_idx" ON "avoir_vente"("facture_numero");

-- CreateIndex
CREATE INDEX "avoir_vente_statut_date_document_idx" ON "avoir_vente"("statut", "date_document");

-- CreateIndex
CREATE INDEX "ligne_avoir_vente_avoir_numero_ordre_idx" ON "ligne_avoir_vente"("avoir_numero", "ordre");

-- CreateIndex
CREATE INDEX "ligne_avoir_vente_article_id_idx" ON "ligne_avoir_vente"("article_id");

-- CreateIndex
CREATE INDEX "encaissement_client_entreprise_id_date_encaissement_idx" ON "encaissement_client"("entreprise_id", "date_encaissement");

-- CreateIndex
CREATE INDEX "encaissement_client_client_id_date_encaissement_idx" ON "encaissement_client"("client_id", "date_encaissement");

-- CreateIndex
CREATE INDEX "encaissement_client_facture_numero_idx" ON "encaissement_client"("facture_numero");

-- CreateIndex
CREATE UNIQUE INDEX "fournisseur_code_fournisseur_key" ON "fournisseur"("code_fournisseur");

-- CreateIndex
CREATE UNIQUE INDEX "fournisseur_matricule_fiscal_key" ON "fournisseur"("matricule_fiscal");

-- CreateIndex
CREATE UNIQUE INDEX "fournisseur_rib_key" ON "fournisseur"("rib");

-- CreateIndex
CREATE INDEX "fournisseur_actif_ville_idx" ON "fournisseur"("actif", "ville");

-- CreateIndex
CREATE UNIQUE INDEX "bon_commande_achat_numero_key" ON "bon_commande_achat"("numero");

-- CreateIndex
CREATE INDEX "bon_commande_achat_fournisseur_code_date_commande_idx" ON "bon_commande_achat"("fournisseur_code", "date_commande");

-- CreateIndex
CREATE INDEX "bon_commande_achat_statut_date_commande_idx" ON "bon_commande_achat"("statut", "date_commande");

-- CreateIndex
CREATE INDEX "ligne_bon_commande_achat_bon_commande_numero_ordre_idx" ON "ligne_bon_commande_achat"("bon_commande_numero", "ordre");

-- CreateIndex
CREATE INDEX "ligne_bon_commande_achat_article_code_idx" ON "ligne_bon_commande_achat"("article_code");

-- CreateIndex
CREATE UNIQUE INDEX "bon_reception_achat_numero_key" ON "bon_reception_achat"("numero");

-- CreateIndex
CREATE INDEX "bon_reception_achat_fournisseur_code_date_reception_idx" ON "bon_reception_achat"("fournisseur_code", "date_reception");

-- CreateIndex
CREATE INDEX "bon_reception_achat_bon_commande_numero_date_reception_idx" ON "bon_reception_achat"("bon_commande_numero", "date_reception");

-- CreateIndex
CREATE INDEX "bon_reception_achat_statut_date_reception_idx" ON "bon_reception_achat"("statut", "date_reception");

-- CreateIndex
CREATE INDEX "ligne_bon_reception_achat_bon_reception_numero_ordre_idx" ON "ligne_bon_reception_achat"("bon_reception_numero", "ordre");

-- CreateIndex
CREATE INDEX "ligne_bon_reception_achat_bon_commande_numero_idx" ON "ligne_bon_reception_achat"("bon_commande_numero");

-- CreateIndex
CREATE INDEX "ligne_bon_reception_achat_ligne_commande_id_idx" ON "ligne_bon_reception_achat"("ligne_commande_id");

-- CreateIndex
CREATE INDEX "ligne_bon_reception_achat_article_code_idx" ON "ligne_bon_reception_achat"("article_code");

-- AddForeignKey
ALTER TABLE "departement" ADD CONSTRAINT "departement_entreprise_id_fkey" FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "utilisateur" ADD CONSTRAINT "utilisateur_entreprise_id_fkey" FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_connexion" ADD CONSTRAINT "session_connexion_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employe" ADD CONSTRAINT "employe_entreprise_id_fkey" FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employe" ADD CONSTRAINT "employe_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employe" ADD CONSTRAINT "employe_departement_id_fkey" FOREIGN KEY ("departement_id") REFERENCES "departement"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "absence" ADD CONSTRAINT "absence_entreprise_id_fkey" FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "absence" ADD CONSTRAINT "absence_employe_id_fkey" FOREIGN KEY ("employe_id") REFERENCES "employe"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_global_permission" ADD CONSTRAINT "role_global_permission_role_global_id_fkey" FOREIGN KEY ("role_global_id") REFERENCES "role_global"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_global_permission" ADD CONSTRAINT "role_global_permission_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "affectation_role_global" ADD CONSTRAINT "affectation_role_global_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "affectation_role_global" ADD CONSTRAINT "affectation_role_global_role_global_id_fkey" FOREIGN KEY ("role_global_id") REFERENCES "role_global"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "module_metier" ADD CONSTRAINT "module_metier_entreprise_id_fkey" FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_module" ADD CONSTRAINT "role_module_module_metier_id_fkey" FOREIGN KEY ("module_metier_id") REFERENCES "module_metier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_module_permission" ADD CONSTRAINT "role_module_permission_role_module_id_fkey" FOREIGN KEY ("role_module_id") REFERENCES "role_module"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_module_permission" ADD CONSTRAINT "role_module_permission_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "affectation_module" ADD CONSTRAINT "affectation_module_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "affectation_module" ADD CONSTRAINT "affectation_module_module_metier_id_fkey" FOREIGN KEY ("module_metier_id") REFERENCES "module_metier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "affectation_module" ADD CONSTRAINT "affectation_module_role_module_id_fkey" FOREIGN KEY ("role_module_id") REFERENCES "role_module"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journal_audit" ADD CONSTRAINT "journal_audit_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification" ADD CONSTRAINT "notification_entreprise_id_fkey" FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification" ADD CONSTRAINT "notification_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "parametre_entreprise" ADD CONSTRAINT "parametre_entreprise_entreprise_id_fkey" FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "regle_numerotation" ADD CONSTRAINT "regle_numerotation_entreprise_id_fkey" FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mode_paiement" ADD CONSTRAINT "mode_paiement_entreprise_id_fkey" FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "banque" ADD CONSTRAINT "banque_entreprise_id_fkey" FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "condition_paiement" ADD CONSTRAINT "condition_paiement_entreprise_id_fkey" FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "modele_ia" ADD CONSTRAINT "modele_ia_entreprise_id_fkey" FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prediction_ia" ADD CONSTRAINT "prediction_ia_entreprise_id_fkey" FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prediction_ia" ADD CONSTRAINT "prediction_ia_module_metier_id_fkey" FOREIGN KEY ("module_metier_id") REFERENCES "module_metier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prediction_ia" ADD CONSTRAINT "prediction_ia_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prediction_ia" ADD CONSTRAINT "prediction_ia_modele_ia_id_fkey" FOREIGN KEY ("modele_ia_id") REFERENCES "modele_ia"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "piece_jointe" ADD CONSTRAINT "piece_jointe_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "produit_fini" ADD CONSTRAINT "produit_fini_code_psf_fkey" FOREIGN KEY ("code_psf") REFERENCES "produit_semi_fini"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "import_execution" ADD CONSTRAINT "import_execution_entreprise_id_fkey" FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "import_execution" ADD CONSTRAINT "import_execution_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mouvement_stock" ADD CONSTRAINT "mouvement_stock_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recette_psf" ADD CONSTRAINT "recette_psf_code_psf_fkey" FOREIGN KEY ("code_psf") REFERENCES "produit_semi_fini"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recette_psf" ADD CONSTRAINT "recette_psf_code_matiere_fkey" FOREIGN KEY ("code_matiere") REFERENCES "matiere_premiere"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recette_pf" ADD CONSTRAINT "recette_pf_code_pf_fkey" FOREIGN KEY ("code_pf") REFERENCES "produit_fini"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recette_pf" ADD CONSTRAINT "recette_pf_code_psf_fkey" FOREIGN KEY ("code_psf") REFERENCES "produit_semi_fini"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transformation_stock" ADD CONSTRAINT "transformation_stock_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "article" ADD CONSTRAINT "article_famille_article_code_fkey" FOREIGN KEY ("famille_article_code") REFERENCES "famille_article"("code") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "client" ADD CONSTRAINT "client_entreprise_id_fkey" FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "devis_vente" ADD CONSTRAINT "devis_vente_entreprise_id_fkey" FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "devis_vente" ADD CONSTRAINT "devis_vente_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "client"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_devis_vente" ADD CONSTRAINT "ligne_devis_vente_devis_numero_fkey" FOREIGN KEY ("devis_numero") REFERENCES "devis_vente"("numero") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_devis_vente" ADD CONSTRAINT "ligne_devis_vente_article_id_fkey" FOREIGN KEY ("article_id") REFERENCES "article"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commande_vente" ADD CONSTRAINT "commande_vente_entreprise_id_fkey" FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commande_vente" ADD CONSTRAINT "commande_vente_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "client"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commande_vente" ADD CONSTRAINT "commande_vente_devis_numero_fkey" FOREIGN KEY ("devis_numero") REFERENCES "devis_vente"("numero") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_commande_vente" ADD CONSTRAINT "ligne_commande_vente_commande_numero_fkey" FOREIGN KEY ("commande_numero") REFERENCES "commande_vente"("numero") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_commande_vente" ADD CONSTRAINT "ligne_commande_vente_article_id_fkey" FOREIGN KEY ("article_id") REFERENCES "article"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bon_livraison_vente" ADD CONSTRAINT "bon_livraison_vente_entreprise_id_fkey" FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bon_livraison_vente" ADD CONSTRAINT "bon_livraison_vente_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "client"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bon_livraison_vente" ADD CONSTRAINT "bon_livraison_vente_commande_numero_fkey" FOREIGN KEY ("commande_numero") REFERENCES "commande_vente"("numero") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_bon_livraison_vente" ADD CONSTRAINT "ligne_bon_livraison_vente_livraison_numero_fkey" FOREIGN KEY ("livraison_numero") REFERENCES "bon_livraison_vente"("numero") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_bon_livraison_vente" ADD CONSTRAINT "ligne_bon_livraison_vente_commande_numero_fkey" FOREIGN KEY ("commande_numero") REFERENCES "commande_vente"("numero") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_bon_livraison_vente" ADD CONSTRAINT "ligne_bon_livraison_vente_ligne_commande_id_fkey" FOREIGN KEY ("ligne_commande_id") REFERENCES "ligne_commande_vente"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_bon_livraison_vente" ADD CONSTRAINT "ligne_bon_livraison_vente_article_id_fkey" FOREIGN KEY ("article_id") REFERENCES "article"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facture_vente" ADD CONSTRAINT "facture_vente_entreprise_id_fkey" FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facture_vente" ADD CONSTRAINT "facture_vente_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "client"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facture_vente" ADD CONSTRAINT "facture_vente_commande_numero_fkey" FOREIGN KEY ("commande_numero") REFERENCES "commande_vente"("numero") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facture_vente" ADD CONSTRAINT "facture_vente_livraison_numero_fkey" FOREIGN KEY ("livraison_numero") REFERENCES "bon_livraison_vente"("numero") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_facture_vente" ADD CONSTRAINT "ligne_facture_vente_facture_numero_fkey" FOREIGN KEY ("facture_numero") REFERENCES "facture_vente"("numero") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_facture_vente" ADD CONSTRAINT "ligne_facture_vente_commande_numero_fkey" FOREIGN KEY ("commande_numero") REFERENCES "commande_vente"("numero") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_facture_vente" ADD CONSTRAINT "ligne_facture_vente_livraison_numero_fkey" FOREIGN KEY ("livraison_numero") REFERENCES "bon_livraison_vente"("numero") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_facture_vente" ADD CONSTRAINT "ligne_facture_vente_ligne_commande_id_fkey" FOREIGN KEY ("ligne_commande_id") REFERENCES "ligne_commande_vente"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_facture_vente" ADD CONSTRAINT "ligne_facture_vente_ligne_livraison_id_fkey" FOREIGN KEY ("ligne_livraison_id") REFERENCES "ligne_bon_livraison_vente"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_facture_vente" ADD CONSTRAINT "ligne_facture_vente_article_id_fkey" FOREIGN KEY ("article_id") REFERENCES "article"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "avoir_vente" ADD CONSTRAINT "avoir_vente_entreprise_id_fkey" FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "avoir_vente" ADD CONSTRAINT "avoir_vente_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "client"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "avoir_vente" ADD CONSTRAINT "avoir_vente_facture_numero_fkey" FOREIGN KEY ("facture_numero") REFERENCES "facture_vente"("numero") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_avoir_vente" ADD CONSTRAINT "ligne_avoir_vente_avoir_numero_fkey" FOREIGN KEY ("avoir_numero") REFERENCES "avoir_vente"("numero") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_avoir_vente" ADD CONSTRAINT "ligne_avoir_vente_article_id_fkey" FOREIGN KEY ("article_id") REFERENCES "article"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "encaissement_client" ADD CONSTRAINT "encaissement_client_entreprise_id_fkey" FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "encaissement_client" ADD CONSTRAINT "encaissement_client_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "client"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "encaissement_client" ADD CONSTRAINT "encaissement_client_facture_numero_fkey" FOREIGN KEY ("facture_numero") REFERENCES "facture_vente"("numero") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "encaissement_client" ADD CONSTRAINT "encaissement_client_cree_par_id_fkey" FOREIGN KEY ("cree_par_id") REFERENCES "utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bon_commande_achat" ADD CONSTRAINT "bon_commande_achat_fournisseur_code_fkey" FOREIGN KEY ("fournisseur_code") REFERENCES "fournisseur"("code_fournisseur") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bon_commande_achat" ADD CONSTRAINT "bon_commande_achat_cree_par_id_fkey" FOREIGN KEY ("cree_par_id") REFERENCES "utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_bon_commande_achat" ADD CONSTRAINT "ligne_bon_commande_achat_bon_commande_numero_fkey" FOREIGN KEY ("bon_commande_numero") REFERENCES "bon_commande_achat"("numero") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_bon_commande_achat" ADD CONSTRAINT "ligne_bon_commande_achat_article_code_fkey" FOREIGN KEY ("article_code") REFERENCES "article"("code_article") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bon_reception_achat" ADD CONSTRAINT "bon_reception_achat_bon_commande_numero_fkey" FOREIGN KEY ("bon_commande_numero") REFERENCES "bon_commande_achat"("numero") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bon_reception_achat" ADD CONSTRAINT "bon_reception_achat_fournisseur_code_fkey" FOREIGN KEY ("fournisseur_code") REFERENCES "fournisseur"("code_fournisseur") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bon_reception_achat" ADD CONSTRAINT "bon_reception_achat_cree_par_id_fkey" FOREIGN KEY ("cree_par_id") REFERENCES "utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bon_reception_achat" ADD CONSTRAINT "bon_reception_achat_valide_par_id_fkey" FOREIGN KEY ("valide_par_id") REFERENCES "utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_bon_reception_achat" ADD CONSTRAINT "ligne_bon_reception_achat_bon_reception_numero_fkey" FOREIGN KEY ("bon_reception_numero") REFERENCES "bon_reception_achat"("numero") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_bon_reception_achat" ADD CONSTRAINT "ligne_bon_reception_achat_bon_commande_numero_fkey" FOREIGN KEY ("bon_commande_numero") REFERENCES "bon_commande_achat"("numero") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_bon_reception_achat" ADD CONSTRAINT "ligne_bon_reception_achat_ligne_commande_id_fkey" FOREIGN KEY ("ligne_commande_id") REFERENCES "ligne_bon_commande_achat"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_bon_reception_achat" ADD CONSTRAINT "ligne_bon_reception_achat_article_code_fkey" FOREIGN KEY ("article_code") REFERENCES "article"("code_article") ON DELETE RESTRICT ON UPDATE CASCADE;

