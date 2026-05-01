import React, { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  AddCircleOutline,
  ArrowForwardOutlined,
  HistoryOutlined,
  RemoveCircleOutline,
  VisibilityOutlined,
} from "@mui/icons-material";
import { useNavigate, useSearchParams } from "react-router-dom";
import ERPDataTable from "components/ERPDataTable";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import { peutGererMouvementsStock, peutTransformerStock } from "security";
import {
  useCreateStockEntreeMutation,
  useCreateStockSortieMutation,
  useGetPsfStockQuery,
} from "state/api";
import {
  RecipeStatusChip,
  StockAlertChip,
  StockElementDialog,
  StockMovementDialog,
} from "./components";
import { formatCurrency, formatDecimal, getErrorMessage, uniteLabel } from "./utils";

const StockPsfPage = ({ user }) => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [recherche, setRecherche] = useState(searchParams.get("recherche") || "");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [mouvementActif, setMouvementActif] = useState(null);
  const [elementActif, setElementActif] = useState(null);

  const queryArgs = useMemo(
    () => ({ page: page + 1, limite: pageSize, recherche: recherche.trim() }),
    [page, pageSize, recherche]
  );

  const { data, isLoading, isFetching, isError, error } = useGetPsfStockQuery(queryArgs);
  const [creerEntree, entreeState] = useCreateStockEntreeMutation();
  const [creerSortie, sortieState] = useCreateStockSortieMutation();
  const rows = data?.items ?? [];
  const total = data?.total ?? 0;

  const columns = [
    { field: "code", headerName: "Code", minWidth: 150 },
    { field: "designation", headerName: "Designation", flex: 1.2, minWidth: 260 },
    {
      field: "prix",
      headerName: "Prix",
      minWidth: 120,
      valueGetter: (params) => formatCurrency(params.row.prix),
    },
    {
      field: "stockQuantite",
      headerName: "Stock",
      minWidth: 140,
      valueGetter: (params) => `${formatDecimal(params.row.stockQuantite)} ${uniteLabel(params.row.uniteStock)}`,
    },
    {
      field: "etat",
      headerName: "Statut",
      minWidth: 130,
      sortable: false,
      renderCell: ({ row }) => <StockAlertChip stock={row.stockQuantite} />,
    },
    {
      field: "nombrePf",
      headerName: "PF lies",
      minWidth: 110,
      valueGetter: (params) => params.row._count?.produitsFinis ?? 0,
    },
    {
      field: "recettes",
      headerName: "Recette",
      minWidth: 140,
      sortable: false,
      renderCell: ({ row }) => (
        <RecipeStatusChip configured={(row._count?.recettes ?? 0) > 0} />
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      minWidth: 420,
      sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={1}>
          <Button size="small" startIcon={<VisibilityOutlined />} onClick={() => setElementActif(row)}>
            Voir
          </Button>
          <Button
            size="small"
            startIcon={<HistoryOutlined />}
            onClick={() =>
              navigate(`/stock/mouvements?typeElement=PSF&codeElement=${encodeURIComponent(row.code)}`)
            }
          >
            Historique
          </Button>
          <Button size="small" onClick={() => navigate(`/stock/pf?codePsf=${encodeURIComponent(row.code)}`)}>
            PF lies
          </Button>
          <Button
            size="small"
            startIcon={<AddCircleOutline />}
            disabled={!peutGererMouvementsStock(user)}
            onClick={() => setMouvementActif({ type: "entree", row })}
          >
            Entree
          </Button>
          <Button
            size="small"
            color="warning"
            startIcon={<RemoveCircleOutline />}
            disabled={!peutGererMouvementsStock(user)}
            onClick={() => setMouvementActif({ type: "sortie", row })}
          >
            Sortie
          </Button>
          <Button
            size="small"
            color="secondary"
            startIcon={<ArrowForwardOutlined />}
            disabled={!peutTransformerStock(user)}
            onClick={() => navigate(`/stock/transformations?codePsf=${encodeURIComponent(row.code)}`)}
          >
            Transformer
          </Button>
        </Stack>
      ),
    },
  ];

  return (
    <PageView title="Stock PSF" subtitle="Produits semi finis, recettes configurees, mouvements directs et navigation vers les PF lies.">
      <PageCard sx={{ mb: 3 }}>
        <TextField
          fullWidth
          label="Recherche"
          value={recherche}
          onChange={(event) => {
            const value = event.target.value;
            setRecherche(value);
            setSearchParams(value ? { recherche: value } : {});
            setPage(0);
          }}
          placeholder="Code ou designation PSF..."
        />
      </PageCard>

      {isError ? (
        <Alert severity="error">{getErrorMessage(error, "Impossible de charger les PSF.")}</Alert>
      ) : (
        <ERPDataTable
          rows={rows}
          columns={columns}
          getRowId={(row) => row.code}
          loading={isLoading}
          fetching={isFetching}
          error={null}
          emptyMessage="Aucun PSF ne correspond aux filtres actifs."
          total={total}
          rowCount={total}
          page={page}
          onPageChange={(nextPage) => setPage(nextPage)}
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setPage(0);
          }}
          title="Produits semi-finis"
          subtitle="Catalogue, stock, recettes et PF lies"
          exportConfig={{
            filename: "slamaerp-stock-psf",
            title: "Stock PSF",
            columns: [
              { key: "code", label: "Code" },
              { key: "designation", label: "Designation" },
              { label: "Stock actuel", value: (row) => `${formatDecimal(row.stockQuantite)} ${uniteLabel(row.uniteStock)}` },
              { label: "Prix", value: (row) => formatCurrency(row.prix) },
              { label: "PF lies", value: (row) => row._count?.produitsFinis ?? 0 },
              { label: "Statut", value: (row) => Number(row.stockQuantite) <= 0 ? "Rupture" : "OK" },
            ],
            meta: [{ label: "Recherche", value: recherche || "Tous" }],
          }}
          renderMobileCard={(row) => (
            <PageCard>
              <Stack spacing={1.25}>
                <Box>
                  <Typography fontWeight={700}>{row.code} - {row.designation}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {formatCurrency(row.prix)} | {row._count?.produitsFinis ?? 0} PF lies
                  </Typography>
                </Box>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <StockAlertChip stock={row.stockQuantite} />
                  <RecipeStatusChip configured={(row._count?.recettes ?? 0) > 0} />
                </Stack>
                <Typography variant="body2">
                  Stock {formatDecimal(row.stockQuantite)} {uniteLabel(row.uniteStock)}
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Button size="small" onClick={() => setElementActif(row)}>Voir</Button>
                  <Button size="small" onClick={() => navigate(`/stock/pf?codePsf=${encodeURIComponent(row.code)}`)}>PF lies</Button>
                </Stack>
              </Stack>
            </PageCard>
          )}
        />
      )}

      <StockElementDialog
        open={Boolean(elementActif)}
        onClose={() => setElementActif(null)}
        title={`Fiche PSF ${elementActif?.code || ""}`}
        rows={[
          { label: "Code", value: elementActif?.code },
          { label: "Designation", value: elementActif?.designation },
          { label: "Prix", value: formatCurrency(elementActif?.prix) },
          {
            label: "Stock",
            value: elementActif
              ? `${formatDecimal(elementActif.stockQuantite)} ${uniteLabel(elementActif.uniteStock)}`
              : "-",
          },
          {
            label: "Recette",
            value:
              (elementActif?._count?.recettes ?? 0) > 0
                ? `${elementActif?._count?.recettes ?? 0} ligne(s)`
                : "A configurer",
          },
          {
            label: "PF lies",
            value: `${elementActif?._count?.produitsFinis ?? 0}`,
          },
        ]}
      />

      <StockMovementDialog
        open={Boolean(mouvementActif)}
        onClose={() => setMouvementActif(null)}
        title={mouvementActif?.type === "sortie" ? "Sortie de stock PSF" : "Entree de stock PSF"}
        confirmLabel={mouvementActif?.type === "sortie" ? "Valider la sortie" : "Valider l'entree"}
        codeElement={mouvementActif?.row?.code}
        typeElement="PSF"
        unite={mouvementActif?.row?.uniteStock}
        loading={entreeState.isLoading || sortieState.isLoading}
        action={mouvementActif?.type === "sortie" ? creerSortie : creerEntree}
      />
    </PageView>
  );
};

export default StockPsfPage;
