import React, { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Checkbox,
  CircularProgress,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import {
  useCreateRhAbsenceMutation,
  useGetEmployesQuery,
  useGetRhAbsenceQuery,
  useUpdateRhAbsenceMutation,
} from "state/api";
import {
  ABSENCE_STATUS_OPTIONS,
  ABSENCE_TYPE_OPTIONS,
  absenceStatusLabel,
  absenceTypeLabel,
  formatDate,
} from "../constants";

const initialForm = {
  employeId: "",
  typeAbsence: "ABSENCE_SIMPLE",
  statut: "EN_ATTENTE",
  estCongeMaladie: false,
  dateDebut: "",
  dateFin: "",
  motif: "",
  commentaire: "",
};

const RhAbsenceFormPage = ({ mode = "edit" }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const creation = mode === "create";
  const [formulaire, setFormulaire] = useState(initialForm);
  const [messageSucces, setMessageSucces] = useState("");
  const [messageErreur, setMessageErreur] = useState("");

  const { data: employesData } = useGetEmployesQuery({ page: 1, limite: 100, recherche: "" });
  const { data: absence, isLoading: absenceLoading, isError: absenceError } = useGetRhAbsenceQuery(id, {
    skip: creation || !id,
  });
  const [creerAbsence, { isLoading: creationEnCours }] = useCreateRhAbsenceMutation();
  const [mettreAJourAbsence, { isLoading: modificationEnCours }] = useUpdateRhAbsenceMutation();
  const employes = employesData?.items ?? [];

  useEffect(() => {
    if (absence) {
      setFormulaire({
        employeId: absence.employeId ?? "",
        typeAbsence: absence.typeAbsence ?? "ABSENCE_SIMPLE",
        statut: absence.statut ?? "EN_ATTENTE",
        estCongeMaladie: Boolean(absence.estCongeMaladie),
        dateDebut: absence.dateDebut ? new Date(absence.dateDebut).toISOString().slice(0, 10) : "",
        dateFin: absence.dateFin ? new Date(absence.dateFin).toISOString().slice(0, 10) : "",
        motif: absence.motif ?? "",
        commentaire: absence.commentaire ?? "",
      });
    }
  }, [absence]);

  const handleChange = (field) => (event) => {
    const value = field === "estCongeMaladie" ? event.target.checked : event.target.value;
    setFormulaire((courant) => {
      const suivant = { ...courant, [field]: value };
      if (field === "typeAbsence" && value === "CONGE_MALADIE") {
        suivant.estCongeMaladie = true;
      }
      return suivant;
    });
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
        commentaire: formulaire.commentaire || undefined,
        estCongeMaladie:
          formulaire.typeAbsence === "CONGE_MALADIE" ? true : formulaire.estCongeMaladie,
      };

      if (creation) {
        const resultat = await creerAbsence(payload).unwrap();
        setMessageSucces("Absence creee avec succes.");
        navigate(`/rh/absences/${resultat.id}`, { replace: true });
      } else {
        await mettreAJourAbsence({ id, ...payload }).unwrap();
        setMessageSucces("Absence mise a jour avec succes.");
      }
    } catch (error) {
      const message = error?.data?.erreur?.message ?? error?.data?.message;
      setMessageErreur(Array.isArray(message) ? message.join(", ") : message || "L'enregistrement de l'absence a echoue.");
    }
  };

  if (!creation && absenceLoading) {
    return (
      <PageView title="Absence RH" subtitle="Chargement de la fiche d'absence.">
        <CircularProgress />
      </PageView>
    );
  }

  if (!creation && absenceError) {
    return (
      <PageView title="Absence RH" subtitle="Chargement de la fiche d'absence.">
        <Alert severity="error">Impossible de charger cette absence.</Alert>
      </PageView>
    );
  }

  return (
    <PageView
      title={creation ? "Nouvelle absence RH" : "Fiche absence RH"}
      subtitle={creation ? "Saisie d'une absence simple ou d'un conge maladie." : "Consultation et mise a jour d'une entree d'absence."}
      actions={
        <Button variant="outlined" color="secondary" onClick={() => navigate("/rh/absences")}>
          Retour a la liste
        </Button>
      }
    >
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <PageCard>
            <Typography variant="h5" fontWeight="bold" mb={2}>
              Informations absence
            </Typography>
            {messageSucces ? <Alert severity="success" sx={{ mb: 2 }}>{messageSucces}</Alert> : null}
            {messageErreur ? <Alert severity="error" sx={{ mb: 2 }}>{messageErreur}</Alert> : null}
            <form onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Employe</InputLabel>
                    <Select value={formulaire.employeId} label="Employe" onChange={handleChange("employeId")} required>
                      {employes.map((employe) => (
                        <MenuItem key={employe.id} value={employe.id}>
                          {[employe.prenom, employe.nom].filter(Boolean).join(" ")} - {employe.matricule}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={3}>
                  <FormControl fullWidth>
                    <InputLabel>Type</InputLabel>
                    <Select value={formulaire.typeAbsence} label="Type" onChange={handleChange("typeAbsence")}>
                      {ABSENCE_TYPE_OPTIONS.map((item) => (
                        <MenuItem key={item.value} value={item.value}>{item.label}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={3}>
                  <FormControl fullWidth>
                    <InputLabel>Statut</InputLabel>
                    <Select value={formulaire.statut} label="Statut" onChange={handleChange("statut")}>
                      {ABSENCE_STATUS_OPTIONS.map((item) => (
                        <MenuItem key={item.value} value={item.value}>{item.label}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField label="Date debut" type="date" fullWidth value={formulaire.dateDebut} onChange={handleChange("dateDebut")} InputLabelProps={{ shrink: true }} required />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField label="Date fin" type="date" fullWidth value={formulaire.dateFin} onChange={handleChange("dateFin")} InputLabelProps={{ shrink: true }} required />
                </Grid>
                <Grid item xs={12}>
                  <TextField label="Motif" fullWidth value={formulaire.motif} onChange={handleChange("motif")} required />
                </Grid>
                <Grid item xs={12}>
                  <TextField label="Commentaire" fullWidth multiline minRows={4} value={formulaire.commentaire} onChange={handleChange("commentaire")} />
                </Grid>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={<Checkbox checked={formulaire.typeAbsence === "CONGE_MALADIE" ? true : formulaire.estCongeMaladie} onChange={handleChange("estCongeMaladie")} disabled={formulaire.typeAbsence === "CONGE_MALADIE"} />}
                    label="Marquer comme conge maladie"
                  />
                </Grid>
              </Grid>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} mt={3}>
                <Button type="submit" variant="contained" color="secondary" disabled={creationEnCours || modificationEnCours}>
                  {creationEnCours || modificationEnCours ? <CircularProgress size={22} color="inherit" /> : creation ? "Creer l'absence" : "Enregistrer"}
                </Button>
                <Button type="button" variant="outlined" color="secondary" onClick={() => navigate("/rh/absences")}>
                  Annuler
                </Button>
              </Stack>
            </form>
          </PageCard>
        </Grid>
        <Grid item xs={12} md={4}>
          <PageCard sx={{ height: "100%" }}>
            <Typography variant="h5" fontWeight="bold" mb={2}>
              Resume fiche
            </Typography>
            {creation ? (
              <Typography color="text.secondary">
                Une fois creee, la fiche affichera l'employe, le type, la periode et le statut de traitement.
              </Typography>
            ) : (
              <Stack spacing={1.25}>
                <Stack direction="row" justifyContent="space-between" spacing={1}>
                  <Typography color="text.secondary">Employe</Typography>
                  <Typography fontWeight={600} textAlign="right">
                    {[absence?.employe?.prenom, absence?.employe?.nom].filter(Boolean).join(" ") || "-"}
                  </Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between" spacing={1}>
                  <Typography color="text.secondary">Type</Typography>
                  <Typography fontWeight={600}>{absenceTypeLabel(absence?.typeAbsence)}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between" spacing={1}>
                  <Typography color="text.secondary">Statut</Typography>
                  <Typography fontWeight={600}>{absenceStatusLabel(absence?.statut)}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between" spacing={1}>
                  <Typography color="text.secondary">Periode</Typography>
                  <Typography fontWeight={600} textAlign="right">
                    {formatDate(absence?.dateDebut)} au {formatDate(absence?.dateFin)}
                  </Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between" spacing={1}>
                  <Typography color="text.secondary">Conge maladie</Typography>
                  <Typography fontWeight={600}>{absence?.estCongeMaladie ? "Oui" : "Non"}</Typography>
                </Stack>
              </Stack>
            )}
          </PageCard>
        </Grid>
      </Grid>
    </PageView>
  );
};

export default RhAbsenceFormPage;
