import React, { useMemo, useState } from "react";
import { AddOutlined, DeleteOutline, EditOutlined, VisibilityOutlined } from "@mui/icons-material";
import { Box, Button, FormControl, InputLabel, MenuItem, Select, Stack, TextField, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

import ERPDataTable from "components/ERPDataTable";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import { useDeleteFournisseurMutation, useGetFournisseursQuery } from "state/api";
import { formatDecimal, getErrorMessage } from "../utils";

const FournisseursPage = () => {
  const navigate = useNavigate();
  const [recherche, setRecherche] = useState("");
  const [actif, setActif] = useState("");
  const [ville, setVille] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const queryArgs = useMemo(
    () => ({
      page: page + 1,
      limite: pageSize,
      recherche: recherche.trim(),
      actif: actif === "" ? undefined : actif === "true",
      ville: ville.trim() || undefined,
    }),
    [actif, page, pageSize, recherche, ville]
  );

  const { data, isLoading, isFetching, isError, error } = useGetFournisseursQuery(queryArgs);
  const [deleteFournisseur, deleteState] = useDeleteFournisseurMutation();

  const rows = data?.items ?? [];
  const total = data?.total ?? 0;

  const handleDelete = async (code) => {
    if (!window.confirm(`Desactiver le fournisseur ${code} ?`)) {
      return;
    }

    await deleteFournisseur(code).unwrap();
  };

  const columns = [
    { field: "codeFournisseur", headerName: "Code", minWidth: 150 },
    {
      field: "nom",
      headerName: "Nom / entreprise",
      flex: 1,
      minWidth: 240,
      valueGetter: (params) => `${params.row.nom} ${params.row.nomEntreprise ? `- ${params.row.nomEntreprise}` : ""}`,
    },
    { field: "matriculeFiscal", headerName: "MF", minWidth: 150, valueGetter: (params) => params.row.matriculeFiscal || "-" },
    { field: "telephone", headerName: "Telephone", minWidth: 140 },
    { field: "email", headerName: "Email", minWidth: 200 },
    { field: "ville", headerName: "Ville", minWidth: 130 },
    { field: "plafondCredit", headerName: "Plafond", minWidth: 120, valueGetter: (params) => formatDecimal(params.row.plafondCredit) },
    { field: "soldeCourant", headerName: "Solde", minWidth: 120, valueGetter: (params) => formatDecimal(params.row.soldeCourant) },
    { field: "actif", headerName: "Actif", minWidth: 90, valueGetter: (params) => (params.row.actif ? "Oui" : "Non") },
    {
      field: "actions",
      headerName: "Actions",
      minWidth: 250,
      sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={1}>
          <Button size="small" startIcon={<VisibilityOutlined />} onClick={() => navigate(`/achats/fournisseurs/${row.codeFournisseur}?mode=view`)}>
            Voir
          </Button>
          <Button size="small" startIcon={<EditOutlined />} onClick={() => navigate(`/achats/fournisseurs/${row.codeFournisseur}`)}>
            Modifier
          </Button>
          <Button
            size="small"
            color="error"
            startIcon={<DeleteOutline />}
            disabled={!row.actif || deleteState.isLoading}
            onClick={() => handleDelete(row.codeFournisseur)}
          >
            Desactiver
          </Button>
        </Stack>
      ),
    },
  ];

  return (
    <PageView
      title="Fournisseurs"
      subtitle="Referentiel fournisseurs du module achat, geres par code et disponibles pour les etapes suivantes."
      actions={
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          <Button variant="outlined" color="secondary" onClick={() => navigate("/achats/fournisseurs/import")}>
            Importer
          </Button>
          <Button variant="contained" color="secondary" startIcon={<AddOutlined />} onClick={() => navigate("/achats/fournisseurs/nouveau")}>
            Nouveau fournisseur
          </Button>
        </Stack>
      }
    >
      <PageCard sx={{ mb: 3 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={2} flexWrap="wrap">
          <TextField
            fullWidth
            label="Recherche"
            value={recherche}
            onChange={(event) => {
              setRecherche(event.target.value);
              setPage(0);
            }}
            placeholder="Code, nom ou MF..."
          />
          <TextField
            sx={{ minWidth: 200 }}
            label="Ville"
            value={ville}
            onChange={(event) => {
              setVille(event.target.value);
              setPage(0);
            }}
          />
          <FormControl sx={{ minWidth: 160 }}>
            <InputLabel>Actif</InputLabel>
            <Select
              value={actif}
              label="Actif"
              onChange={(event) => {
                setActif(event.target.value);
                setPage(0);
              }}
            >
              <MenuItem value="">Tous</MenuItem>
              <MenuItem value="true">Oui</MenuItem>
              <MenuItem value="false">Non</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </PageCard>

      <ERPDataTable
        rows={rows}
        columns={columns}
        loading={isLoading}
        fetching={isFetching}
        error={isError ? error : null}
        errorMessage={getErrorMessage(error, "Impossible de charger les fournisseurs.")}
        emptyMessage="Aucun fournisseur ne correspond aux filtres actifs."
        total={total}
        rowCount={total}
        page={page}
        onPageChange={(nextPage) => setPage(nextPage)}
        pageSize={pageSize}
        onPageSizeChange={(nextSize) => {
          setPageSize(nextSize);
          setPage(0);
        }}
        getRowId={(row) => row.codeFournisseur}
        title="Liste fournisseurs"
        subtitle="Exportable pour suivi achat et exploitation mobile"
        exportConfig={{
          filename: "slamaerp-fournisseurs",
          title: "Liste des fournisseurs",
          columns: [
            { key: "codeFournisseur", label: "Code" },
            { key: "nom", label: "Nom" },
            { label: "Entreprise", value: (row) => row.nomEntreprise || "-" },
            { label: "MF", value: (row) => row.matriculeFiscal || "-" },
            { key: "telephone", label: "Telephone" },
            { key: "email", label: "Email" },
            { key: "ville", label: "Ville" },
            { label: "Plafond", value: (row) => formatDecimal(row.plafondCredit) },
            { label: "Solde", value: (row) => formatDecimal(row.soldeCourant) },
            { label: "Actif", value: (row) => (row.actif ? "Oui" : "Non") },
          ],
        }}
        renderMobileCard={(row) => (
          <PageCard>
            <Stack spacing={1}>
              <Box>
                <Typography fontWeight={700}>
                  {row.codeFournisseur} - {row.nom}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {row.nomEntreprise || row.ville || "-"}
                </Typography>
              </Box>
              <Typography variant="body2">{row.email}</Typography>
              <Stack direction="row" spacing={1}>
                <Button size="small" onClick={() => navigate(`/achats/fournisseurs/${row.codeFournisseur}?mode=view`)}>
                  Voir
                </Button>
                <Button size="small" onClick={() => navigate(`/achats/fournisseurs/${row.codeFournisseur}`)}>
                  Modifier
                </Button>
              </Stack>
            </Stack>
          </PageCard>
        )}
      />
    </PageView>
  );
};

export default FournisseursPage;
