import React, { useMemo, useState } from "react";
import {
  Alert,
  Button,
  Chip,
  MenuItem,
  Stack,
  TextField,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { AddOutlined } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

import PageCard from "components/PageCard";
import PageView from "components/PageView";
import { SALES_STATUS_COLOR, SALES_STATUS_LABELS, formatCurrency, formatDate, getErrorMessage } from "./utils";

const listConfigs = {
  devis: {
    title: "Devis ventes",
    subtitle: "Brouillons, validation commerciale et transformation en commande.",
    newPath: "/ventes/devis/nouveau",
    detailBasePath: "/ventes/devis",
  },
  commandes: {
    title: "Commandes client",
    subtitle: "Suivi des commandes, du credit client et des transformations logistiques.",
    newPath: "/ventes/commandes/nouveau",
    detailBasePath: "/ventes/commandes",
  },
  livraisons: {
    title: "Bons de livraison",
    subtitle: "Preparation, validation et impact stock sur les produits finis.",
    newPath: "/ventes/livraisons/nouveau",
    detailBasePath: "/ventes/livraisons",
  },
  factures: {
    title: "Factures client",
    subtitle: "Facturation client et suivi des paiements.",
    newPath: "/ventes/factures/nouveau",
    detailBasePath: "/ventes/factures",
  },
};

const DocumentListPage = ({ type, useListQuery }) => {
  const navigate = useNavigate();
  const config = listConfigs[type];
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
  const [recherche, setRecherche] = useState("");
  const [statut, setStatut] = useState("");
  const { data, isLoading, error } = useListQuery({
    page: paginationModel.page + 1,
    limite: paginationModel.pageSize,
    recherche,
    statut,
  });

  const rows = data?.items ?? [];

  const columns = useMemo(
    () => [
      { field: "numero", headerName: "Numero", flex: 1.2, minWidth: 180 },
      {
        field: "client",
        headerName: "Client",
        flex: 1.4,
        minWidth: 180,
        valueGetter: ({ row }) => row.client?.nomEntreprise || row.client?.nom || "-",
      },
      {
        field: "dateDocument",
        headerName: "Date",
        flex: 0.8,
        minWidth: 120,
        valueFormatter: ({ value }) => formatDate(value),
      },
      {
        field: "statut",
        headerName: "Statut",
        flex: 0.9,
        minWidth: 160,
        renderCell: ({ value }) => (
          <Chip
            size="small"
            label={SALES_STATUS_LABELS[value] || value || "-"}
            color={SALES_STATUS_COLOR[value] || "default"}
            variant="outlined"
          />
        ),
      },
      {
        field: "totalTtc",
        headerName: "Total TTC",
        flex: 0.9,
        minWidth: 140,
        valueFormatter: ({ value }) => formatCurrency(value),
      },
      {
        field: "actions",
        headerName: "Action",
        sortable: false,
        filterable: false,
        minWidth: 130,
        renderCell: ({ row }) => (
          <Button size="small" onClick={() => navigate(`${config.detailBasePath}/${encodeURIComponent(row.numero)}`)}>
            Voir
          </Button>
        ),
      },
    ],
    [config.detailBasePath, navigate]
  );

  return (
    <PageView
      title={config.title}
      subtitle={config.subtitle}
      actions={
        <Button variant="contained" color="secondary" startIcon={<AddOutlined />} onClick={() => navigate(config.newPath)}>
          Nouveau
        </Button>
      }
    >
      {error ? <Alert severity="error" sx={{ mb: 3 }}>{getErrorMessage(error, "Impossible de charger les donnees.")}</Alert> : null}

      <PageCard>
        <Stack direction={{ xs: "column", md: "row" }} spacing={2} mb={2}>
          <TextField label="Recherche" value={recherche} onChange={(event) => setRecherche(event.target.value)} fullWidth />
          <TextField label="Statut" select value={statut} onChange={(event) => setStatut(event.target.value)} sx={{ minWidth: 220 }}>
            <MenuItem value="">Tous</MenuItem>
            {Object.entries(SALES_STATUS_LABELS).map(([value, label]) => (
              <MenuItem key={value} value={value}>{label}</MenuItem>
            ))}
          </TextField>
        </Stack>

        <DataGrid
          autoHeight
          rows={rows}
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
      </PageCard>
    </PageView>
  );
};

export default DocumentListPage;
