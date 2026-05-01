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
  HistoryOutlined,
  RemoveCircleOutline,
  VisibilityOutlined,
} from "@mui/icons-material";
import { useNavigate, useSearchParams } from "react-router-dom";
import ERPDataTable from "components/ERPDataTable";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import { peutGererMouvementsStock } from "security";
import {
  useCreateStockEntreeMutation,
  useCreateStockSortieMutation,
  useGetMatieresStockQuery,
} from "state/api";
import {
  StockAlertChip,
  StockElementDialog,
  StockMovementDialog,
} from "./components";
import { formatDecimal, getErrorMessage, uniteLabel } from "./utils";

const StockMatieresPage = ({ user }) => {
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

  const { data, isLoading, isFetching, isError, error } = useGetMatieresStockQuery(queryArgs);
  const [creerEntree, entreeState] = useCreateStockEntreeMutation();
  const [creerSortie, sortieState] = useCreateStockSortieMutation();

  const rows = data?.items ?? [];
  const total = data?.total ?? 0;

  const columns = [
    { field: "code", headerName: "Code", minWidth: 170 },
    { field: "nom", headerName: "Nom", flex: 1, minWidth: 220 },
    {
      field: "stockQuantite",
      headerName: "Stock",
      minWidth: 160,
      valueGetter: (params) => `${formatDecimal(params.row.stockQuantite)} ${uniteLabel(params.row.unite)}`,
    },
    {
      field: "seuilAlerte",
      headerName: "Seuil",
      minWidth: 150,
      valueGetter: (params) =>
        params.row.seuilAlerte ? `${formatDecimal(params.row.seuilAlerte)} ${uniteLabel(params.row.unite)}` : "-",
    },
    {
      field: "etat",
      headerName: "Statut",
      minWidth: 140,
      sortable: false,
      renderCell: ({ row }) => <StockAlertChip stock={row.stockQuantite} seuil={row.seuilAlerte} />,
    },
    {
      field: "actions",
      headerName: "Actions",
      minWidth: 360,
      sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={1}>
          <Button
            size="small"
            startIcon={<VisibilityOutlined />}
            onClick={() => setElementActif(row)}
          >
            Voir
          </Button>
          <Button
            size="small"
            startIcon={<HistoryOutlined />}
            onClick={() =>
              navigate(
                `/stock/mouvements?typeElement=MATIERE_PREMIERE&codeElement=${encodeURIComponent(row.code)}`
              )
            }
          >
            Historique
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
        </Stack>
      ),
    },
  ];

  return (
    <PageView title="Stock matieres" subtitle="Pilotage des matieres premieres, recherche, alertes de seuil et enregistrement rapide des mouvements.">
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
          placeholder="Code ou nom de matiere..."
        />
      </PageCard>

      {isError ? (
        <Alert severity="error">{getErrorMessage(error, "Impossible de charger les matieres premieres.")}</Alert>
      ) : (
        <ERPDataTable
          rows={rows}
          columns={columns}
          getRowId={(row) => row.code}
          loading={isLoading}
          fetching={isFetching}
          error={null}
          emptyMessage="Aucune matiere premiere ne correspond aux filtres actifs."
          total={total}
          rowCount={total}
          page={page}
          onPageChange={(nextPage) => setPage(nextPage)}
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setPage(0);
          }}
          title="Matieres premieres"
          subtitle="Recherche, alertes et mouvements depuis une vue standardisee"
          exportConfig={{
            filename: "slamaerp-stock-matieres",
            title: "Stock matieres premieres",
            columns: [
              { key: "code", label: "Code" },
              { key: "nom", label: "Nom" },
              { label: "Unite", value: (row) => uniteLabel(row.unite) },
              { label: "Stock actuel", value: (row) => formatDecimal(row.stockQuantite) },
              { label: "Seuil alerte", value: (row) => row.seuilAlerte ? formatDecimal(row.seuilAlerte) : "-" },
              { label: "Statut", value: (row) => Number(row.stockQuantite) <= 0 ? "Rupture" : Number(row.seuilAlerte ?? 0) > 0 && Number(row.stockQuantite) <= Number(row.seuilAlerte) ? "Sous seuil" : "OK" },
            ],
            meta: [{ label: "Recherche", value: recherche || "Tous" }],
          }}
          renderMobileCard={(row) => (
            <PageCard>
              <Stack spacing={1.25}>
                <Box>
                  <Typography fontWeight={700}>{row.code} - {row.nom}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Unite {uniteLabel(row.unite)}
                  </Typography>
                </Box>
                <StockAlertChip stock={row.stockQuantite} seuil={row.seuilAlerte} />
                <Typography variant="body2">
                  Stock {formatDecimal(row.stockQuantite)} | Seuil {row.seuilAlerte ? formatDecimal(row.seuilAlerte) : "-"}
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Button size="small" onClick={() => setElementActif(row)}>Voir</Button>
                  <Button size="small" onClick={() => navigate(`/stock/mouvements?typeElement=MATIERE_PREMIERE&codeElement=${encodeURIComponent(row.code)}`)}>Historique</Button>
                </Stack>
              </Stack>
            </PageCard>
          )}
        />
      )}

      <StockElementDialog
        open={Boolean(elementActif)}
        onClose={() => setElementActif(null)}
        title={`Fiche matiere ${elementActif?.code || ""}`}
        rows={[
          { label: "Code", value: elementActif?.code },
          { label: "Nom", value: elementActif?.nom },
          {
            label: "Stock",
            value: elementActif
              ? `${formatDecimal(elementActif.stockQuantite)} ${uniteLabel(elementActif.unite)}`
              : "-",
          },
          {
            label: "Seuil d'alerte",
            value: elementActif?.seuilAlerte
              ? `${formatDecimal(elementActif.seuilAlerte)} ${uniteLabel(elementActif.unite)}`
              : "Non defini",
          },
        ]}
      />

      <StockMovementDialog
        open={Boolean(mouvementActif)}
        onClose={() => setMouvementActif(null)}
        title={mouvementActif?.type === "sortie" ? "Sortie de stock" : "Entree de stock"}
        confirmLabel={mouvementActif?.type === "sortie" ? "Valider la sortie" : "Valider l'entree"}
        codeElement={mouvementActif?.row?.code}
        typeElement="MATIERE_PREMIERE"
        unite={mouvementActif?.row?.unite}
        loading={entreeState.isLoading || sortieState.isLoading}
        action={mouvementActif?.type === "sortie" ? creerSortie : creerEntree}
      />
    </PageView>
  );
};

export default StockMatieresPage;
