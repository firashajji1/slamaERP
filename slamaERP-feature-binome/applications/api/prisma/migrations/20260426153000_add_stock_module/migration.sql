-- CreateEnum
CREATE TYPE "UniteStock" AS ENUM ('KG', 'G', 'L', 'PIECE');

-- CreateEnum
CREATE TYPE "TypeElementStock" AS ENUM ('MATIERE_PREMIERE', 'PSF', 'PF');

-- CreateEnum
CREATE TYPE "TypeMouvementStock" AS ENUM ('ENTREE', 'SORTIE', 'AJUSTEMENT', 'TRANSFORMATION_ENTREE', 'TRANSFORMATION_SORTIE');

-- CreateEnum
CREATE TYPE "TypeTransformationStock" AS ENUM ('MATIERES_VERS_PSF', 'PSF_VERS_PF');

-- AlterTable
ALTER TABLE "produit_semi_fini"
ALTER COLUMN "unite_stock" DROP DEFAULT,
ALTER COLUMN "unite_stock" TYPE "UniteStock"
USING CASE
  WHEN UPPER("unite_stock") IN ('PIECE', 'PIECES') THEN 'PIECE'::"UniteStock"
  ELSE 'PIECE'::"UniteStock"
END,
ALTER COLUMN "unite_stock" SET DEFAULT 'PIECE';

-- AlterTable
ALTER TABLE "produit_fini"
ALTER COLUMN "unite_stock" DROP DEFAULT,
ALTER COLUMN "unite_stock" TYPE "UniteStock"
USING CASE
  WHEN UPPER("unite_stock") IN ('PIECE', 'PIECES') THEN 'PIECE'::"UniteStock"
  ELSE 'PIECE'::"UniteStock"
END,
ALTER COLUMN "unite_stock" SET DEFAULT 'PIECE';

-- AlterTable
ALTER TABLE "matiere_premiere"
ALTER COLUMN "unite" TYPE "UniteStock"
USING CASE
  WHEN UPPER("unite") = 'KG' THEN 'KG'::"UniteStock"
  WHEN UPPER("unite") = 'G' THEN 'G'::"UniteStock"
  WHEN UPPER("unite") = 'L' THEN 'L'::"UniteStock"
  ELSE 'PIECE'::"UniteStock"
END;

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

-- CreateIndex
CREATE INDEX "mouvement_stock_type_element_code_element_cree_le_idx" ON "mouvement_stock"("type_element", "code_element", "cree_le");

-- CreateIndex
CREATE INDEX "mouvement_stock_cree_le_idx" ON "mouvement_stock"("cree_le");

-- CreateIndex
CREATE UNIQUE INDEX "recette_psf_code_psf_code_matiere_key" ON "recette_psf"("code_psf", "code_matiere");

-- CreateIndex
CREATE INDEX "recette_psf_code_psf_idx" ON "recette_psf"("code_psf");

-- CreateIndex
CREATE INDEX "recette_psf_code_matiere_idx" ON "recette_psf"("code_matiere");

-- CreateIndex
CREATE UNIQUE INDEX "recette_pf_code_pf_code_psf_key" ON "recette_pf"("code_pf", "code_psf");

-- CreateIndex
CREATE INDEX "recette_pf_code_pf_idx" ON "recette_pf"("code_pf");

-- CreateIndex
CREATE INDEX "recette_pf_code_psf_idx" ON "recette_pf"("code_psf");

-- CreateIndex
CREATE INDEX "transformation_stock_type_transformation_code_destination_cree__idx" ON "transformation_stock"("type_transformation", "code_destination", "cree_le");

-- CreateIndex
CREATE INDEX "transformation_stock_cree_le_idx" ON "transformation_stock"("cree_le");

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
