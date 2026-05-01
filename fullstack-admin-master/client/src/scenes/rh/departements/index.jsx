import React, { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { DeleteOutline, EditOutlined, SaveOutlined } from "@mui/icons-material";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import {
  useCreateDepartementMutation,
  useDeleteDepartementMutation,
  useGetDepartementsQuery,
  useUpdateDepartementMutation,
} from "state/api";

const initialForm = {
  id: null,
  nom: "",
  code: "",
  description: "",
};

const RhDepartementsPage = () => {
  const [recherche, setRecherche] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [formulaire, setFormulaire] = useState(initialForm);
  const [messageErreur, setMessageErreur] = useState("");
  const [messageSucces, setMessageSucces] = useState("");

  const queryArgs = useMemo(
    () => ({
      page: page + 1,
      limite: pageSize,
      recherche: recherche.trim(),
    }),
    [page, pageSize, recherche]
  );

  const {
    data: departementsData,
    isLoading,
    isFetching,
    isError,
    error,
  } = useGetDepartementsQuery(queryArgs);
  const [createDepartement, { isLoading: creationEnCours }] =
    useCreateDepartementMutation();
  const [updateDepartement, { isLoading: modificationEnCours }] =
    useUpdateDepartementMutation();
  const [deleteDepartement, { isLoading: suppressionEnCours }] =
    useDeleteDepartementMutation();

  const departements = departementsData?.items ?? [];
  const total = departementsData?.total ?? 0;
  const enregistrementEnCours =
    creationEnCours || modificationEnCours || suppressionEnCours;

  const reinitialiserFormulaire = () => {
    setFormulaire(initialForm);
    setMessageErreur("");
    setMessageSucces("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessageErreur("");
    setMessageSucces("");

    try {
      const payload = {
        nom: formulaire.nom.trim(),
        code: formulaire.code.trim() || undefined,
        description: formulaire.description.trim() || undefined,
      };

      if (formulaire.id) {
        await updateDepartement({ id: formulaire.id, ...payload }).unwrap();
        setMessageSucces("Departement mis a jour.");
      } else {
        await createDepartement(payload).unwrap();
        setMessageSucces("Departement cree.");
      }

      reinitialiserFormulaire();
    } catch (requestError) {
      const message = requestError?.data?.erreur?.message ?? requestError?.data?.message;
      setMessageErreur(
        Array.isArray(message)
          ? message.join(", ")
          : message || "L'enregistrement du departement a echoue."
      );
    }
  };

  const handleEdit = (departement) => {
    setFormulaire({
      id: departement.id,
      nom: departement.nom ?? "",
      code: departement.code ?? "",
      description: departement.description ?? "",
    });
    setMessageErreur("");
    setMessageSucces("");
  };

  const handleDelete = async (id) => {
    setMessageErreur("");
    setMessageSucces("");

    try {
      await deleteDepartement(id).unwrap();
      if (formulaire.id === id) {
        reinitialiserFormulaire();
      }
      setMessageSucces("Departement supprime.");
    } catch (requestError) {
      const message = requestError?.data?.erreur?.message ?? requestError?.data?.message;
      setMessageErreur(
        Array.isArray(message)
          ? message.join(", ")
          : message || "La suppression du departement a echoue."
      );
    }
  };

  const columns = [
    { field: "code", headerName: "Code", minWidth: 150, flex: 0.5 },
    { field: "nom", headerName: "Nom", minWidth: 220, flex: 1 },
    {
      field: "description",
      headerName: "Description",
      minWidth: 260,
      flex: 1.4,
      valueGetter: (params) => params.row.description || "-",
    },
    {
      field: "actions",
      headerName: "Actions",
      minWidth: 190,
      sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={1}>
          <Button
            size="small"
            startIcon={<EditOutlined />}
            onClick={() => handleEdit(row)}
          >
            Modifier
          </Button>
          <Button
            size="small"
            color="error"
            startIcon={<DeleteOutline />}
            disabled={enregistrementEnCours}
            onClick={() => handleDelete(row.id)}
          >
            Supprimer
          </Button>
        </Stack>
      ),
    },
  ];

  return (
    <PageView
      title="Departements RH"
      subtitle="Maintenance de la structure organisationnelle, avec creation, edition et suppression securisee."
    >
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <PageCard sx={{ mb: 3 }}>
            <TextField
              label="Recherche"
              placeholder="Nom ou code departement..."
              fullWidth
              value={recherche}
              onChange={(event) => {
                setRecherche(event.target.value);
                setPage(0);
              }}
            />
          </PageCard>

          {isError ? (
            <Alert severity="error">
              Impossible de charger les departements.
              {error?.status ? ` Code: ${error.status}` : ""}
            </Alert>
          ) : departements.length === 0 && !isLoading ? (
            <PageCard>
              <Alert severity="info">
                Aucun departement ne correspond a la recherche actuelle.
              </Alert>
            </PageCard>
          ) : (
            <PageCard sx={{ p: 0, overflow: "hidden" }}>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                px={3}
                py={2}
              >
                <Typography variant="body2" color="text.secondary">
                  {isFetching
                    ? "Actualisation des departements..."
                    : `${total} departement(s)`}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Tri natif par colonnes et pagination serveur.
                </Typography>
              </Stack>
              <Box sx={{ width: "100%" }}>
                <DataGrid
                  autoHeight
                  rows={departements}
                  columns={columns}
                  loading={isLoading}
                  getRowId={(row) => row.id}
                  disableSelectionOnClick
                  pagination
                  paginationMode="server"
                  rowCount={total}
                  page={page}
                  onPageChange={(nextPage) => setPage(nextPage)}
                  pageSize={pageSize}
                  onPageSizeChange={(nextSize) => {
                    setPageSize(nextSize);
                    setPage(0);
                  }}
                  rowsPerPageOptions={[10, 25, 50]}
                />
              </Box>
            </PageCard>
          )}
        </Grid>

        <Grid item xs={12} md={4}>
          <PageCard>
            <Typography variant="h5" fontWeight="bold" mb={2}>
              {formulaire.id ? "Modifier un departement" : "Nouveau departement"}
            </Typography>
            {messageSucces ? (
              <Alert severity="success" sx={{ mb: 2 }}>
                {messageSucces}
              </Alert>
            ) : null}
            {messageErreur ? (
              <Alert severity="error" sx={{ mb: 2 }}>
                {messageErreur}
              </Alert>
            ) : null}

            <form onSubmit={handleSubmit}>
              <Stack spacing={2}>
                <TextField
                  label="Nom"
                  value={formulaire.nom}
                  onChange={(event) =>
                    setFormulaire((courant) => ({
                      ...courant,
                      nom: event.target.value,
                    }))
                  }
                  required
                />
                <TextField
                  label="Code"
                  value={formulaire.code}
                  onChange={(event) =>
                    setFormulaire((courant) => ({
                      ...courant,
                      code: event.target.value,
                    }))
                  }
                  helperText="Optionnel. Laisse vide pour generation automatique."
                />
                <TextField
                  label="Description"
                  value={formulaire.description}
                  onChange={(event) =>
                    setFormulaire((courant) => ({
                      ...courant,
                      description: event.target.value,
                    }))
                  }
                  multiline
                  minRows={4}
                />
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                  <Button
                    type="submit"
                    variant="contained"
                    color="secondary"
                    startIcon={
                      enregistrementEnCours ? (
                        <CircularProgress size={18} color="inherit" />
                      ) : (
                        <SaveOutlined />
                      )
                    }
                    disabled={enregistrementEnCours}
                  >
                    {formulaire.id ? "Mettre a jour" : "Creer"}
                  </Button>
                  <Button
                    type="button"
                    variant="outlined"
                    color="secondary"
                    onClick={reinitialiserFormulaire}
                  >
                    Reinitialiser
                  </Button>
                </Stack>
              </Stack>
            </form>
          </PageCard>
        </Grid>
      </Grid>
    </PageView>
  );
};

export default RhDepartementsPage;
