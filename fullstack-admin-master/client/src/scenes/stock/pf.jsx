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
  LinkOutlined,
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
  useGetPfStockQuery,
} from "state/api";
import {
  RecipeStatusChip,
  StockAlertChip,
  StockElementDialog,
  StockMovementDialog,
} from "./components";
import { formatCurrency, formatDecimal, getErrorMessage, uniteLabel } from "./utils";

const StockPfPage = ({ user }) => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [recherche, setRecherche] = useState(searchParams.get("recherche") || "");
  const [codePsf, setCodePsf] = useState(searchParams.get("codePsf") || "");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [mouvementActif, setMouvementActif] = useState(null);
  const [elementActif, setElementActif] = useState(null);

  const queryArgs = useMemo(
    () => ({
      page: page + 1,
      limite: pageSize,
      recherche: recherche.trim(),
      codePsf: codePsf.trim() || undefined,
    }),
    [codePsf, page, pageSize, recherche]
  );

  const { data, isLoading, isFetching, isError, error } = useGetPfStockQuery(queryArgs);
  const [creerEntree, entreeState] = useCreateStockEntreeMutation();
  const [creerSortie, sortieState] = useCreateStockSortieMutation();
  const rows = data?.items ?? [];
  const total = data?.total ?? 0;
  const getRecettePfActive = (row) =>
    row ? (row.recettes ?? []).find((recette) => recette.codePsf === row.codePsf) || null : null;

  const syncSearchParams = (nextRecherche, nextCodePsf) => {
    const params = {};
    if (nextRecherche) params.recherche = nextRecherche;
    if (nextCodePsf) params.codePsf = nextCodePsf;
    setSearchParams(params);
  };

  const columns = [
    { field: "code", headerName: "Code", minWidth: 170 },
    { field: "designation", headerName: "Designation", flex: 1.2, minWidth: 260 },
    { field: "codePsf", headerName: "Code PSF", minWidth: 140 },
    {
      field: "prix",
      headerName: "Prix",
      minWidth: 120,
      valueGetter: (params) => formatCurrency(params.row.prix),
    },
    {
      field: "stockQuantite",
      headerName: "Stock",
      minWidth: 130,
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
      field: "ratio",
      headerName: "Recette PF",
      minWidth: 160,
      sortable: false,
      renderCell: ({ row }) => (
        <RecipeStatusChip
          configured={Boolean(getRecettePfActive(row))}
          labelConfigured={`Ratio ${formatDecimal(
            getRecettePfActive(row)?.quantitePsfParUnitePf
          )}`}
        />
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      minWidth: 440,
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
              navigate(`/stock/mouvements?typeElement=PF&codeElement=${encodeURIComponent(row.code)}`)
            }
          >
            Historique
          </Button>
          <Button size="small" startIcon={<LinkOutlined />} onClick={() => navigate(`/stock/psf?recherche=${encodeURIComponent(row.codePsf)}`)}>
            Voir PSF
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
            onClick={() => navigate(`/stock/transformations?codePf=${encodeURIComponent(row.code)}`)}
          >
            Transformer
          </Button>
        </Stack>
      ),
    },
  ];

  return (
    <PageView title="Stock PF" subtitle="Produits finis, rattachement PSF, ratios de recette et mouvements operables depuis la liste.">
      <PageCard sx={{ mb: 3 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
          <TextField
            fullWidth
            label="Recherche"
            value={recherche}
            onChange={(event) => {
              const value = event.target.value;
              setRecherche(value);
              syncSearchParams(value, codePsf);
              setPage(0);
            }}
            placeholder="Code, designation ou code PSF..."
          />
          <TextField
            fullWidth
            label="Filtrer par code PSF"
            value={codePsf}
            onChange={(event) => {
              const value = event.target.value;
              setCodePsf(value);
              syncSearchParams(recherche, value);
              setPage(0);
            }}
            placeholder="Ex: B0005505"
          />
        </Stack>
      </PageCard>

      {isError ? (
        <Alert severity="error">{getErrorMessage(error, "Impossible de charger les PF.")}</Alert>
      ) : (
        <ERPDataTable
          rows={rows}
          columns={columns}
          getRowId={(row) => row.code}
          loading={isLoading}
          fetching={isFetching}
          error={null}
          emptyMessage="Aucun PF ne correspond aux filtres actifs."
          total={total}
          rowCount={total}
          page={page}
          onPageChange={(nextPage) => setPage(nextPage)}
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setPage(0);
          }}
          title="Produits finis"
          subtitle="Filtre par PSF parent, recettes et mouvements"
          exportConfig={{
            filename: "slamaerp-stock-pf",
            title: "Stock PF",
            columns: [
              { key: "code", label: "Code" },
              { key: "designation", label: "Designation" },
              { key: "codePsf", label: "PSF parent" },
              { label: "Stock actuel", value: (row) => `${formatDecimal(row.stockQuantite)} ${uniteLabel(row.uniteStock)}` },
              { label: "Prix", value: (row) => formatCurrency(row.prix) },
              { label: "Statut", value: (row) => Number(row.stockQuantite) <= 0 ? "Rupture" : "OK" },
            ],
            meta: [
              { label: "Recherche", value: recherche || "Tous" },
              { label: "Code PSF", value: codePsf || "Tous" },
            ],
          }}
          renderMobileCard={(row) => (
            <PageCard>
              <Stack spacing={1.25}>
                <Box>
                  <Typography fontWeight={700}>{row.code} - {row.designation}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    PSF parent {row.codePsf || "-"} | {formatCurrency(row.prix)}
                  </Typography>
                </Box>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <StockAlertChip stock={row.stockQuantite} />
                  <RecipeStatusChip configured={Boolean(getRecettePfActive(row))} />
                </Stack>
                <Typography variant="body2">
                  Stock {formatDecimal(row.stockQuantite)} {uniteLabel(row.uniteStock)}
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Button size="small" onClick={() => setElementActif(row)}>Voir</Button>
                  <Button size="small" onClick={() => navigate(`/stock/psf?recherche=${encodeURIComponent(row.codePsf)}`)}>Voir PSF</Button>
                </Stack>
              </Stack>
            </PageCard>
          )}
        />
      )}

      <StockElementDialog
        open={Boolean(elementActif)}
        onClose={() => setElementActif(null)}
        title={`Fiche PF ${elementActif?.code || ""}`}
        rows={[
          { label: "Code", value: elementActif?.code },
          { label: "Designation", value: elementActif?.designation },
          { label: "Code PSF parent", value: elementActif?.codePsf },
          { label: "Prix", value: formatCurrency(elementActif?.prix) },
          {
            label: "Stock",
            value: elementActif
              ? `${formatDecimal(elementActif.stockQuantite)} ${uniteLabel(elementActif.uniteStock)}`
              : "-",
          },
          {
            label: "Ratio PSF/PF",
            value: getRecettePfActive(elementActif)
              ? formatDecimal(getRecettePfActive(elementActif)?.quantitePsfParUnitePf)
              : "Recette non configuree",
          },
        ]}
      />

      <StockMovementDialog
        open={Boolean(mouvementActif)}
        onClose={() => setMouvementActif(null)}
        title={mouvementActif?.type === "sortie" ? "Sortie de stock PF" : "Entree de stock PF"}
        confirmLabel={mouvementActif?.type === "sortie" ? "Valider la sortie" : "Valider l'entree"}
        codeElement={mouvementActif?.row?.code}
        typeElement="PF"
        unite={mouvementActif?.row?.uniteStock}
        loading={entreeState.isLoading || sortieState.isLoading}
        action={mouvementActif?.type === "sortie" ? creerSortie : creerEntree}
      />
    </PageView>
  );
};

export default StockPfPage;
