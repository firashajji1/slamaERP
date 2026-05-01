import React, { useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { AddOutlined, EditOutlined, VisibilityOutlined, DeleteOutline } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import ERPDataTable from "components/ERPDataTable";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import { useDeleteFamilleArticleMutation, useGetFamillesArticlesQuery } from "state/api";
import { formatDateTime, getErrorMessage } from "../utils";

const FamillesArticlesPage = () => {
  const navigate = useNavigate();
  const [recherche, setRecherche] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const queryArgs = useMemo(
    () => ({ page: page + 1, limite: pageSize, recherche: recherche.trim() }),
    [page, pageSize, recherche]
  );
  const { data, isLoading, isFetching, isError, error } = useGetFamillesArticlesQuery(queryArgs);
  const [deleteFamille, deleteState] = useDeleteFamilleArticleMutation();
  const rows = data?.items ?? [];
  const total = data?.total ?? 0;

  const handleDelete = async (code) => {
    if (!window.confirm(`Desactiver la famille ${code} ?`)) {
      return;
    }
    await deleteFamille(code).unwrap();
  };

  const columns = [
    { field: "code", headerName: "Code", minWidth: 170 },
    { field: "nom", headerName: "Nom", flex: 1, minWidth: 220 },
    {
      field: "description",
      headerName: "Description",
      flex: 1.2,
      minWidth: 250,
      valueGetter: (params) => params.row.description || "-",
    },
    {
      field: "articles",
      headerName: "Articles",
      minWidth: 110,
      valueGetter: (params) => params.row._count?.articles ?? 0,
    },
    {
      field: "actif",
      headerName: "Actif",
      minWidth: 90,
      valueGetter: (params) => (params.row.actif ? "Oui" : "Non"),
    },
    {
      field: "creeLe",
      headerName: "Cree le",
      minWidth: 170,
      valueGetter: (params) => formatDateTime(params.row.creeLe),
    },
    {
      field: "actions",
      headerName: "Actions",
      minWidth: 240,
      sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={1}>
          <Button size="small" startIcon={<VisibilityOutlined />} onClick={() => navigate(`/articles/familles/${row.code}?mode=view`)}>
            Voir
          </Button>
          <Button size="small" startIcon={<EditOutlined />} onClick={() => navigate(`/articles/familles/${row.code}`)}>
            Modifier
          </Button>
          <Button
            size="small"
            color="error"
            startIcon={<DeleteOutline />}
            disabled={!row.actif || deleteState.isLoading}
            onClick={() => handleDelete(row.code)}
          >
            Desactiver
          </Button>
        </Stack>
      ),
    },
  ];

  return (
    <PageView
      title="Familles d'articles"
      subtitle="Classification commerciale persistante, geree par code et utilisable pour les articles."
      actions={
        <Button variant="contained" color="secondary" startIcon={<AddOutlined />} onClick={() => navigate("/articles/familles/nouveau")}>
          Nouvelle famille
        </Button>
      }
    >
      <PageCard sx={{ mb: 3 }}>
        <TextField
          fullWidth
          label="Recherche"
          value={recherche}
          onChange={(event) => {
            setRecherche(event.target.value);
            setPage(0);
          }}
          placeholder="Code, nom ou description..."
        />
      </PageCard>

      <ERPDataTable
        rows={rows}
        columns={columns.map((column) =>
          column.field === "actif"
            ? {
                ...column,
                renderCell: ({ row }) => (
                  <Chip size="small" label={row.actif ? "Actif" : "Inactif"} color={row.actif ? "success" : "default"} variant="outlined" />
                ),
              }
            : column
        )}
        loading={isLoading}
        fetching={isFetching}
        error={isError ? error : null}
        errorMessage={getErrorMessage(error, "Impossible de charger les familles d'articles.")}
        emptyMessage="Aucune famille ne correspond aux filtres actifs."
        total={total}
        rowCount={total}
        page={page}
        onPageChange={(nextPage) => setPage(nextPage)}
        pageSize={pageSize}
        onPageSizeChange={(nextSize) => {
          setPageSize(nextSize);
          setPage(0);
        }}
        getRowId={(row) => row.code}
        title="Familles articles"
        subtitle="Referentiel de classification du catalogue"
        exportConfig={{
          filename: "slamaerp-familles-articles",
          title: "Familles d'articles",
          columns: [
            { key: "code", label: "Code" },
            { key: "nom", label: "Nom" },
            { label: "Description", value: (row) => row.description || "-" },
            { label: "Actif", value: (row) => row.actif ? "Oui" : "Non" },
            { label: "Articles", value: (row) => row._count?.articles ?? 0 },
            { label: "Cree le", value: (row) => formatDateTime(row.creeLe) },
          ],
          meta: [{ label: "Recherche", value: recherche || "Tous" }],
        }}
        renderMobileCard={(row) => (
          <PageCard>
            <Stack spacing={1.25}>
              <Box>
                <Typography fontWeight={700}>{row.code} - {row.nom}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {row.description || "Sans description"}
                </Typography>
              </Box>
              <Chip size="small" label={row.actif ? "Actif" : "Inactif"} color={row.actif ? "success" : "default"} variant="outlined" />
              <Stack direction="row" spacing={1}>
                <Button size="small" onClick={() => navigate(`/articles/familles/${row.code}?mode=view`)}>Voir</Button>
                <Button size="small" onClick={() => navigate(`/articles/familles/${row.code}`)}>Modifier</Button>
              </Stack>
            </Stack>
          </PageCard>
        )}
      />
    </PageView>
  );
};

export default FamillesArticlesPage;
