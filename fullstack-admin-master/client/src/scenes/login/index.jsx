import React, { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  Divider,
  Grid,
  IconButton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  ApartmentOutlined,
  Inventory2Outlined,
  LocalMallOutlined,
  PeopleOutlineOutlined,
  ReceiptLongOutlined,
  SellOutlined,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { AUTH_MESSAGE_KEY, resolveApiAssetUrl, useGetParametresEntrepriseQuery, useLoginMutation } from "state/api";

const Login = () => {
  const navigate = useNavigate();
  const [identifiant, setIdentifiant] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [messageErreur, setMessageErreur] = useState("");
  const [messageInfo, setMessageInfo] = useState("");
  const [login, { isLoading: loginEnCours }] = useLoginMutation();
  const { data: entreprise } = useGetParametresEntrepriseQuery();

  useEffect(() => {
    const message = window.sessionStorage.getItem(AUTH_MESSAGE_KEY);

    if (message) {
      setMessageInfo(message);
      window.sessionStorage.removeItem(AUTH_MESSAGE_KEY);
    }
  }, []);

  const gererConnexion = async (event) => {
    event.preventDefault();
    setMessageErreur("");
    setMessageInfo("");

    try {
      const loginNormalise = identifiant.trim();
      const resultat = await login({ identifiant: loginNormalise, login: loginNormalise, motDePasse }).unwrap();
      navigate(
        resultat?.utilisateur?.changementMotDePasseObligatoire
          ? "/changer-mot-de-passe"
          : "/",
        { replace: true }
      );
    } catch (error) {
      const status = error?.status || error?.originalStatus;
      const messageBackend = error?.data?.erreur?.message || error?.data?.message;
      setMessageErreur(
        status === 401
          ? "Email/identifiant ou mot de passe incorrect"
          : status === 403 && messageBackend === "Compte desactive"
            ? "Compte desactive"
            : status === 403 && messageBackend === "Compte verrouille"
              ? "Compte verrouille"
              : messageBackend || "Connexion impossible. Verifiez vos identifiants."
      );
    }
  };

  const branding = {
    nomCommercial: entreprise?.nomCommercial || "SlamaERP",
    logoUrl: resolveApiAssetUrl(entreprise?.logoUrl),
    adresse: entreprise?.adresse || "ERP centralise",
    email: entreprise?.email || "contact@slamaerp.local",
    telephone: entreprise?.telephone || "Support ERP",
    devise: entreprise?.devise || "TND",
    slogan: entreprise?.slogan || "Gestion RH, Stock, Achats, Ventes et Comptabilite",
  };

  return (
    <Box
      minHeight="100vh"
      sx={{
        background:
          "linear-gradient(135deg, #f3f1ea 0%, #ece7dc 40%, #e3ddd2 100%)",
      }}
    >
      <Grid container minHeight="100vh">
        <Grid item xs={12} md={6} sx={{ p: { xs: 3, md: 6 }, display: "flex", alignItems: "center" }}>
          <Stack spacing={3} maxWidth={560}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Avatar src={branding.logoUrl || undefined} sx={{ width: 64, height: 64, bgcolor: "#1f4d44" }}>
                <ApartmentOutlined />
              </Avatar>
              <Box>
                <Typography variant="overline" color="text.secondary">
                  {branding.nomCommercial}
                </Typography>
                <Typography variant="h3" fontWeight={800}>
                  Gerez votre entreprise depuis une seule plateforme
                </Typography>
              </Box>
            </Stack>

            <Typography variant="h6" color="text.secondary">
              {branding.slogan}
            </Typography>

            <Grid container spacing={2}>
              {[
                ["RH", <PeopleOutlineOutlined />],
                ["Stock", <Inventory2Outlined />],
                ["Achats", <LocalMallOutlined />],
                ["Ventes", <SellOutlined />],
                ["Comptabilite", <ReceiptLongOutlined />],
              ].map(([label, icon]) => (
                <Grid item xs={6} sm={4} key={label}>
                  <Box sx={{ p: 2, borderRadius: "1rem", bgcolor: "rgba(255,255,255,0.7)", border: "1px solid rgba(31,77,68,0.08)" }}>
                    <Stack spacing={1}>
                      <Box color="#1f4d44">{icon}</Box>
                      <Typography fontWeight={700}>{label}</Typography>
                    </Stack>
                  </Box>
                </Grid>
              ))}
            </Grid>

            <Typography variant="body1">
              Centralisez vos operations, suivez vos performances et securisez vos acces.
            </Typography>

            <Stack spacing={0.6} color="text.secondary">
              <Typography>{branding.adresse}</Typography>
              <Typography>{branding.email}</Typography>
              <Typography>{branding.telephone}</Typography>
              <Typography>Devise: {branding.devise}</Typography>
            </Stack>
          </Stack>
        </Grid>

        <Grid item xs={12} md={6} sx={{ p: { xs: 3, md: 6 }, display: "flex", alignItems: "center", justifyContent: "center", bgcolor: "rgba(255,255,255,0.72)", backdropFilter: "blur(10px)" }}>
          <Box sx={{ width: "100%", maxWidth: 470, p: { xs: 3, md: 4 }, borderRadius: "1.5rem", bgcolor: "white", boxShadow: "0 24px 60px rgba(31, 40, 51, 0.12)" }}>
            <Typography variant="h4" fontWeight={800} mb={1}>
              Connexion
            </Typography>
            <Typography variant="body2" mb={3} color="text.secondary">
              Accedez a votre espace SlamaERP.
            </Typography>

            <Box component="form" onSubmit={gererConnexion}>
              <Stack spacing={2}>
                <TextField
                  label="Email ou identifiant"
                  value={identifiant}
                  onChange={(event) => setIdentifiant(event.target.value)}
                  fullWidth
                  required
                  autoFocus
                />
                <TextField
                  label="Mot de passe"
                  type={showPassword ? "text" : "password"}
                  value={motDePasse}
                  onChange={(event) => setMotDePasse(event.target.value)}
                  fullWidth
                  required
                  InputProps={{
                    endAdornment: (
                      <IconButton onClick={() => setShowPassword((current) => !current)} edge="end">
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    ),
                  }}
                />
              </Stack>

              {messageInfo ? <Alert severity="info" sx={{ mt: 2.5 }}>{messageInfo}</Alert> : null}
              {messageErreur ? <Alert severity="error" sx={{ mt: 2.5 }}>{messageErreur}</Alert> : null}

              <Button type="submit" variant="contained" fullWidth sx={{ mt: 3, height: 48, bgcolor: "#1f4d44", "&:hover": { bgcolor: "#173b35" } }} disabled={loginEnCours}>
                {loginEnCours ? <CircularProgress size={22} color="inherit" /> : "Se connecter"}
              </Button>
            </Box>

            <Divider sx={{ my: 3 }} />
            <Typography variant="body2" color="text.secondary">
              Acces securise — vos identifiants sont proteges.
            </Typography>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Login;
