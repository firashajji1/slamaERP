import React, { useMemo, useState } from "react";
import {
  Box,
  Button,
  Grid,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { AddOutlined, EditOutlined, VisibilityOutlined, DeleteOutline } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import ERPDataTable from "components/ERPDataTable";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import { useDeleteArticleMutation, useGetArticlesQuery, useGetFamillesArticlesQuery } from "state/api";
import {
  ARTICLE_TYPE_OPTIONS,
  formatDecimal,
  getErrorMessage,
  stockSourceLabel,
  tvaLabel,
  articleTypeLabel,
} from "./utils";

const StatMiniCard = ({ title, value, subtitle }) => (
  <PageCard sx={{ height: "100%" }}>
    <Typography variant="overline" color="text.secondary">
      {title}
    </Typography>
    <Typography variant="h4" fontWeight="bold" mt={0.5}>
      {value}
    </Typography>
    <Typography variant="body2" color="text.secondary" mt={1}>
      {subtitle}
    </Typography>
  </PageCard>
);

const ArticlesPage = () => {
  const navigate = useNavigate();
  const [recherche, setRecherche] = useState("");
  const [familleArticleCode, setFamilleArticleCode] = useState("");
  const [typeArticle, setTypeArticle] = useState("");
  const [tauxTva, setTauxTva] = useState("");
  const [actif, setActif] = useState("");
  const [disponible, setDisponible] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const queryArgs = useMemo(
    () => ({
      page: page + 1,
      limite: pageSize,
      recherche: recherche.trim(),
      familleArticleCode: familleArticleCode || undefined,
      typeArticle: typeArticle || undefined,
      tauxTva: tauxTva || undefined,
      actif: actif === "" ? undefined : actif === "true",
      disponible: disponible === "" ? undefined : disponible === "true",
    }),
    [actif, disponible, familleArticleCode, page, pageSize, recherche, tauxTva, typeArticle]
  );

  const { data, isLoading, isFetching, isError, error } = useGetArticlesQuery(queryArgs);
  const { data: famillesData } = useGetFamillesArticlesQuery({ page: 1, limite: 100 });
  const [deleteArticle, deleteState] = useDeleteArticleMutation();

  const rows = data?.items ?? [];
  const total = data?.total ?? 0;
  const familles = famillesData?.items ?? [];
  const totalFamilles = famillesData?.total ?? familles.length;
  const articlesActifs = rows.filter((item) => item.actif).length;
  const articlesDisponibles = rows.filter((item) => item.disponible).length;

  const handleDelete = async (codeArticle) => {
    if (!window.confirm(`Desactiver l'article ${codeArticle} ?`)) {
      return;
    }
    await deleteArticle(codeArticle).unwrap();
  };

  const columns = [
    { field: "codeArticle", headerName: "Code article", minWidth: 170 },
    { field: "designation", headerName: "Designation", flex: 1.2, minWidth: 250 },
    {
      field: "famille",
      headerName: "Famille",
      minWidth: 150,
      valueGetter: (params) => params.row.familleArticle?.nom || "-",
    },
    {
      field: "typeArticle",
      headerName: "Type",
      minWidth: 150,
      valueGetter: (params) => articleTypeLabel(params.row.typeArticle),
    },
    {
      field: "source",
      headerName: "Source stock",
      minWidth: 150,
      valueGetter: (params) =>
        params.row.codeStockSource
          ? `${stockSourceLabel(params.row.typeStockSource)} / ${params.row.codeStockSource}`
          : "-",
    },
    {
      field: "prixAchatHt",
      headerName: "PA HT",
      minWidth: 120,
      valueGetter: (params) => formatDecimal(params.row.prixAchatHt),
    },
    {
      field: "prixVenteHt",
      headerName: "PV HT",
      minWidth: 120,
      valueGetter: (params) => formatDecimal(params.row.prixVenteHt),
    },
    {
      field: "prixVenteTtc",
      headerName: "PV TTC",
      minWidth: 120,
      valueGetter: (params) => formatDecimal(params.row.prixVenteTtc),
    },
    {
      field: "tva",
      headerName: "TVA",
      minWidth: 90,
      valueGetter: (params) => tvaLabel(params.row.tauxTva),
    },
    {
      field: "margeVente",
      headerName: "Marge",
      minWidth: 110,
      valueGetter: (params) => formatDecimal(params.row.margeVente),
    },
    { field: "unite", headerName: "Unite", minWidth: 100, valueGetter: (params) => params.row.unite || "-" },
    {
      field: "disponible",
      headerName: "Disponible",
      minWidth: 110,
      valueGetter: (params) => (params.row.disponible ? "Oui" : "Non"),
    },
    {
      field: "actif",
      headerName: "Actif",
      minWidth: 90,
      valueGetter: (params) => (params.row.actif ? "Oui" : "Non"),
    },
    {
      field: "actions",
      headerName: "Actions",
      minWidth: 260,
      sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={1}>
          <Button
            size="small"
            startIcon={<VisibilityOutlined />}
            onClick={() => navigate(`/articles/${row.codeArticle}?mode=view`)}
          >
            Voir
          </Button>
          <Button
            size="small"
            startIcon={<EditOutlined />}
            onClick={() => navigate(`/articles/${row.codeArticle}`)}
          >
            Modifier
          </Button>
          <Button
            size="small"
            color="error"
            startIcon={<DeleteOutline />}
            disabled={!row.actif || deleteState.isLoading}
            onClick={() => handleDelete(row.codeArticle)}
          >
            Desactiver
          </Button>
        </Stack>
      ),
    },
  ];

  return (
    <PageView
      title="Articles"
      subtitle="Catalogue commercial centralise, lie au stock par code, utilisable pour achats, ventes et comptabilite."
      actions={
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          <Button variant="outlined" color="secondary" onClick={() => navigate("/articles/import")}>
            Importer
          </Button>
          <Button variant="contained" color="secondary" startIcon={<AddOutlined />} onClick={() => navigate("/articles/nouveau")}>
            Nouvel article
          </Button>
        </Stack>
      }
    >
      <Grid container spacing={3} mb={0.5}>
        <Grid item xs={12} md={3}>
          <StatMiniCard
            title="Catalogue"
            value={total}
            subtitle="Articles retournes par les filtres actifs"
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatMiniCard
            title="Familles"
            value={totalFamilles}
            subtitle="Classes disponibles dans le referentiel"
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatMiniCard
            title="Actifs"
            value={articlesActifs}
            subtitle="Articles actifs sur la page courante"
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatMiniCard
            title="Disponibles"
            value={articlesDisponibles}
            subtitle="Disponibilites visibles sur la page courante"
          />
        </Grid>
      </Grid>

      <PageCard sx={{ mb: 3 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
          <Button variant="outlined" onClick={() => navigate("/articles")}>
            Catalogue articles
          </Button>
          <Button variant="outlined" onClick={() => navigate("/articles/familles")}>
            Familles
          </Button>
          <Button variant="contained" color="secondary" onClick={() => navigate("/articles/nouveau")}>
            Nouvel article
          </Button>
        </Stack>
      </PageCard>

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
            placeholder="Code ou designation..."
          />
          <FormControl sx={{ minWidth: 190 }}>
            <InputLabel>Famille</InputLabel>
            <Select
              value={familleArticleCode}
              label="Famille"
              onChange={(event) => {
                setFamilleArticleCode(event.target.value);
                setPage(0);
              }}
            >
              <MenuItem value="">Toutes</MenuItem>
              {familles.map((famille) => (
                <MenuItem key={famille.code} value={famille.code}>
                  {famille.nom}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl sx={{ minWidth: 170 }}>
            <InputLabel>Type</InputLabel>
            <Select
              value={typeArticle}
              label="Type"
              onChange={(event) => {
                setTypeArticle(event.target.value);
                setPage(0);
              }}
            >
              <MenuItem value="">Tous</MenuItem>
              {ARTICLE_TYPE_OPTIONS.map((item) => (
                <MenuItem key={item.value} value={item.value}>
                  {item.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl sx={{ minWidth: 140 }}>
            <InputLabel>TVA</InputLabel>
            <Select
              value={tauxTva}
              label="TVA"
              onChange={(event) => {
                setTauxTva(event.target.value);
                setPage(0);
              }}
            >
              <MenuItem value="">Toutes</MenuItem>
              <MenuItem value="TVA_0">0%</MenuItem>
              <MenuItem value="TVA_7">7%</MenuItem>
              <MenuItem value="TVA_12">12%</MenuItem>
              <MenuItem value="TVA_19">19%</MenuItem>
            </Select>
          </FormControl>
          <FormControl sx={{ minWidth: 120 }}>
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
          <FormControl sx={{ minWidth: 140 }}>
            <InputLabel>Disponible</InputLabel>
            <Select
              value={disponible}
              label="Disponible"
              onChange={(event) => {
                setDisponible(event.target.value);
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
        errorMessage={getErrorMessage(error, "Impossible de charger les articles.")}
        emptyMessage="Aucun article ne correspond aux filtres actifs."
        total={total}
        rowCount={total}
        page={page}
        onPageChange={(nextPage) => setPage(nextPage)}
        pageSize={pageSize}
        onPageSizeChange={(nextSize) => {
          setPageSize(nextSize);
          setPage(0);
        }}
        getRowId={(row) => row.codeArticle}
        title="Liste articles"
        subtitle="Recherche, filtres, export et actions ligne par ligne"
        exportConfig={{
          filename: "slamaerp-articles",
          title: "Liste des articles",
          columns: [
            { key: "codeArticle", label: "Code article" },
            { key: "designation", label: "Designation" },
            { label: "Famille", value: (row) => row.familleArticle?.nom || "-" },
            { label: "Type", value: (row) => articleTypeLabel(row.typeArticle) },
            { label: "Source stock", value: (row) => row.codeStockSource ? `${stockSourceLabel(row.typeStockSource)} / ${row.codeStockSource}` : "-" },
            { label: "PA HT", value: (row) => formatDecimal(row.prixAchatHt) },
            { label: "PV HT", value: (row) => formatDecimal(row.prixVenteHt) },
            { label: "PV TTC", value: (row) => formatDecimal(row.prixVenteTtc) },
            { label: "TVA", value: (row) => tvaLabel(row.tauxTva) },
            { label: "Disponible", value: (row) => (row.disponible ? "Oui" : "Non") },
            { label: "Actif", value: (row) => (row.actif ? "Oui" : "Non") },
          ],
        }}
        renderMobileCard={(row) => (
          <PageCard sx={{ height: "100%" }}>
            <Stack spacing={1.25}>
              <Box>
                <Typography fontWeight={700}>
                  {row.codeArticle} - {row.designation}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {articleTypeLabel(row.typeArticle)} | {row.familleArticle?.nom || "Sans famille"}
                </Typography>
              </Box>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Typography variant="body2">PV TTC: {formatDecimal(row.prixVenteTtc)}</Typography>
                <Typography variant="body2">TVA: {tvaLabel(row.tauxTva)}</Typography>
              </Stack>
              <Stack direction="row" spacing={1}>
                <Button size="small" onClick={() => navigate(`/articles/${row.codeArticle}?mode=view`)}>
                  Voir
                </Button>
                <Button size="small" onClick={() => navigate(`/articles/${row.codeArticle}`)}>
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

export default ArticlesPage;
