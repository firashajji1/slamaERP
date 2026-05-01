import React, { useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import {
  AUTH_MESSAGE_KEY,
  useChangePasswordMutation,
  useLogoutMutation,
} from "state/api";

const ChangerMotDePasse = () => {
  const navigate = useNavigate();
  const [motDePasseActuel, setMotDePasseActuel] = useState("");
  const [nouveauMotDePasse, setNouveauMotDePasse] = useState("");
  const [confirmationMotDePasse, setConfirmationMotDePasse] = useState("");
  const [messageErreur, setMessageErreur] = useState("");
  const [messageSucces, setMessageSucces] = useState("");
  const [changerMotDePasse, { isLoading }] = useChangePasswordMutation();
  const [logout, { isLoading: deconnexionEnCours }] = useLogoutMutation();

  const soumettre = async (event) => {
    event.preventDefault();
    setMessageErreur("");
    setMessageSucces("");

    if (nouveauMotDePasse.length < 8) {
      setMessageErreur("Le nouveau mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    if (nouveauMotDePasse !== confirmationMotDePasse) {
      setMessageErreur("La confirmation du mot de passe ne correspond pas.");
      return;
    }

    try {
      await changerMotDePasse({
        motDePasseActuel,
        nouveauMotDePasse,
      }).unwrap();
      setMessageSucces("Mot de passe mis à jour. Redirection vers votre espace.");
      window.setTimeout(() => {
        navigate("/dashboard", { replace: true });
      }, 800);
    } catch (error) {
      const message = error?.data?.erreur?.message ?? error?.data?.message;
      setMessageErreur(
        Array.isArray(message)
          ? message.join(" ")
          : message || "Impossible de mettre à jour le mot de passe."
      );
    }
  };

  const seDeconnecter = async () => {
    try {
      await logout().unwrap();
    } catch {
      // La session peut deja etre invalide cote serveur.
    } finally {
      window.sessionStorage.setItem(
        AUTH_MESSAGE_KEY,
        "Vous avez ete deconnecte."
      );
      navigate("/login", { replace: true });
    }
  };

  return (
    <Box minHeight="100vh" display="flex" alignItems="center" justifyContent="center" px={2} py={4}>
      <Paper sx={{ p: 4, width: "100%", maxWidth: 480, borderRadius: "1rem" }}>
        <Typography variant="h4" fontWeight="bold" mb={1}>
          Changer le mot de passe
        </Typography>
        <Typography variant="body2" mb={3} color="text.secondary">
          Votre compte utilise un mot de passe temporaire. Vous devez définir un nouveau mot de passe avant d'accéder au reste de l'application.
        </Typography>

        <Box component="form" onSubmit={soumettre}>
          <Stack spacing={1.5}>
            <TextField
              label="Mot de passe actuel ou temporaire"
              type="password"
              value={motDePasseActuel}
              onChange={(event) => setMotDePasseActuel(event.target.value)}
              fullWidth
              required
            />
            <TextField
              label="Nouveau mot de passe"
              type="password"
              value={nouveauMotDePasse}
              onChange={(event) => setNouveauMotDePasse(event.target.value)}
              fullWidth
              required
            />
            <TextField
              label="Confirmation du nouveau mot de passe"
              type="password"
              value={confirmationMotDePasse}
              onChange={(event) => setConfirmationMotDePasse(event.target.value)}
              fullWidth
              required
            />
          </Stack>

          {messageErreur ? (
            <Alert severity="error" sx={{ mt: 2.5 }}>
              {messageErreur}
            </Alert>
          ) : null}

          {messageSucces ? (
            <Alert severity="success" sx={{ mt: 2.5 }}>
              {messageSucces}
            </Alert>
          ) : null}

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} mt={3}>
            <Button
              type="submit"
              variant="contained"
              fullWidth
              sx={{ height: 44 }}
              disabled={isLoading || deconnexionEnCours}
            >
              {isLoading ? <CircularProgress size={22} color="inherit" /> : "Mettre à jour le mot de passe"}
            </Button>
            <Button
              type="button"
              variant="outlined"
              fullWidth
              sx={{ height: 44 }}
              disabled={isLoading || deconnexionEnCours}
              onClick={seDeconnecter}
            >
              {deconnexionEnCours ? <CircularProgress size={22} color="inherit" /> : "Se déconnecter"}
            </Button>
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
};

export default ChangerMotDePasse;
