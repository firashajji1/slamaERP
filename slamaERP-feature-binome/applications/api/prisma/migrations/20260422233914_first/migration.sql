-- CreateEnum
CREATE TYPE "StatutModule" AS ENUM ('BROUILLON', 'ACTIF', 'INACTIF', 'ARCHIVE');

-- CreateEnum
CREATE TYPE "EtatNotification" AS ENUM ('NON_LU', 'LU');

-- CreateEnum
CREATE TYPE "EtatModeleIa" AS ENUM ('BROUILLON', 'ACTIF', 'INACTIF', 'ARCHIVE');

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
    "mot_de_passe_hash" TEXT NOT NULL,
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
    "prenom" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "poste" TEXT NOT NULL,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,
    "supprime_le" TIMESTAMP(3),

    CONSTRAINT "employe_pkey" PRIMARY KEY ("id")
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
    "etat" "EtatNotification" NOT NULL DEFAULT 'NON_LU',
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "notification_pkey" PRIMARY KEY ("id")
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
CREATE UNIQUE INDEX "modele_ia_code_key" ON "modele_ia"("code");

-- CreateIndex
CREATE INDEX "modele_ia_entreprise_id_etat_idx" ON "modele_ia"("entreprise_id", "etat");

-- CreateIndex
CREATE INDEX "prediction_ia_module_metier_id_cree_le_idx" ON "prediction_ia"("module_metier_id", "cree_le");

-- CreateIndex
CREATE UNIQUE INDEX "piece_jointe_code_key" ON "piece_jointe"("code");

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
