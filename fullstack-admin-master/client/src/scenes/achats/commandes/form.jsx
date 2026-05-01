import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Autocomplete,
  Button,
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
  useCreateBonCommandeAchatMutation,
  useGetArticlesQuery,
  useGetBonCommandeAchatQuery,
  useGetFournisseursQuery,
  useUpdateBonCommandeAchatMutation,
} from "state/api";
import {
  calculerLigne,
  creerLigneVide,
  formatDecimal,
  getErrorMessage,
  formatDateInput,
} from "./utils";

const emptyForm = {
  fournisseurCode: "",
  dateCommande: formatDateInput(new Date()),
  dateLivraisonPrevue: "",
  commentaire: "",
};

const BonCommandeAchatFormPage = ({ mode = "create" }) => {
  const navigate = useNavigate();
  const { numero = "" } = useParams();
  const estCreation = mode === "create";

  const { data: bonCommandeData, isLoading: loadingBon } = useGetBonCommandeAchatQuery(numero, {
    skip: estCreation || !numero,
  });
  const { data: fournisseursData } = useGetFournisseursQuery({ page: 1, limite: 100 });
  const { data: articlesData } = useGetArticlesQuery({ page: 1, limite: 200, actif: true, disponible: true });
  const [createBonCommande, createState] = useCreateBonCommandeAchatMutation();
  const [updateBonCommande, updateState] = useUpdateBonCommandeAchatMutation();

  const [form, setForm] = useState(emptyForm);
  const [lignes, setLignes] = useState([creerLigneVide(1)]);
  const [messageErreur, setMessageErreur] = useState("");

  useEffect(() => {
    if (estCreation) {
      setForm(emptyForm);
      setLignes([creerLigneVide(1)]);
      return;
    }

    if (bonCommandeData) {
      setForm({
        fournisseurCode: bonCommandeData.fournisseurCode || "",
        dateCommande: formatDateInput(bonCommandeData.dateCommande),
        dateLivraisonPrevue: formatDateInput(bonCommandeData.dateLivraisonPrevue),
        commentaire: bonCommandeData.commentaire || "",
      });
      setLignes(
        (bonCommandeData.lignes || []).map((ligne, index) => ({
          articleCode: ligne.articleCode,
          designation: ligne.designation,
          quantite: String(ligne.quantite ?? "1"),
          prixUnitaireHt: String(ligne.prixUnitaireHt ?? "0"),
          tauxTva: ligne.tauxTva,
          ordre: ligne.ordre ?? index + 1,
        }))
      );
    }
  }, [bonCommandeData, estCreation]);

  const fournisseurs = fournisseursData?.items ?? [];
  const articles = articlesData?.items ?? [];

  const totaux = useMemo(
    () =>
      lignes.reduce(
        (acc, ligne) => {
          if (!ligne.articleCode) {
            return acc;
          }
          const calc = calculerLigne(ligne.quantite, ligne.prixUnitaireHt, ligne.tauxTva);
          return {
            totalHt: acc.totalHt + calc.totalHt,
            totalTva: acc.totalTva + calc.totalTva,
            totalTtc: acc.totalTtc + calc.totalTtc,
          };
        },
        { totalHt: 0, totalTva: 0, totalTtc: 0 }
      ),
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
              prixUnitaireHt: article?.prixAchatHt ? String(article.prixAchatHt) : "0",
              tauxTva: article?.tauxTva || "TVA_0",
            }
          : ligne
      )
    );
  };

  const handleSubmit = async () => {
    setMessageErreur("");
    const lignesNettoyees = lignes
      .filter((ligne) => ligne.articleCode && Number(ligne.quantite) > 0)
      .map((ligne, index) => ({
        articleCode: ligne.articleCode,
        quantite: ligne.quantite,
        prixUnitaireHt: ligne.prixUnitaireHt,
        tauxTva: ligne.tauxTva,
        ordre: ligne.ordre || index + 1,
      }));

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
      dateCommande: form.dateCommande,
      dateLivraisonPrevue: form.dateLivraisonPrevue || undefined,
      commentaire: form.commentaire || undefined,
      lignes: lignesNettoyees,
    };

    try {
      let result;
      if (estCreation) {
        result = await createBonCommande(payload).unwrap();
      } else {
        result = await updateBonCommande({ numero, ...payload }).unwrap();
      }
      navigate(`/achats/commandes/${result.numero || numero}`, {
        state: { message: estCreation ? "Bon de commande cree avec succes." : "Bon de commande mis a jour." },
      });
    } catch (error) {
      setMessageErreur(getErrorMessage(error, "Impossible d'enregistrer le bon de commande."));
    }
  };

  return (
    <PageView
      title={estCreation ? "Nouveau bon de commande" : "Modifier bon de commande"}
      subtitle="Commande fournisseur en brouillon, avec calculs serveurs et preparation de la reception future."
      actions={
        <Button variant="outlined" onClick={() => navigate("/achats/commandes")}>
          Retour
        </Button>
      }
    >
      {messageErreur ? <Alert severity="error" sx={{ mb: 3 }}>{messageErreur}</Alert> : null}
      {!estCreation && loadingBon ? (
        <Alert severity="info">Chargement du bon de commande...</Alert>
      ) : null}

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
                    type="date"
                    label="Date commande"
                    value={form.dateCommande}
                    onChange={(event) => setForm((current) => ({ ...current, dateCommande: event.target.value }))}
                    InputLabelProps={{ shrink: true }}
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    type="date"
                    label="Livraison prevue"
                    value={form.dateLivraisonPrevue}
                    onChange={(event) => setForm((current) => ({ ...current, dateLivraisonPrevue: event.target.value }))}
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
                  onClick={() => setLignes((current) => [...current, creerLigneVide(current.length + 1)])}
                >
                  Ajouter une ligne
                </Button>
              </Stack>

              <Stack spacing={2}>
                {lignes.map((ligne, index) => {
                  const total = calculerLigne(ligne.quantite, ligne.prixUnitaireHt, ligne.tauxTva);
                  return (
                    <PageCard key={`${index}-${ligne.ordre}`} sx={{ bgcolor: "rgba(255,255,255,0.02)" }}>
                      <Stack spacing={2}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                          <Typography variant="subtitle1">Ligne {index + 1}</Typography>
                          <IconButton onClick={() => setLignes((current) => current.filter((_, idx) => idx !== index))} disabled={lignes.length === 1}>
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
                            <TextField
                              label="Designation"
                              value={ligne.designation}
                              disabled
                              fullWidth
                            />
                          </Grid>
                          <Grid item xs={12} md={2}>
                            <TextField
                              label="Quantite"
                              type="number"
                              inputProps={{ min: 0, step: "0.001" }}
                              value={ligne.quantite}
                              onChange={(event) =>
                                setLignes((current) =>
                                  current.map((item, idx) =>
                                    idx === index ? { ...item, quantite: event.target.value } : item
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
                          <Grid item xs={12} md={2}>
                            <TextField label="Total ligne" value={formatDecimal(total.totalTtc)} disabled fullWidth />
                          </Grid>
                        </Grid>
                      </Stack>
                    </PageCard>
                  );
                })}
              </Stack>

              <Stack direction="row" justifyContent="flex-end" spacing={1.5}>
                <Button variant="outlined" onClick={() => navigate("/achats/commandes")}>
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
              <Typography variant="h6" mb={2}>
                Totaux
              </Typography>
              <Stack spacing={1}>
                <Typography variant="body2" color="text.secondary">
                  Total HT: {formatDecimal(totaux.totalHt)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total TVA: {formatDecimal(totaux.totalTva)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total TTC: {formatDecimal(totaux.totalTtc)}
                </Typography>
              </Stack>
            </PageCard>

            <PageCard>
              <Alert severity="info">
                Les calculs sont affichés ici pour l&apos;utilisateur, mais le serveur recalcule toujours les montants avant sauvegarde.
              </Alert>
            </PageCard>
          </Stack>
        </Grid>
      </Grid>
    </PageView>
  );
};

export default BonCommandeAchatFormPage;
