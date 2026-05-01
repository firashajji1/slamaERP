-- CreateEnum
CREATE TYPE "NiveauNotification" AS ENUM ('INFO', 'WARNING', 'ERROR', 'SUCCESS');

-- CreateEnum
CREATE TYPE "ModuleNotification" AS ENUM ('SYSTEME', 'RH', 'STOCK', 'ARTICLES', 'ACHATS', 'ADMIN_IT', 'PARAMETRES', 'IMPORT');

-- CreateEnum
CREATE TYPE "TypeImportExecution" AS ENUM ('STOCK_CATALOGUE', 'ARTICLES', 'FOURNISSEURS');

-- CreateEnum
CREATE TYPE "StatutImportExecution" AS ENUM ('SUCCES', 'PARTIEL', 'ECHEC');

-- AlterTable
ALTER TABLE "notification"
ADD COLUMN "module" "ModuleNotification" NOT NULL DEFAULT 'SYSTEME',
ADD COLUMN "type" TEXT NOT NULL DEFAULT 'GENERALE',
ADD COLUMN "niveau" "NiveauNotification" NOT NULL DEFAULT 'INFO',
ADD COLUMN "lien_cible" TEXT,
ADD COLUMN "donnees_json" JSONB,
ADD COLUMN "lu_le" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "parametre_entreprise" (
  "id" UUID NOT NULL,
  "entreprise_id" UUID NOT NULL,
  "nom_commercial" TEXT NOT NULL,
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
CREATE INDEX "notification_utilisateur_id_module_cree_le_idx" ON "notification"("utilisateur_id", "module", "cree_le");

-- CreateIndex
CREATE INDEX "import_execution_entreprise_id_type_import_cree_le_idx" ON "import_execution"("entreprise_id", "type_import", "cree_le");

-- AddForeignKey
ALTER TABLE "parametre_entreprise"
ADD CONSTRAINT "parametre_entreprise_entreprise_id_fkey"
FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "regle_numerotation"
ADD CONSTRAINT "regle_numerotation_entreprise_id_fkey"
FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mode_paiement"
ADD CONSTRAINT "mode_paiement_entreprise_id_fkey"
FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "banque"
ADD CONSTRAINT "banque_entreprise_id_fkey"
FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "condition_paiement"
ADD CONSTRAINT "condition_paiement_entreprise_id_fkey"
FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "import_execution"
ADD CONSTRAINT "import_execution_entreprise_id_fkey"
FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "import_execution"
ADD CONSTRAINT "import_execution_utilisateur_id_fkey"
FOREIGN KEY ("utilisateur_id") REFERENCES "utilisateur"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
