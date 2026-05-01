import React, { useEffect, useMemo, useState } from "react";
import {
  AddOutlined,
  DeleteOutline,
} from "@mui/icons-material";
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
import { useNavigate, useParams } from "react-router-dom";

import PageCard from "components/PageCard";
import PageView from "components/PageView";
import { useCreateBonReceptionAchatMutation, useGetArticlesQuery, useGetBonReceptionAchatQuery, useGetFournisseursQuery, useUpdateBonReceptionAchatMutation } from "state/api";
import { formatDateInput } from "../commandes/utils";
import { formatDecimal, getErrorMessage, typeStockSourceLabel } from "../utils";

const createLigneVide = (ordre = 1) => ({
  articleCode: "",
  designation: "",
  quantiteCommandee: "",
  quantiteDejaRecue: "",
  quantiteRecue: "",
  prixUnitaireHt: "",
  tauxTva: "TVA_0",
  typeStockSource: "",
  codeStockSource: "",
  ligneCommandeId: "",
  ordre,
});

const initialForm = {
  fournisseurCode: "",
  bonCommandeNumero: "",
  dateReception: formatDateInput(new Date()),
  commentaire: "",
};

const BonReceptionAchatFormPage = ({ mode = "create" }) => {
  const navigate = useNavigate();
  const { numero = "" } = useParams();
  const estCreation = mode === "create";

  const { data: receptionData, isLoading: loadingReception } = useGetBonReceptionAchatQuery(numero, {
    skip: estCreation || !numero,
  });
  const { data: fournisseursData } = useGetFournisseursQuery({ page: 1, limite: 100 });
  const { data: articlesData } = useGetArticlesQuery({ page: 1, limite: 200, actif: true });
  const [createBonReception, createState] = useCreateBonReceptionAchatMutation();
  const [updateBonReception, updateState] = useUpdateBonReceptionAchatMutation();

  const [form, setForm] = useState(initialForm);
  const [lignes, setLignes] = useState([createLigneVide(1)]);
  const [messageErreur, setMessageErreur] = useState("");

  useEffect(() => {
    if (estCreation) {
      setForm(initialForm);
      setLignes([createLigneVide(1)]);
      return;
    }

    if (receptionData) {
      setForm({
        fournisseurCode: receptionData.fournisseurCode || "",
        bonCommandeNumero: receptionData.bonCommandeNumero || "",
        dateReception: formatDateInput(receptionData.dateReception),
        commentaire: receptionData.commentaire || "",
      });

      setLignes(
        (receptionData.lignes || []).map((ligne, index) => ({
          articleCode: ligne.articleCode || "",
          designation: ligne.designation || "",
          quantiteCommandee: ligne.quantiteCommandee?.toString() || "",
          quantiteDejaRecue: ligne.quantiteDejaRecue?.toString() || "",
          quantiteRecue: ligne.quantiteRecue?.toString() || "",
          prixUnitaireHt: ligne.prixUnitaireHt?.toString() || "",
          tauxTva: ligne.tauxTva || "TVA_0",
          typeStockSource: ligne.typeStockSource || "",
          codeStockSource: ligne.codeStockSource || "",
          ligneCommandeId: ligne.ligneCommandeId || "",
          ordre: ligne.ordre ?? index + 1,
        }))
      );
    }
  }, [estCreation, receptionData]);

  const fournisseurs = fournisseursData?.items ?? [];
  const articles = articlesData?.items ?? [];

  const lignesNettoyees = useMemo(
    () =>
      lignes
        .filter((ligne) => ligne.articleCode && Number(ligne.quantiteRecue) > 0)
        .map((ligne, index) => ({
          ...ligne,
          ordre: ligne.ordre || index + 1,
        })),
    [lignes]
  );

  const handleSelectArticle = (index, articleCode) => {
    const article = articles.find((item) => item.codeArticle === articleCode);

    setLignes((current) =>
      current.map((ligne, idx) =>
        idx === index
          ? {
              ...ligne,
              articleCode,
              designation: article?.designation || "",
              prixUnitaireHt: article?.prixAchatHt?.toString?.() || article?.prixAchatHt || "",
              tauxTva: article?.tauxTva || "TVA_0",
              typeStockSource: article?.typeStockSource || "",
              codeStockSource: article?.codeStockSource || "",
            }
          : ligne
      )
    );
  };

  const handleSubmit = async () => {
    setMessageErreur("");

    if (!form.fournisseurCode) {
      setMessageErreur("Le fournisseur est obligatoire.");
      return;
    }

    if (!lignesNettoyees.length) {
      setMessageErreur("Au moins une ligne valide est requise.");
      return;
    }

    const payload = {
      fournisseurCode: form.fournisseurCode,
      bonCommandeNumero: form.bonCommandeNumero || undefined,
      dateReception: form.dateReception,
      commentaire: form.commentaire || undefined,
      lignes: lignesNettoyees.map((ligne, index) => ({
        articleCode: ligne.articleCode,
        designation: ligne.designation || undefined,
        quantiteCommandee: ligne.quantiteCommandee || undefined,
        quantiteDejaRecue: ligne.quantiteDejaRecue || undefined,
        quantiteRecue: ligne.quantiteRecue,
        prixUnitaireHt: ligne.prixUnitaireHt || undefined,
        tauxTva: ligne.tauxTva,
        typeStockSource: ligne.typeStockSource || undefined,
        codeStockSource: ligne.codeStockSource || undefined,
        ligneCommandeId: ligne.ligneCommandeId || undefined,
        ordre: ligne.ordre || index + 1,
      })),
    };

    try {
      const result = estCreation
        ? await createBonReception(payload).unwrap()
        : await updateBonReception({ numero, ...payload }).unwrap();

      navigate(`/achats/receptions/${result.numero || numero}`, {
        state: {
          message: estCreation ? "Bon de réception créé avec succès." : "Bon de réception mis à jour.",
        },
      });
    } catch (error) {
      setMessageErreur(getErrorMessage(error, "Impossible d'enregistrer le bon de réception."));
    }
  };

  return (
    <PageView
      title={estCreation ? "Nouvelle réception" : "Modifier réception"}
      subtitle="Brouillon de réception fournisseur, avec impact stock transactionnel à la validation."
      actions={
        <Button variant="outlined" onClick={() => navigate("/achats/receptions")}>
          Retour
        </Button>
      }
    >
      {messageErreur ? <Alert severity="error" sx={{ mb: 3 }}>{messageErreur}</Alert> : null}
      {!estCreation && loadingReception ? <Alert severity="info">Chargement du bon de réception...</Alert> : null}

      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <PageCard>
            <Stack spacing={2.5}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    select
                    label="Fournisseur"
                    value={form.fournisseurCode}
                    onChange={(event) => setForm((current) => ({ ...current, fournisseurCode: event.target.value }))}
                    fullWidth
                  >
                    {fournisseurs.map((fournisseur) => (
                      <MenuItem key={fournisseur.codeFournisseur} value={fournisseur.codeFournisseur}>
                        {fournisseur.codeFournisseur} - {fournisseur.nom}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    label="Commande liée"
                    value={form.bonCommandeNumero}
                    onChange={(event) => setForm((current) => ({ ...current, bonCommandeNumero: event.target.value }))}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    type="date"
                    label="Date réception"
                    value={form.dateReception}
                    onChange={(event) => setForm((current) => ({ ...current, dateReception: event.target.value }))}
                    InputLabelProps={{ shrink: true }}
                    fullWidth
                  />
                </Grid>
              </Grid>

              <TextField
                label="Commentaire"
                value={form.commentaire}
                onChange={(event) => setForm((current) => ({ ...current, commentaire: event.target.value }))}
                fullWidth
                multiline
                minRows={2}
              />

              <Divider />

              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="h6">Lignes</Typography>
                <Button
                  startIcon={<AddOutlined />}
                  variant="outlined"
                  onClick={() => setLignes((current) => [...current, createLigneVide(current.length + 1)])}
                >
                  Ajouter une ligne
                </Button>
              </Stack>

              <Stack spacing={2}>
                {lignes.map((ligne, index) => (
                  <PageCard key={`${index}-${ligne.ordre}`} sx={{ bgcolor: "rgba(255,255,255,0.02)" }}>
                    <Stack spacing={2}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="subtitle1">Ligne {index + 1}</Typography>
                        <IconButton
                          onClick={() => setLignes((current) => current.filter((_, idx) => idx !== index))}
                          disabled={lignes.length === 1}
                        >
                          <DeleteOutline />
                        </IconButton>
                      </Stack>

                      <Autocomplete
                        options={articles}
                        getOptionLabel={(option) => `${option.codeArticle} - ${option.designation}`}
                        value={articles.find((article) => article.codeArticle === ligne.articleCode) || null}
                        isOptionEqualToValue={(option, value) => option.codeArticle === value.codeArticle}
                        onChange={(_, value) => handleSelectArticle(index, value?.codeArticle || "")}
                        renderInput={(params) => <TextField {...params} label="Article" />}
                      />

                      <Grid container spacing={2}>
                        <Grid item xs={12} md={4}>
                          <TextField label="Designation" value={ligne.designation} disabled fullWidth />
                        </Grid>
                        <Grid item xs={12} md={2}>
                          <TextField
                            label="Quantite commandee"
                            value={ligne.quantiteCommandee}
                            disabled
                            fullWidth
                          />
                        </Grid>
                        <Grid item xs={12} md={2}>
                          <TextField
                            label="Deja recue"
                            value={ligne.quantiteDejaRecue}
                            disabled
                            fullWidth
                          />
                        </Grid>
                        <Grid item xs={12} md={2}>
                          <TextField
                            label="Quantite recue"
                            type="number"
                            inputProps={{ min: 0, step: "0.001" }}
                            value={ligne.quantiteRecue}
                            onChange={(event) =>
                              setLignes((current) =>
                                current.map((item, idx) =>
                                  idx === index ? { ...item, quantiteRecue: event.target.value } : item
                                )
                              )
                            }
                            fullWidth
                          />
                        </Grid>
                        <Grid item xs={12} md={2}>
                          <TextField
                            label="Prix unitaire HT"
                            type="number"
                            inputProps={{ min: 0, step: "0.001" }}
                            value={ligne.prixUnitaireHt}
                            onChange={(event) =>
                              setLignes((current) =>
                                current.map((item, idx) =>
                                  idx === index ? { ...item, prixUnitaireHt: event.target.value } : item
                                )
                              )
                            }
                            fullWidth
                          />
                        </Grid>
                        <Grid item xs={12} md={2}>
                          <TextField
                            select
                            label="TVA"
                            value={ligne.tauxTva}
                            onChange={(event) =>
                              setLignes((current) =>
                                current.map((item, idx) =>
                                  idx === index ? { ...item, tauxTva: event.target.value } : item
                                )
                              )
                            }
                            fullWidth
                          >
                            <MenuItem value="TVA_0">0%</MenuItem>
                            <MenuItem value="TVA_7">7%</MenuItem>
                            <MenuItem value="TVA_12">12%</MenuItem>
                            <MenuItem value="TVA_19">19%</MenuItem>
                          </TextField>
                        </Grid>
                        <Grid item xs={12} md={3}>
                          <TextField
                            label="Type stock"
                            value={typeStockSourceLabel(ligne.typeStockSource)}
                            disabled
                            fullWidth
                          />
                        </Grid>
                        <Grid item xs={12} md={3}>
                          <TextField label="Code stock" value={ligne.codeStockSource} disabled fullWidth />
                        </Grid>
                        <Grid item xs={12} md={3}>
                          <Chip
                            label={ligne.typeStockSource ? "Stockable" : "Non stockable"}
                            color={ligne.typeStockSource ? "success" : "default"}
                            variant="outlined"
                          />
                        </Grid>
                      </Grid>
                    </Stack>
                  </PageCard>
                ))}
              </Stack>

              <Stack direction="row" justifyContent="flex-end" spacing={1.5}>
                <Button variant="outlined" onClick={() => navigate("/achats/receptions")}>
                  Annuler
                </Button>
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={handleSubmit}
                  disabled={createState.isLoading || updateState.isLoading}
                >
                  Enregistrer
                </Button>
              </Stack>
            </Stack>
          </PageCard>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Stack spacing={3}>
            <PageCard>
              <Typography variant="h6" mb={1}>
                Règles
              </Typography>
              <Stack spacing={1}>
                <Typography variant="body2" color="text.secondary">
                  La réception reste en brouillon tant qu’elle n’est pas validée.
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  La validation crée les mouvements de stock et met à jour la commande liée.
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Les lignes non stockables restent tracées sans impact physique.
                </Typography>
              </Stack>
            </PageCard>

            <PageCard>
              <Typography variant="h6" mb={1}>
                Aperçu
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {lignesNettoyees.length} ligne(s) prête(s) à enregistrer
              </Typography>
              {lignesNettoyees.map((ligne) => (
                <Stack key={`${ligne.articleCode}-${ligne.ordre}`} spacing={0.5} sx={{ mb: 1.5 }}>
                  <Typography variant="body2" fontWeight={700}>
                    {ligne.articleCode}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {ligne.designation || "-"} | {formatDecimal(ligne.quantiteRecue)} unit
                  </Typography>
                </Stack>
              ))}
            </PageCard>
          </Stack>
        </Grid>
      </Grid>
    </PageView>
  );
};

export default BonReceptionAchatFormPage;
