import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import {
  AddCircleOutline,
  DeleteOutline,
  EditOutlined,
} from "@mui/icons-material";
import { Link as RouterLink } from "react-router-dom";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import { peutModifierStock } from "security";
import {
  useCreateRecettePfMutation,
  useCreateRecettePsfMutation,
  useDeleteRecettePfMutation,
  useDeleteRecettePsfMutation,
  useGetMatieresStockQuery,
  useGetPfStockQuery,
  useGetPsfStockQuery,
  useGetRecettePfQuery,
  useGetRecettePsfQuery,
  useGetRecettesPfQuery,
  useGetRecettesPsfQuery,
  useResolveStockCodeQuery,
  useUpdateRecettePfMutation,
  useUpdateRecettePsfMutation,
} from "state/api";
import { RecipeStatusChip } from "./components";
import { formatDecimal, getErrorMessage, uniteLabel } from "./utils";

const UNIT_OPTIONS = ["PIECE", "KG", "G", "L"];

const EMPTY_PSF_FORM = {
  codePsf: "",
  codeMatiere: "",
  quantiteMatiereParUnitePsf: "",
  unite: "PIECE",
};

const EMPTY_PF_FORM = {
  codePf: "",
  codePsf: "",
  quantitePsfParUnitePf: "",
};

const CodeAutocomplete = ({
  label,
  value,
  onChange,
  options,
  placeholder,
  disabled = false,
}) => {
  const selectedValue = options.find((item) => item.code === value) ?? value ?? "";

  return (
    <Autocomplete
      freeSolo
      options={options}
      value={selectedValue}
      disabled={disabled}
      onChange={(_event, nextValue) =>
        onChange(typeof nextValue === "string" ? nextValue : nextValue?.code ?? "")
      }
      onInputChange={(_event, nextValue, reason) => {
        if (reason === "input" || reason === "clear") {
          onChange(nextValue || "");
        }
      }}
      isOptionEqualToValue={(option, selected) =>
        option.code === (typeof selected === "string" ? selected : selected?.code)
      }
      getOptionLabel={(option) =>
        typeof option === "string" ? option : `${option.code} - ${option.label}`
      }
      renderInput={(params) => (
        <TextField {...params} label={label} placeholder={placeholder} fullWidth />
      )}
    />
  );
};

const RecetteDetailCard = ({ type, code, data, loading, error }) => {
  if (!code) {
    return (
      <PageCard>
        <Alert severity="info">
          Selectionner un {type === "psf" ? "PSF" : "PF"} ou utiliser un filtre pour afficher
          le detail de la recette.
        </Alert>
      </PageCard>
    );
  }

  if (loading) {
    return (
      <PageCard>
        <Typography color="text.secondary">Chargement de la recette...</Typography>
      </PageCard>
    );
  }

  if (error) {
    return (
      <PageCard>
        <Alert severity="error">
          {getErrorMessage(error, "Impossible de charger le detail de la recette.")}
        </Alert>
      </PageCard>
    );
  }

  if (!data) {
    return null;
  }

  const titreCode = type === "psf" ? data.codePsf : data.codePf;
  const titreDesignation =
    type === "psf" ? data.psf?.designation || "-" : data.pf?.designation || "-";
  const lignes = data.lignes ?? [];

  return (
    <PageCard sx={{ height: "100%" }}>
      <Stack spacing={2}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          spacing={1.5}
        >
          <Box>
            <Typography variant="h5" fontWeight="bold">
              {titreCode}
            </Typography>
            <Typography color="text.secondary">{titreDesignation}</Typography>
          </Box>
          <RecipeStatusChip
            configured={Boolean(data.recetteConfiguree)}
            labelConfigured="Recette configuree"
          />
        </Stack>

        {!data.recetteConfiguree ? (
          <Alert severity="warning">{data.message || "Recette non configuree"}</Alert>
        ) : (
          <Stack spacing={1.25}>
            <Typography variant="body1" fontWeight={700}>
              {type === "psf"
                ? `Pour produire 1 unite de ${data.codePsf} :`
                : `Pour produire 1 unite de ${data.codePf} :`}
            </Typography>
            {lignes.map((ligne) => (
              <Box
                key={ligne.id}
                p={1.5}
                border="1px solid rgba(255,255,255,0.08)"
                borderRadius="0.9rem"
              >
                <Typography fontWeight={700}>
                  {type === "psf"
                    ? `${ligne.codeMatiere} : ${formatDecimal(
                        ligne.quantiteMatiereParUnitePsf
                      )} ${uniteLabel(ligne.unite)}`
                    : `PSF ${ligne.codePsf} : ${formatDecimal(
                        ligne.quantitePsfParUnitePf
                      )} ${uniteLabel(ligne.psf?.uniteStock || "PIECE")}`}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {type === "psf"
                    ? ligne.matiere?.nom || "Matiere premiere"
                    : ligne.psf?.designation || "Produit semi-fini"}
                </Typography>
              </Box>
            ))}
          </Stack>
        )}

        <Alert severity="info">
          {type === "psf"
            ? `${data.matieresCount ?? lignes.length} matiere(s) liee(s) | ${
                data.pfLiesCount ?? 0
              } PF rattache(s) au PSF`
            : `PSF parent ${data.codePsf} | ${
                data.recetteConfiguree ? "Ratio actif pour les transformations." : "Transformation PF bloquee tant que la recette manque."
              }`}
        </Alert>
      </Stack>
    </PageCard>
  );
};

const RecettePsfDialog = ({
  open,
  mode,
  initialValue,
  psfOptions,
  matiereOptions,
  onClose,
  onSubmit,
  loading,
}) => {
  const [form, setForm] = useState(EMPTY_PSF_FORM);
  const [erreurLocale, setErreurLocale] = useState("");

  const matiereSelectionnee = useMemo(
    () => matiereOptions.find((item) => item.code === form.codeMatiere.trim()) ?? null,
    [form.codeMatiere, matiereOptions]
  );

  useEffect(() => {
    if (!open) {
      return;
    }

    setErreurLocale("");
    setForm(
      initialValue
        ? {
            codePsf: initialValue.codePsf || "",
            codeMatiere: initialValue.codeMatiere || "",
            quantiteMatiereParUnitePsf: String(
              initialValue.quantiteMatiereParUnitePsf ?? ""
            ),
            unite: initialValue.unite || "PIECE",
          }
        : EMPTY_PSF_FORM
    );
  }, [initialValue, open]);

  useEffect(() => {
    if (open && matiereSelectionnee?.unite && form.unite !== matiereSelectionnee.unite) {
      setForm((current) => ({ ...current, unite: matiereSelectionnee.unite }));
    }
  }, [form.unite, matiereSelectionnee, open]);

  const handleSubmit = async () => {
    setErreurLocale("");

    if (!form.codePsf.trim() || !form.codeMatiere.trim()) {
      setErreurLocale("Le code PSF et la matiere premiere sont obligatoires.");
      return;
    }

    if (!form.quantiteMatiereParUnitePsf || Number(form.quantiteMatiereParUnitePsf) <= 0) {
      setErreurLocale("La quantite de matiere doit etre strictement positive.");
      return;
    }

    try {
      await onSubmit({
        codePsf: form.codePsf.trim(),
        codeMatiere: form.codeMatiere.trim(),
        quantiteMatiereParUnitePsf: form.quantiteMatiereParUnitePsf,
        unite: form.unite,
      });
      onClose();
    } catch (error) {
      setErreurLocale(
        getErrorMessage(error, "Impossible d'enregistrer la recette PSF.")
      );
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {mode === "edit" ? "Modifier la ligne recette PSF" : "Ajouter une ligne recette PSF"}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          {erreurLocale ? <Alert severity="error">{erreurLocale}</Alert> : null}
          <CodeAutocomplete
            label="Code PSF"
            value={form.codePsf}
            onChange={(value) => setForm((current) => ({ ...current, codePsf: value }))}
            options={psfOptions}
            placeholder="Ex: B0005505"
          />
          <CodeAutocomplete
            label="Matiere premiere"
            value={form.codeMatiere}
            onChange={(value) => setForm((current) => ({ ...current, codeMatiere: value }))}
            options={matiereOptions}
            placeholder="Ex: MP_ARGILE_ROUGE"
          />
          <TextField
            label="Quantite matiere par unite PSF"
            value={form.quantiteMatiereParUnitePsf}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                quantiteMatiereParUnitePsf: event.target.value,
              }))
            }
            type="number"
            inputProps={{ min: 0, step: "0.001" }}
            fullWidth
          />
          <FormControl fullWidth>
            <InputLabel>Unite</InputLabel>
            <Select
              value={form.unite}
              label="Unite"
              onChange={(event) =>
                setForm((current) => ({ ...current, unite: event.target.value }))
              }
            >
              {UNIT_OPTIONS.map((option) => (
                <MenuItem key={option} value={option}>
                  {uniteLabel(option)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          {matiereSelectionnee ? (
            <Alert severity="info">
              Unite stock matiere: <strong>{uniteLabel(matiereSelectionnee.unite)}</strong>
            </Alert>
          ) : null}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Annuler</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading}>
          Enregistrer
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const RecettePfDialog = ({
  open,
  mode,
  initialValue,
  pfOptions,
  psfOptions,
  onClose,
  onSubmit,
  loading,
}) => {
  const [form, setForm] = useState(EMPTY_PF_FORM);
  const [erreurLocale, setErreurLocale] = useState("");
  const codePf = form.codePf.trim();
  const resolutionPf = useResolveStockCodeQuery(codePf, {
    skip: !open || !codePf,
  });
  const psfParentCode = resolutionPf.data?.psfParent?.code || resolutionPf.data?.element?.codePsf || "";
  const psfParentDesignation =
    resolutionPf.data?.psfParent?.designation || resolutionPf.data?.element?.psf?.designation || "";

  useEffect(() => {
    if (!open) {
      return;
    }

    setErreurLocale("");
    setForm(
      initialValue
        ? {
            codePf: initialValue.codePf || "",
            codePsf: initialValue.codePsf || "",
            quantitePsfParUnitePf: String(initialValue.quantitePsfParUnitePf ?? ""),
          }
        : EMPTY_PF_FORM
    );
  }, [initialValue, open]);

  useEffect(() => {
    if (open && psfParentCode && !form.codePsf) {
      setForm((current) => ({ ...current, codePsf: psfParentCode }));
    }
  }, [form.codePsf, open, psfParentCode]);

  const handleSubmit = async () => {
    setErreurLocale("");

    if (!form.codePf.trim() || !form.codePsf.trim()) {
      setErreurLocale("Le code PF et le code PSF sont obligatoires.");
      return;
    }

    if (!form.quantitePsfParUnitePf || Number(form.quantitePsfParUnitePf) <= 0) {
      setErreurLocale("La quantite de PSF doit etre strictement positive.");
      return;
    }

    try {
      await onSubmit({
        codePf: form.codePf.trim(),
        codePsf: form.codePsf.trim(),
        quantitePsfParUnitePf: form.quantitePsfParUnitePf,
      });
      onClose();
    } catch (error) {
      setErreurLocale(getErrorMessage(error, "Impossible d'enregistrer la recette PF."));
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {mode === "edit" ? "Modifier la recette PF" : "Ajouter une recette PF"}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          {erreurLocale ? <Alert severity="error">{erreurLocale}</Alert> : null}
          <CodeAutocomplete
            label="Code PF"
            value={form.codePf}
            onChange={(value) => setForm((current) => ({ ...current, codePf: value }))}
            options={pfOptions}
            placeholder="Ex: B0005505-4216"
          />
          {psfParentCode ? (
            <Alert severity="info">
              PSF parent detecte: <strong>{psfParentCode}</strong>
              {psfParentDesignation ? ` - ${psfParentDesignation}` : ""}
            </Alert>
          ) : null}
          {resolutionPf.error ? (
            <Alert severity="warning">
              {getErrorMessage(
                resolutionPf.error,
                "Le code PF saisi n'a pas encore pu etre resolu."
              )}
            </Alert>
          ) : null}
          <CodeAutocomplete
            label="Code PSF"
            value={form.codePsf}
            onChange={(value) => setForm((current) => ({ ...current, codePsf: value }))}
            options={psfOptions}
            placeholder="Ex: B0005505"
          />
          <TextField
            label="Quantite PSF par unite PF"
            value={form.quantitePsfParUnitePf}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                quantitePsfParUnitePf: event.target.value,
              }))
            }
            type="number"
            inputProps={{ min: 0, step: "0.001" }}
            fullWidth
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Annuler</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading}>
          Enregistrer
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const StockRecettesPage = ({ user }) => {
  const peutEditer = peutModifierStock(user);
  const [tab, setTab] = useState("psf");
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const [psfFilters, setPsfFilters] = useState({
    recherche: "",
    codePsf: "",
    codeMatiere: "",
  });
  const [pfFilters, setPfFilters] = useState({
    recherche: "",
    codePf: "",
    codePsf: "",
  });
  const [psfPage, setPsfPage] = useState(0);
  const [psfPageSize, setPsfPageSize] = useState(10);
  const [pfPage, setPfPage] = useState(0);
  const [pfPageSize, setPfPageSize] = useState(10);
  const [selectedPsfCode, setSelectedPsfCode] = useState("");
  const [selectedPfCode, setSelectedPfCode] = useState("");
  const [psfDialog, setPsfDialog] = useState({ open: false, mode: "create", value: null });
  const [pfDialog, setPfDialog] = useState({ open: false, mode: "create", value: null });

  const psfOptionsQuery = useGetPsfStockQuery({ page: 1, limite: 100, recherche: "" });
  const pfOptionsQuery = useGetPfStockQuery({ page: 1, limite: 100, recherche: "" });
  const matiereOptionsQuery = useGetMatieresStockQuery({ page: 1, limite: 100, recherche: "" });

  const psfQueryArgs = useMemo(
    () => ({
      page: psfPage + 1,
      limite: psfPageSize,
      recherche: psfFilters.recherche.trim(),
      codePsf: psfFilters.codePsf.trim() || undefined,
      codeMatiere: psfFilters.codeMatiere.trim() || undefined,
    }),
    [psfFilters, psfPage, psfPageSize]
  );

  const pfQueryArgs = useMemo(
    () => ({
      page: pfPage + 1,
      limite: pfPageSize,
      recherche: pfFilters.recherche.trim(),
      codePf: pfFilters.codePf.trim() || undefined,
      codePsf: pfFilters.codePsf.trim() || undefined,
    }),
    [pfFilters, pfPage, pfPageSize]
  );

  const recettesPsfQuery = useGetRecettesPsfQuery(psfQueryArgs);
  const recettesPfQuery = useGetRecettesPfQuery(pfQueryArgs);
  const detailPsfQuery = useGetRecettePsfQuery(selectedPsfCode, { skip: !selectedPsfCode });
  const detailPfQuery = useGetRecettePfQuery(selectedPfCode, { skip: !selectedPfCode });

  const [createRecettePsf, createRecettePsfState] = useCreateRecettePsfMutation();
  const [updateRecettePsf, updateRecettePsfState] = useUpdateRecettePsfMutation();
  const [deleteRecettePsf, deleteRecettePsfState] = useDeleteRecettePsfMutation();
  const [createRecettePf, createRecettePfState] = useCreateRecettePfMutation();
  const [updateRecettePf, updateRecettePfState] = useUpdateRecettePfMutation();
  const [deleteRecettePf, deleteRecettePfState] = useDeleteRecettePfMutation();

  const psfOptions = useMemo(
    () =>
      (psfOptionsQuery.data?.items ?? []).map((item) => ({
        code: item.code,
        label: item.designation,
        unite: item.uniteStock,
      })),
    [psfOptionsQuery.data?.items]
  );

  const pfOptions = useMemo(
    () =>
      (pfOptionsQuery.data?.items ?? []).map((item) => ({
        code: item.code,
        label: item.designation,
        unite: item.uniteStock,
      })),
    [pfOptionsQuery.data?.items]
  );

  const matiereOptions = useMemo(
    () =>
      (matiereOptionsQuery.data?.items ?? []).map((item) => ({
        code: item.code,
        label: item.nom,
        unite: item.unite,
      })),
    [matiereOptionsQuery.data?.items]
  );

  const psfRows = useMemo(() => recettesPsfQuery.data?.items ?? [], [recettesPsfQuery.data?.items]);
  const pfRows = useMemo(() => recettesPfQuery.data?.items ?? [], [recettesPfQuery.data?.items]);

  useEffect(() => {
    const codeFiltre = psfFilters.codePsf.trim();
    if (codeFiltre) {
      if (selectedPsfCode !== codeFiltre) {
        setSelectedPsfCode(codeFiltre);
      }
      return;
    }

    if (psfRows.length === 0) {
      if (selectedPsfCode) {
        setSelectedPsfCode("");
      }
      return;
    }

    const codeVisible = psfRows.some((row) => row.codePsf === selectedPsfCode);
    if (!codeVisible) {
      setSelectedPsfCode(psfRows[0].codePsf);
    }
  }, [psfFilters.codePsf, psfRows, selectedPsfCode]);

  useEffect(() => {
    const codeFiltre = pfFilters.codePf.trim();
    if (codeFiltre) {
      if (selectedPfCode !== codeFiltre) {
        setSelectedPfCode(codeFiltre);
      }
      return;
    }

    if (pfRows.length === 0) {
      if (selectedPfCode) {
        setSelectedPfCode("");
      }
      return;
    }

    const codeVisible = pfRows.some((row) => row.codePf === selectedPfCode);
    if (!codeVisible) {
      setSelectedPfCode(pfRows[0].codePf);
    }
  }, [pfFilters.codePf, pfRows, selectedPfCode]);

  const setSuccess = (message) => setFeedback({ type: "success", message });
  const setError = (error, fallback) =>
    setFeedback({ type: "error", message: getErrorMessage(error, fallback) });

  const handleSaveRecettePsf = async (payload) => {
    if (psfDialog.mode === "edit" && psfDialog.value?.id) {
      await updateRecettePsf({ id: psfDialog.value.id, ...payload }).unwrap();
      setSuccess("Ligne recette PSF mise a jour.");
      setSelectedPsfCode(payload.codePsf);
      return;
    }

    await createRecettePsf(payload).unwrap();
    setSuccess("Ligne recette PSF creee.");
    setSelectedPsfCode(payload.codePsf);
  };

  const handleSaveRecettePf = async (payload) => {
    if (pfDialog.mode === "edit" && pfDialog.value?.id) {
      await updateRecettePf({ id: pfDialog.value.id, ...payload }).unwrap();
      setSuccess("Recette PF mise a jour.");
      setSelectedPfCode(payload.codePf);
      return;
    }

    await createRecettePf(payload).unwrap();
    setSuccess("Recette PF creee.");
    setSelectedPfCode(payload.codePf);
  };

  const handleDeletePsf = async (row) => {
    if (!window.confirm(`Supprimer la matiere ${row.codeMatiere} de la recette PSF ${row.codePsf} ?`)) {
      return;
    }

    try {
      await deleteRecettePsf(row.id).unwrap();
      setSuccess("Ligne recette PSF supprimee.");
    } catch (error) {
      setError(error, "Impossible de supprimer la ligne recette PSF.");
    }
  };

  const handleDeletePf = async (row) => {
    if (!window.confirm(`Supprimer la recette PF ${row.codePf} / ${row.codePsf} ?`)) {
      return;
    }

    try {
      await deleteRecettePf(row.id).unwrap();
      setSuccess("Recette PF supprimee.");
    } catch (error) {
      setError(error, "Impossible de supprimer la recette PF.");
    }
  };

  const psfColumns = [
      { field: "codePsf", headerName: "Code PSF", minWidth: 150 },
      {
        field: "designationPsf",
        headerName: "Designation PSF",
        minWidth: 220,
        flex: 1,
        valueGetter: (params) => params.row.psf?.designation || "-",
      },
      { field: "codeMatiere", headerName: "Code matiere", minWidth: 160 },
      {
        field: "nomMatiere",
        headerName: "Matiere premiere",
        minWidth: 220,
        flex: 1,
        valueGetter: (params) => params.row.matiere?.nom || "-",
      },
      {
        field: "quantiteMatiereParUnitePsf",
        headerName: "Besoin unitaire",
        minWidth: 170,
        valueGetter: (params) =>
          `${formatDecimal(params.row.quantiteMatiereParUnitePsf)} ${uniteLabel(
            params.row.unite
          )}`,
      },
      {
        field: "etat",
        headerName: "Etat",
        minWidth: 150,
        sortable: false,
        renderCell: () => (
          <RecipeStatusChip configured labelConfigured="Recette configuree" />
        ),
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
              startIcon={<EditOutlined />}
              disabled={!peutEditer}
              onClick={() => setPsfDialog({ open: true, mode: "edit", value: row })}
            >
              Modifier
            </Button>
            <Button
              size="small"
              color="error"
              startIcon={<DeleteOutline />}
              disabled={!peutEditer || deleteRecettePsfState.isLoading}
              onClick={() => handleDeletePsf(row)}
            >
              Supprimer
            </Button>
          </Stack>
        ),
      },
    ];

  const pfColumns = [
      { field: "codePf", headerName: "Code PF", minWidth: 170 },
      {
        field: "designationPf",
        headerName: "Designation PF",
        minWidth: 240,
        flex: 1,
        valueGetter: (params) => params.row.pf?.designation || "-",
      },
      { field: "codePsf", headerName: "Code PSF", minWidth: 150 },
      {
        field: "designationPsf",
        headerName: "PSF parent",
        minWidth: 220,
        flex: 1,
        valueGetter: (params) => params.row.psf?.designation || "-",
      },
      {
        field: "quantitePsfParUnitePf",
        headerName: "Besoin PSF / PF",
        minWidth: 160,
        valueGetter: (params) =>
          `${formatDecimal(params.row.quantitePsfParUnitePf)} ${uniteLabel(
            params.row.psf?.uniteStock || "PIECE"
          )}`,
      },
      {
        field: "etat",
        headerName: "Etat",
        minWidth: 160,
        sortable: false,
        renderCell: ({ row }) => (
          <RecipeStatusChip
            configured={row.pf?.codePsf === row.codePsf}
            labelConfigured="Recette configuree"
          />
        ),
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
              startIcon={<EditOutlined />}
              disabled={!peutEditer}
              onClick={() => setPfDialog({ open: true, mode: "edit", value: row })}
            >
              Modifier
            </Button>
            <Button
              size="small"
              color="error"
              startIcon={<DeleteOutline />}
              disabled={!peutEditer || deleteRecettePfState.isLoading}
              onClick={() => handleDeletePf(row)}
            >
              Supprimer
            </Button>
          </Stack>
        ),
      },
    ];

  const psfLoading =
    recettesPsfQuery.isLoading || psfOptionsQuery.isLoading || matiereOptionsQuery.isLoading;
  const pfLoading = recettesPfQuery.isLoading || pfOptionsQuery.isLoading || psfOptionsQuery.isLoading;

  return (
    <PageView
      title="Recettes Stock"
      subtitle="Parametrage ERP des recettes de production PSF et PF, directement exploitees par les transformations et les capacites."
      actions={
        <Button
          component={RouterLink}
          to="/stock/transformations"
          variant="contained"
          color="secondary"
        >
          Ouvrir les transformations
        </Button>
      }
    >
      {feedback.message ? (
        <Alert severity={feedback.type || "info"} sx={{ mb: 3 }}>
          {feedback.message}
        </Alert>
      ) : null}

      <PageCard sx={{ mb: 3, p: 0 }}>
        <Tabs value={tab} onChange={(_event, nextValue) => setTab(nextValue)}>
          <Tab label="Recettes PSF" value="psf" />
          <Tab label="Recettes PF" value="pf" />
        </Tabs>
      </PageCard>

      {tab === "psf" ? (
        <Grid container spacing={3}>
          <Grid item xs={12} xl={8}>
            <PageCard sx={{ mb: 3 }}>
              <Stack spacing={2}>
                <Stack
                  direction={{ xs: "column", md: "row" }}
                  justifyContent="space-between"
                  spacing={2}
                  alignItems={{ md: "center" }}
                >
                  <Box>
                    <Typography variant="h5" fontWeight="bold">
                      Recettes PSF
                    </Typography>
                    <Typography color="text.secondary">
                      Matiere premiere necessaire pour produire un PSF.
                    </Typography>
                  </Box>
                  <Button
                    variant="contained"
                    startIcon={<AddCircleOutline />}
                    disabled={!peutEditer}
                    onClick={() => setPsfDialog({ open: true, mode: "create", value: null })}
                  >
                    Ajouter ligne recette
                  </Button>
                </Stack>

                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <TextField
                      label="Recherche"
                      value={psfFilters.recherche}
                      onChange={(event) => {
                        setPsfFilters((current) => ({
                          ...current,
                          recherche: event.target.value,
                        }));
                        setPsfPage(0);
                      }}
                      placeholder="Code, designation ou matiere..."
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <CodeAutocomplete
                      label="Filtre code PSF"
                      value={psfFilters.codePsf}
                      onChange={(value) => {
                        setPsfFilters((current) => ({ ...current, codePsf: value }));
                        setPsfPage(0);
                      }}
                      options={psfOptions}
                      placeholder="Ex: B0005505"
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <CodeAutocomplete
                      label="Filtre matiere"
                      value={psfFilters.codeMatiere}
                      onChange={(value) => {
                        setPsfFilters((current) => ({ ...current, codeMatiere: value }));
                        setPsfPage(0);
                      }}
                      options={matiereOptions}
                      placeholder="Ex: MP_ARGILE_ROUGE"
                    />
                  </Grid>
                </Grid>
              </Stack>
            </PageCard>

            {recettesPsfQuery.isError ? (
              <Alert severity="error" sx={{ mb: 3 }}>
                {getErrorMessage(
                  recettesPsfQuery.error,
                  "Impossible de charger les recettes PSF."
                )}
              </Alert>
            ) : psfRows.length === 0 && !psfLoading ? (
              <PageCard>
                <Alert severity="info">
                  Aucune ligne recette PSF ne correspond aux filtres actifs.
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
                    {recettesPsfQuery.isFetching
                      ? "Actualisation..."
                      : `${recettesPsfQuery.data?.total ?? 0} ligne(s) recette PSF`}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Double clic non requis: cliquer sur une ligne charge le detail a droite.
                  </Typography>
                </Stack>
                <div style={{ width: "100%" }}>
                  <DataGrid
                    autoHeight
                    rows={psfRows}
                    columns={psfColumns}
                    getRowId={(row) => row.id}
                    loading={psfLoading}
                    disableSelectionOnClick
                    pagination
                    paginationMode="server"
                    rowCount={recettesPsfQuery.data?.total ?? 0}
                    page={psfPage}
                    onPageChange={(nextPage) => setPsfPage(nextPage)}
                    pageSize={psfPageSize}
                    onPageSizeChange={(nextSize) => {
                      setPsfPageSize(nextSize);
                      setPsfPage(0);
                    }}
                    rowsPerPageOptions={[10, 25, 50]}
                    onRowClick={(params) => setSelectedPsfCode(params.row.codePsf)}
                  />
                </div>
              </PageCard>
            )}
          </Grid>

          <Grid item xs={12} xl={4}>
            <RecetteDetailCard
              type="psf"
              code={selectedPsfCode}
              data={detailPsfQuery.data}
              loading={detailPsfQuery.isLoading}
              error={detailPsfQuery.error}
            />
          </Grid>
        </Grid>
      ) : (
        <Grid container spacing={3}>
          <Grid item xs={12} xl={8}>
            <PageCard sx={{ mb: 3 }}>
              <Stack spacing={2}>
                <Stack
                  direction={{ xs: "column", md: "row" }}
                  justifyContent="space-between"
                  spacing={2}
                  alignItems={{ md: "center" }}
                >
                  <Box>
                    <Typography variant="h5" fontWeight="bold">
                      Recettes PF
                    </Typography>
                    <Typography color="text.secondary">
                      Quantite de PSF necessaire pour produire un PF.
                    </Typography>
                  </Box>
                  <Button
                    variant="contained"
                    startIcon={<AddCircleOutline />}
                    disabled={!peutEditer}
                    onClick={() => setPfDialog({ open: true, mode: "create", value: null })}
                  >
                    Ajouter recette PF
                  </Button>
                </Stack>

                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <TextField
                      label="Recherche"
                      value={pfFilters.recherche}
                      onChange={(event) => {
                        setPfFilters((current) => ({
                          ...current,
                          recherche: event.target.value,
                        }));
                        setPfPage(0);
                      }}
                      placeholder="Code PF, PSF ou designation..."
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <CodeAutocomplete
                      label="Filtre code PF"
                      value={pfFilters.codePf}
                      onChange={(value) => {
                        setPfFilters((current) => ({ ...current, codePf: value }));
                        setPfPage(0);
                      }}
                      options={pfOptions}
                      placeholder="Ex: B0005505-4216"
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <CodeAutocomplete
                      label="Filtre code PSF"
                      value={pfFilters.codePsf}
                      onChange={(value) => {
                        setPfFilters((current) => ({ ...current, codePsf: value }));
                        setPfPage(0);
                      }}
                      options={psfOptions}
                      placeholder="Ex: B0005505"
                    />
                  </Grid>
                </Grid>
              </Stack>
            </PageCard>

            {recettesPfQuery.isError ? (
              <Alert severity="error" sx={{ mb: 3 }}>
                {getErrorMessage(
                  recettesPfQuery.error,
                  "Impossible de charger les recettes PF."
                )}
              </Alert>
            ) : pfRows.length === 0 && !pfLoading ? (
              <PageCard>
                <Alert severity="info">
                  Aucune recette PF ne correspond aux filtres actifs.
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
                    {recettesPfQuery.isFetching
                      ? "Actualisation..."
                      : `${recettesPfQuery.data?.total ?? 0} recette(s) PF`}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Le detail charge le ratio actif utilise par les transformations PF.
                  </Typography>
                </Stack>
                <div style={{ width: "100%" }}>
                  <DataGrid
                    autoHeight
                    rows={pfRows}
                    columns={pfColumns}
                    getRowId={(row) => row.id}
                    loading={pfLoading}
                    disableSelectionOnClick
                    pagination
                    paginationMode="server"
                    rowCount={recettesPfQuery.data?.total ?? 0}
                    page={pfPage}
                    onPageChange={(nextPage) => setPfPage(nextPage)}
                    pageSize={pfPageSize}
                    onPageSizeChange={(nextSize) => {
                      setPfPageSize(nextSize);
                      setPfPage(0);
                    }}
                    rowsPerPageOptions={[10, 25, 50]}
                    onRowClick={(params) => setSelectedPfCode(params.row.codePf)}
                  />
                </div>
              </PageCard>
            )}
          </Grid>

          <Grid item xs={12} xl={4}>
            <RecetteDetailCard
              type="pf"
              code={selectedPfCode}
              data={detailPfQuery.data}
              loading={detailPfQuery.isLoading}
              error={detailPfQuery.error}
            />
          </Grid>
        </Grid>
      )}

      <RecettePsfDialog
        open={psfDialog.open}
        mode={psfDialog.mode}
        initialValue={psfDialog.value}
        psfOptions={psfOptions}
        matiereOptions={matiereOptions}
        onClose={() => setPsfDialog({ open: false, mode: "create", value: null })}
        onSubmit={handleSaveRecettePsf}
        loading={createRecettePsfState.isLoading || updateRecettePsfState.isLoading}
      />

      <RecettePfDialog
        open={pfDialog.open}
        mode={pfDialog.mode}
        initialValue={pfDialog.value}
        pfOptions={pfOptions}
        psfOptions={psfOptions}
        onClose={() => setPfDialog({ open: false, mode: "create", value: null })}
        onSubmit={handleSaveRecettePf}
        loading={createRecettePfState.isLoading || updateRecettePfState.isLoading}
      />
    </PageView>
  );
};

export default StockRecettesPage;
