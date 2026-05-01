import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { PersonOutlineOutlined } from "@mui/icons-material";
import PageCard from "components/PageCard";
import { useMonProfilQuery, useUpdateMonProfilMutation } from "state/api";

const getFieldValue = (value, fallback = "Non disponible") =>
  value === null || value === undefined || value === "" ? fallback : value;

const InfoRow = ({ label, value }) => (
  <Stack
    direction={{ xs: "column", sm: "row" }}
    spacing={1}
    justifyContent="space-between"
  >
    <Typography color="text.secondary">{label}</Typography>
    <Typography fontWeight={600} textAlign={{ xs: "left", sm: "right" }}>
      {value}
    </Typography>
  </Stack>
);

const SectionTitle = ({ icon: Icon, title, subtitle }) => (
  <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
    <Icon color="secondary" />
    <Box>
      <Typography variant="h5" fontWeight="bold">
        {title}
      </Typography>
      {subtitle ? (
        <Typography variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
      ) : null}
    </Box>
  </Stack>
);

const initialForm = {
  prenom: "",
  nom: "",
  telephone: "",
  poste: "",
  emailProfessionnel: "",
};

const MonProfilCard = ({
  cardProps,
  sectionId,
  title = "Profil utilisateur",
  subtitle = "Espace personnel self-service de l'utilisateur connecte.",
}) => {
  const [modeEdition, setModeEdition] = useState(false);
  const [formulaire, setFormulaire] = useState(initialForm);
  const [erreurs, setErreurs] = useState({});
  const [messageSucces, setMessageSucces] = useState("");
  const {
    data: monProfil,
    isLoading: monProfilLoading,
    isError: monProfilError,
  } = useMonProfilQuery();
  const [mettreAJourMonProfil, { isLoading: sauvegardeEnCours, error: erreurSauvegarde }] =
    useUpdateMonProfilMutation();

  useEffect(() => {
    if (monProfil) {
      setFormulaire({
        prenom: monProfil.prenom ?? "",
        nom: monProfil.nom ?? "",
        telephone: monProfil.telephone ?? "",
        poste: monProfil.poste ?? "",
        emailProfessionnel: monProfil.emailProfessionnel ?? "",
      });
    }
  }, [monProfil]);

  const handleChange = (field) => (event) => {
    setFormulaire((current) => ({ ...current, [field]: event.target.value }));
    setErreurs((current) => ({ ...current, [field]: "" }));
    setMessageSucces("");
  };

  const annulerEdition = () => {
    setModeEdition(false);
    setErreurs({});
    setMessageSucces("");
    setFormulaire({
      prenom: monProfil?.prenom ?? "",
      nom: monProfil?.nom ?? "",
      telephone: monProfil?.telephone ?? "",
      poste: monProfil?.poste ?? "",
      emailProfessionnel: monProfil?.emailProfessionnel ?? "",
    });
  };

  const valider = () => {
    const nextErrors = {};

    if (!formulaire.prenom.trim()) {
      nextErrors.prenom = "Le prenom est requis.";
    }

    if (!formulaire.nom.trim()) {
      nextErrors.nom = "Le nom est requis.";
    }

    if (
      formulaire.emailProfessionnel.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formulaire.emailProfessionnel.trim())
    ) {
      nextErrors.emailProfessionnel = "L'email professionnel est invalide.";
    }

    if (formulaire.telephone.trim() && formulaire.telephone.trim().length < 6) {
      nextErrors.telephone = "Le telephone doit contenir au moins 6 caracteres.";
    }

    return nextErrors;
  };

  const enregistrerProfil = async (event) => {
    event.preventDefault();
    const nextErrors = valider();
    setErreurs(nextErrors);
    setMessageSucces("");

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    try {
      await mettreAJourMonProfil({
        prenom: formulaire.prenom.trim(),
        nom: formulaire.nom.trim(),
        telephone: formulaire.telephone.trim(),
        poste: formulaire.poste.trim(),
        emailProfessionnel: formulaire.emailProfessionnel.trim(),
      }).unwrap();
      setModeEdition(false);
      setMessageSucces("Profil mis a jour avec succes.");
    } catch (error) {
      void error;
    }
  };

  const messageErreurSauvegarde =
    erreurSauvegarde?.data?.message ??
    erreurSauvegarde?.error ??
    "La mise a jour du profil a echoue.";
  const profilCourant = monProfil ?? {};

  if (monProfilLoading) {
    return (
      <PageCard sx={{ height: "100%" }} {...cardProps}>
        <Stack spacing={2} alignItems="flex-start">
          <Typography variant="h5" fontWeight="bold">
            {title}
          </Typography>
          <CircularProgress size={24} />
        </Stack>
      </PageCard>
    );
  }

  if (monProfilError) {
    return (
      <PageCard {...cardProps}>
        <SectionTitle icon={PersonOutlineOutlined} title={title} subtitle={subtitle} />
        <Alert severity="error">Impossible de charger `GET /api/mon-profil`.</Alert>
      </PageCard>
    );
  }

  return (
    <PageCard id={sectionId} {...cardProps}>
      <SectionTitle icon={PersonOutlineOutlined} title={title} subtitle={subtitle} />
      {messageSucces ? <Alert severity="success" sx={{ mb: 2 }}>{messageSucces}</Alert> : null}
      {erreurSauvegarde ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {Array.isArray(messageErreurSauvegarde)
            ? messageErreurSauvegarde.join(", ")
            : messageErreurSauvegarde}
        </Alert>
      ) : null}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Stack spacing={1.25}>
            <InfoRow label="Prenom" value={getFieldValue(profilCourant.prenom)} />
            <InfoRow label="Nom" value={getFieldValue(profilCourant.nom)} />
            <InfoRow label="Email" value={getFieldValue(profilCourant.email)} />
            <InfoRow
              label="Email professionnel"
              value={getFieldValue(profilCourant.emailProfessionnel)}
            />
            <InfoRow label="Telephone" value={getFieldValue(profilCourant.telephone)} />
          </Stack>
        </Grid>
        <Grid item xs={12} md={6}>
          <Stack spacing={1.25}>
            <InfoRow label="Departement" value={getFieldValue(profilCourant.departement)} />
            <InfoRow label="Poste" value={getFieldValue(profilCourant.poste)} />
            <InfoRow label="Identifiant" value={getFieldValue(profilCourant.nomUtilisateur)} />
            <InfoRow label="Matricule" value={getFieldValue(profilCourant.matricule)} />
            <InfoRow label="Employe ID" value={getFieldValue(profilCourant.employeId)} />
          </Stack>
        </Grid>
      </Grid>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1.5}
        alignItems={{ xs: "stretch", sm: "center" }}
        mt={3}
        mb={modeEdition ? 3 : 0}
      >
        <Button
          variant="contained"
          color="secondary"
          onClick={() => {
            setModeEdition(true);
            setMessageSucces("");
          }}
          disabled={modeEdition}
        >
          Modifier mon profil
        </Button>
        <Typography variant="body2" color="text.secondary">
          Champs modifiables: prenom, nom, telephone, poste, email professionnel.
        </Typography>
      </Stack>
      {modeEdition ? (
        <Box component="form" onSubmit={enregistrerProfil}>
          <Divider sx={{ mb: 3 }} />
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                label="Prenom"
                fullWidth
                value={formulaire.prenom}
                onChange={handleChange("prenom")}
                error={Boolean(erreurs.prenom)}
                helperText={erreurs.prenom}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Nom"
                fullWidth
                value={formulaire.nom}
                onChange={handleChange("nom")}
                error={Boolean(erreurs.nom)}
                helperText={erreurs.nom}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Telephone"
                fullWidth
                value={formulaire.telephone}
                onChange={handleChange("telephone")}
                error={Boolean(erreurs.telephone)}
                helperText={erreurs.telephone}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Poste"
                fullWidth
                value={formulaire.poste}
                onChange={handleChange("poste")}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Email professionnel"
                fullWidth
                value={formulaire.emailProfessionnel}
                onChange={handleChange("emailProfessionnel")}
                error={Boolean(erreurs.emailProfessionnel)}
                helperText={erreurs.emailProfessionnel}
              />
            </Grid>
          </Grid>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} mt={3}>
            <Button
              type="submit"
              variant="contained"
              color="secondary"
              disabled={sauvegardeEnCours}
            >
              {sauvegardeEnCours ? <CircularProgress size={22} color="inherit" /> : "Enregistrer"}
            </Button>
            <Button
              type="button"
              variant="outlined"
              color="secondary"
              onClick={annulerEdition}
              disabled={sauvegardeEnCours}
            >
              Annuler
            </Button>
          </Stack>
        </Box>
      ) : null}
    </PageCard>
  );
};

export default MonProfilCard;
