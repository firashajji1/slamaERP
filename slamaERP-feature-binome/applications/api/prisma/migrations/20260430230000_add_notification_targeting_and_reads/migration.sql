ALTER TABLE "notification"
ADD COLUMN "role_global_code" TEXT,
ADD COLUMN "module_metier_code" TEXT,
ADD COLUMN "pour_tous" BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE "notification"
ALTER COLUMN "utilisateur_id" DROP NOT NULL;

CREATE TABLE "notification_lecture" (
    "id" UUID NOT NULL,
    "notification_id" UUID NOT NULL,
    "utilisateur_id" UUID NOT NULL,
    "lu" BOOLEAN NOT NULL DEFAULT TRUE,
    "lu_le" TIMESTAMP(3),
    "cree_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "modifie_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "notification_lecture_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "notification_lecture_notification_id_utilisateur_id_key"
ON "notification_lecture"("notification_id", "utilisateur_id");

CREATE INDEX "notification_lecture_utilisateur_id_lu_idx"
ON "notification_lecture"("utilisateur_id", "lu");

CREATE INDEX "notification_lecture_notification_id_idx"
ON "notification_lecture"("notification_id");

CREATE INDEX "notification_entreprise_id_cree_le_idx"
ON "notification"("entreprise_id", "cree_le");

CREATE INDEX "notification_role_global_code_cree_le_idx"
ON "notification"("role_global_code", "cree_le");

CREATE INDEX "notification_module_metier_code_cree_le_idx"
ON "notification"("module_metier_code", "cree_le");

CREATE INDEX "notification_pour_tous_cree_le_idx"
ON "notification"("pour_tous", "cree_le");

ALTER TABLE "notification"
ADD CONSTRAINT "notification_role_global_code_fkey"
FOREIGN KEY ("role_global_code") REFERENCES "role_global"("code")
ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "notification"
ADD CONSTRAINT "notification_module_metier_code_fkey"
FOREIGN KEY ("module_metier_code") REFERENCES "module_metier"("code_module")
ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "notification_lecture"
ADD CONSTRAINT "notification_lecture_notification_id_fkey"
FOREIGN KEY ("notification_id") REFERENCES "notification"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "notification_lecture"
ADD CONSTRAINT "notification_lecture_utilisateur_id_fkey"
FOREIGN KEY ("utilisateur_id") REFERENCES "utilisateur"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
