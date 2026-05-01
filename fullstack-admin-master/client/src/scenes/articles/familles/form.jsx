import React, { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Grid,
  Stack,
  TextField,
} from "@mui/material";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import {
  useCreateFamilleArticleMutation,
  useGetFamilleArticleQuery,
  useUpdateFamilleArticleMutation,
} from "state/api";
import { getErrorMessage } from "../utils";

const defaultForm = {
  code: "",
  nom: "",
  description: "",
  actif: true,
};

const FamilleArticleFormPage = ({ mode = "create" }) => {
  const navigate = useNavigate();
  const { code = "" } = useParams();
  const [searchParams] = useSearchParams();
  const lectureSeule = mode === "view" || searchParams.get("mode") === "view";
  const estCreation = mode === "create";

  const { data, isLoading } = useGetFamilleArticleQuery(code, { skip: estCreation || !code });
  const [createFamille, createState] = useCreateFamilleArticleMutation();
  const [updateFamille, updateState] = useUpdateFamilleArticleMutation();
  const [form, setForm] = useState(defaultForm);
  const [messageErreur, setMessageErreur] = useState("");

  useEffect(() => {
    if (estCreation) {
      setForm(defaultForm);
      return;
    }

    if (data) {
      setForm({
        code: data.code || "",
        nom: data.nom || "",
        description: data.description || "",
        actif: Boolean(data.actif),
      });
    }
  }, [data, estCreation]);

  const handleSubmit = async () => {
    setMessageErreur("");

    try {
      if (estCreation) {
        await createFamille(form).unwrap();
      } else {
        await updateFamille({ code, ...form }).unwrap();
      }
      navigate("/articles/familles");
    } catch (error) {
      setMessageErreur(getErrorMessage(error, "Impossible d'enregistrer la famille d'articles."));
    }
  };

  return (
    <PageView
      title={estCreation ? "Nouvelle famille" : lectureSeule ? "Famille" : "Modifier famille"}
      subtitle="Fiche de classification commerciale persistante, geree par code."
      actions={
        <Button variant="outlined" onClick={() => navigate("/articles/familles")}>
          Retour
        </Button>
      }
    >
      {messageErreur ? <Alert severity="error" sx={{ mb: 3 }}>{messageErreur}</Alert> : null}

      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <PageCard>
            <Stack spacing={2.5}>
              {estCreation ? (
                <TextField
                  label="Code"
                  value={form.code}
                  onChange={(event) => setForm((current) => ({ ...current, code: event.target.value }))}
                  disabled={lectureSeule}
                  fullWidth
                />
              ) : (
                <TextField label="Code" value={form.code} disabled fullWidth />
              )}
              <TextField
                label="Nom"
                value={form.nom}
                onChange={(event) => setForm((current) => ({ ...current, nom: event.target.value }))}
                disabled={lectureSeule}
                fullWidth
              />
              <TextField
                label="Description"
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                disabled={lectureSeule}
                fullWidth
                multiline
                minRows={3}
              />
              <TextField
                label="Actif"
                value={form.actif ? "Oui" : "Non"}
                disabled
                fullWidth
              />
              <Stack direction="row" justifyContent="flex-end" spacing={1.5}>
                <Button variant="outlined" onClick={() => navigate("/articles/familles")}>
                  Annuler
                </Button>
                {!lectureSeule ? (
                  <Button
                    variant="contained"
                    color="secondary"
                    onClick={handleSubmit}
                    disabled={createState.isLoading || updateState.isLoading || isLoading}
                  >
                    Enregistrer
                  </Button>
                ) : null}
              </Stack>
            </Stack>
          </PageCard>
        </Grid>
      </Grid>
    </PageView>
  );
};

export default FamilleArticleFormPage;
