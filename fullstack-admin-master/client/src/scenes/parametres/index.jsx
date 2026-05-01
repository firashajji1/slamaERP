import React, { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import {
  useGetNumerotationParametresQuery,
  useGetPaiementParametresQuery,
  useGetParametresEntrepriseQuery,
  useUpdateNumerotationParametresMutation,
  useUpdatePaiementParametresMutation,
  useUpdateParametresEntrepriseMutation,
} from "state/api";

const ParametresPage = () => {
  const entrepriseQuery = useGetParametresEntrepriseQuery();
  const numerotationQuery = useGetNumerotationParametresQuery();
  const paiementQuery = useGetPaiementParametresQuery();
  const [updateEntreprise, updateEntrepriseState] = useUpdateParametresEntrepriseMutation();
  const [updateNumerotation, updateNumerotationState] = useUpdateNumerotationParametresMutation();
  const [updatePaiement, updatePaiementState] = useUpdatePaiementParametresMutation();

  const [entrepriseForm, setEntrepriseForm] = useState({});
  const [numerotationForm, setNumerotationForm] = useState([]);
  const [paiementForm, setPaiementForm] = useState({
    modesPaiement: "[]",
    banques: "[]",
    conditionsPaiement: "[]",
  });
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (entrepriseQuery.data) {
      setEntrepriseForm(entrepriseQuery.data);
    }
  }, [entrepriseQuery.data]);

  useEffect(() => {
    if (numerotationQuery.data?.items) {
      setNumerotationForm(numerotationQuery.data.items);
    }
  }, [numerotationQuery.data]);

  useEffect(() => {
    if (paiementQuery.data) {
      setPaiementForm({
        modesPaiement: JSON.stringify(paiementQuery.data.modesPaiement ?? [], null, 2),
        banques: JSON.stringify(paiementQuery.data.banques ?? [], null, 2),
        conditionsPaiement: JSON.stringify(paiementQuery.data.conditionsPaiement ?? [], null, 2),
      });
    }
  }, [paiementQuery.data]);

  const handleSaveEntreprise = async () => {
    try {
      await updateEntreprise(entrepriseForm).unwrap();
      setFeedback({ type: "success", message: "Parametres entreprise enregistres." });
    } catch (error) {
      setFeedback({ type: "error", message: error?.data?.message || "Echec mise a jour entreprise." });
    }
  };

  const handleSaveNumerotation = async () => {
    try {
      await updateNumerotation({ items: numerotationForm }).unwrap();
      setFeedback({ type: "success", message: "Regles de numerotation mises a jour." });
    } catch (error) {
      setFeedback({ type: "error", message: error?.data?.message || "Echec mise a jour numerotation." });
    }
  };

  const handleSavePaiement = async () => {
    try {
      await updatePaiement({
        modesPaiement: JSON.parse(paiementForm.modesPaiement || "[]"),
        banques: JSON.parse(paiementForm.banques || "[]"),
        conditionsPaiement: JSON.parse(paiementForm.conditionsPaiement || "[]"),
      }).unwrap();
      setFeedback({ type: "success", message: "Referentiels paiement mis a jour." });
    } catch (error) {
      setFeedback({ type: "error", message: error?.data?.message || "JSON paiement invalide ou echec mise a jour." });
    }
  };

  return (
    <PageView
      title="Parametres ERP"
      subtitle="Configuration centrale entreprise, numerotation et referentiels de paiement."
    >
      <Stack spacing={3}>
        {feedback ? <Alert severity={feedback.type}>{feedback.message}</Alert> : null}

        <PageCard>
          <Stack spacing={2}>
            <Typography variant="h5" fontWeight={700}>
              Parametres entreprise
            </Typography>
            <Grid container spacing={2}>
              {[
                ["nomCommercial", "Nom commercial"],
                ["adresse", "Adresse"],
                ["matriculeFiscal", "Matricule fiscal"],
                ["telephone", "Telephone"],
                ["email", "Email"],
                ["devise", "Devise"],
                ["tvaParDefaut", "TVA par defaut"],
              ].map(([key, label]) => (
                <Grid item xs={12} md={key === "adresse" ? 12 : 6} key={key}>
                  <TextField
                    fullWidth
                    label={label}
                    value={entrepriseForm[key] ?? ""}
                    onChange={(event) =>
                      setEntrepriseForm((current) => ({ ...current, [key]: event.target.value }))
                    }
                  />
                </Grid>
              ))}
            </Grid>
            <Button variant="contained" color="secondary" onClick={handleSaveEntreprise} disabled={updateEntrepriseState.isLoading}>
              Enregistrer entreprise
            </Button>
          </Stack>
        </PageCard>

        <PageCard>
          <Stack spacing={2}>
            <Typography variant="h5" fontWeight={700}>
              Numerotation
            </Typography>
            <Grid container spacing={2}>
              {numerotationForm.map((item, index) => (
                <React.Fragment key={item.codeDocument || index}>
                  <Grid item xs={12} md={2}>
                    <TextField fullWidth label="Document" value={item.codeDocument ?? ""} disabled />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth
                      label="Prefixe"
                      value={item.prefixe ?? ""}
                      onChange={(event) => {
                        const value = event.target.value;
                        setNumerotationForm((current) =>
                          current.map((row, rowIndex) => (rowIndex === index ? { ...row, prefixe: value } : row))
                        );
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth
                      label="Separateur"
                      value={item.separateur ?? ""}
                      onChange={(event) => {
                        const value = event.target.value;
                        setNumerotationForm((current) =>
                          current.map((row, rowIndex) => (rowIndex === index ? { ...row, separateur: value } : row))
                        );
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Sequence actuelle"
                      value={item.sequenceActuelle ?? 0}
                      onChange={(event) => {
                        const value = Number(event.target.value);
                        setNumerotationForm((current) =>
                          current.map((row, rowIndex) => (rowIndex === index ? { ...row, sequenceActuelle: value } : row))
                        );
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Longueur sequence"
                      value={item.longueurSequence ?? 6}
                      onChange={(event) => {
                        const value = Number(event.target.value);
                        setNumerotationForm((current) =>
                          current.map((row, rowIndex) => (rowIndex === index ? { ...row, longueurSequence: value } : row))
                        );
                      }}
                    />
                  </Grid>
                </React.Fragment>
              ))}
            </Grid>
            <Button variant="contained" color="secondary" onClick={handleSaveNumerotation} disabled={updateNumerotationState.isLoading}>
              Enregistrer numerotation
            </Button>
          </Stack>
        </PageCard>

        <PageCard>
          <Stack spacing={2}>
            <Typography variant="h5" fontWeight={700}>
              Paiement, banques et conditions
            </Typography>
            <Alert severity="info">
              Premiere version backend-centree: edition directe des tableaux JSON pour alimenter les referentiels sans ajouter de faux formulaires.
            </Alert>
            <TextField
              fullWidth
              multiline
              minRows={6}
              label="Modes de paiement"
              value={paiementForm.modesPaiement}
              onChange={(event) => setPaiementForm((current) => ({ ...current, modesPaiement: event.target.value }))}
            />
            <TextField
              fullWidth
              multiline
              minRows={6}
              label="Banques"
              value={paiementForm.banques}
              onChange={(event) => setPaiementForm((current) => ({ ...current, banques: event.target.value }))}
            />
            <TextField
              fullWidth
              multiline
              minRows={6}
              label="Conditions de paiement"
              value={paiementForm.conditionsPaiement}
              onChange={(event) =>
                setPaiementForm((current) => ({ ...current, conditionsPaiement: event.target.value }))
              }
            />
            <Button variant="contained" color="secondary" onClick={handleSavePaiement} disabled={updatePaiementState.isLoading}>
              Enregistrer paiement
            </Button>
          </Stack>
        </PageCard>
      </Stack>
    </PageView>
  );
};

export default ParametresPage;
