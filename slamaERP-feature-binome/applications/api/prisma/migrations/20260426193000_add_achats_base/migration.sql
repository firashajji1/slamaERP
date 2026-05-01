-- CreateEnum
-- No new enums required for achats base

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

-- CreateIndex
CREATE UNIQUE INDEX "fournisseur_code_fournisseur_key" ON "fournisseur"("code_fournisseur");

-- CreateIndex
CREATE UNIQUE INDEX "fournisseur_matricule_fiscal_key" ON "fournisseur"("matricule_fiscal");

-- CreateIndex
CREATE UNIQUE INDEX "fournisseur_rib_key" ON "fournisseur"("rib");

-- CreateIndex
CREATE INDEX "fournisseur_actif_ville_idx" ON "fournisseur"("actif", "ville");
