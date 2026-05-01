-- CreateEnum
CREATE TYPE "TypeArticle" AS ENUM ('MATIERE_PREMIERE', 'PSF', 'PF', 'SERVICE', 'AUTRE');

-- CreateEnum
CREATE TYPE "TypeStockSource" AS ENUM ('MATIERE_PREMIERE', 'PSF', 'PF');

-- CreateEnum
CREATE TYPE "TauxTvaArticle" AS ENUM ('TVA_0', 'TVA_7', 'TVA_12', 'TVA_19');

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

-- AddForeignKey
ALTER TABLE "article" ADD CONSTRAINT "article_famille_article_code_fkey" FOREIGN KEY ("famille_article_code") REFERENCES "famille_article"("code") ON DELETE SET NULL ON UPDATE CASCADE;
