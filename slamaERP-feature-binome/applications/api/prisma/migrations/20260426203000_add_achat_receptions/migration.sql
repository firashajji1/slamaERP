-- CreateEnum
CREATE TYPE "StatutBonReceptionAchat" AS ENUM ('BROUILLON', 'VALIDEE', 'ANNULEE');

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
