import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Chip,
  CircularProgress,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import ExportButton from "components/documents/ExportButton";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import { openBusinessPrintDocument } from "components/businessPrint";
import {
  useCreateEmployeMutation,
  useGetDepartementsQuery,
  useGetEmployeQuery,
  useUpdateEmployeMutation,
} from "state/api";
import { EMPLOYEE_STATUS_OPTIONS, employeeStatusLabel, formatDate } from "../constants";

const initialForm = {
  prenom: "",
  nom: "",
  matricule: "",
  emailProfessionnel: "",
  telephone: "",
  poste: "",
  departementId: "",
  statutEmploye: "ACTIF",
  dateEmbauche: "",
};

const RhEmployeFormPage = ({ mode = "edit" }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const creation = mode === "create";
  const [formulaire, setFormulaire] = useState(initialForm);
  const [messageSucces, setMessageSucces] = useState("");
  const [messageErreur, setMessageErreur] = useState("");

  const { data: departementsData } = useGetDepartementsQuery({ page: 1, limite: 100, recherche: "" });
  const { data: employe, isLoading: employeLoading, isError: employeError } = useGetEmployeQuery(id, {
    skip: creation || !id,
  });
  const [creerEmploye, { isLoading: creationEnCours }] = useCreateEmployeMutation();
  const [mettreAJourEmploye, { isLoading: modificationEnCours }] = useUpdateEmployeMutation();
  const departements = departementsData?.items ?? [];

  useEffect(() => {
    if (employe) {
      setFormulaire({
        prenom: employe.prenom ?? "",
        nom: employe.nom ?? "",
        matricule: employe.matricule ?? "",
        emailProfessionnel: employe.emailProfessionnel ?? "",
        telephone: employe.telephone ?? "",
        poste: employe.poste ?? "",
        departementId: employe.departementId ?? "",
        statutEmploye: employe.statutEmploye ?? "ACTIF",
        dateEmbauche: employe.dateEmbauche ? new Date(employe.dateEmbauche).toISOString().slice(0, 10) : "",
      });
    }
  }, [employe]);

  const lecture = useMemo(() => {
    if (!employe) {
      return [];
    }
    return [
      ["Departement", employe.departement?.nom || "-"],
      ["Utilisateur lie", employe.utilisateur?.email || "Aucun"],
      ["Statut", employeeStatusLabel(employe.statutEmploye)],
      ["Date d'embauche", formatDate(employe.dateEmbauche)],
      ["Cree le", formatDate(employe.creeLe)],
    ];
  }, [employe]);

  const handleChange = (field) => (event) => {
    setFormulaire((courant) => ({ ...courant, [field]: event.target.value }));
    setMessageSucces("");
    setMessageErreur("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessageSucces("");
    setMessageErreur("");

    try {
      const payload = {
        ...formulaire,
        departementId: formulaire.departementId || undefined,
        emailProfessionnel: formulaire.emailProfessionnel || undefined,
        telephone: formulaire.telephone || undefined,
        dateEmbauche: formulaire.dateEmbauche || undefined,
      };

      if (creation) {
        const resultat = await creerEmploye(payload).unwrap();
        setMessageSucces("Employe cree avec succes.");
        navigate(`/rh/employes/${resultat.id}`, { replace: true });
      } else {
        await mettreAJourEmploye({ id, ...payload }).unwrap();
        setMessageSucces("Employe mis a jour avec succes.");
      }
    } catch (error) {
      const message = error?.data?.erreur?.message ?? error?.data?.message;
      setMessageErreur(Array.isArray(message) ? message.join(", ") : message || "L'enregistrement de l'employe a echoue.");
    }
  };

  const handleExportPdf = () => {
    if (!employe) {
      window.alert("Les donnees employe ne sont pas encore disponibles.");
      return;
    }

    openBusinessPrintDocument({
      title: "Fiche employe",
      subtitle: "Dossier RH et informations professionnelles",
      filename: `fiche-employe-${employe.matricule || employe.id}`,
      documentNumber: employe.matricule || employe.id,
      date: new Date().toLocaleString(),
      sections: [
        {
          title: "Informations personnelles",
          items: [
            { label: "Prenom", value: employe.prenom || "-" },
            { label: "Nom", value: employe.nom || "-" },
            { label: "Telephone", value: employe.telephone || "-" },
            { label: "Email professionnel", value: employe.emailProfessionnel || "-" },
          ],
        },
        {
          title: "Informations professionnelles",
          items: [
            { label: "Matricule", value: employe.matricule || "-" },
            { label: "Departement", value: employe.departement?.nom || "-" },
            { label: "Poste", value: employe.poste || "-" },
            { label: "Statut", value: employeeStatusLabel(employe.statutEmploye) },
          ],
        },
      ],
      columns: [
        { label: "Champ", key: "label" },
        { label: "Valeur", key: "value" },
      ],
      rows: [
        { label: "Date embauche", value: formatDate(employe.dateEmbauche) },
        { label: "Utilisateur lie", value: employe.utilisateur?.email || "Aucun" },
        { label: "Cree le", value: formatDate(employe.creeLe) },
      ],
      notes: ["Les absences recentes seront enrichies lorsque la timeline RH dediee sera exposee."],
    });
  };

  if (!creation && employeLoading) {
    return (
      <PageView title="Employe RH" subtitle="Chargement du dossier employe.">
        <CircularProgress />
      </PageView>
    );
  }

  if (!creation && employeError) {
    return (
      <PageView title="Employe RH" subtitle="Chargement du dossier employe.">
        <Alert severity="error">Impossible de charger le dossier employe.</Alert>
      </PageView>
    );
  }

  return (
    <PageView
      title={creation ? "Nouvel employe RH" : "Dossier employe RH"}
      subtitle={creation ? "Creation d'un employe dans le module RH." : "Consultation et edition du dossier employe."}
      actions={
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          {!creation ? <ExportButton onPdf={handleExportPdf} disabled={!employe} /> : null}
          <Button variant="outlined" color="secondary" onClick={() => navigate("/rh/employes")}>
            Retour a la liste
          </Button>
        </Stack>
      }
    >
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <PageCard>
            <Typography variant="h5" fontWeight="bold" mb={2}>
              Informations employe
            </Typography>
            {messageSucces ? <Alert severity="success" sx={{ mb: 2 }}>{messageSucces}</Alert> : null}
            {messageErreur ? <Alert severity="error" sx={{ mb: 2 }}>{messageErreur}</Alert> : null}
            <form onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField label="Prenom" fullWidth value={formulaire.prenom} onChange={handleChange("prenom")} required />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField label="Nom" fullWidth value={formulaire.nom} onChange={handleChange("nom")} required />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField label="Matricule" fullWidth value={formulaire.matricule} onChange={handleChange("matricule")} required />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField label="Poste / fonction" fullWidth value={formulaire.poste} onChange={handleChange("poste")} required />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField label="Email professionnel" type="email" fullWidth value={formulaire.emailProfessionnel} onChange={handleChange("emailProfessionnel")} />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField label="Telephone" fullWidth value={formulaire.telephone} onChange={handleChange("telephone")} />
                </Grid>
                <Grid item xs={12} md={4}>
                  <FormControl fullWidth>
                    <InputLabel>Departement</InputLabel>
                    <Select value={formulaire.departementId} label="Departement" onChange={handleChange("departementId")}>
                      <MenuItem value="">Aucun</MenuItem>
                      {departements.map((departement) => (
                        <MenuItem key={departement.id} value={departement.id}>{departement.nom}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={4}>
                  <FormControl fullWidth>
                    <InputLabel>Statut employe</InputLabel>
                    <Select value={formulaire.statutEmploye} label="Statut employe" onChange={handleChange("statutEmploye")}>
                      {EMPLOYEE_STATUS_OPTIONS.map((item) => (
                        <MenuItem key={item.value} value={item.value}>{item.label}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    label="Date d'embauche"
                    type="date"
                    fullWidth
                    value={formulaire.dateEmbauche}
                    onChange={handleChange("dateEmbauche")}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
              </Grid>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} mt={3}>
                <Button type="submit" variant="contained" color="secondary" disabled={creationEnCours || modificationEnCours}>
                  {creationEnCours || modificationEnCours ? <CircularProgress size={22} color="inherit" /> : creation ? "Creer l'employe" : "Enregistrer"}
                </Button>
                <Button type="button" variant="outlined" color="secondary" onClick={() => navigate("/rh/employes")}>
                  Annuler
                </Button>
              </Stack>
            </form>
          </PageCard>
        </Grid>
        <Grid item xs={12} md={4}>
          <PageCard sx={{ height: "100%" }}>
            <Typography variant="h5" fontWeight="bold" mb={2}>
              Resume dossier
            </Typography>
            {creation ? (
              <Typography color="text.secondary">
                Le dossier sera disponible apres creation, avec le rattachement utilisateur si necessaire.
              </Typography>
            ) : (
              <Stack spacing={1.25}>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Chip label={employeeStatusLabel(employe?.statutEmploye)} color="secondary" variant="outlined" />
                  <Chip label={employe?.departement?.nom || "Sans departement"} variant="outlined" />
                </Stack>
                {lecture.map(([label, value]) => (
                  <Stack key={label} direction="row" justifyContent="space-between" spacing={1}>
                    <Typography color="text.secondary">{label}</Typography>
                    <Typography fontWeight={600} textAlign="right">{value}</Typography>
                  </Stack>
                ))}
              </Stack>
            )}
          </PageCard>
        </Grid>
      </Grid>
    </PageView>
  );
};

export default RhEmployeFormPage;
