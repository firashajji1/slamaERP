import React, { useMemo, useState } from "react";
import { AddOutlined, CancelOutlined, CheckCircleOutline, EditOutlined, VisibilityOutlined } from "@mui/icons-material";
import { Box, Button, FormControl, InputLabel, MenuItem, Select, Stack, TextField, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

import ERPDataTable from "components/ERPDataTable";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import {
  useAnnulerBonCommandeAchatMutation,
  useGetBonsCommandeAchatQuery,
  useValiderBonCommandeAchatMutation,
} from "state/api";
import { formatDecimal, formatDateTime, getErrorMessage, statutBonCommandeLabel } from "./utils";

const BonsCommandeAchatPage = () => {
  const navigate = useNavigate();
  const [recherche, setRecherche] = useState("");
  const [fournisseurCode, setFournisseurCode] = useState("");
  const [statut, setStatut] = useState("");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const queryArgs = useMemo(
    () => ({
      page: page + 1,
      limite: pageSize,
      recherche: recherche.trim(),
      fournisseurCode: fournisseurCode || undefined,
      statut: statut || undefined,
      dateDebut: dateDebut || undefined,
      dateFin: dateFin || undefined,
    }),
    [dateDebut, dateFin, fournisseurCode, page, pageSize, recherche, statut]
  );

  const { data, isLoading, isFetching, isError, error } = useGetBonsCommandeAchatQuery(queryArgs);
  const [validerBonCommande, validerState] = useValiderBonCommandeAchatMutation();
  const [annulerBonCommande, annulerState] = useAnnulerBonCommandeAchatMutation();

  const rows = data?.items ?? [];
  const total = data?.total ?? 0;

  const handleValider = async (numero) => {
    if (!window.confirm(`Valider le bon de commande ${numero} ?`)) {
      return;
    }
    await validerBonCommande(numero).unwrap();
  };

  const handleAnnuler = async (numero) => {
    if (!window.confirm(`Annuler le bon de commande ${numero} ?`)) {
      return;
    }
    await annulerBonCommande(numero).unwrap();
  };

  const columns = [
    { field: "numero", headerName: "Numero", minWidth: 170 },
    { field: "fournisseur", headerName: "Fournisseur", flex: 1, minWidth: 220, valueGetter: (params) => params.row.fournisseur?.nom || params.row.fournisseurCode || "-" },
    { field: "dateCommande", headerName: "Date commande", minWidth: 150, valueGetter: (params) => formatDateTime(params.row.dateCommande) },
    { field: "dateLivraisonPrevue", headerName: "Livraison prevue", minWidth: 150, valueGetter: (params) => formatDateTime(params.row.dateLivraisonPrevue) },
    { field: "statut", headerName: "Statut", minWidth: 170, valueGetter: (params) => statutBonCommandeLabel(params.row.statut) },
    { field: "totalHt", headerName: "Total HT", minWidth: 120, valueGetter: (params) => formatDecimal(params.row.totalHt) },
    { field: "totalTva", headerName: "Total TVA", minWidth: 120, valueGetter: (params) => formatDecimal(params.row.totalTva) },
    { field: "totalTtc", headerName: "Total TTC", minWidth: 120, valueGetter: (params) => formatDecimal(params.row.totalTtc) },
    {
      field: "actions",
      headerName: "Actions",
      minWidth: 330,
      sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={1}>
          <Button size="small" startIcon={<VisibilityOutlined />} onClick={() => navigate(`/achats/commandes/${row.numero}`)}>
            Voir
          </Button>
          <Button
            size="small"
            startIcon={<EditOutlined />}
            disabled={row.statut !== "BROUILLON"}
            onClick={() => navigate(`/achats/commandes/${row.numero}/modifier`)}
          >
            Modifier
          </Button>
          <Button
            size="small"
            color="success"
            startIcon={<CheckCircleOutline />}
            disabled={row.statut !== "BROUILLON" || validerState.isLoading}
            onClick={() => handleValider(row.numero)}
          >
            Valider
          </Button>
          <Button
            size="small"
            color="error"
            startIcon={<CancelOutlined />}
            disabled={row.statut === "ANNULEE" || row.statut === "RECEPTIONNEE" || row.statut === "PARTIELLEMENT_RECEPTIONNEE" || annulerState.isLoading}
            onClick={() => handleAnnuler(row.numero)}
          >
            Annuler
          </Button>
        </Stack>
      ),
    },
  ];

  return (
    <PageView
      title="Bons de commande achat"
      subtitle="Cycle fournisseur en brouillon et validation, sans impact stock a ce stade."
      actions={
        <Button variant="contained" color="secondary" startIcon={<AddOutlined />} onClick={() => navigate("/achats/commandes/nouveau")}>
          Nouveau bon de commande
        </Button>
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
            placeholder="Numero ou fournisseur..."
          />
          <TextField
            sx={{ minWidth: 180 }}
            label="Code fournisseur"
            value={fournisseurCode}
            onChange={(event) => {
              setFournisseurCode(event.target.value);
              setPage(0);
            }}
          />
          <FormControl sx={{ minWidth: 180 }}>
            <InputLabel>Statut</InputLabel>
            <Select
              value={statut}
              label="Statut"
              onChange={(event) => {
                setStatut(event.target.value);
                setPage(0);
              }}
            >
              <MenuItem value="">Tous</MenuItem>
              <MenuItem value="BROUILLON">Brouillon</MenuItem>
              <MenuItem value="VALIDEE">Validée</MenuItem>
              <MenuItem value="PARTIELLEMENT_RECEPTIONNEE">Partiellement réceptionnée</MenuItem>
              <MenuItem value="RECEPTIONNEE">Réceptionnée</MenuItem>
              <MenuItem value="ANNULEE">Annulée</MenuItem>
            </Select>
          </FormControl>
          <TextField
            sx={{ minWidth: 170 }}
            type="date"
            label="Date debut"
            InputLabelProps={{ shrink: true }}
            value={dateDebut}
            onChange={(event) => {
              setDateDebut(event.target.value);
              setPage(0);
            }}
          />
          <TextField
            sx={{ minWidth: 170 }}
            type="date"
            label="Date fin"
            InputLabelProps={{ shrink: true }}
            value={dateFin}
            onChange={(event) => {
              setDateFin(event.target.value);
              setPage(0);
            }}
          />
        </Stack>
      </PageCard>

      <ERPDataTable
        rows={rows}
        columns={columns}
        loading={isLoading}
        fetching={isFetching}
        error={isError ? error : null}
        errorMessage={getErrorMessage(error, "Impossible de charger les bons de commande.")}
        emptyMessage="Aucun bon de commande ne correspond aux filtres actifs."
        total={total}
        rowCount={total}
        page={page}
        onPageChange={(nextPage) => setPage(nextPage)}
        pageSize={pageSize}
        onPageSizeChange={(nextSize) => {
          setPageSize(nextSize);
          setPage(0);
        }}
        getRowId={(row) => row.numero}
        title="Bons de commande achat"
        subtitle="Exports listes actifs; PDF detail document a industrialiser ensuite"
        exportConfig={{
          filename: "slamaerp-bons-commande-achat",
          title: "Liste des bons de commande achat",
          columns: [
            { key: "numero", label: "Numero" },
            { label: "Fournisseur", value: (row) => row.fournisseur?.nom || row.fournisseurCode || "-" },
            { label: "Date commande", value: (row) => formatDateTime(row.dateCommande) },
            { label: "Livraison prevue", value: (row) => formatDateTime(row.dateLivraisonPrevue) },
            { label: "Statut", value: (row) => statutBonCommandeLabel(row.statut) },
            { label: "Total HT", value: (row) => formatDecimal(row.totalHt) },
            { label: "Total TVA", value: (row) => formatDecimal(row.totalTva) },
            { label: "Total TTC", value: (row) => formatDecimal(row.totalTtc) },
          ],
        }}
        renderMobileCard={(row) => (
          <PageCard>
            <Stack spacing={1}>
              <Box>
                <Typography fontWeight={700}>{row.numero}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {row.fournisseur?.nom || row.fournisseurCode || "-"}
                </Typography>
              </Box>
              <Typography variant="body2">
                {statutBonCommandeLabel(row.statut)} | {formatDecimal(row.totalTtc)} DT
              </Typography>
              <Stack direction="row" spacing={1}>
                <Button size="small" onClick={() => navigate(`/achats/commandes/${row.numero}`)}>
                  Voir
                </Button>
                <Button size="small" onClick={() => navigate(`/achats/commandes/${row.numero}/modifier`)}>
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

export default BonsCommandeAchatPage;
