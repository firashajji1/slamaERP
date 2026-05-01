import React, { useMemo, useState } from "react";
import {
  Box,
  Chip,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useSearchParams } from "react-router-dom";
import ERPDataTable from "components/ERPDataTable";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import { useGetStockMouvementsQuery } from "state/api";
import {
  formatDateTime,
  formatDecimal,
  getErrorMessage,
  typeElementLabel,
  typeMouvementLabel,
  uniteLabel,
} from "./utils";

const typeOptions = [
  { value: "", label: "Tous" },
  { value: "MATIERE_PREMIERE", label: "Matiere premiere" },
  { value: "PSF", label: "PSF" },
  { value: "PF", label: "PF" },
];

const StockMouvementsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [recherche, setRecherche] = useState(searchParams.get("recherche") || "");
  const [typeElement, setTypeElement] = useState(searchParams.get("typeElement") || "");
  const [codeElement, setCodeElement] = useState(searchParams.get("codeElement") || "");
  const [dateDebut, setDateDebut] = useState(searchParams.get("dateDebut") || "");
  const [dateFin, setDateFin] = useState(searchParams.get("dateFin") || "");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const syncParams = (next) => {
    const params = {};
    Object.entries(next).forEach(([key, value]) => {
      if (value) {
        params[key] = value;
      }
    });
    setSearchParams(params);
  };

  const queryArgs = useMemo(
    () => ({
      page: page + 1,
      limite: pageSize,
      recherche: recherche.trim(),
      typeElement: typeElement || undefined,
      codeElement: codeElement.trim() || undefined,
      dateDebut: dateDebut || undefined,
      dateFin: dateFin || undefined,
    }),
    [codeElement, dateDebut, dateFin, page, pageSize, recherche, typeElement]
  );

  const { data, isLoading, isFetching, isError, error } = useGetStockMouvementsQuery(queryArgs);
  const rows = data?.items ?? [];
  const total = data?.total ?? 0;

  const columns = [
    { field: "codeElement", headerName: "Code", minWidth: 170 },
    {
      field: "typeElement",
      headerName: "Type element",
      minWidth: 160,
      renderCell: ({ row }) => (
        <Chip size="small" label={typeElementLabel(row.typeElement)} variant="outlined" color="secondary" />
      ),
    },
    {
      field: "typeMouvement",
      headerName: "Mouvement",
      minWidth: 190,
      renderCell: ({ row }) => (
        <Chip
          size="small"
          label={typeMouvementLabel(row.typeMouvement)}
          color={row.typeMouvement.includes("SORTIE") ? "warning" : "secondary"}
        />
      ),
    },
    {
      field: "quantite",
      headerName: "Quantite",
      minWidth: 150,
      valueGetter: (params) => `${formatDecimal(params.row.quantite)} ${uniteLabel(params.row.unite)}`,
    },
    { field: "motif", headerName: "Motif", flex: 1, minWidth: 180, valueGetter: (params) => params.row.motif || "-" },
    { field: "reference", headerName: "Reference", minWidth: 140, valueGetter: (params) => params.row.reference || "-" },
    {
      field: "utilisateur",
      headerName: "Utilisateur",
      minWidth: 180,
      valueGetter: (params) =>
        [params.row.utilisateur?.prenom, params.row.utilisateur?.nom].filter(Boolean).join(" ") || "-",
    },
    {
      field: "creeLe",
      headerName: "Cree le",
      minWidth: 170,
      valueGetter: (params) => formatDateTime(params.row.creeLe),
    },
  ];

  return (
    <PageView title="Mouvements de stock" subtitle="Historique centralise des entrees, sorties et transformations avec filtres par type, code et periode.">
      <PageCard sx={{ mb: 3 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
          <TextField
            fullWidth
            label="Recherche"
            value={recherche}
            onChange={(event) => {
              const value = event.target.value;
              setRecherche(value);
              syncParams({ recherche: value, typeElement, codeElement, dateDebut, dateFin });
              setPage(0);
            }}
          />
          <TextField
            select
            fullWidth
            label="Type element"
            value={typeElement}
            onChange={(event) => {
              const value = event.target.value;
              setTypeElement(value);
              syncParams({ recherche, typeElement: value, codeElement, dateDebut, dateFin });
              setPage(0);
            }}
          >
            {typeOptions.map((item) => (
              <MenuItem key={item.value || "all"} value={item.value}>
                {item.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            fullWidth
            label="Code element"
            value={codeElement}
            onChange={(event) => {
              const value = event.target.value;
              setCodeElement(value);
              syncParams({ recherche, typeElement, codeElement: value, dateDebut, dateFin });
              setPage(0);
            }}
          />
          <TextField
            type="date"
            label="Date debut"
            value={dateDebut}
            onChange={(event) => {
              const value = event.target.value;
              setDateDebut(value);
              syncParams({ recherche, typeElement, codeElement, dateDebut: value, dateFin });
              setPage(0);
            }}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
          <TextField
            type="date"
            label="Date fin"
            value={dateFin}
            onChange={(event) => {
              const value = event.target.value;
              setDateFin(value);
              syncParams({ recherche, typeElement, codeElement, dateDebut, dateFin: value });
              setPage(0);
            }}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
        </Stack>
      </PageCard>

      <ERPDataTable
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        loading={isLoading}
        fetching={isFetching}
        error={isError ? error : null}
        errorMessage={getErrorMessage(error, "Impossible de charger les mouvements de stock.")}
        emptyMessage="Aucun mouvement ne correspond aux filtres actifs."
        total={total}
        rowCount={total}
        page={page}
        onPageChange={(nextPage) => setPage(nextPage)}
        pageSize={pageSize}
        onPageSizeChange={(nextSize) => {
          setPageSize(nextSize);
          setPage(0);
        }}
        title="Historique des mouvements"
        subtitle="Historique pagine et filtrable par code, type et periode"
        exportConfig={{
          filename: "slamaerp-mouvements-stock",
          title: "Mouvements de stock filtres",
          columns: [
            { key: "codeElement", label: "Code" },
            { label: "Type element", value: (row) => typeElementLabel(row.typeElement) },
            { label: "Mouvement", value: (row) => typeMouvementLabel(row.typeMouvement) },
            { label: "Quantite", value: (row) => `${formatDecimal(row.quantite)} ${uniteLabel(row.unite)}` },
            { label: "Motif", value: (row) => row.motif || "-" },
            { label: "Reference", value: (row) => row.reference || "-" },
            { label: "Utilisateur", value: (row) => [row.utilisateur?.prenom, row.utilisateur?.nom].filter(Boolean).join(" ") || "-" },
            { label: "Cree le", value: (row) => formatDateTime(row.creeLe) },
          ],
          meta: [
            { label: "Type element", value: typeElement || "Tous" },
            { label: "Code element", value: codeElement || "Tous" },
            { label: "Date debut", value: dateDebut || "Non filtre" },
            { label: "Date fin", value: dateFin || "Non filtre" },
          ],
        }}
        renderMobileCard={(row) => (
          <PageCard>
            <Stack spacing={1}>
              <Box>
                <Typography fontWeight={700}>{row.codeElement}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {typeElementLabel(row.typeElement)} | {typeMouvementLabel(row.typeMouvement)}
                </Typography>
              </Box>
              <Typography variant="body2">
                {formatDecimal(row.quantite)} {uniteLabel(row.unite)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {formatDateTime(row.creeLe)}
              </Typography>
            </Stack>
          </PageCard>
        )}
      />
    </PageView>
  );
};

export default StockMouvementsPage;
