import React, { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Button,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";

import PageCard from "components/PageCard";
import PageView from "components/PageView";
import {
  useCreateClientVenteMutation,
  useGetClientVenteQuery,
  useUpdateClientVenteMutation,
} from "state/api";
import { formatCurrency, getErrorMessage, getInitiales } from "../utils";

const emptyForm = {
  codeClient: "",
  nom: "",
  nomEntreprise: "",
  matriculeFiscal: "",
  telephone: "",
  email: "",
  adresse: "",
  ville: "",
  pays: "",
  plafondCredit: "0",
  soldeCourant: "0",
  notes: "",
};

const ClientVentePage = () => {
  const navigate = useNavigate();
  const { codeClient = "" } = useParams();
  const isCreate = codeClient === "nouveau" || !codeClient;
  const [form, setForm] = useState(emptyForm);
  const [messageErreur, setMessageErreur] = useState("");
  const { data, isLoading } = useGetClientVenteQuery(codeClient, { skip: isCreate });
  const [createClient, createState] = useCreateClientVenteMutation();
  const [updateClient, updateState] = useUpdateClientVenteMutation();

  useEffect(() => {
    if (!data) {
      return;
    }

    setForm({
      codeClient: data.codeClient || "",
      nom: data.nom || "",
      nomEntreprise: data.nomEntreprise || "",
      matriculeFiscal: data.matriculeFiscal || "",
      telephone: data.telephone || "",
      email: data.email || "",
      adresse: data.adresse || "",
      ville: data.ville || "",
      pays: data.pays || "",
      plafondCredit: String(data.plafondCredit ?? "0"),
      soldeCourant: String(data.soldeCourant ?? "0"),
      notes: data.notes || "",
    });
  }, [data]);

  const submit = async () => {
    setMessageErreur("");
    const payload = {
      ...form,
      plafondCredit: Number(form.plafondCredit || 0),
      soldeCourant: Number(form.soldeCourant || 0),
    };

    try {
      const result = isCreate
        ? await createClient(payload).unwrap()
        : await updateClient({ codeClient, ...payload }).unwrap();
      navigate(`/ventes/clients/${encodeURIComponent(result.codeClient || codeClient)}`, { replace: true });
    } catch (error) {
      setMessageErreur(getErrorMessage(error, "Enregistrement du client impossible."));
    }
  };

  return (
    <PageView
      title={isCreate ? "Nouveau client" : "Fiche client"}
      subtitle="Informations generales, credit, solde et historique commercial."
      actions={<Button variant="outlined" onClick={() => navigate("/ventes/clients")}>Retour</Button>}
    >
      {messageErreur ? <Alert severity="error" sx={{ mb: 3 }}>{messageErreur}</Alert> : null}
      {!isCreate && isLoading ? <Alert severity="info" sx={{ mb: 3 }}>Chargement du client...</Alert> : null}
      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <PageCard>
            <Grid container spacing={2}>
              {[
                ["codeClient", "Code client"],
                ["nom", "Nom"],
                ["nomEntreprise", "Entreprise"],
                ["matriculeFiscal", "Matricule fiscal"],
                ["telephone", "Telephone"],
                ["email", "Email"],
                ["adresse", "Adresse"],
                ["ville", "Ville"],
                ["pays", "Pays"],
                ["plafondCredit", "Plafond credit"],
                ["soldeCourant", "Solde courant"],
              ].map(([field, label]) => (
                <Grid item xs={12} md={field === "adresse" ? 12 : 6} key={field}>
                  <TextField
                    label={label}
                    fullWidth
                    value={form[field]}
                    disabled={!isCreate && field === "codeClient"}
                    onChange={(event) => setForm((current) => ({ ...current, [field]: event.target.value }))}
                  />
                </Grid>
              ))}
              <Grid item xs={12}>
                <TextField label="Notes" fullWidth multiline minRows={3} value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} />
              </Grid>
            </Grid>

            <Stack direction="row" spacing={1.25} justifyContent="flex-end" mt={3}>
              <Button variant="contained" color="secondary" onClick={submit} disabled={createState.isLoading || updateState.isLoading}>
                Enregistrer
              </Button>
            </Stack>
          </PageCard>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Stack spacing={3}>
            <PageCard>
              <Stack spacing={1.5} alignItems="center">
                <Avatar sx={{ width: 72, height: 72, bgcolor: "secondary.main", color: "primary.contrastText" }}>
                  {getInitiales(form.nom?.split(" ")[0], form.nomEntreprise || form.nom)}
                </Avatar>
                <Typography variant="h6" fontWeight={700}>{form.nomEntreprise || form.nom || "Client"}</Typography>
                <Typography variant="body2" color="text.secondary">{form.codeClient || "Code a definir"}</Typography>
              </Stack>
            </PageCard>
            {!isCreate && data ? (
              <PageCard>
                <Typography variant="h6" mb={2}>Solde et credit</Typography>
                <Stack spacing={1}>
                  <Typography color="text.secondary">Plafond: {formatCurrency(data.plafondCredit)}</Typography>
                  <Typography color="text.secondary">Solde courant: {formatCurrency(data.soldeCourant)}</Typography>
                  <Typography color="text.secondary">Disponible: {formatCurrency(data.disponible)}</Typography>
                </Stack>
              </PageCard>
            ) : null}
          </Stack>
        </Grid>
      </Grid>
    </PageView>
  );
};

export default ClientVentePage;
