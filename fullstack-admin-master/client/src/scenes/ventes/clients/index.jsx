import React, { useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Button,
  Chip,
  Stack,
  TextField,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { AddOutlined } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

import PageCard from "components/PageCard";
import PageView from "components/PageView";
import { useDeleteClientVenteMutation, useGetClientsVenteQuery } from "state/api";
import { formatCurrency, getErrorMessage, getInitiales } from "../utils";

const ClientsVentePage = () => {
  const navigate = useNavigate();
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
  const [recherche, setRecherche] = useState("");
  const { data, isLoading, error } = useGetClientsVenteQuery({
    page: paginationModel.page + 1,
    limite: paginationModel.pageSize,
    recherche,
  });
  const [deleteClient] = useDeleteClientVenteMutation();

  const columns = useMemo(
    () => [
      {
        field: "identite",
        headerName: "Client",
        flex: 1.6,
        minWidth: 220,
        renderCell: ({ row }) => (
          <Stack direction="row" spacing={1.25} alignItems="center">
            <Avatar sx={{ width: 32, height: 32, bgcolor: "secondary.main", color: "primary.contrastText" }}>
              {getInitiales(row.nom?.split(" ")[0], row.nomEntreprise || row.nom)}
            </Avatar>
            <Stack>
              <span>{row.nomEntreprise || row.nom}</span>
              <small>{row.codeClient}</small>
            </Stack>
          </Stack>
        ),
      },
      { field: "telephone", headerName: "Telephone", flex: 0.9, minWidth: 130 },
      { field: "email", headerName: "Email", flex: 1.2, minWidth: 180 },
      { field: "ville", headerName: "Ville", flex: 0.8, minWidth: 130 },
      {
        field: "plafondCredit",
        headerName: "Plafond",
        flex: 0.8,
        minWidth: 120,
        valueFormatter: ({ value }) => formatCurrency(value),
      },
      {
        field: "soldeCourant",
        headerName: "Solde",
        flex: 0.8,
        minWidth: 120,
        valueFormatter: ({ value }) => formatCurrency(value),
      },
      {
        field: "actif",
        headerName: "Statut",
        flex: 0.7,
        minWidth: 120,
        renderCell: ({ value }) => (
          <Chip size="small" label={value ? "Actif" : "Inactif"} color={value ? "success" : "default"} variant="outlined" />
        ),
      },
      {
        field: "actions",
        headerName: "Actions",
        sortable: false,
        filterable: false,
        minWidth: 180,
        renderCell: ({ row }) => (
          <Stack direction="row" spacing={1}>
            <Button size="small" onClick={() => navigate(`/ventes/clients/${encodeURIComponent(row.codeClient)}`)}>Voir</Button>
            <Button size="small" color="error" onClick={() => deleteClient(row.codeClient)}>
              Desactiver
            </Button>
          </Stack>
        ),
      },
    ],
    [deleteClient, navigate]
  );

  return (
    <PageView
      title="Clients ventes"
      subtitle="Base client avec recherche, pagination, solde et plafond de credit."
      actions={
        <Button variant="contained" color="secondary" startIcon={<AddOutlined />} onClick={() => navigate("/ventes/clients/nouveau")}>
          Nouveau client
        </Button>
      }
    >
      {error ? <Alert severity="error" sx={{ mb: 3 }}>{getErrorMessage(error, "Impossible de charger les clients.")}</Alert> : null}
      <PageCard>
        <Stack spacing={2}>
          <TextField label="Recherche client" value={recherche} onChange={(event) => setRecherche(event.target.value)} />
          <DataGrid
            autoHeight
            rows={data?.items ?? []}
            columns={columns}
            getRowId={(row) => row.codeClient}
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
    </PageView>
  );
};

export default ClientsVentePage;
