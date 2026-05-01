import React, { useMemo, useState } from "react";
import {
  Alert,
  Button,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useSearchParams } from "react-router-dom";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import {
  useGetCapacitePfQuery,
  useGetCapacitePsfQuery,
  useTransformToPfMutation,
  useTransformToPsfMutation,
} from "state/api";
import { CapaciteCard } from "./components";
import { getErrorMessage } from "./utils";

const StockTransformationsPage = () => {
  const [searchParams] = useSearchParams();
  const [formPsf, setFormPsf] = useState({
    codePsf: searchParams.get("codePsf") || "",
    quantitePsfProduite: "",
    reference: "",
    commentaire: "",
  });
  const [formPf, setFormPf] = useState({
    codePf: searchParams.get("codePf") || "",
    quantitePfProduite: "",
    reference: "",
    commentaire: "",
  });
  const [messageSucces, setMessageSucces] = useState("");
  const [messageErreur, setMessageErreur] = useState("");

  const codePsf = formPsf.codePsf.trim();
  const codePf = formPf.codePf.trim();

  const capacitePsf = useGetCapacitePsfQuery(codePsf, { skip: !codePsf });
  const capacitePf = useGetCapacitePfQuery(codePf, { skip: !codePf });

  const [transformerVersPsf, transformerPsfState] = useTransformToPsfMutation();
  const [transformerVersPf, transformerPfState] = useTransformToPfMutation();

  const handleTransformPsf = async () => {
    setMessageErreur("");
    setMessageSucces("");

    if (capacitePsf.data?.recetteConfiguree === false) {
      setMessageErreur("Recette PSF non configuree.");
      return;
    }

    if (!window.confirm(`Confirmer la transformation matieres -> PSF pour ${codePsf} ?`)) {
      return;
    }

    try {
      const response = await transformerVersPsf(formPsf).unwrap();
      setMessageSucces(response?.message || "Transformation PSF enregistree.");
      setFormPsf((current) => ({ ...current, quantitePsfProduite: "", reference: "", commentaire: "" }));
    } catch (error) {
      setMessageErreur(getErrorMessage(error, "Echec de la transformation vers PSF."));
    }
  };

  const handleTransformPf = async () => {
    setMessageErreur("");
    setMessageSucces("");

    if (capacitePf.data?.recetteConfiguree === false) {
      setMessageErreur("Recette PF non configuree.");
      return;
    }

    if (!window.confirm(`Confirmer la transformation PSF -> PF pour ${codePf} ?`)) {
      return;
    }

    try {
      const response = await transformerVersPf(formPf).unwrap();
      setMessageSucces(response?.message || "Transformation PF enregistree.");
      setFormPf((current) => ({ ...current, quantitePfProduite: "", reference: "", commentaire: "" }));
    } catch (error) {
      setMessageErreur(getErrorMessage(error, "Echec de la transformation vers PF."));
    }
  };

  const summary = useMemo(
    () => ({
      loading: transformerPsfState.isLoading || transformerPfState.isLoading,
      error: messageErreur,
      success: messageSucces,
    }),
    [messageErreur, messageSucces, transformerPfState.isLoading, transformerPsfState.isLoading]
  );

  return (
    <PageView title="Transformations de stock" subtitle="Production transactionnelle matieres -> PSF puis PSF -> PF, avec affichage de capacite avant validation.">
      {summary.error ? <Alert severity="error" sx={{ mb: 3 }}>{summary.error}</Alert> : null}
      {summary.success ? <Alert severity="success" sx={{ mb: 3 }}>{summary.success}</Alert> : null}

      <Grid container spacing={3}>
        <Grid item xs={12} xl={6}>
          <Stack spacing={3}>
            <CapaciteCard
              title="Capacite PSF"
              data={capacitePsf.data}
              loading={capacitePsf.isLoading}
              error={capacitePsf.error}
              emptyMessage="Saisir un code PSF pour calculer la capacite."
            />
            <PageViewForm
              title="Transformation matieres -> PSF"
              fields={[
                {
                  label: "Code PSF",
                  value: formPsf.codePsf,
                  onChange: (value) => setFormPsf((current) => ({ ...current, codePsf: value })),
                },
                {
                  label: "Quantite PSF produite",
                  value: formPsf.quantitePsfProduite,
                  type: "number",
                  onChange: (value) => setFormPsf((current) => ({ ...current, quantitePsfProduite: value })),
                },
                {
                  label: "Reference",
                  value: formPsf.reference,
                  onChange: (value) => setFormPsf((current) => ({ ...current, reference: value })),
                },
                {
                  label: "Commentaire",
                  value: formPsf.commentaire,
                  multiline: true,
                  minRows: 3,
                  onChange: (value) => setFormPsf((current) => ({ ...current, commentaire: value })),
                },
              ]}
              submitLabel="Produire le PSF"
              onSubmit={handleTransformPsf}
              loading={transformerPsfState.isLoading}
              disabled={capacitePsf.data?.recetteConfiguree === false}
            />
          </Stack>
        </Grid>

        <Grid item xs={12} xl={6}>
          <Stack spacing={3}>
            <CapaciteCard
              title="Capacite PF"
              data={capacitePf.data}
              loading={capacitePf.isLoading}
              error={capacitePf.error}
              emptyMessage="Saisir un code PF pour calculer la capacite."
            />
            <PageViewForm
              title="Transformation PSF -> PF"
              fields={[
                {
                  label: "Code PF",
                  value: formPf.codePf,
                  onChange: (value) => setFormPf((current) => ({ ...current, codePf: value })),
                },
                {
                  label: "Quantite PF produite",
                  value: formPf.quantitePfProduite,
                  type: "number",
                  onChange: (value) => setFormPf((current) => ({ ...current, quantitePfProduite: value })),
                },
                {
                  label: "Reference",
                  value: formPf.reference,
                  onChange: (value) => setFormPf((current) => ({ ...current, reference: value })),
                },
                {
                  label: "Commentaire",
                  value: formPf.commentaire,
                  multiline: true,
                  minRows: 3,
                  onChange: (value) => setFormPf((current) => ({ ...current, commentaire: value })),
                },
              ]}
              submitLabel="Produire le PF"
              onSubmit={handleTransformPf}
              loading={transformerPfState.isLoading}
              disabled={capacitePf.data?.recetteConfiguree === false}
            />
          </Stack>
        </Grid>
      </Grid>
    </PageView>
  );
};

const PageViewForm = ({ title, fields, submitLabel, onSubmit, loading, disabled = false }) => (
  <div style={{ background: "transparent" }}>
    <PageFormCard title={title}>
      <Stack spacing={2}>
        {fields.map((field) => (
          <TextField
            key={field.label}
            label={field.label}
            value={field.value}
            onChange={(event) => field.onChange(event.target.value)}
            fullWidth
            type={field.type || "text"}
            multiline={field.multiline}
            minRows={field.minRows}
            inputProps={field.type === "number" ? { min: 0, step: "0.001" } : undefined}
          />
        ))}
        <Button variant="contained" color="secondary" onClick={onSubmit} disabled={loading || disabled}>
          {submitLabel}
        </Button>
      </Stack>
    </PageFormCard>
  </div>
);

const PageFormCard = ({ title, children }) => (
  <PageCard>
    <Typography variant="h5" mb={2}>
      {title}
    </Typography>
    {children}
  </PageCard>
);

export default StockTransformationsPage;
