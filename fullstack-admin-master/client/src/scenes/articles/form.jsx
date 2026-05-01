import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Chip,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import ExportButton from "components/documents/ExportButton";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import { openBusinessPrintDocument } from "components/businessPrint";
import {
  useCreateArticleMutation,
  useGetArticleQuery,
  useGetFamillesArticlesQuery,
  useResolveArticleStockSourceQuery,
  useUpdateArticleMutation,
} from "state/api";
import {
  ARTICLE_TYPE_OPTIONS,
  STOCK_SOURCE_OPTIONS,
  TVA_OPTIONS,
  articleTypeLabel,
  calculerPrixTtc,
  formatDecimal,
  getErrorMessage,
  stockSourceLabel,
  tvaLabel,
} from "./utils";

const defaultForm = {
  codeArticle: "",
  designation: "",
  familleArticleCode: "",
  typeArticle: "AUTRE",
  typeStockSource: "",
  codeStockSource: "",
  prixAchatHt: "0",
  prixVenteHt: "0",
  tauxTva: "TVA_0",
  unite: "PIECE",
  seuilAlerte: "",
  actif: true,
  disponible: true,
  description: "",
};

const ArticleFormPage = ({ mode = "create" }) => {
  const navigate = useNavigate();
  const { codeArticle = "" } = useParams();
  const [searchParams] = useSearchParams();
  const estLecture = searchParams.get("mode") === "view";
  const lectureSeule = mode === "view" || estLecture;
  const estCreation = mode === "create";

  const { data: articleData, isLoading: articleLoading } = useGetArticleQuery(codeArticle, {
    skip: estCreation || !codeArticle,
  });
  const { data: famillesData } = useGetFamillesArticlesQuery({ page: 1, limite: 100 });
  const [createArticle, createState] = useCreateArticleMutation();
  const [updateArticle, updateState] = useUpdateArticleMutation();

  const [form, setForm] = useState(defaultForm);
  const [messageErreur, setMessageErreur] = useState("");

  useEffect(() => {
    if (estCreation) {
      setForm(defaultForm);
      return;
    }

    if (articleData) {
      setForm({
        codeArticle: articleData.codeArticle || "",
        designation: articleData.designation || "",
        familleArticleCode: articleData.familleArticleCode || "",
        typeArticle: articleData.typeArticle || "AUTRE",
        typeStockSource: articleData.typeStockSource || "",
        codeStockSource: articleData.codeStockSource || "",
        prixAchatHt: String(articleData.prixAchatHt ?? "0"),
        prixVenteHt: String(articleData.prixVenteHt ?? "0"),
        tauxTva: articleData.tauxTva || "TVA_0",
        unite: articleData.unite || "PIECE",
        seuilAlerte: articleData.seuilAlerte ? String(articleData.seuilAlerte) : "",
        actif: Boolean(articleData.actif),
        disponible: Boolean(articleData.disponible),
        description: articleData.description || "",
      });
    }
  }, [articleData, estCreation]);

  const sourceActif = Boolean(form.typeStockSource && form.codeStockSource);
  const resolverQuery = useResolveArticleStockSourceQuery(
    { typeStockSource: form.typeStockSource, codeStockSource: form.codeStockSource },
    { skip: !sourceActif }
  );

  const familles = famillesData?.items ?? [];
  const prixTtcPreview = useMemo(
    () => calculerPrixTtc(form.prixVenteHt, form.tauxTva),
    [form.prixVenteHt, form.tauxTva]
  );
  const margePreview = useMemo(
    () => Number(form.prixVenteHt || 0) - Number(form.prixAchatHt || 0),
    [form.prixAchatHt, form.prixVenteHt]
  );

  const handleSubmit = async () => {
    setMessageErreur("");

    const payload = {
      ...form,
      familleArticleCode: form.familleArticleCode || undefined,
      typeStockSource: form.typeStockSource || undefined,
      codeStockSource: form.codeStockSource || undefined,
      seuilAlerte: form.seuilAlerte || undefined,
      prixAchatHt: form.prixAchatHt || "0",
      prixVenteHt: form.prixVenteHt || "0",
    };

    try {
      if (estCreation) {
        await createArticle(payload).unwrap();
      } else {
        await updateArticle({ codeArticle, ...payload }).unwrap();
      }
      navigate("/articles");
    } catch (error) {
      setMessageErreur(getErrorMessage(error, "Impossible d'enregistrer l'article."));
    }
  };

  const handleTypeArticleChange = (value) => {
    setForm((current) => {
      if (value === "SERVICE" || value === "AUTRE") {
        return { ...current, typeArticle: value, typeStockSource: "", codeStockSource: "" };
      }

      return {
        ...current,
        typeArticle: value,
        typeStockSource: current.typeStockSource || value,
      };
    });
  };

  const handleExportPdf = () => {
    if (!articleData) {
      window.alert("Les donnees article ne sont pas encore disponibles.");
      return;
    }

    openBusinessPrintDocument({
      title: "Fiche article",
      subtitle: "Referentiel commercial et disponibilite stock",
      filename: `fiche-article-${articleData.codeArticle}`,
      documentNumber: articleData.codeArticle,
      date: new Date().toLocaleString(),
      sections: [
        {
          title: "Identification",
          items: [
            { label: "Code article", value: articleData.codeArticle },
            { label: "Designation", value: articleData.designation },
            { label: "Famille", value: articleData.familleArticle?.nom || "-" },
            { label: "Type article", value: articleTypeLabel(articleData.typeArticle) },
          ],
        },
        {
          title: "Prix et fiscalite",
          items: [
            { label: "Prix achat HT", value: formatDecimal(articleData.prixAchatHt) },
            { label: "Prix vente HT", value: formatDecimal(articleData.prixVenteHt) },
            { label: "Prix TTC", value: formatDecimal(articleData.prixVenteTtc) },
            { label: "TVA", value: tvaLabel(articleData.tauxTva) },
          ],
        },
        {
          title: "Stock et statut",
          items: [
            { label: "Source stock", value: articleData.codeStockSource ? `${stockSourceLabel(articleData.typeStockSource)} / ${articleData.codeStockSource}` : "-" },
            { label: "Disponibilite", value: articleData.disponible ? "Disponible" : "Indisponible" },
            { label: "Seuil alerte", value: articleData.seuilAlerte ? formatDecimal(articleData.seuilAlerte) : "-" },
            { label: "Marge", value: formatDecimal(articleData.margeVente) },
          ],
        },
      ],
      columns: [
        { label: "Champ", key: "label" },
        { label: "Valeur", key: "value" },
      ],
      rows: [
        { label: "Description", value: articleData.description || "-" },
        { label: "Actif", value: articleData.actif ? "Oui" : "Non" },
        { label: "Unite", value: articleData.unite || "-" },
      ],
      notes: ["Fiche article exportee depuis SlamaERP."],
    });
  };

  return (
    <PageView
      title={estCreation ? "Nouvel article" : lectureSeule ? "Article" : "Modifier article"}
      subtitle="Fiche commerciale persistee, liee au stock par code uniquement, avec calculs TTC et marge serveur."
      actions={
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          {!estCreation ? <ExportButton onPdf={handleExportPdf} disabled={!articleData} /> : null}
          <Button variant="outlined" onClick={() => navigate("/articles")}>
            Retour
          </Button>
        </Stack>
      }
    >
      {messageErreur ? <Alert severity="error" sx={{ mb: 3 }}>{messageErreur}</Alert> : null}
      {resolverQuery.error ? (
        <Alert severity="error" sx={{ mb: 3 }}>
          {getErrorMessage(resolverQuery.error, "Le code stock source est invalide ou introuvable.")}
        </Alert>
      ) : null}

      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <PageCard>
            <Stack spacing={2.5}>
              {!estCreation ? null : (
                <TextField
                  label="Code article"
                  value={form.codeArticle}
                  onChange={(event) => setForm((current) => ({ ...current, codeArticle: event.target.value }))}
                  disabled={!estCreation || lectureSeule}
                  fullWidth
                />
              )}
              {estCreation ? null : <TextField label="Code article" value={form.codeArticle} disabled fullWidth />}
              <TextField
                label="Designation"
                value={form.designation}
                onChange={(event) => setForm((current) => ({ ...current, designation: event.target.value }))}
                disabled={lectureSeule}
                fullWidth
              />
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Famille</InputLabel>
                    <Select
                      value={form.familleArticleCode}
                      label="Famille"
                      onChange={(event) => setForm((current) => ({ ...current, familleArticleCode: event.target.value }))}
                      disabled={lectureSeule}
                    >
                      <MenuItem value="">Aucune</MenuItem>
                      {familles.map((famille) => (
                        <MenuItem key={famille.code} value={famille.code}>
                          {famille.nom}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Type article</InputLabel>
                    <Select
                      value={form.typeArticle}
                      label="Type article"
                      onChange={(event) => handleTypeArticleChange(event.target.value)}
                      disabled={lectureSeule}
                    >
                      {ARTICLE_TYPE_OPTIONS.map((item) => (
                        <MenuItem key={item.value} value={item.value}>
                          {item.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Type source stock</InputLabel>
                    <Select
                      value={form.typeStockSource}
                      label="Type source stock"
                      onChange={(event) => setForm((current) => ({ ...current, typeStockSource: event.target.value }))}
                      disabled={lectureSeule || form.typeArticle === "SERVICE" || form.typeArticle === "AUTRE"}
                    >
                      <MenuItem value="">Aucun</MenuItem>
                      {STOCK_SOURCE_OPTIONS.map((item) => (
                        <MenuItem key={item.value} value={item.value}>
                          {item.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    label="Code source stock"
                    value={form.codeStockSource}
                    onChange={(event) => setForm((current) => ({ ...current, codeStockSource: event.target.value }))}
                    disabled={lectureSeule || form.typeArticle === "SERVICE" || form.typeArticle === "AUTRE"}
                    fullWidth
                  />
                </Grid>
              </Grid>

              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <TextField
                    label="Prix achat HT"
                    value={form.prixAchatHt}
                    onChange={(event) => setForm((current) => ({ ...current, prixAchatHt: event.target.value }))}
                    disabled={lectureSeule}
                    type="number"
                    inputProps={{ min: 0, step: "0.001" }}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    label="Prix vente HT"
                    value={form.prixVenteHt}
                    onChange={(event) => setForm((current) => ({ ...current, prixVenteHt: event.target.value }))}
                    disabled={lectureSeule}
                    type="number"
                    inputProps={{ min: 0, step: "0.001" }}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <FormControl fullWidth>
                    <InputLabel>TVA</InputLabel>
                    <Select
                      value={form.tauxTva}
                      label="TVA"
                      onChange={(event) => setForm((current) => ({ ...current, tauxTva: event.target.value }))}
                      disabled={lectureSeule}
                    >
                      {TVA_OPTIONS.map((item) => (
                        <MenuItem key={item.value} value={item.value}>
                          {item.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <TextField label="Prix vente TTC" value={formatDecimal(prixTtcPreview)} disabled fullWidth />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField label="Marge vente" value={formatDecimal(margePreview)} disabled fullWidth />
                </Grid>
                <Grid item xs={12} md={4}>
                  <FormControl fullWidth>
                    <InputLabel>Unite</InputLabel>
                    <Select
                      value={form.unite}
                      label="Unite"
                      onChange={(event) => setForm((current) => ({ ...current, unite: event.target.value }))}
                      disabled={lectureSeule}
                    >
                      <MenuItem value="PIECE">Piece</MenuItem>
                      <MenuItem value="KG">Kg</MenuItem>
                      <MenuItem value="G">g</MenuItem>
                      <MenuItem value="L">l</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    label="Seuil alerte"
                    value={form.seuilAlerte}
                    onChange={(event) => setForm((current) => ({ ...current, seuilAlerte: event.target.value }))}
                    disabled={lectureSeule}
                    type="number"
                    inputProps={{ min: 0, step: "0.001" }}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    label="Description"
                    value={form.description}
                    onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                    disabled={lectureSeule}
                    fullWidth
                  />
                </Grid>
              </Grid>

              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Actif</InputLabel>
                    <Select
                      value={String(form.actif)}
                      label="Actif"
                      onChange={(event) => setForm((current) => ({ ...current, actif: event.target.value === "true" }))}
                      disabled={lectureSeule}
                    >
                      <MenuItem value="true">Oui</MenuItem>
                      <MenuItem value="false">Non</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Disponible</InputLabel>
                    <Select
                      value={String(form.disponible)}
                      label="Disponible"
                      onChange={(event) => setForm((current) => ({ ...current, disponible: event.target.value === "true" }))}
                      disabled={lectureSeule}
                    >
                      <MenuItem value="true">Oui</MenuItem>
                      <MenuItem value="false">Non</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <Stack direction="row" justifyContent="flex-end" spacing={1.5}>
                <Button variant="outlined" onClick={() => navigate("/articles")}>
                  Annuler
                </Button>
                {!lectureSeule ? (
                  <Button
                    variant="contained"
                    color="secondary"
                    onClick={handleSubmit}
                    disabled={createState.isLoading || updateState.isLoading || articleLoading}
                  >
                    Enregistrer
                  </Button>
                ) : null}
              </Stack>
            </Stack>
          </PageCard>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Stack spacing={3}>
            <PageCard>
              <Typography variant="h6" mb={2}>
                Resolution stock
              </Typography>
              {sourceActif ? (
                resolverQuery.isLoading ? (
                  <Alert severity="info">Verification du stock source...</Alert>
                ) : resolverQuery.data ? (
                  <Alert severity="success">
                    Source trouvee: {stockSourceLabel(form.typeStockSource)} / {form.codeStockSource}
                  </Alert>
                ) : null
              ) : (
                <Alert severity="info">
                  Renseigner un type et un code source stock pour verifier le lien.
                </Alert>
              )}
            </PageCard>

            <PageCard>
              <Typography variant="h6" mb={2}>
                Recapitulatif
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap mb={2}>
                <Chip label={articleTypeLabel(form.typeArticle)} color="secondary" variant="outlined" />
                <Chip label={form.disponible ? "Disponible" : "Indisponible"} color={form.disponible ? "success" : "default"} variant="outlined" />
                <Chip label={form.actif ? "Actif" : "Inactif"} color={form.actif ? "success" : "default"} variant="outlined" />
              </Stack>
              <Stack spacing={1}>
                <Typography variant="body2" color="text.secondary">
                  TVA: {tvaLabel(form.tauxTva)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Prix vente TTC: {formatDecimal(prixTtcPreview)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Marge: {formatDecimal(margePreview)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Type: {articleTypeLabel(form.typeArticle)}
                </Typography>
              </Stack>
            </PageCard>
          </Stack>
        </Grid>
      </Grid>
    </PageView>
  );
};

export default ArticleFormPage;
