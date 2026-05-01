import React, { useState } from "react";
import {
  Alert,
  Button,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";

import PageCard from "components/PageCard";
import PageView from "components/PageView";
import {
  useCreateEncaissementClientMutation,
  useGetClientsVenteQuery,
  useGetEncaissementsClientQuery,
  useGetFacturesVenteQuery,
} from "state/api";
import { PAYMENT_MODE_LABELS, formatCurrency, formatDate, getErrorMessage } from "../utils";

const EncaissementsVentePage = () => {
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
  const [recherche, setRecherche] = useState("");
  const [form, setForm] = useState({
    clientCode: "",
    factureNumero: "",
    modeEncaissement: "VIREMENT",
    montant: "",
    dateEncaissement: new Date().toISOString().slice(0, 10),
    referencePaiement: "",
    commentaire: "",
  });
  const [messageErreur, setMessageErreur] = useState("");

  const { data, isLoading, error } = useGetEncaissementsClientQuery({
    page: paginationModel.page + 1,
    limite: paginationModel.pageSize,
    recherche,
  });
  const { data: clientsData } = useGetClientsVenteQuery({ page: 1, limite: 200, actif: true });
  const { data: facturesData } = useGetFacturesVenteQuery({ page: 1, limite: 200 });
  const [createEncaissement, createState] = useCreateEncaissementClientMutation();

  const submit = async () => {
    setMessageErreur("");
    try {
      await createEncaissement({
        ...form,
        factureNumero: form.factureNumero || undefined,
        referencePaiement: form.referencePaiement || undefined,
        commentaire: form.commentaire || undefined,
      }).unwrap();
      setForm((current) => ({
        ...current,
        montant: "",
        referencePaiement: "",
        commentaire: "",
      }));
    } catch (submitError) {
      setMessageErreur(getErrorMessage(submitError, "Creation de l'encaissement impossible."));
    }
  };

  const columns = [
    { field: "dateEncaissement", headerName: "Date", flex: 0.8, minWidth: 120, valueFormatter: ({ value }) => formatDate(value) },
    { field: "client", headerName: "Client", flex: 1.2, minWidth: 180, valueGetter: ({ row }) => row.client?.nomEntreprise || row.client?.nom || "-" },
    { field: "facture", headerName: "Facture", flex: 1, minWidth: 150, valueGetter: ({ row }) => row.facture?.numero || "-" },
    { field: "modeEncaissement", headerName: "Mode", flex: 0.8, minWidth: 130, valueFormatter: ({ value }) => PAYMENT_MODE_LABELS[value] || value },
    { field: "montant", headerName: "Montant", flex: 0.8, minWidth: 130, valueFormatter: ({ value }) => formatCurrency(value) },
  ];

  return (
    <PageView title="Encaissements client" subtitle="Suivi des paiements, solde client et modes de reglement.">
      {error ? <Alert severity="error" sx={{ mb: 3 }}>{getErrorMessage(error, "Impossible de charger les encaissements.")}</Alert> : null}
      {messageErreur ? <Alert severity="error" sx={{ mb: 3 }}>{messageErreur}</Alert> : null}
      <Grid container spacing={3}>
        <Grid item xs={12} lg={7}>
          <PageCard>
            <Stack spacing={2}>
              <TextField label="Recherche" value={recherche} onChange={(event) => setRecherche(event.target.value)} />
              <DataGrid
                autoHeight
                rows={data?.items ?? []}
                columns={columns}
                getRowId={(row) => row.id}
                rowCount={data?.total ?? 0}
                loading={isLoading}
                paginationMode="server"
                paginationModel={paginationModel}
                onPaginationModelChange={setPaginationModel}
                pageSizeOptions={[10, 20, 50]}
                disableRowSelectionOnClick
              />
            </Stack>
          </PageCard>
        </Grid>
        <Grid item xs={12} lg={5}>
          <PageCard>
            <Typography variant="h5" fontWeight={700} mb={2}>Nouvel encaissement</Typography>
            <Stack spacing={2}>
              <TextField select label="Client" value={form.clientCode} onChange={(event) => setForm((current) => ({ ...current, clientCode: event.target.value }))}>
                {(clientsData?.items ?? []).map((client) => (
                  <MenuItem key={client.codeClient} value={client.codeClient}>{client.codeClient} - {client.nomEntreprise || client.nom}</MenuItem>
                ))}
              </TextField>
              <TextField select label="Facture liee" value={form.factureNumero} onChange={(event) => setForm((current) => ({ ...current, factureNumero: event.target.value }))}>
                <MenuItem value="">Aucune</MenuItem>
                {(facturesData?.items ?? []).map((facture) => (
                  <MenuItem key={facture.numero} value={facture.numero}>{facture.numero}</MenuItem>
                ))}
              </TextField>
              <TextField select label="Mode d'encaissement" value={form.modeEncaissement} onChange={(event) => setForm((current) => ({ ...current, modeEncaissement: event.target.value }))}>
                {Object.entries(PAYMENT_MODE_LABELS).map(([value, label]) => (
                  <MenuItem key={value} value={value}>{label}</MenuItem>
                ))}
              </TextField>
              <TextField label="Montant" type="number" value={form.montant} onChange={(event) => setForm((current) => ({ ...current, montant: event.target.value }))} />
              <TextField type="date" label="Date d'encaissement" value={form.dateEncaissement} onChange={(event) => setForm((current) => ({ ...current, dateEncaissement: event.target.value }))} InputLabelProps={{ shrink: true }} />
              <TextField label="Reference paiement" value={form.referencePaiement} onChange={(event) => setForm((current) => ({ ...current, referencePaiement: event.target.value }))} />
              <TextField label="Commentaire" multiline minRows={2} value={form.commentaire} onChange={(event) => setForm((current) => ({ ...current, commentaire: event.target.value }))} />
              <Button variant="contained" color="secondary" onClick={submit} disabled={createState.isLoading}>
                Enregistrer
              </Button>
            </Stack>
          </PageCard>
        </Grid>
      </Grid>
    </PageView>
  );
};

export default EncaissementsVentePage;
