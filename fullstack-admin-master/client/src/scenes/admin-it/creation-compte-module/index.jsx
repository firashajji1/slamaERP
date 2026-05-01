import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useSearchParams } from "react-router-dom";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import {
  useCreateCompteModuleCompletMutation,
  useGetModulesMetiersQuery,
  useGetRolesGlobauxQuery,
  useGetRolesModulesQuery,
  useProfilQuery,
} from "state/api";
import { estSuperAdmin } from "security";

const MODULES_CIBLES = ["RH", "STOCK", "ARTICLES", "ACHATS", "VENTES", "COMPTABILITE"];

const DEPARTEMENT_PAR_MODULE = {
  RH: "Ressources Humaines",
  STOCK: "Stock",
  ARTICLES: "Articles",
  ACHATS: "Achats",
  VENTES: "Ventes",
  COMPTABILITE: "Comptabilite",
};

const valeursInitiales = {
  prenom: "",
  nom: "",
  matricule: "",
  emailProfessionnel: "",
  telephone: "",
  departement: "",
  poste: "",
  identifiant: "",
  emailCompte: "",
  motDePasseTemporaire: "",
  moduleMetierId: "",
  roleModuleId: "",
  roleGlobalId: "",
  creerNotificationBienvenue: true,
};

const BlocTitre = ({ title, subtitle }) => (
  <Box mb={2}>
    <Typography variant="h6" fontWeight="bold">
      {title}
    </Typography>
    <Typography variant="body2" color="text.secondary">
      {subtitle}
    </Typography>
  </Box>
);

const extraireErreur = (error) => {
  const message = error?.data?.erreur?.message ?? error?.data?.message;

  if (Array.isArray(message)) {
    return message.join(" ");
  }

  if (typeof message === "string") {
    if (error?.status === 409) {
      return `${message} Le compte existe deja. Utilisez l'utilisateur existant ou reinitialisez son mot de passe via le script admin Prisma.`;
    }

    return message;
  }

  return "La creation du compte module a echoue.";
};

const CreationCompteModule = () => {
  const [searchParams] = useSearchParams();
  const [formulaire, setFormulaire] = useState(valeursInitiales);
  const [erreurs, setErreurs] = useState({});
  const [resume, setResume] = useState(null);
  const [derniereSoumission, setDerniereSoumission] = useState(null);
  const [messageErreur, setMessageErreur] = useState("");

  const moduleCodePrefere = (searchParams.get("module") || "").toUpperCase();
  const { data: modulesResponse, isLoading: chargementModules } = useGetModulesMetiersQuery({
    page: 1,
    limite: 100,
    recherche: "",
  });
  const { data: rolesModules = [], isLoading: chargementRolesModules } =
    useGetRolesModulesQuery();
  const { data: rolesGlobaux = [] } = useGetRolesGlobauxQuery();
  const { data: profilCourant } = useProfilQuery();
  const [creerCompteModuleComplet, { isLoading: creationEnCours }] =
    useCreateCompteModuleCompletMutation();

  const modules = useMemo(() => modulesResponse?.items ?? [], [modulesResponse?.items]);

  const modulesCibles = useMemo(
    () =>
      modules.filter(
        (item) => item.actif && MODULES_CIBLES.includes(item.codeModule)
      ),
    [modules]
  );

  const moduleSelectionne = useMemo(
    () =>
      modulesCibles.find((item) => item.id === formulaire.moduleMetierId) ||
      null,
    [formulaire.moduleMetierId, modulesCibles]
  );

  const rolesDuModule = useMemo(
    () =>
      rolesModules.filter(
        (item) => item?.moduleMetier?.id === formulaire.moduleMetierId
      ),
    [formulaire.moduleMetierId, rolesModules]
  );

  const rolesGlobauxActifs = useMemo(
    () =>
      rolesGlobaux.filter(
        (item) =>
          item?.actif &&
          (estSuperAdmin(profilCourant) ||
            !["SUPER_ADMIN", "ADMIN_IT"].includes(item?.code))
      ),
    [profilCourant, rolesGlobaux]
  );

  useEffect(() => {
    if (modulesCibles.length === 0 || formulaire.moduleMetierId) {
      return;
    }

    const moduleParDefaut =
      modulesCibles.find((item) => item.codeModule === moduleCodePrefere) ||
      modulesCibles[0];

    setFormulaire((courant) => ({
      ...courant,
      moduleMetierId: moduleParDefaut?.id ?? "",
      departement:
        courant.departement ||
        DEPARTEMENT_PAR_MODULE[moduleParDefaut?.codeModule] ||
        "",
      poste:
        courant.poste ||
        (moduleParDefaut ? `Responsable ${moduleParDefaut.nom}` : ""),
    }));
  }, [formulaire.moduleMetierId, moduleCodePrefere, modulesCibles]);

  useEffect(() => {
    if (!moduleSelectionne) {
      return;
    }

    setFormulaire((courant) => ({
      ...courant,
      departement:
        courant.departement ||
        DEPARTEMENT_PAR_MODULE[moduleSelectionne.codeModule] ||
        "",
      poste:
        courant.poste || `Responsable ${moduleSelectionne.nom}`,
    }));
  }, [moduleSelectionne]);

  useEffect(() => {
    if (rolesDuModule.length === 0) {
      return;
    }

    const roleActuelExiste = rolesDuModule.some(
      (item) => item.id === formulaire.roleModuleId
    );

    if (!roleActuelExiste) {
      setFormulaire((courant) => ({
        ...courant,
        roleModuleId: rolesDuModule[0]?.id ?? "",
      }));
    }
  }, [formulaire.roleModuleId, rolesDuModule]);

  const mettreAJourChamp = (cle) => (event) => {
    const valeur =
      event?.target?.type === "checkbox" ? event.target.checked : event.target.value;

    if (cle === "moduleMetierId") {
      const moduleSuivant =
        modulesCibles.find((item) => item.id === valeur) || null;

      setFormulaire((courant) => ({
        ...courant,
        moduleMetierId: valeur,
        roleModuleId: "",
        departement:
          DEPARTEMENT_PAR_MODULE[moduleSuivant?.codeModule] || courant.departement,
        poste: moduleSuivant ? `Responsable ${moduleSuivant.nom}` : courant.poste,
      }));
      return;
    }

    setFormulaire((courant) => ({ ...courant, [cle]: valeur }));
  };

  const valider = () => {
    const erreursFormulaire = {};

    [
      ["prenom", "Le prenom est requis."],
      ["nom", "Le nom est requis."],
      ["matricule", "Le matricule est requis."],
      ["departement", "Le departement est requis."],
      ["poste", "Le poste est requis."],
      ["identifiant", "L'identifiant est requis."],
      ["motDePasseTemporaire", "Le mot de passe temporaire est requis."],
      ["moduleMetierId", "Le module metier est requis."],
      ["roleModuleId", "Le role module est requis."],
    ].forEach(([cle, message]) => {
      if (!String(formulaire[cle] ?? "").trim()) {
        erreursFormulaire[cle] = message;
      }
    });

    if (!/\S+@\S+\.\S+/.test(formulaire.emailProfessionnel)) {
      erreursFormulaire.emailProfessionnel = "Email professionnel invalide.";
    }

    if (!/\S+@\S+\.\S+/.test(formulaire.emailCompte)) {
      erreursFormulaire.emailCompte = "Email de connexion invalide.";
    }

    if ((formulaire.motDePasseTemporaire ?? "").length < 8) {
      erreursFormulaire.motDePasseTemporaire =
        "Le mot de passe temporaire doit contenir au moins 8 caracteres.";
    }

    setErreurs(erreursFormulaire);
    return Object.keys(erreursFormulaire).length === 0;
  };

  const soumettre = async (event) => {
    event.preventDefault();
    setMessageErreur("");
    setResume(null);

    if (!valider()) {
      return;
    }

    const payload = {
      employe: {
        prenom: formulaire.prenom.trim(),
        nom: formulaire.nom.trim(),
        matricule: formulaire.matricule.trim(),
        emailProfessionnel: formulaire.emailProfessionnel.trim(),
        telephone: formulaire.telephone.trim() || undefined,
        departement: formulaire.departement.trim(),
        poste: formulaire.poste.trim(),
      },
      compte: {
        identifiant: formulaire.identifiant.trim(),
        email: formulaire.emailCompte.trim(),
        motDePasseTemporaire: formulaire.motDePasseTemporaire,
      },
      affectation: {
        moduleMetierId: formulaire.moduleMetierId,
        roleModuleId: formulaire.roleModuleId,
        roleGlobalId: formulaire.roleGlobalId || undefined,
      },
      options: {
        creerNotificationBienvenue: formulaire.creerNotificationBienvenue,
      },
    };

    try {
      const resultat = await creerCompteModuleComplet(payload).unwrap();

      setResume(resultat);
      setDerniereSoumission(payload);
      setErreurs({});
    } catch (error) {
      setMessageErreur(extraireErreur(error));
    }
  };

  const reinitialiserPourNouvelleCreation = () => {
    setMessageErreur("");
    setResume(null);
    setDerniereSoumission(null);
    setErreurs({});
    setFormulaire({
      ...valeursInitiales,
      moduleMetierId: moduleSelectionne?.id ?? "",
      roleModuleId: rolesDuModule[0]?.id ?? "",
      departement:
        DEPARTEMENT_PAR_MODULE[moduleSelectionne?.codeModule] || "",
      poste: moduleSelectionne ? `Responsable ${moduleSelectionne.nom}` : "",
      creerNotificationBienvenue: true,
    });
  };

  const chargementReferentiels = chargementModules || chargementRolesModules;

  return (
    <PageView
      title="Creation compte module"
      subtitle="Provisionnement complet d'un responsable metier avec employe, compte, affectation module et mot de passe temporaire."
    >
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <PageCard>
            <Typography variant="h5" fontWeight="bold" mb={1.5}>
              Workflow de creation responsable
            </Typography>
            <Typography color="text.secondary" mb={3}>
              Super Admin et Admin IT peuvent creer un responsable RH, Stock, Articles, Achats, Ventes ou Comptabilite depuis le frontend principal.
            </Typography>

            {chargementReferentiels ? (
              <Box display="flex" justifyContent="center" py={5}>
                <CircularProgress />
              </Box>
            ) : (
              <Box component="form" onSubmit={soumettre}>
                <Stack spacing={4}>
                  <Box>
                    <BlocTitre
                      title="Bloc Employe"
                      subtitle="Identite, contact et rattachement organisationnel du futur responsable."
                    />
                    <Grid container spacing={2.5}>
                      <Grid item xs={12} md={6}>
                        <TextField label="Prenom" fullWidth value={formulaire.prenom} onChange={mettreAJourChamp("prenom")} error={Boolean(erreurs.prenom)} helperText={erreurs.prenom} />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <TextField label="Nom" fullWidth value={formulaire.nom} onChange={mettreAJourChamp("nom")} error={Boolean(erreurs.nom)} helperText={erreurs.nom} />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <TextField label="Matricule" fullWidth value={formulaire.matricule} onChange={mettreAJourChamp("matricule")} error={Boolean(erreurs.matricule)} helperText={erreurs.matricule} />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <TextField label="Email professionnel" type="email" fullWidth value={formulaire.emailProfessionnel} onChange={mettreAJourChamp("emailProfessionnel")} error={Boolean(erreurs.emailProfessionnel)} helperText={erreurs.emailProfessionnel} />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <TextField label="Telephone" fullWidth value={formulaire.telephone} onChange={mettreAJourChamp("telephone")} />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <TextField label="Departement" fullWidth value={formulaire.departement} onChange={mettreAJourChamp("departement")} error={Boolean(erreurs.departement)} helperText={erreurs.departement} />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField label="Poste" fullWidth value={formulaire.poste} onChange={mettreAJourChamp("poste")} error={Boolean(erreurs.poste)} helperText={erreurs.poste} />
                      </Grid>
                    </Grid>
                  </Box>

                  <Box>
                    <BlocTitre
                      title="Bloc Compte"
                      subtitle="Identifiant de connexion, email applicatif et mot de passe temporaire."
                    />
                    <Grid container spacing={2.5}>
                      <Grid item xs={12} md={6}>
                        <TextField label="Identifiant" fullWidth value={formulaire.identifiant} onChange={mettreAJourChamp("identifiant")} error={Boolean(erreurs.identifiant)} helperText={erreurs.identifiant} />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <TextField label="Email du compte" type="email" fullWidth value={formulaire.emailCompte} onChange={mettreAJourChamp("emailCompte")} error={Boolean(erreurs.emailCompte)} helperText={erreurs.emailCompte} />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField label="Mot de passe temporaire" type="password" fullWidth value={formulaire.motDePasseTemporaire} onChange={mettreAJourChamp("motDePasseTemporaire")} error={Boolean(erreurs.motDePasseTemporaire)} helperText={erreurs.motDePasseTemporaire} />
                      </Grid>
                    </Grid>
                  </Box>

                  <Box>
                    <BlocTitre
                      title="Bloc Affectation"
                      subtitle="Module metier cible, role responsable et notification de bienvenue."
                    />
                    <Grid container spacing={2.5}>
                      <Grid item xs={12} md={6}>
                        <TextField label="Module metier cible" select fullWidth value={formulaire.moduleMetierId} onChange={mettreAJourChamp("moduleMetierId")} error={Boolean(erreurs.moduleMetierId)} helperText={erreurs.moduleMetierId}>
                          <MenuItem value="">Selectionner</MenuItem>
                          {modulesCibles.map((moduleMetier) => (
                            <MenuItem key={moduleMetier.id} value={moduleMetier.id}>
                              {moduleMetier.nom} ({moduleMetier.codeModule})
                            </MenuItem>
                          ))}
                        </TextField>
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <TextField label="Role module" select fullWidth value={formulaire.roleModuleId} onChange={mettreAJourChamp("roleModuleId")} error={Boolean(erreurs.roleModuleId)} helperText={erreurs.roleModuleId}>
                          <MenuItem value="">Selectionner</MenuItem>
                          {rolesDuModule.map((role) => (
                            <MenuItem key={role.id} value={role.id}>
                              {role.nom} ({role.code})
                            </MenuItem>
                          ))}
                        </TextField>
                      </Grid>
                      <Grid item xs={12}>
                        <TextField label="Role global optionnel" select fullWidth value={formulaire.roleGlobalId} onChange={mettreAJourChamp("roleGlobalId")}>
                          <MenuItem value="">Aucun role global</MenuItem>
                          {rolesGlobauxActifs.map((role) => (
                            <MenuItem key={role.id} value={role.id}>
                              {role.nom} ({role.code})
                            </MenuItem>
                          ))}
                        </TextField>
                      </Grid>
                      <Grid item xs={12}>
                        <FormControlLabel
                          control={<Checkbox checked={formulaire.creerNotificationBienvenue} onChange={mettreAJourChamp("creerNotificationBienvenue")} />}
                          label="Creer une notification de bienvenue"
                        />
                      </Grid>
                    </Grid>
                  </Box>

                  {messageErreur ? <Alert severity="error">{messageErreur}</Alert> : null}

                  <Box display="flex" justifyContent="flex-end">
                    <Button
                      type="submit"
                      variant="contained"
                      color="primary"
                      disabled={creationEnCours || modulesCibles.length === 0 || rolesDuModule.length === 0}
                    >
                      {creationEnCours ? (
                        <CircularProgress size={22} color="inherit" />
                      ) : (
                        "Creer le compte responsable"
                      )}
                    </Button>
                  </Box>
                </Stack>
              </Box>
            )}
          </PageCard>
        </Grid>

        <Grid item xs={12} md={4}>
          <PageCard sx={{ mb: 3 }}>
            <Typography variant="h5" fontWeight="bold" mb={2}>
              Controle avant creation
            </Typography>
            <Stack spacing={1.25}>
              <Typography color="text.secondary">
                Module cible: {moduleSelectionne?.nom ?? "Non selectionne"}
              </Typography>
              <Typography color="text.secondary">
                Code module: {moduleSelectionne?.codeModule ?? "-"}
              </Typography>
              <Typography color="text.secondary">
                Roles disponibles: {rolesDuModule.length}
              </Typography>
              <Typography color="text.secondary">
                Roles globaux actifs: {rolesGlobauxActifs.length}
              </Typography>
              <Typography color="text.secondary">
                Endpoint: POST /api/utilisateurs/creation-complete-module
              </Typography>
              <Alert severity="info">
                Le compte sera cree avec changement de mot de passe obligatoire a la premiere connexion.
              </Alert>
            </Stack>
          </PageCard>

          {resume ? (
            <PageCard>
              <Typography variant="h5" fontWeight="bold" mb={2}>
                Resume apres creation
              </Typography>
              <Stack spacing={1.25}>
                <Typography fontWeight={700}>
                  {resume.employe?.prenom} {resume.employe?.nom}
                </Typography>
                <Typography color="text.secondary">
                  Matricule: {resume.employe?.matricule}
                </Typography>
                <Typography color="text.secondary">
                  Departement: {resume.employe?.departement}
                </Typography>
                <Typography color="text.secondary">
                  Module: {resume.affectationModule?.module} ({resume.affectationModule?.codeModule})
                </Typography>
                <Typography color="text.secondary">
                  Role module: {resume.affectationModule?.codeRole ?? "-"}
                </Typography>
                <Typography color="text.secondary">
                  Identifiant: {resume.acces?.identifiant}
                </Typography>
                <Typography color="text.secondary">
                  Email: {resume.acces?.email}
                </Typography>
                <Typography color="text.secondary">
                  Mot de passe temporaire: {resume.acces?.motDePasseTemporaire}
                </Typography>
                {derniereSoumission ? (
                  <Alert severity="info">
                    Payload confirme avec moduleMetierId={derniereSoumission.affectation.moduleMetierId} et roleModuleId={derniereSoumission.affectation.roleModuleId}.
                  </Alert>
                ) : null}
                <Alert severity="success">
                  Compte responsable cree avec succes. Le mot de passe temporaire est pret et l'utilisateur sera force de le changer a la premiere connexion.
                </Alert>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} pt={1}>
                  <Button variant="outlined" color="primary" onClick={reinitialiserPourNouvelleCreation}>
                    Creer un autre
                  </Button>
                  <Button component={RouterLink} to="/utilisateurs" variant="contained" color="primary">
                    Aller aux utilisateurs
                  </Button>
                </Stack>
              </Stack>
            </PageCard>
          ) : null}
        </Grid>
      </Grid>
    </PageView>
  );
};

export default CreationCompteModule;
