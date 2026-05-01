import React, { useDeferredValue, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Grid,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  FactoryOutlined,
  Inventory2Outlined,
  ReceiptLongOutlined,
  SchemaOutlined,
  SearchOutlined,
  SyncAltOutlined,
  UploadFileOutlined,
  WarehouseOutlined,
} from "@mui/icons-material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import {
  StockMetricCard,
  StockSummaryRows,
  formatStockCurrency,
} from "./components";
import {
  useGetMatieresStockQuery,
  useGetPfStockQuery,
  useGetPsfStockQuery,
  useGetStockDashboardQuery,
} from "state/api";
import {
  formatDateTime,
  formatDecimal,
  getErrorMessage,
  stockLinkForType,
  typeMouvementLabel,
  typeTransformationLabel,
  uniteLabel,
} from "./utils";

const QuickAction = ({ to, title, description, icon: Icon, variant = "outlined" }) => (
  <Button
    component={RouterLink}
    to={to}
    variant={variant}
    color="secondary"
    fullWidth
    sx={{ justifyContent: "flex-start", minHeight: 88, textAlign: "left", p: 2 }}
  >
    <Stack direction="row" spacing={1.5} alignItems="flex-start">
      <Icon />
      <Box>
        <Typography fontWeight={700}>{title}</Typography>
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
      </Box>
    </Stack>
  </Button>
);

const SearchResultCard = ({ results, searchTerm }) => {
  if (!searchTerm) {
    return (
      <Alert severity="info">
        Recherchez un code ou une designation pour retrouver rapidement une matiere, un PSF ou un PF.
      </Alert>
    );
  }

  if (results.length === 0) {
    return <Alert severity="warning">Aucun element stock ne correspond a cette recherche.</Alert>;
  }

  return (
    <Stack spacing={1.25}>
      {results.map((result) => (
        <Box
          key={`${result.type}-${result.code}`}
          p={1.5}
          border="1px solid rgba(255,255,255,0.08)"
          borderRadius="0.9rem"
        >
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            spacing={1.5}
            alignItems={{ md: "center" }}
          >
            <Box>
              <Stack direction="row" spacing={1} alignItems="center" mb={0.5}>
                <Typography fontWeight={700}>
                  {result.code} - {result.label}
                </Typography>
                <Chip size="small" label={result.typeLabel} color="secondary" variant="outlined" />
              </Stack>
              <Typography variant="body2" color="text.secondary">
                Stock: {formatDecimal(result.stockQuantite)} {uniteLabel(result.unite)}
              </Typography>
            </Box>
            <Button component={RouterLink} to={result.link} variant="contained" color="secondary">
              Ouvrir
            </Button>
          </Stack>
        </Box>
      ))}
    </Stack>
  );
};

const StockDashboard = () => {
  const navigate = useNavigate();
  const [rechercheGlobale, setRechercheGlobale] = useState("");
  const rechercheDifferee = useDeferredValue(rechercheGlobale.trim());

  const { data, isLoading, error, isFetching } = useGetStockDashboardQuery();
  const { data: matieresSearch } = useGetMatieresStockQuery(
    { page: 1, limite: 5, recherche: rechercheDifferee },
    { skip: rechercheDifferee.length < 2 }
  );
  const { data: psfSearch } = useGetPsfStockQuery(
    { page: 1, limite: 5, recherche: rechercheDifferee },
    { skip: rechercheDifferee.length < 2 }
  );
  const { data: pfSearch } = useGetPfStockQuery(
    { page: 1, limite: 5, recherche: rechercheDifferee },
    { skip: rechercheDifferee.length < 2 }
  );

  const rechercheResults = useMemo(() => {
    const matieres = (matieresSearch?.items ?? []).map((item) => ({
      type: "MATIERE_PREMIERE",
      typeLabel: "Matiere",
      code: item.code,
      label: item.nom,
      stockQuantite: item.stockQuantite,
      unite: item.unite,
      link: stockLinkForType("MATIERE_PREMIERE", item.code),
    }));
    const psf = (psfSearch?.items ?? []).map((item) => ({
      type: "PSF",
      typeLabel: "PSF",
      code: item.code,
      label: item.designation,
      stockQuantite: item.stockQuantite,
      unite: item.uniteStock,
      link: stockLinkForType("PSF", item.code),
    }));
    const pf = (pfSearch?.items ?? []).map((item) => ({
      type: "PF",
      typeLabel: "PF",
      code: item.code,
      label: item.designation,
      stockQuantite: item.stockQuantite,
      unite: item.uniteStock,
      link: stockLinkForType("PF", item.code),
    }));

    const all = [...matieres, ...psf, ...pf];
    const exact = all.filter(
      (item) => item.code.toLowerCase() === rechercheDifferee.toLowerCase()
    );

    return (exact.length > 0 ? exact : all).slice(0, 6);
  }, [matieresSearch?.items, pfSearch?.items, psfSearch?.items, rechercheDifferee]);

  const resume = data?.resume;
  const alertes = data?.alertes;
  const derniersMouvements = data?.derniersMouvements ?? [];
  const dernieresTransformations = data?.dernieresTransformations ?? [];
  const erreur = error ? getErrorMessage(error, "Impossible de charger le dashboard stock.") : "";

  return (
    <PageView
      title="Stock"
      subtitle="Cockpit ERP du stock physique, des alertes de seuil, des transformations et de la qualite de parametrage."
      actions={
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          <Button variant="outlined" onClick={() => navigate("/stock/mouvements")}>
            Voir les mouvements
          </Button>
          <Button variant="contained" color="secondary" onClick={() => navigate("/stock/transformations")}>
            Lancer une transformation
          </Button>
        </Stack>
      }
    >
      {erreur ? <Alert severity="error" sx={{ mb: 3 }}>{erreur}</Alert> : null}

      <Grid container spacing={3}>
        <Grid item xs={12} md={6} xl={3}>
          <StockMetricCard
            title="Valeur stock"
            value={isLoading ? "..." : formatStockCurrency(resume?.valeurStock?.valeurTotale, resume?.valeurStock?.calculable)}
            subtitle="Valorisation via prix d'achat articles et prix stock disponibles"
            helper={
              resume?.valeurStock?.calculable
                ? `${resume?.valeurStock?.elementsValorises ?? 0} reference(s) valorisee(s)`
                : resume?.valeurStock?.message || "Prix a completer pour une valorisation totale."
            }
            icon={<WarehouseOutlined color="secondary" />}
            highlight={resume?.valeurStock?.calculable ? "success" : "warning"}
          />
        </Grid>
        <Grid item xs={12} md={6} xl={3}>
          <StockMetricCard
            title="Sous seuil"
            value={isLoading ? "..." : resume ? resume.matieresSousSeuil + resume.psfSousSeuil + resume.pfSousSeuil : 0}
            subtitle="Matieres, PSF et PF sous leur seuil exploitable"
            helper={
              resume
                ? `${resume.matieresSousSeuil} matieres • ${resume.psfSousSeuil} PSF • ${resume.pfSousSeuil} PF`
                : ""
            }
            icon={<Inventory2Outlined color="secondary" />}
            highlight="warning"
          />
        </Grid>
        <Grid item xs={12} md={6} xl={2}>
          <StockMetricCard
            title="Ruptures"
            value={isLoading ? "..." : resume?.ruptures ?? 0}
            subtitle="Elements en stock nul ou negatif"
            icon={<FactoryOutlined color="secondary" />}
            highlight={(resume?.ruptures ?? 0) > 0 ? "error" : "success"}
          />
        </Grid>
        <Grid item xs={12} md={6} xl={2}>
          <StockMetricCard
            title="Mouvements du jour"
            value={isLoading ? "..." : resume?.mouvementsDuJour ?? 0}
            subtitle="Entrees, sorties et transformations aujourd'hui"
            icon={<ReceiptLongOutlined color="secondary" />}
          />
        </Grid>
        <Grid item xs={12} md={6} xl={2}>
          <StockMetricCard
            title="Transformations"
            value={isLoading ? "..." : resume?.transformationsRecentes ?? 0}
            subtitle="Dernieres operations de production visibles"
            icon={<SyncAltOutlined color="secondary" />}
          />
        </Grid>

        <Grid item xs={12} lg={8}>
          <PageCard sx={{ height: "100%" }}>
            <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={2} mb={2}>
              <Box>
                <Typography variant="h5" fontWeight="bold">
                  Recherche globale stock
                </Typography>
                <Typography color="text.secondary">
                  Recherche transversale par code ou designation sur les matieres, PSF et PF.
                </Typography>
              </Box>
              {isFetching ? (
                <Chip size="small" label="Actualisation..." color="secondary" variant="outlined" />
              ) : null}
            </Stack>
            <TextField
              fullWidth
              label="Rechercher dans le stock"
              placeholder="Ex: MP_ARGILE_ROUGE ou designation produit..."
              value={rechercheGlobale}
              onChange={(event) => setRechercheGlobale(event.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchOutlined sx={{ color: "text.secondary" }} />
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 2.5 }}
            />
            <SearchResultCard results={rechercheResults} searchTerm={rechercheDifferee} />
          </PageCard>
        </Grid>

        <Grid item xs={12} lg={4}>
          <PageCard sx={{ height: "100%" }}>
            <Typography variant="h5" fontWeight="bold" mb={2}>
              Actions rapides
            </Typography>
            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={6} lg={12}>
                <QuickAction
                  to="/stock/matieres"
                  title="Entree stock"
                  description="Ouvrir les matieres et enregistrer une entree."
                  icon={WarehouseOutlined}
                  variant="contained"
                />
              </Grid>
              <Grid item xs={12} sm={6} lg={12}>
                <QuickAction
                  to="/stock/matieres"
                  title="Sortie stock"
                  description="Ouvrir les matieres et enregistrer une sortie."
                  icon={Inventory2Outlined}
                />
              </Grid>
              <Grid item xs={12} sm={6} lg={12}>
                <QuickAction
                  to="/stock/transformations"
                  title="Lancer transformation"
                  description="Produire du PSF ou du PF a partir du stock disponible."
                  icon={SyncAltOutlined}
                />
              </Grid>
              <Grid item xs={12} sm={6} lg={12}>
                <QuickAction
                  to="/stock/mouvements"
                  title="Voir mouvements"
                  description="Consulter l'historique par type, code et periode."
                  icon={ReceiptLongOutlined}
                />
              </Grid>
              <Grid item xs={12} sm={6} lg={12}>
                <QuickAction
                  to="/action-center"
                  title="Action Center"
                  description="Centraliser alertes stock et validations transverses."
                  icon={SchemaOutlined}
                />
              </Grid>
              <Grid item xs={12} sm={6} lg={12}>
                <QuickAction
                  to="/stock/recettes"
                  title="Configurer recettes"
                  description="Suivre les recettes manquantes et les ratios a definir."
                  icon={SchemaOutlined}
                />
              </Grid>
              <Grid item xs={12} sm={6} lg={12}>
                <QuickAction
                  to="/stock/import-catalogue"
                  title="Import catalogue"
                  description="Consulter le point d'entree d'import du catalogue stock."
                  icon={UploadFileOutlined}
                />
              </Grid>
            </Grid>
          </PageCard>
        </Grid>

        <Grid item xs={12}>
          <PageCard>
            <Typography variant="h5" fontWeight="bold" mb={2}>
              Alertes stock
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6} xl={3}>
                <Typography fontWeight={700} mb={1}>
                  Matieres sous seuil
                </Typography>
                <StockSummaryRows
                  rows={alertes?.matieresSousSeuil}
                  emptyMessage="Aucune matiere sous seuil."
                  renderSubtitle={(row) =>
                    `Stock ${formatDecimal(row.stockQuantite)} ${uniteLabel(row.unite)} | Seuil ${formatDecimal(row.seuilAlerte)} ${uniteLabel(row.unite)}`
                  }
                />
              </Grid>
              <Grid item xs={12} md={6} xl={3}>
                <Typography fontWeight={700} mb={1}>
                  PSF / PF en rupture
                </Typography>
                <StockSummaryRows
                  rows={[...(alertes?.rupturesPsf ?? []), ...(alertes?.rupturesPf ?? [])].slice(0, 8)}
                  emptyMessage="Aucune rupture visible."
                  renderSubtitle={(row) =>
                    `${"designation" in row ? row.designation : row.nom} | Stock ${formatDecimal(row.stockQuantite)} ${uniteLabel(row.uniteStock || row.unite)}`
                  }
                />
              </Grid>
              <Grid item xs={12} md={6} xl={3}>
                <Typography fontWeight={700} mb={1}>
                  Recettes non configurees
                </Typography>
                <StockSummaryRows
                  rows={[...(alertes?.psfSansRecette ?? []), ...(alertes?.pfSansRecette ?? [])].slice(0, 8)}
                  emptyMessage="Toutes les recettes visibles sont configurees."
                  renderSubtitle={(row) =>
                    `Type ${"codePsf" in row ? "PF" : "PSF"} | ${"codePsf" in row ? `PSF parent ${row.codePsf}` : "Production non parametree"}`
                  }
                />
              </Grid>
              <Grid item xs={12} md={6} xl={3}>
                <Typography fontWeight={700} mb={1}>
                  Articles sans prix ou lien stock
                </Typography>
                <StockSummaryRows
                  rows={alertes?.articlesSansPrixOuLienStock}
                  emptyMessage="Aucun article stock incomplet."
                  renderSubtitle={(row) =>
                    `${row.typeArticle} | Lien ${row.codeStockSource || "manquant"} | PA ${formatDecimal(row.prixAchatHt)} | PV ${formatDecimal(row.prixVenteHt)}`
                  }
                />
              </Grid>
            </Grid>
          </PageCard>
        </Grid>

        <Grid item xs={12} lg={6}>
          <PageCard sx={{ height: "100%" }}>
            <Typography variant="h5" fontWeight="bold" mb={2}>
              Derniers mouvements
            </Typography>
            <StockSummaryRows
              rows={derniersMouvements}
              emptyMessage="Aucun mouvement enregistre."
              renderSubtitle={(row) =>
                `${typeMouvementLabel(row.typeMouvement)} | ${row.typeElement} | ${formatDecimal(row.quantite)} ${uniteLabel(row.unite)} | ${formatDateTime(row.creeLe)}`
              }
            />
          </PageCard>
        </Grid>
        <Grid item xs={12} lg={6}>
          <PageCard sx={{ height: "100%" }}>
            <Typography variant="h5" fontWeight="bold" mb={2}>
              Dernieres transformations
            </Typography>
            <StockSummaryRows
              rows={dernieresTransformations}
              emptyMessage="Aucune transformation enregistree."
              renderSubtitle={(row) =>
                `${typeTransformationLabel(row.typeTransformation)} | Destination ${row.codeDestination} | Quantite ${formatDecimal(row.quantiteProduite)} | ${formatDateTime(row.creeLe)}`
              }
            />
          </PageCard>
        </Grid>
      </Grid>
    </PageView>
  );
};

export default StockDashboard;
