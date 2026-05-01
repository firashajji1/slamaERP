import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Autocomplete,
  Button,
  Chip,
  Divider,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { AddOutlined, DeleteOutline } from "@mui/icons-material";
import { useNavigate, useParams } from "react-router-dom";

import PageCard from "components/PageCard";
import PageView from "components/PageView";
import {
  useGetArticlesQuery,
  useGetClientsVenteQuery,
  useGetCommandesVenteQuery,
  useGetDevisVenteQuery,
  useGetLivraisonsVenteQuery,
} from "state/api";
import {
  SALES_STATUS_COLOR,
  SALES_STATUS_LABELS,
  calculerLigne,
  creerLigneVide,
  formatCurrency,
  formatDateInput,
  getErrorMessage,
  lignesTotaux,
} from "./utils";

const pageConfigs = {
  devis: {
    titleCreate: "Nouveau devis",
    titleEdit: "Detail devis",
    subtitle: "Document commercial avec calculs backend et statut gere cote API.",
    listPath: "/ventes/devis",
    detailBasePath: "/ventes/devis",
    sourceField: null,
  },
  commandes: {
    titleCreate: "Nouvelle commande client",
    titleEdit: "Detail commande client",
    subtitle: "Commande issue d'un devis accepte ou saisie directe.",
    listPath: "/ventes/commandes",
    detailBasePath: "/ventes/commandes",
    sourceField: "devisNumero",
    sourceLabel: "Devis source",
  },
  livraisons: {
    titleCreate: "Nouveau bon de livraison",
    titleEdit: "Detail bon de livraison",
    subtitle: "Validation logistique avec impact stock sur les PF.",
    listPath: "/ventes/livraisons",
    detailBasePath: "/ventes/livraisons",
    sourceField: "commandeNumero",
    sourceLabel: "Commande source",
  },
  factures: {
    titleCreate: "Nouvelle facture client",
    titleEdit: "Detail facture client",
    subtitle: "Facturation reliee aux commandes et aux livraisons selon le contexte.",
    listPath: "/ventes/factures",
    detailBasePath: "/ventes/factures",
    sourceField: "commandeNumero",
    sourceLabel: "Commande source",
    secondSourceField: "livraisonNumero",
    secondSourceLabel: "Livraison source",
  },
};

const DocumentPage = ({
  type,
  useDetailQuery,
  useCreateMutation,
  useUpdateMutation,
  useValidateMutation,
  useCancelMutation,
}) => {
  const navigate = useNavigate();
  const { numero = "" } = useParams();
  const isCreate = numero === "nouveau" || !numero;
  const config = pageConfigs[type];

  const [form, setForm] = useState({
    clientCode: "",
    dateDocument: formatDateInput(new Date()),
    commentaire: "",
    devisNumero: "",
    commandeNumero: "",
    livraisonNumero: "",
  });
  const [lignes, setLignes] = useState([creerLigneVide(1)]);
  const [messageErreur, setMessageErreur] = useState("");

  const { data: detail, isLoading: loadingDetail } = useDetailQuery(numero, {
    skip: isCreate,
  });
  const { data: clientsData } = useGetClientsVenteQuery({ page: 1, limite: 200, actif: true });
  const { data: articlesData } = useGetArticlesQuery({ page: 1, limite: 200, actif: true, disponible: true });
  const { data: devisData } = useGetDevisVenteQuery({ page: 1, limite: 100 });
  const { data: commandesData } = useGetCommandesVenteQuery({ page: 1, limite: 100 });
  const { data: livraisonsData } = useGetLivraisonsVenteQuery({ page: 1, limite: 100 });
  const [createDocument, createState] = useCreateMutation();
  const [updateDocument, updateState] = useUpdateMutation();
  const [validateDocument, validateState] = useValidateMutation();
  const [cancelDocument, cancelState] = useCancelMutation();

  useEffect(() => {
    if (!detail) {
      return;
    }

    setForm({
      clientCode: detail.client?.codeClient || "",
      dateDocument: formatDateInput(detail.dateDocument),
      commentaire: detail.commentaire || "",
      devisNumero: detail.devisNumero || "",
      commandeNumero: detail.commandeNumero || "",
      livraisonNumero: detail.livraisonNumero || "",
    });
    setLignes(
      (detail.lignes || []).map((ligne, index) => ({
        articleCode: ligne.articleCode || "",
        designation: ligne.designation || "",
        quantite: String(ligne.quantiteLivree ?? ligne.quantite ?? "1"),
        prixUnitaireHt: String(ligne.prixUnitaireHt ?? "0"),
        tauxTva: ligne.tauxTva || "TVA_19",
        ordre: ligne.ordre ?? index + 1,
      }))
    );
  }, [detail]);

  const clients = clientsData?.items ?? [];
  const articles = articlesData?.items ?? [];
  const sourcesDevis = devisData?.items ?? [];
  const sourcesCommandes = commandesData?.items ?? [];
  const sourcesLivraisons = livraisonsData?.items ?? [];
  const estEditable = isCreate || detail?.statut === "BROUILLON";
  const totaux = useMemo(() => lignesTotaux(lignes), [lignes]);

  const handleSelectArticle = (index, articleCode) => {
    const article = articles.find((item) => item.codeArticle === articleCode);
    setLignes((current) =>
      current.map((ligne, idx) =>
        idx === index
          ? {
              ...ligne,
              articleCode,
              designation: article?.designation || "",
              prixUnitaireHt: article?.prixVenteHt ? String(article.prixVenteHt) : "0",
              tauxTva: article?.tauxTva || "TVA_19",
            }
          : ligne
      )
    );
  };

  const submit = async () => {
    setMessageErreur("");
    const payload = {
      clientCode: form.clientCode,
      dateDocument: form.dateDocument,
      commentaire: form.commentaire || undefined,
      ...(type === "commandes" ? { devisNumero: form.devisNumero || undefined } : {}),
      ...(type === "livraisons" ? { commandeNumero: form.commandeNumero || undefined } : {}),
      ...(type === "factures"
        ? {
            commandeNumero: form.commandeNumero || undefined,
            livraisonNumero: form.livraisonNumero || undefined,
          }
        : {}),
      lignes: lignes
        .filter((ligne) => ligne.articleCode || ligne.designation)
        .map((ligne, index) => ({
          articleCode: ligne.articleCode || undefined,
          designation: ligne.designation,
          quantite: ligne.quantite,
          prixUnitaireHt: ligne.prixUnitaireHt,
          tauxTva: ligne.tauxTva,
          ordre: ligne.ordre || index + 1,
        })),
    };

    try {
      const result = isCreate
        ? await createDocument(payload).unwrap()
        : await updateDocument({ numero, ...payload }).unwrap();
      navigate(`${config.detailBasePath}/${encodeURIComponent(result.numero || numero)}`, { replace: true });
    } catch (error) {
      setMessageErreur(getErrorMessage(error, "Enregistrement impossible."));
    }
  };

  const handleValidate = async () => {
    try {
      await validateDocument(numero).unwrap();
    } catch (error) {
      setMessageErreur(getErrorMessage(error, "Validation impossible."));
    }
  };

  const handleCancel = async () => {
    try {
      await cancelDocument(numero).unwrap();
    } catch (error) {
      setMessageErreur(getErrorMessage(error, "Annulation impossible."));
    }
  };

  return (
    <PageView
      title={isCreate ? config.titleCreate : config.titleEdit}
      subtitle={config.subtitle}
      actions={
        <Stack direction="row" spacing={1.25}>
          <Button variant="outlined" onClick={() => navigate(config.listPath)}>Retour</Button>
          {!isCreate && detail?.statut ? (
            <Chip label={SALES_STATUS_LABELS[detail.statut] || detail.statut} color={SALES_STATUS_COLOR[detail.statut] || "default"} variant="outlined" />
          ) : null}
        </Stack>
      }
    >
      {messageErreur ? <Alert severity="error" sx={{ mb: 3 }}>{messageErreur}</Alert> : null}
      {!isCreate && loadingDetail ? <Alert severity="info" sx={{ mb: 3 }}>Chargement du document...</Alert> : null}

      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <PageCard>
            <Stack spacing={2.5}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField select fullWidth label="Client" value={form.clientCode} onChange={(event) => setForm((current) => ({ ...current, clientCode: event.target.value }))} disabled={!estEditable}>
                    {clients.map((client) => (
                      <MenuItem key={client.codeClient} value={client.codeClient}>
                        {client.codeClient} - {client.nomEntreprise || client.nom}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField type="date" label="Date document" value={form.dateDocument} onChange={(event) => setForm((current) => ({ ...current, dateDocument: event.target.value }))} InputLabelProps={{ shrink: true }} fullWidth disabled={!estEditable} />
                </Grid>
                {config.sourceField ? (
                  <Grid item xs={12} md={6}>
                    <TextField
                      select
                      fullWidth
                      label={config.sourceLabel}
                      value={form[config.sourceField]}
                      onChange={(event) => setForm((current) => ({ ...current, [config.sourceField]: event.target.value }))}
                      disabled={!estEditable}
                    >
                      <MenuItem value="">Aucun</MenuItem>
                      {(type === "commandes" ? sourcesDevis : sourcesCommandes).map((item) => (
                        <MenuItem key={item.numero} value={item.numero}>{item.numero}</MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                ) : null}
                {config.secondSourceField ? (
                  <Grid item xs={12} md={6}>
                    <TextField
                      select
                      fullWidth
                      label={config.secondSourceLabel}
                      value={form[config.secondSourceField]}
                      onChange={(event) => setForm((current) => ({ ...current, [config.secondSourceField]: event.target.value }))}
                      disabled={!estEditable}
                    >
                      <MenuItem value="">Aucune</MenuItem>
                      {sourcesLivraisons.map((item) => (
                        <MenuItem key={item.numero} value={item.numero}>{item.numero}</MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                ) : null}
              </Grid>

              <TextField label="Commentaire" value={form.commentaire} onChange={(event) => setForm((current) => ({ ...current, commentaire: event.target.value }))} multiline minRows={2} fullWidth disabled={!estEditable} />

              <Divider />

              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="h6">Lignes articles</Typography>
                {estEditable ? (
                  <Button variant="outlined" startIcon={<AddOutlined />} onClick={() => setLignes((current) => [...current, creerLigneVide(current.length + 1)])}>
                    Ajouter
                  </Button>
                ) : null}
              </Stack>

              <Stack spacing={2}>
                {lignes.map((ligne, index) => {
                  const total = calculerLigne(ligne.quantite, ligne.prixUnitaireHt, ligne.tauxTva);
                  return (
                    <PageCard key={`${index}-${ligne.ordre}`} sx={{ bgcolor: "rgba(255,255,255,0.02)" }}>
                      <Stack spacing={2}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                          <Typography variant="subtitle1">Ligne {index + 1}</Typography>
                          {estEditable ? (
                            <IconButton onClick={() => setLignes((current) => current.filter((_, idx) => idx !== index))} disabled={lignes.length === 1}>
                              <DeleteOutline />
                            </IconButton>
                          ) : null}
                        </Stack>

                        <Autocomplete
                          options={articles}
                          getOptionLabel={(option) => `${option.codeArticle} - ${option.designation}`}
                          value={articles.find((article) => article.codeArticle === ligne.articleCode) || null}
                          isOptionEqualToValue={(option, value) => option.codeArticle === value.codeArticle}
                          onChange={(_, value) => handleSelectArticle(index, value?.codeArticle || "")}
                          disabled={!estEditable}
                          renderInput={(params) => <TextField {...params} label="Article" />}
                        />

                        <Grid container spacing={2}>
                          <Grid item xs={12} md={4}>
                            <TextField label="Designation" value={ligne.designation} onChange={(event) => setLignes((current) => current.map((item, idx) => idx === index ? { ...item, designation: event.target.value } : item))} fullWidth disabled={!estEditable} />
                          </Grid>
                          <Grid item xs={12} md={2}>
                            <TextField label="Quantite" type="number" inputProps={{ min: 0, step: "0.001" }} value={ligne.quantite} onChange={(event) => setLignes((current) => current.map((item, idx) => idx === index ? { ...item, quantite: event.target.value } : item))} fullWidth disabled={!estEditable} />
                          </Grid>
                          <Grid item xs={12} md={2}>
                            <TextField label="Prix HT" type="number" inputProps={{ min: 0, step: "0.001" }} value={ligne.prixUnitaireHt} onChange={(event) => setLignes((current) => current.map((item, idx) => idx === index ? { ...item, prixUnitaireHt: event.target.value } : item))} fullWidth disabled={!estEditable} />
                          </Grid>
                          <Grid item xs={12} md={2}>
                            <TextField select label="TVA" value={ligne.tauxTva} onChange={(event) => setLignes((current) => current.map((item, idx) => idx === index ? { ...item, tauxTva: event.target.value } : item))} fullWidth disabled={!estEditable}>
                              <MenuItem value="TVA_0">0%</MenuItem>
                              <MenuItem value="TVA_7">7%</MenuItem>
                              <MenuItem value="TVA_12">12%</MenuItem>
                              <MenuItem value="TVA_19">19%</MenuItem>
                            </TextField>
                          </Grid>
                          <Grid item xs={12} md={2}>
                            <TextField label="Total TTC" value={formatCurrency(total.totalTtc)} fullWidth disabled />
                          </Grid>
                        </Grid>
                      </Stack>
                    </PageCard>
                  );
                })}
              </Stack>

              <Stack direction="row" spacing={1.25} justifyContent="flex-end">
                {estEditable ? (
                  <Button variant="contained" color="secondary" onClick={submit} disabled={createState.isLoading || updateState.isLoading}>
                    Enregistrer
                  </Button>
                ) : null}
                {!isCreate && detail?.statut === "BROUILLON" ? (
                  <>
                    <Button variant="outlined" color="secondary" onClick={handleValidate} disabled={validateState.isLoading}>
                      Valider
                    </Button>
                    {cancelDocument ? (
                      <Button variant="outlined" color="error" onClick={handleCancel} disabled={cancelState.isLoading}>
                        Annuler
                      </Button>
                    ) : null}
                  </>
                ) : null}
              </Stack>
            </Stack>
          </PageCard>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Stack spacing={3}>
            <PageCard>
              <Typography variant="h6" mb={2}>Totaux</Typography>
              <Stack spacing={1}>
                <Typography color="text.secondary">Total HT: {formatCurrency(totaux.totalHt)}</Typography>
                <Typography color="text.secondary">Total TVA: {formatCurrency(totaux.totalTva)}</Typography>
                <Typography color="text.secondary">Total TTC: {formatCurrency(totaux.totalTtc)}</Typography>
              </Stack>
            </PageCard>
            <PageCard>
              <Alert severity="info">
                Les montants sont affiches ici pour l'UX, mais le backend recalcule et reste la source fiable.
              </Alert>
            </PageCard>
            <PageCard>
              <Alert severity="warning">
                Export PDF: a configurer proprement si le composant d'edition documentaire final existe deja dans votre socle.
              </Alert>
            </PageCard>
          </Stack>
        </Grid>
      </Grid>
    </PageView>
  );
};

export default DocumentPage;
