import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Button,
  Chip,
  FormControl,
  Grid,
  LinearProgress,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import { Link as RouterLink, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import MonProfilCard from "components/MonProfilCard";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import { setMode, setPreference, toggleFavorite } from "state";
import {
  resolveApiAssetUrl,
  useDeleteMonProfilPhotoMutation,
  useProfilQuery,
  useUploadMonProfilPhotoMutation,
} from "state/api";
import { FAVORITE_PATHS, getHomePageOptions } from "utils/userPreferences";

const ProfilPage = () => {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const { data: profil } = useProfilQuery();
  const [previewPhoto, setPreviewPhoto] = useState("");
  const [messagePhoto, setMessagePhoto] = useState("");
  const [erreurPhoto, setErreurPhoto] = useState("");
  const preferences = useSelector((state) => state.global.preferences);
  const tab = searchParams.get("tab");
  const permissionsPrincipales = useMemo(
    () => (profil?.permissions ?? []).slice(0, 12),
    [profil?.permissions]
  );
  const homePageOptions = getHomePageOptions();
  const [uploadPhoto, uploadState] = useUploadMonProfilPhotoMutation();
  const [deletePhoto, deleteState] = useDeleteMonProfilPhotoMutation();
  const photoProfilUrl = previewPhoto || resolveApiAssetUrl(profil?.photoProfilUrl);

  useEffect(() => {
    const targetId =
      tab === "preferences"
        ? "profil-preferences"
        : tab === "securite"
          ? "profil-securite"
          : null;

    if (!targetId) {
      return;
    }

    window.requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }, [tab]);

  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setErreurPhoto("");
    setMessagePhoto("");

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setErreurPhoto("Format non supporte. Utilisez jpg, png ou webp.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setErreurPhoto("La photo depasse 2 Mo.");
      return;
    }

    const preview = URL.createObjectURL(file);
    setPreviewPhoto(preview);

    try {
      await uploadPhoto(file).unwrap();
      setMessagePhoto("Photo de profil mise a jour.");
    } catch (error) {
      setErreurPhoto(error?.data?.message || "Upload impossible.");
    }
  };

  const supprimerPhoto = async () => {
    setErreurPhoto("");
    setMessagePhoto("");
    try {
      await deletePhoto().unwrap();
      setPreviewPhoto("");
      setMessagePhoto("Photo de profil supprimee.");
    } catch (error) {
      setErreurPhoto(error?.data?.message || "Suppression impossible.");
    }
  };

  return (
    <PageView
      title="Mon profil"
      subtitle="Informations personnelles, rattachements ERP, permissions principales et preferences d'interface."
      actions={
        <Button component={RouterLink} to="/changer-mot-de-passe" variant="contained" color="primary">
          Changer le mot de passe
        </Button>
      }
    >
      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <MonProfilCard sectionId="profil-infos" />
        </Grid>
        <Grid item xs={12} lg={4}>
          <Stack spacing={3}>
            <PageCard id="profil-securite">
              <Stack spacing={2} alignItems="center">
                <Avatar
                  src={photoProfilUrl || undefined}
                  sx={{ width: 88, height: 88, bgcolor: "secondary.main", color: "primary.700" }}
                >
                  {[profil?.prenom?.[0], profil?.nom?.[0]].filter(Boolean).join("").toUpperCase() || "U"}
                </Avatar>
                {uploadState.isLoading || deleteState.isLoading ? <LinearProgress sx={{ width: "100%" }} /> : null}
                {messagePhoto ? <Alert severity="success">{messagePhoto}</Alert> : null}
                {erreurPhoto ? <Alert severity="error">{erreurPhoto}</Alert> : null}
                <Button component="label" variant="outlined" color="secondary" disabled={uploadState.isLoading}>
                  Changer photo
                  <input hidden type="file" accept="image/*" onChange={handlePhotoChange} />
                </Button>
                <Button variant="text" color="error" onClick={supprimerPhoto} disabled={!profil?.photoProfilUrl || deleteState.isLoading}>
                  Supprimer photo
                </Button>
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  Photo personnelle choisie par l'employe dans son espace profil. Si aucune photo n'est definie, l'ERP affiche les initiales.
                </Typography>
              </Stack>
            </PageCard>

            <PageCard id="profil-preferences">
              <Typography variant="h5" fontWeight={700} mb={2}>
                Session ERP
              </Typography>
              <Stack spacing={1}>
                <Typography><strong>Code utilisateur:</strong> {profil?.codeUtilisateur || "Donnee indisponible"}</Typography>
                <Typography><strong>Identifiant:</strong> {profil?.nomUtilisateur || "Donnee indisponible"}</Typography>
                <Typography><strong>Derniere connexion:</strong> {profil?.dernierAccesLe ? new Date(profil.dernierAccesLe).toLocaleString() : "Donnee indisponible"}</Typography>
              </Stack>
            </PageCard>

            <PageCard>
              <Typography variant="h5" fontWeight={700} mb={2}>
                Roles et modules
              </Typography>
              <Stack spacing={1.25}>
                {(profil?.roleGlobalCodes ?? []).length === 0 && (profil?.rolesModules ?? []).length === 0 ? (
                  <Alert severity="info">Aucun role visible.</Alert>
                ) : null}
                {(profil?.roleGlobalCodes ?? []).map((role) => (
                  <Chip key={role} label={`Global: ${role}`} color="secondary" variant="outlined" />
                ))}
                {(profil?.rolesModules ?? []).map((role) => (
                  <Chip
                    key={`${role.module}-${role.codeRole || role.role}`}
                    label={`${role.module} - ${role.codeRole || role.role}`}
                    variant="outlined"
                  />
                ))}
              </Stack>
            </PageCard>

            <PageCard>
              <Typography variant="h5" fontWeight={700} mb={2}>
                Permissions principales
              </Typography>
              {permissionsPrincipales.length === 0 ? (
                <Alert severity="info">Aucune permission exposee.</Alert>
              ) : (
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {permissionsPrincipales.map((permission) => (
                    <Chip key={permission} label={permission} size="small" />
                  ))}
                </Stack>
              )}
            </PageCard>

            <PageCard>
              <Typography variant="h5" fontWeight={700} mb={2}>
                Preferences interface
              </Typography>
              <Stack spacing={2}>
                <FormControl fullWidth>
                  <InputLabel>Page d'accueil</InputLabel>
                  <Select
                    value={preferences?.homePage || "/dashboard"}
                    label="Page d'accueil"
                    onChange={(event) => dispatch(setPreference({ key: "homePage", value: event.target.value }))}
                  >
                    {homePageOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <TextField
                  label="Lignes par page"
                  type="number"
                  value={preferences?.rowsPerPage || 10}
                  onChange={(event) => dispatch(setPreference({ key: "rowsPerPage", value: Number(event.target.value || 10) }))}
                  inputProps={{ min: 5, max: 100 }}
                  fullWidth
                />
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography>Notifications activees</Typography>
                  <Switch
                    checked={Boolean(preferences?.notificationsEnabled)}
                    onChange={(event) => dispatch(setPreference({ key: "notificationsEnabled", value: event.target.checked }))}
                  />
                </Stack>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography>Theme</Typography>
                  <Switch
                    checked={(preferences?.mode || "light") === "dark"}
                    onChange={(event) => dispatch(setMode(event.target.checked ? "dark" : "light"))}
                  />
                </Stack>
              </Stack>
            </PageCard>

            <PageCard>
              <Typography variant="h5" fontWeight={700} mb={2}>
                Favoris
              </Typography>
              <Stack spacing={1.25}>
                {FAVORITE_PATHS.map((path) => (
                  <Stack key={path} direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                    <Typography variant="body2">{path}</Typography>
                    <Switch
                      checked={Boolean(preferences?.favoritePaths?.includes(path))}
                      onChange={() => dispatch(toggleFavorite(path))}
                    />
                  </Stack>
                ))}
              </Stack>
            </PageCard>
          </Stack>
        </Grid>
      </Grid>
    </PageView>
  );
};

export default ProfilPage;
