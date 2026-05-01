-- CreateEnum
CREATE TYPE "StatutBonCommandeAchat" AS ENUM ('BROUILLON', 'VALIDEE', 'PARTIELLEMENT_RECEPTIONNEE', 'RECEPTIONNEE', 'ANNULEE');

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

-- AddForeignKey
ALTER TABLE "bon_commande_achat" ADD CONSTRAINT "bon_commande_achat_fournisseur_code_fkey" FOREIGN KEY ("fournisseur_code") REFERENCES "fournisseur"("code_fournisseur") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bon_commande_achat" ADD CONSTRAINT "bon_commande_achat_cree_par_id_fkey" FOREIGN KEY ("cree_par_id") REFERENCES "utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_bon_commande_achat" ADD CONSTRAINT "ligne_bon_commande_achat_bon_commande_numero_fkey" FOREIGN KEY ("bon_commande_numero") REFERENCES "bon_commande_achat"("numero") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ligne_bon_commande_achat" ADD CONSTRAINT "ligne_bon_commande_achat_article_code_fkey" FOREIGN KEY ("article_code") REFERENCES "article"("code_article") ON DELETE RESTRICT ON UPDATE CASCADE;
