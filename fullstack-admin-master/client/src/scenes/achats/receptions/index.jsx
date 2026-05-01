import React, { useMemo, useState } from "react";
import {
  AddOutlined,
  CancelOutlined,
  CheckCircleOutline,
  EditOutlined,
  Inventory2Outlined,
  VisibilityOutlined,
} from "@mui/icons-material";
import {
  Box,
  Button,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

import ERPDataTable from "components/ERPDataTable";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import {
  useAnnulerBonReceptionAchatMutation,
  useGetBonsReceptionAchatQuery,
  useValiderBonReceptionAchatMutation,
} from "state/api";
import {
  formatDateTime,
  getErrorMessage,
  statutBonReceptionColor,
  statutBonReceptionLabel,
} from "../utils";

const BonsReceptionAchatPage = () => {
  const navigate = useNavigate();
  const [recherche, setRecherche] = useState("");
  const [fournisseurCode, setFournisseurCode] = useState("");
  const [bonCommandeNumero, setBonCommandeNumero] = useState("");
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
      bonCommandeNumero: bonCommandeNumero || undefined,
      statut: statut || undefined,
      dateDebut: dateDebut || undefined,
      dateFin: dateFin || undefined,
    }),
    [bonCommandeNumero, dateDebut, dateFin, fournisseurCode, page, pageSize, recherche, statut]
  );

  const { data, isLoading, isFetching, isError, error } = useGetBonsReceptionAchatQuery(queryArgs);
  const [validerBonReception, validerState] = useValiderBonReceptionAchatMutation();
  const [annulerBonReception, annulerState] = useAnnulerBonReceptionAchatMutation();

  const rows = data?.items ?? [];
  const total = data?.total ?? 0;

  const handleValider = async (numero) => {
    if (!window.confirm(`Valider le bon de reception ${numero} ?`)) {
      return;
    }
    await validerBonReception(numero).unwrap();
  };

  const handleAnnuler = async (numero) => {
    if (!window.confirm(`Annuler le bon de reception ${numero} ?`)) {
      return;
    }
    await annulerBonReception(numero).unwrap();
  };

  const columns = [
    { field: "numero", headerName: "Numero", minWidth: 170 },
    {
      field: "fournisseur",
      headerName: "Fournisseur",
      flex: 1,
      minWidth: 220,
      valueGetter: (params) => params.row.fournisseur?.nom || params.row.fournisseurCode || "-",
    },
    {
      field: "bonCommande",
      headerName: "Bon commande",
      minWidth: 180,
      valueGetter: (params) => params.row.bonCommande?.numero || params.row.bonCommandeNumero || "-",
    },
    {
      field: "dateReception",
      headerName: "Date reception",
      minWidth: 150,
      valueGetter: (params) => formatDateTime(params.row.dateReception),
    },
    {
      field: "statut",
      headerName: "Statut",
      minWidth: 150,
      renderCell: ({ row }) => (
        <Chip
          size="small"
          label={statutBonReceptionLabel(row.statut)}
          color={statutBonReceptionColor(row.statut)}
          variant="outlined"
        />
      ),
    },
    {
      field: "lignes",
      headerName: "Lignes",
      minWidth: 110,
      valueGetter: (params) => params.row._count?.lignes ?? 0,
    },
    {
      field: "actions",
      headerName: "Actions",
      minWidth: 330,
      sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={1}>
          <Button size="small" startIcon={<VisibilityOutlined />} onClick={() => navigate(`/achats/receptions/${row.numero}`)}>
            Voir
          </Button>
          <Button
            size="small"
            startIcon={<EditOutlined />}
            disabled={row.statut !== "BROUILLON"}
            onClick={() => navigate(`/achats/receptions/${row.numero}/modifier`)}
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
            disabled={row.statut !== "BROUILLON" || annulerState.isLoading}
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
      title="Bons de reception achat"
      subtitle="Receptions fournisseurs, tracabilite et impact stock transactionnel."
      actions={
        <Stack direction="row" spacing={1.5}>
          <Button
            variant="outlined"
            startIcon={<Inventory2Outlined />}
            onClick={() => navigate("/achats/commandes")}
          >
            Depuis commande
          </Button>
          <Button
            variant="contained"
            color="secondary"
            startIcon={<AddOutlined />}
            onClick={() => navigate("/achats/receptions/nouveau")}
          >
            Nouvelle reception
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
            placeholder="Numero, fournisseur ou commande..."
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
          <TextField
            sx={{ minWidth: 180 }}
            label="Numero commande"
            value={bonCommandeNumero}
            onChange={(event) => {
              setBonCommandeNumero(event.target.value);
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
              <MenuItem value="VALIDEE">Validee</MenuItem>
              <MenuItem value="ANNULEE">Annulee</MenuItem>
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
        errorMessage={getErrorMessage(error, "Impossible de charger les bons de reception.")}
        emptyMessage="Aucun bon de reception ne correspond aux filtres actifs."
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
        title="Bons de reception achat"
        subtitle="Consultation, validation et export des listes filtrees"
        exportConfig={{
          filename: "slamaerp-bons-reception-achat",
          title: "Liste des bons de reception achat",
          columns: [
            { key: "numero", label: "Numero" },
            { label: "Fournisseur", value: (row) => row.fournisseur?.nom || row.fournisseurCode || "-" },
            { label: "Commande", value: (row) => row.bonCommande?.numero || row.bonCommandeNumero || "-" },
            { label: "Date reception", value: (row) => formatDateTime(row.dateReception) },
            { label: "Statut", value: (row) => statutBonReceptionLabel(row.statut) },
            { label: "Lignes", value: (row) => row._count?.lignes ?? 0 },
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
              <Chip
                size="small"
                label={statutBonReceptionLabel(row.statut)}
                color={statutBonReceptionColor(row.statut)}
                variant="outlined"
              />
              <Stack direction="row" spacing={1}>
                <Button size="small" onClick={() => navigate(`/achats/receptions/${row.numero}`)}>
                  Voir
                </Button>
                <Button size="small" onClick={() => navigate(`/achats/receptions/${row.numero}/modifier`)}>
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

export default BonsReceptionAchatPage;
