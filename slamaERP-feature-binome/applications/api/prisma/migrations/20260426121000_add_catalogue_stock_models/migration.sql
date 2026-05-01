-- CreateTable
CREATE TABLE "produit_semi_fini" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "designation" TEXT NOT NULL,
    "prix" DECIMAL(18,3),
    "stock_quantite" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "unite_stock" TEXT NOT NULL DEFAULT 'piece',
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
    "unite_stock" TEXT NOT NULL DEFAULT 'piece',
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
    "unite" TEXT NOT NULL,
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

-- AddForeignKey
ALTER TABLE "produit_fini" ADD CONSTRAINT "produit_fini_code_psf_fkey" FOREIGN KEY ("code_psf") REFERENCES "produit_semi_fini"("code") ON DELETE RESTRICT ON UPDATE CASCADE;
