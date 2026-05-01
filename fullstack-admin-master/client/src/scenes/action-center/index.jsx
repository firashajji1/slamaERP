import React, { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import ERPDataTable from "components/ERPDataTable";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import {
  useGetAchatsDashboardQuery,
  useGetArticlesQuery,
  useGetFournisseursQuery,
  useGetNotificationsQuery,
  useGetRhAbsencesQuery,
  useGetStockDashboardQuery,
} from "state/api";
import { peutVoirAchats, peutVoirRhAbsences, peutVoirStock } from "security";
import { getErrorMessage } from "scenes/stock/utils";

const FILTER_OPTIONS = {
  module: ["Tous", "Stock", "Achats", "RH", "Articles", "Technique"],
  priority: ["Toutes", "Haute", "Moyenne", "Basse"],
  status: ["Tous", "A_TRAITER", "IGNOREE", "A_CONFIGURER"],
};

const ActionCenterPage = ({ user }) => {
  const navigate = useNavigate();
  const [moduleFilter, setModuleFilter] = useState("Tous");
  const [priorityFilter, setPriorityFilter] = useState("Toutes");
  const [statusFilter, setStatusFilter] = useState("Tous");
  const [ignoredIds, setIgnoredIds] = useState([]);

  const stockDashboard = useGetStockDashboardQuery(undefined, {
    skip: !peutVoirStock(user),
  });
  const achatsDashboard = useGetAchatsDashboardQuery(undefined, {
    skip: !peutVoirAchats(user),
  });
  const absencesEnAttente = useGetRhAbsencesQuery(
    { page: 1, limite: 5, recherche: "", statut: "EN_ATTENTE" },
    { skip: !peutVoirRhAbsences(user) }
  );
  const articlesAlertes = useGetArticlesQuery(
    { page: 1, limite: 20, recherche: "", disponible: false },
    { skip: false }
  );
  const fournisseurs = useGetFournisseursQuery(
    { page: 1, limite: 20, recherche: "", actif: true },
    { skip: !peutVoirAchats(user) }
  );
  const notifications = useGetNotificationsQuery(
    { page: 1, limite: 5, recherche: "" },
    { skip: !(user?.permissions ?? []).includes("notifications.lecture") }
  );

  const rawItems = useMemo(() => {
    const items = [];

    const stockCount =
      (stockDashboard.data?.alertes?.compteurs?.matieresSousSeuil ?? 0) +
      (stockDashboard.data?.alertes?.compteurs?.psfSousSeuil ?? 0) +
      (stockDashboard.data?.alertes?.compteurs?.pfSousSeuil ?? 0);
    if (peutVoirStock(user)) {
      items.push({
        id: "stock-alertes",
        module: "Stock",
        title: "Alertes stock",
        description: stockDashboard.error
          ? getErrorMessage(stockDashboard.error, "Donnee indisponible")
          : `${stockCount} element(s) sous seuil ou en rupture.`,
        priority: stockCount > 0 ? "Haute" : "Basse",
        count: stockCount,
        status: stockDashboard.error ? "A_CONFIGURER" : "A_TRAITER",
        path: "/stock",
      });

      items.push({
        id: "stock-recettes",
        module: "Stock",
        title: "Recettes manquantes",
        description: stockDashboard.error
          ? "Resume non disponible."
          : `${(stockDashboard.data?.alertes?.psfSansRecette ?? []).length + (stockDashboard.data?.alertes?.pfSansRecette ?? []).length} element(s) sans recette.`,
        priority:
          ((stockDashboard.data?.alertes?.psfSansRecette ?? []).length + (stockDashboard.data?.alertes?.pfSansRecette ?? []).length) > 0
            ? "Moyenne"
            : "Basse",
        count:
          (stockDashboard.data?.alertes?.psfSansRecette ?? []).length +
          (stockDashboard.data?.alertes?.pfSansRecette ?? []).length,
        status: stockDashboard.error ? "A_CONFIGURER" : "A_TRAITER",
        path: "/stock/recettes",
      });
    }

    if (peutVoirAchats(user)) {
      items.push({
        id: "achats-commandes",
        module: "Achats",
        title: "Commandes a valider",
        description: achatsDashboard.error
          ? getErrorMessage(achatsDashboard.error, "Donnee indisponible")
          : `${achatsDashboard.data?.bonsCommandeBrouillon ?? 0} bon(s) de commande en brouillon.`,
        priority: (achatsDashboard.data?.bonsCommandeBrouillon ?? 0) > 0 ? "Haute" : "Basse",
        count: achatsDashboard.data?.bonsCommandeBrouillon ?? 0,
        status: achatsDashboard.error ? "A_CONFIGURER" : "A_TRAITER",
        path: "/achats/commandes",
      });
      items.push({
        id: "achats-receptions",
        module: "Achats",
        title: "Receptions a traiter",
        description: achatsDashboard.error
          ? "Donnee indisponible"
          : `${achatsDashboard.data?.bonsReceptionBrouillon ?? 0} reception(s) en brouillon.`,
        priority: (achatsDashboard.data?.bonsReceptionBrouillon ?? 0) > 0 ? "Haute" : "Basse",
        count: achatsDashboard.data?.bonsReceptionBrouillon ?? 0,
        status: achatsDashboard.error ? "A_CONFIGURER" : "A_TRAITER",
        path: "/achats/receptions",
      });
    }

    if (peutVoirRhAbsences(user)) {
      items.push({
        id: "rh-absences",
        module: "RH",
        title: "Absences a valider",
        description: absencesEnAttente.error
          ? "Donnee indisponible"
          : `${absencesEnAttente.data?.total ?? 0} demande(s) RH en attente.`,
        priority: (absencesEnAttente.data?.total ?? 0) > 0 ? "Haute" : "Basse",
        count: absencesEnAttente.data?.total ?? 0,
        status: absencesEnAttente.error ? "A_CONFIGURER" : "A_TRAITER",
        path: "/rh/absences",
      });
    }

    items.push({
      id: "articles-prix",
      module: "Articles",
      title: "Articles sans disponibilite",
      description: articlesAlertes.error
        ? "Donnee indisponible"
        : `${articlesAlertes.data?.items?.length ?? 0} article(s) indisponibles sur la vue courante.`,
      priority: (articlesAlertes.data?.items?.length ?? 0) > 0 ? "Moyenne" : "Basse",
      count: articlesAlertes.data?.items?.length ?? 0,
      status: articlesAlertes.error ? "A_CONFIGURER" : "A_TRAITER",
      path: "/articles",
    });

    const fournisseursDepasses = (fournisseurs.data?.items ?? []).filter(
      (item) => Number(item.soldeCourant ?? 0) > Number(item.plafondCredit ?? 0) && Number(item.plafondCredit ?? 0) > 0
    );
    items.push({
      id: "achats-plafond",
      module: "Achats",
      title: "Fournisseurs plafond depasse",
      description: fournisseurs.error
        ? "Donnee indisponible"
        : `${fournisseursDepasses.length} fournisseur(s) au-dessus du plafond de credit.`,
      priority: fournisseursDepasses.length > 0 ? "Moyenne" : "Basse",
      count: fournisseursDepasses.length,
      status: fournisseurs.error ? "A_CONFIGURER" : "A_TRAITER",
      path: "/achats/fournisseurs",
    });

    items.push({
      id: "imports-erreurs",
      module: "Technique",
      title: "Imports avec erreurs",
      description: "Le rapport d'erreurs d'import detaille reste a brancher cote backend.",
      priority: "Basse",
      count: 0,
      status: "A_CONFIGURER",
      path: "/stock/import-catalogue",
    });
    items.push({
      id: "factures-echeance",
      module: "Achats",
      title: "Factures a echeance",
      description: "Flux facture achat non encore expose dans l'API frontend.",
      priority: "Basse",
      count: 0,
      status: "A_CONFIGURER",
      path: "/achats/factures",
    });

    return items.map((item) => ({
      ...item,
      status: ignoredIds.includes(item.id) ? "IGNOREE" : item.status,
    }));
  }, [
    absencesEnAttente.data?.total,
    absencesEnAttente.error,
    achatsDashboard.data?.bonsCommandeBrouillon,
    achatsDashboard.data?.bonsReceptionBrouillon,
    achatsDashboard.error,
    articlesAlertes.data?.items,
    articlesAlertes.error,
    fournisseurs.data?.items,
    fournisseurs.error,
    ignoredIds,
    stockDashboard.data,
    stockDashboard.error,
    user,
  ]);

  const rows = rawItems.filter((item) => {
    if (moduleFilter !== "Tous" && item.module !== moduleFilter) {
      return false;
    }
    if (priorityFilter !== "Toutes" && item.priority !== priorityFilter) {
      return false;
    }
    if (statusFilter !== "Tous" && item.status !== statusFilter) {
      return false;
    }
    return true;
  });
  const actionCenterPageSize = Math.max(rows.length, 10);

  const columns = [
    { field: "module", headerName: "Module", minWidth: 120 },
    { field: "title", headerName: "Alerte / tache", flex: 1, minWidth: 220 },
    { field: "description", headerName: "Description", flex: 1.3, minWidth: 320 },
    {
      field: "priority",
      headerName: "Priorite",
      minWidth: 120,
      renderCell: ({ value }) => (
        <Chip
          size="small"
          label={value}
          color={value === "Haute" ? "error" : value === "Moyenne" ? "warning" : "default"}
          variant="outlined"
        />
      ),
    },
    { field: "count", headerName: "Volume", minWidth: 90 },
    {
      field: "status",
      headerName: "Statut",
      minWidth: 140,
      renderCell: ({ value }) => (
        <Chip
          size="small"
          label={value}
          color={value === "A_TRAITER" ? "secondary" : value === "IGNOREE" ? "default" : "warning"}
          variant="outlined"
        />
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      minWidth: 220,
      sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={1}>
          <Button size="small" variant="contained" color="secondary" onClick={() => navigate(row.path)}>
            Traiter
          </Button>
          <Button
            size="small"
            variant="outlined"
            onClick={() =>
              setIgnoredIds((current) =>
                current.includes(row.id) ? current.filter((item) => item !== row.id) : [...current, row.id]
              )
            }
          >
            {ignoredIds.includes(row.id) ? "Restaurer" : "Ignorer"}
          </Button>
        </Stack>
      ),
    },
  ];

  return (
    <PageView
      title="Action Center"
      subtitle="Vue centralisee des actions prioritaires, alertes et validations transverses de SlamaERP."
    >
      <PageCard sx={{ mb: 3 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
          <TextField
            select
            fullWidth
            label="Module"
            value={moduleFilter}
            onChange={(event) => setModuleFilter(event.target.value)}
          >
            {FILTER_OPTIONS.module.map((item) => (
              <MenuItem key={item} value={item}>{item}</MenuItem>
            ))}
          </TextField>
          <TextField
            select
            fullWidth
            label="Priorite"
            value={priorityFilter}
            onChange={(event) => setPriorityFilter(event.target.value)}
          >
            {FILTER_OPTIONS.priority.map((item) => (
              <MenuItem key={item} value={item}>{item}</MenuItem>
            ))}
          </TextField>
          <TextField
            select
            fullWidth
            label="Statut"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            {FILTER_OPTIONS.status.map((item) => (
              <MenuItem key={item} value={item}>{item}</MenuItem>
            ))}
          </TextField>
        </Stack>
      </PageCard>

      <ERPDataTable
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        loading={
          stockDashboard.isLoading ||
          achatsDashboard.isLoading ||
          absencesEnAttente.isLoading ||
          articlesAlertes.isLoading ||
          fournisseurs.isLoading
        }
        fetching={
          stockDashboard.isFetching ||
          achatsDashboard.isFetching ||
          absencesEnAttente.isFetching ||
          articlesAlertes.isFetching ||
          fournisseurs.isFetching
        }
        error={null}
        emptyMessage="Aucune action ne correspond aux filtres actifs."
        total={rows.length}
        rowCount={rows.length}
        page={0}
        onPageChange={() => {}}
        pageSize={actionCenterPageSize}
        onPageSizeChange={() => {}}
        serverPagination={false}
        title="Liste des actions"
        subtitle="Filtres par module, priorite et statut"
        exportConfig={{
          filename: "slamaerp-action-center",
          title: "Action Center",
          rows,
          columns: [
            { key: "module", label: "Module" },
            { key: "title", label: "Alerte / tache" },
            { key: "description", label: "Description" },
            { key: "priority", label: "Priorite" },
            { key: "count", label: "Volume" },
            { key: "status", label: "Statut" },
            { key: "path", label: "Lien" },
          ],
        }}
        renderMobileCard={(row) => (
          <PageCard>
            <Stack spacing={1.25}>
              <Box>
                <Typography fontWeight={700}>{row.title}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {row.module} | {row.description}
                </Typography>
              </Box>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Chip size="small" label={row.priority} />
                <Chip size="small" label={row.status} variant="outlined" />
              </Stack>
              <Stack direction="row" spacing={1}>
                <Button size="small" variant="contained" color="secondary" onClick={() => navigate(row.path)}>
                  Traiter
                </Button>
                <Button
                  size="small"
                  onClick={() =>
                    setIgnoredIds((current) =>
                      current.includes(row.id) ? current.filter((item) => item !== row.id) : [...current, row.id]
                    )
                  }
                >
                  Ignorer
                </Button>
              </Stack>
            </Stack>
          </PageCard>
        )}
      />

      <GridNotice notifications={notifications.data?.items ?? []} />
    </PageView>
  );
};

const GridNotice = ({ notifications }) => (
  <PageCard sx={{ mt: 3 }}>
    <Typography variant="h5" fontWeight={700} mb={2}>
      Dernieres notifications
    </Typography>
    {notifications.length === 0 ? (
      <Alert severity="info">Aucune notification disponible.</Alert>
    ) : (
      <Stack spacing={1.25}>
        {notifications.map((item) => (
          <Alert key={item.id} severity={item.etat === "LU" ? "info" : "warning"}>
            {item.titre} | {new Date(item.creeLe).toLocaleString()}
          </Alert>
        ))}
      </Stack>
    )}
  </PageCard>
);

export default ActionCenterPage;
