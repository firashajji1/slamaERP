CREATE TYPE "StatutEmploye" AS ENUM ('ACTIF', 'INACTIF', 'EN_CONGE', 'SUSPENDU', 'SORTI');
CREATE TYPE "TypeAbsence" AS ENUM ('ABSENCE_SIMPLE', 'CONGE_MALADIE');
CREATE TYPE "StatutAbsence" AS ENUM ('EN_ATTENTE', 'VALIDEE', 'REFUSEE');

ALTER TABLE "employe"
ADD COLUMN "statut_employe" "StatutEmploye" NOT NULL DEFAULT 'ACTIF',
ADD COLUMN "date_embauche" DATE;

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

CREATE INDEX "employe_entreprise_id_statut_employe_idx" ON "employe"("entreprise_id", "statut_employe");
CREATE INDEX "absence_entreprise_id_employe_id_idx" ON "absence"("entreprise_id", "employe_id");
CREATE INDEX "absence_entreprise_id_type_absence_statut_idx" ON "absence"("entreprise_id", "type_absence", "statut");
CREATE INDEX "absence_date_debut_date_fin_idx" ON "absence"("date_debut", "date_fin");

ALTER TABLE "absence" ADD CONSTRAINT "absence_entreprise_id_fkey" FOREIGN KEY ("entreprise_id") REFERENCES "entreprise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "absence" ADD CONSTRAINT "absence_employe_id_fkey" FOREIGN KEY ("employe_id") REFERENCES "employe"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
