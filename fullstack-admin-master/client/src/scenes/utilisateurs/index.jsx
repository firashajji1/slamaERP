import React, { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Chip,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import { useGetUtilisateursQuery } from "state/api";

const StatCard = ({ title, value, subtitle }) => (
  <PageCard sx={{ height: "100%" }}>
    <Typography variant="overline" color="text.secondary">
      {title}
    </Typography>
    <Typography variant="h4" fontWeight="bold" mt={0.5}>
      {value}
    </Typography>
    <Typography variant="body2" color="text.secondary" mt={1}>
      {subtitle}
    </Typography>
  </PageCard>
);

const Utilisateurs = () => {
  const [recherche, setRecherche] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const queryArgs = useMemo(
    () => ({ page: page + 1, limite: pageSize, recherche: recherche.trim() }),
    [page, pageSize, recherche]
  );
  const { data, isLoading, isFetching, isError, error } =
    useGetUtilisateursQuery(queryArgs);

  const stats = useMemo(() => {
    const utilisateurs = data?.donnees ?? [];

    return {
      utilisateurs,
      superAdmins: utilisateurs.filter((utilisateur) =>
        (utilisateur.affectationsRoleGlobal ?? []).some(
          (affectation) => affectation?.roleGlobal?.code === "SUPER_ADMIN"
        )
      ).length,
      adminsIt: utilisateurs.filter((utilisateur) =>
        (utilisateur.affectationsRoleGlobal ?? []).some(
          (affectation) => affectation?.roleGlobal?.code === "ADMIN_IT"
        )
      ).length,
      verrouilles: utilisateurs.filter((utilisateur) => utilisateur.verrouille).length,
    };
  }, [data?.donnees]);
  const utilisateurs = stats.utilisateurs;
  const total = data?.total ?? 0;

  const columns = [
    {
      field: "nomComplet",
      headerName: "Utilisateur",
      minWidth: 220,
      flex: 1,
      valueGetter: (params) =>
        [params.row.prenom, params.row.nom].filter(Boolean).join(" "),
    },
    { field: "email", headerName: "Email", minWidth: 220, flex: 1 },
    { field: "nomUtilisateur", headerName: "Identifiant", minWidth: 180, flex: 0.8 },
    {
      field: "roles",
      headerName: "Roles globaux",
      minWidth: 220,
      flex: 1,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
          {(row.affectationsRoleGlobal ?? []).length > 0 ? (
            row.affectationsRoleGlobal.map((affectation) => (
              <Chip
                key={affectation.id}
                size="small"
                label={affectation.roleGlobal?.code ?? affectation.roleGlobal?.nom}
                color="secondary"
                variant="outlined"
              />
            ))
          ) : (
            <Typography variant="body2" color="text.secondary">
              Aucun
            </Typography>
          )}
        </Stack>
      ),
    },
    {
      field: "rolesModules",
      headerName: "Modules",
      minWidth: 240,
      flex: 1,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
          {(row.affectationsModule ?? []).length > 0 ? (
            row.affectationsModule.map((affectation) => (
              <Chip
                key={affectation.id}
                size="small"
                label={`${affectation.moduleMetier?.codeModule || "-"}${affectation.roleModule?.code ? ` / ${affectation.roleModule.code}` : ""}`}
              />
            ))
          ) : (
            <Typography variant="body2" color="text.secondary">
              Aucun
            </Typography>
          )}
        </Stack>
      ),
    },
    {
      field: "telephone",
      headerName: "Telephone",
      minWidth: 140,
      valueGetter: (params) => params.row.telephone || "-",
    },
    {
      field: "statut",
      headerName: "Statut",
      minWidth: 160,
      renderCell: ({ row }) => (
        <Chip
          size="small"
          label={`${row.actif ? "Actif" : "Inactif"}${row.verrouille ? " / Verrouille" : ""}`}
          color={row.verrouille ? "error" : "secondary"}
          variant={row.verrouille ? "filled" : "outlined"}
        />
      ),
    },
  ];

  return (
    <PageView
      title="Utilisateurs"
      subtitle="Administration avancee des comptes ERP, des roles sensibles et des statuts de session."
      actions={
        <TextField
          label="Recherche"
          placeholder="Nom, email, identifiant..."
          size="small"
          value={recherche}
          onChange={(event) => {
            setRecherche(event.target.value);
            setPage(0);
          }}
        />
      }
    >
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <StatCard title="Utilisateurs visibles" value={total} subtitle="Comptes retournes par le backend securise" />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard title="Super Admin / Admin IT" value={stats.superAdmins + stats.adminsIt} subtitle="Comptes sensibles visibles selon votre role" />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard title="Comptes verrouilles" value={stats.verrouilles} subtitle="Utilisateurs necessitant une intervention" />
        </Grid>
      </Grid>

      <Box mt={3}>
        {isError ? (
          <Alert severity="error">
            Impossible de charger les utilisateurs.
            {error?.status ? ` Code: ${error.status}` : ""}
          </Alert>
        ) : utilisateurs.length === 0 && !isLoading ? (
          <PageCard>
            <Alert severity="info">Aucun utilisateur ne correspond aux filtres actifs.</Alert>
          </PageCard>
        ) : (
          <PageCard sx={{ overflow: "hidden", p: 0 }}>
            <Typography variant="body2" color="text.secondary" px={3} py={2}>
              {isFetching ? "Actualisation..." : `${total} utilisateur(s)`}
            </Typography>
            <DataGrid
              autoHeight
              rows={utilisateurs}
              columns={columns}
              loading={isLoading}
              getRowId={(row) => row.id}
              disableSelectionOnClick
              pagination
              paginationMode="server"
              rowCount={total}
              page={page}
              onPageChange={(nextPage) => setPage(nextPage)}
              pageSize={pageSize}
              onPageSizeChange={(nextSize) => {
                setPageSize(nextSize);
                setPage(0);
              }}
              rowsPerPageOptions={[10, 25, 50]}
            />
          </PageCard>
        )}
      </Box>
    </PageView>
  );
};

export default Utilisateurs;
