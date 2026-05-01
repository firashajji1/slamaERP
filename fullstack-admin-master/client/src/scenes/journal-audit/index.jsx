import React, { useMemo, useState } from "react";
import { Alert, Stack, TextField, Typography } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import { useGetJournalAuditQuery } from "state/api";

const JournalAuditPage = () => {
  const [recherche, setRecherche] = useState("");

  const queryArgs = useMemo(
    () => ({ page: 1, limite: 50, recherche: recherche.trim() }),
    [recherche]
  );
  const { data = [], isLoading, isError, error } = useGetJournalAuditQuery(queryArgs);

  const columns = [
    {
      field: "creeLe",
      headerName: "Date",
      minWidth: 180,
      valueGetter: (params) => new Date(params.row.creeLe).toLocaleString(),
    },
    { field: "action", headerName: "Action", minWidth: 240, flex: 1 },
    { field: "ressource", headerName: "Ressource", minWidth: 220, flex: 1 },
    {
      field: "utilisateur",
      headerName: "Utilisateur",
      minWidth: 220,
      valueGetter: (params) =>
        [params.row.utilisateur?.prenom, params.row.utilisateur?.nom].filter(Boolean).join(" ") ||
        params.row.utilisateur?.email ||
        "-",
    },
    {
      field: "adresseIp",
      headerName: "IP",
      minWidth: 140,
      valueGetter: (params) => params.row.adresseIp || "-",
    },
  ];

  return (
    <PageView
      title="Journal d'audit"
      subtitle="Historique des actions sensibles, creations de comptes et changements a forte criticite."
      actions={
        <TextField
          label="Recherche"
          size="small"
          value={recherche}
          onChange={(event) => setRecherche(event.target.value)}
          placeholder="Action ou ressource..."
        />
      }
    >
      {isError ? (
        <Alert severity="error">
          Impossible de charger le journal d'audit.
          {error?.status ? ` Code: ${error.status}` : ""}
        </Alert>
      ) : (
        <PageCard sx={{ p: 0, overflow: "hidden" }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" px={3} py={2}>
            <Typography variant="body2" color="text.secondary">
              {`${data.length} entree(s) chargee(s)`}
            </Typography>
          </Stack>
          <DataGrid
            autoHeight
            rows={data}
            columns={columns}
            loading={isLoading}
            getRowId={(row) => row.id}
            disableSelectionOnClick
            pagination
            pageSize={25}
            rowsPerPageOptions={[25, 50]}
          />
        </PageCard>
      )}
    </PageView>
  );
};

export default JournalAuditPage;
