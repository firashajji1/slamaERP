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
  useCreateAvoirVenteMutation,
  useGetAvoirsVenteQuery,
  useGetClientsVenteQuery,
  useGetFacturesVenteQuery,
} from "state/api";
import { SALES_STATUS_LABELS, formatCurrency, formatDate, getErrorMessage } from "../utils";

const AvoirsVentePage = () => {
  const [recherche, setRecherche] = useState("");
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
  const [form, setForm] = useState({
    clientCode: "",
    factureNumero: "",
    dateDocument: new Date().toISOString().slice(0, 10),
    commentaire: "",
    statut: "BROUILLON",
    designation: "",
    quantite: "1",
    prixUnitaireHt: "0",
    tauxTva: "TVA_19",
  });
  const [messageErreur, setMessageErreur] = useState("");

  const { data, isLoading, error } = useGetAvoirsVenteQuery({
    page: paginationModel.page + 1,
    limite: paginationModel.pageSize,
    recherche,
  });
  const { data: clientsData } = useGetClientsVenteQuery({ page: 1, limite: 200, actif: true });
  const { data: facturesData } = useGetFacturesVenteQuery({ page: 1, limite: 200 });
  const [createAvoir, createState] = useCreateAvoirVenteMutation();

  const submit = async () => {
    setMessageErreur("");
    try {
      await createAvoir({
        clientCode: form.clientCode,
        factureNumero: form.factureNumero || undefined,
        dateDocument: form.dateDocument,
        statut: form.statut,
        commentaire: form.commentaire || undefined,
        lignes: [{
          designation: form.designation,
          quantite: form.quantite,
          prixUnitaireHt: form.prixUnitaireHt,
          tauxTva: form.tauxTva,
          ordre: 1,
        }],
      }).unwrap();
      setForm((current) => ({
        ...current,
        commentaire: "",
        designation: "",
        quantite: "1",
        prixUnitaireHt: "0",
      }));
    } catch (submitError) {
      setMessageErreur(getErrorMessage(submitError, "Creation de l'avoir impossible."));
    }
  };

  const columns = [
    { field: "numero", headerName: "Numero", flex: 1.1, minWidth: 170 },
    { field: "client", headerName: "Client", flex: 1.3, minWidth: 170, valueGetter: ({ row }) => row.client?.nomEntreprise || row.client?.nom || "-" },
    { field: "dateDocument", headerName: "Date", flex: 0.8, minWidth: 120, valueFormatter: ({ value }) => formatDate(value) },
    { field: "statut", headerName: "Statut", flex: 0.8, minWidth: 140, valueFormatter: ({ value }) => SALES_STATUS_LABELS[value] || value },
    { field: "totalTtc", headerName: "Total TTC", flex: 0.8, minWidth: 130, valueFormatter: ({ value }) => formatCurrency(value) },
  ];

  return (
    <PageView title="Avoirs client" subtitle="Creation simple d'avoirs et suivi des retours commerciaux.">
      {error ? <Alert severity="error" sx={{ mb: 3 }}>{getErrorMessage(error, "Impossible de charger les avoirs.")}</Alert> : null}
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
                getRowId={(row) => row.numero}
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
            <Typography variant="h5" fontWeight={700} mb={2}>Nouvel avoir</Typography>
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
              <TextField type="date" label="Date" value={form.dateDocument} onChange={(event) => setForm((current) => ({ ...current, dateDocument: event.target.value }))} InputLabelProps={{ shrink: true }} />
              <TextField select label="Statut" value={form.statut} onChange={(event) => setForm((current) => ({ ...current, statut: event.target.value }))}>
                <MenuItem value="BROUILLON">Brouillon</MenuItem>
                <MenuItem value="VALIDEE">Validee</MenuItem>
              </TextField>
              <TextField label="Designation" value={form.designation} onChange={(event) => setForm((current) => ({ ...current, designation: event.target.value }))} />
              <TextField label="Quantite" type="number" value={form.quantite} onChange={(event) => setForm((current) => ({ ...current, quantite: event.target.value }))} />
              <TextField label="Prix HT" type="number" value={form.prixUnitaireHt} onChange={(event) => setForm((current) => ({ ...current, prixUnitaireHt: event.target.value }))} />
              <TextField select label="TVA" value={form.tauxTva} onChange={(event) => setForm((current) => ({ ...current, tauxTva: event.target.value }))}>
                <MenuItem value="TVA_0">0%</MenuItem>
                <MenuItem value="TVA_7">7%</MenuItem>
                <MenuItem value="TVA_12">12%</MenuItem>
                <MenuItem value="TVA_19">19%</MenuItem>
              </TextField>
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

export default AvoirsVentePage;
