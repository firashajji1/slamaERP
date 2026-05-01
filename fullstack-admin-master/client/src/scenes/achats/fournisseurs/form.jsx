import React, { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Chip,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

import ExportButton from "components/documents/ExportButton";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import { openBusinessPrintDocument } from "components/businessPrint";
import {
  useCreateFournisseurMutation,
  useGetFournisseurQuery,
  useUpdateFournisseurMutation,
} from "state/api";
import { formatDecimal, getErrorMessage } from "../utils";

const defaultForm = {
  codeFournisseur: "",
  nom: "",
  nomEntreprise: "",
  matriculeFiscal: "",
  rib: "",
  telephone: "",
  email: "",
  adresse: "",
  ville: "",
  pays: "",
  plafondCredit: "0",
  notes: "",
  actif: true,
};

const FournisseurFormPage = ({ mode = "create" }) => {
  const navigate = useNavigate();
  const { code = "" } = useParams();
  const [searchParams] = useSearchParams();
  const lectureSeule = mode === "view" || searchParams.get("mode") === "view";
  const estCreation = mode === "create";

  const { data, isLoading } = useGetFournisseurQuery(code, { skip: estCreation || !code });
  const [createFournisseur, createState] = useCreateFournisseurMutation();
  const [updateFournisseur, updateState] = useUpdateFournisseurMutation();
  const [form, setForm] = useState(defaultForm);
  const [messageErreur, setMessageErreur] = useState("");

  useEffect(() => {
    if (estCreation) {
      setForm(defaultForm);
      return;
    }

    if (data) {
      setForm({
        codeFournisseur: data.codeFournisseur || "",
        nom: data.nom || "",
        nomEntreprise: data.nomEntreprise || "",
        matriculeFiscal: data.matriculeFiscal || "",
        rib: data.rib || "",
        telephone: data.telephone || "",
        email: data.email || "",
        adresse: data.adresse || "",
        ville: data.ville || "",
        pays: data.pays || "",
        plafondCredit: String(data.plafondCredit ?? "0"),
        notes: data.notes || "",
        actif: Boolean(data.actif),
      });
    }
  }, [data, estCreation]);

  const handleSubmit = async () => {
    setMessageErreur("");

    const payload = {
      ...form,
      nomEntreprise: form.nomEntreprise || undefined,
      matriculeFiscal: form.matriculeFiscal || undefined,
      rib: form.rib || undefined,
      notes: form.notes || undefined,
      plafondCredit: form.plafondCredit || "0",
    };

    try {
      if (estCreation) {
        await createFournisseur(payload).unwrap();
      } else {
        await updateFournisseur({ code, ...payload }).unwrap();
      }
      navigate("/achats/fournisseurs");
    } catch (error) {
      setMessageErreur(getErrorMessage(error, "Impossible d'enregistrer le fournisseur."));
    }
  };

  const handleExportPdf = () => {
    if (!data) {
      window.alert("Les donnees fournisseur ne sont pas encore disponibles.");
      return;
    }

    openBusinessPrintDocument({
      title: "Fiche fournisseur",
      subtitle: "Referentiel achat et informations de credit",
      filename: `fiche-fournisseur-${data.codeFournisseur}`,
      documentNumber: data.codeFournisseur,
      date: new Date().toLocaleString(),
      sections: [
        {
          title: "Identification",
          items: [
            { label: "Code fournisseur", value: data.codeFournisseur },
            { label: "Nom", value: data.nom || "-" },
            { label: "Entreprise", value: data.nomEntreprise || "-" },
            { label: "Matricule fiscal", value: data.matriculeFiscal || "-" },
          ],
        },
        {
          title: "Coordonnees",
          items: [
            { label: "Telephone", value: data.telephone || "-" },
            { label: "Email", value: data.email || "-" },
            { label: "Adresse", value: data.adresse || "-" },
            { label: "Ville / pays", value: [data.ville, data.pays].filter(Boolean).join(" / ") || "-" },
          ],
        },
        {
          title: "Finance",
          items: [
            { label: "RIB", value: data.rib || "-" },
            { label: "Plafond credit", value: formatDecimal(data.plafondCredit) },
            { label: "Solde courant", value: formatDecimal(data.soldeCourant) },
            { label: "Statut", value: data.actif ? "Actif" : "Inactif" },
          ],
        },
      ],
      columns: [
        { label: "Champ", key: "label" },
        { label: "Valeur", key: "value" },
      ],
      rows: [
        { label: "Notes", value: data.notes || "-" },
        { label: "Commandes", value: `${data._count?.bonsCommande ?? 0}` },
        { label: "Receptions", value: `${data._count?.bonsReception ?? 0}` },
      ],
      notes: ["Fiche fournisseur exportee depuis SlamaERP."],
    });
  };

  return (
    <PageView
      title={estCreation ? "Nouveau fournisseur" : lectureSeule ? "Fournisseur" : "Modifier fournisseur"}
      subtitle="Fiche fournisseur persistante, geree par code et prete pour les flux d'achat futurs."
      actions={
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          {!estCreation ? <ExportButton onPdf={handleExportPdf} disabled={!data} /> : null}
          <Button variant="outlined" onClick={() => navigate("/achats/fournisseurs")}>
            Retour
          </Button>
        </Stack>
      }
    >
      {messageErreur ? <Alert severity="error" sx={{ mb: 3 }}>{messageErreur}</Alert> : null}

      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <PageCard>
            <Stack spacing={2.5}>
              {estCreation ? (
                <TextField
                  label="Code fournisseur"
                  value={form.codeFournisseur}
                  onChange={(event) => setForm((current) => ({ ...current, codeFournisseur: event.target.value }))}
                  disabled={lectureSeule}
                  fullWidth
                />
              ) : (
                <TextField label="Code fournisseur" value={form.codeFournisseur} disabled fullWidth />
              )}

              <TextField
                label="Nom"
                value={form.nom}
                onChange={(event) => setForm((current) => ({ ...current, nom: event.target.value }))}
                disabled={lectureSeule}
                fullWidth
              />

              <TextField
                label="Nom entreprise"
                value={form.nomEntreprise}
                onChange={(event) => setForm((current) => ({ ...current, nomEntreprise: event.target.value }))}
                disabled={lectureSeule}
                fullWidth
              />

              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    label="Matricule fiscal"
                    value={form.matriculeFiscal}
                    onChange={(event) => setForm((current) => ({ ...current, matriculeFiscal: event.target.value }))}
                    disabled={lectureSeule}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    label="RIB"
                    value={form.rib}
                    onChange={(event) => setForm((current) => ({ ...current, rib: event.target.value }))}
                    disabled={lectureSeule}
                    fullWidth
                  />
                </Grid>
              </Grid>

              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    label="Telephone"
                    value={form.telephone}
                    onChange={(event) => setForm((current) => ({ ...current, telephone: event.target.value }))}
                    disabled={lectureSeule}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    label="Email"
                    value={form.email}
                    onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                    disabled={lectureSeule}
                    fullWidth
                  />
                </Grid>
              </Grid>

              <TextField
                label="Adresse"
                value={form.adresse}
                onChange={(event) => setForm((current) => ({ ...current, adresse: event.target.value }))}
                disabled={lectureSeule}
                fullWidth
              />

              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    label="Ville"
                    value={form.ville}
                    onChange={(event) => setForm((current) => ({ ...current, ville: event.target.value }))}
                    disabled={lectureSeule}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    label="Pays"
                    value={form.pays}
                    onChange={(event) => setForm((current) => ({ ...current, pays: event.target.value }))}
                    disabled={lectureSeule}
                    fullWidth
                  />
                </Grid>
              </Grid>

              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    label="Plafond credit"
                    value={form.plafondCredit}
                    onChange={(event) => setForm((current) => ({ ...current, plafondCredit: event.target.value }))}
                    disabled={lectureSeule}
                    type="number"
                    inputProps={{ min: 0, step: "0.001" }}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Actif</InputLabel>
                    <Select
                      value={String(form.actif)}
                      label="Actif"
                      onChange={(event) => setForm((current) => ({ ...current, actif: event.target.value === "true" }))}
                      disabled={lectureSeule}
                    >
                      <MenuItem value="true">Oui</MenuItem>
                      <MenuItem value="false">Non</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <TextField
                label="Notes"
                value={form.notes}
                onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
                disabled={lectureSeule}
                fullWidth
                multiline
                minRows={3}
              />

              <Stack direction="row" justifyContent="flex-end" spacing={1.5}>
                <Button variant="outlined" onClick={() => navigate("/achats/fournisseurs")}>
                  Annuler
                </Button>
                {!lectureSeule ? (
                  <Button
                    variant="contained"
                    color="secondary"
                    onClick={handleSubmit}
                    disabled={createState.isLoading || updateState.isLoading || isLoading}
                  >
                    Enregistrer
                  </Button>
                ) : null}
              </Stack>
            </Stack>
          </PageCard>
        </Grid>

        <Grid item xs={12} lg={4}>
          <PageCard>
            <Stack spacing={1.5}>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Chip label={form.actif ? "Actif" : "Inactif"} color={form.actif ? "success" : "default"} variant="outlined" />
                <Chip label={`Plafond ${formatDecimal(form.plafondCredit)}`} color="secondary" variant="outlined" />
              </Stack>
              <Typography variant="body2" color="text.secondary">
                Solde courant: {formatDecimal(data?.soldeCourant)}
              </Typography>
              <Alert severity="info">
                Le solde courant est pilote par les flux futurs d'achat. Il est conserve cote base, sans saisie manuelle ici.
              </Alert>
            </Stack>
          </PageCard>
        </Grid>
      </Grid>
    </PageView>
  );
};

export default FournisseurFormPage;
