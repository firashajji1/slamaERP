import React from "react";
import { Alert, Box, Button, Grid, Stack, Typography } from "@mui/material";
import { GroupOutlined, HandshakeOutlined, Inventory2Outlined, MoneyOutlined, ReceiptLongOutlined } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

import PageCard from "components/PageCard";
import PageView from "components/PageView";
import StatBox from "components/StatBox";
import { useGetAchatsDashboardQuery } from "state/api";
import { formatDecimal, formatDateTime, getErrorMessage, statutBonCommandeLabel } from "./utils";

const AchatsDashboardPage = () => {
  const navigate = useNavigate();
  const { data, isLoading, isFetching, error } = useGetAchatsDashboardQuery();

  const fournisseursRecents = data?.fournisseursRecents ?? [];

  return (
    <PageView
      title="Achats"
      subtitle="Base fournisseurs et synthese achat pour le pilotage ERP."
      actions={
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          <Button variant="outlined" color="secondary" onClick={() => navigate("/action-center")}>
            Action Center
          </Button>
          <Button variant="contained" color="secondary" startIcon={<HandshakeOutlined />} onClick={() => navigate("/achats/fournisseurs")}>
            Fournisseurs
          </Button>
        </Stack>
      }
    >
      {error ? <Alert severity="error">{getErrorMessage(error, "Impossible de charger le dashboard achats.")}</Alert> : null}

      <Box mt={error ? 2 : 0} display="grid" gridTemplateColumns="repeat(12, minmax(0, 1fr))" gap="1.5rem" mb={3}>
        <StatBox
          title="Fournisseurs actifs"
          value={isLoading ? "..." : data?.fournisseursActifs ?? 0}
          increase={isLoading ? "Chargement" : "Base vivante"}
          description="Referentiel actif"
          icon={<GroupOutlined />}
        />
        <StatBox
          title="Fournisseurs inactifs"
          value={isLoading ? "..." : data?.fournisseursInactifs ?? 0}
          increase={isLoading ? "Chargement" : "Desactivations"}
          description="Comptes hors usage"
          icon={<Inventory2Outlined />}
        />
        <StatBox
          title="Plafond credit total"
          value={isLoading ? "..." : formatDecimal(data?.plafondCreditTotal)}
          increase={isLoading ? "Chargement" : "Somme des plafonds"}
          description="Capacite theorique"
          icon={<MoneyOutlined />}
        />
        <StatBox
          title="Solde courant total"
          value={isLoading ? "..." : formatDecimal(data?.soldeCourantTotal)}
          increase={isLoading ? "Chargement" : "Solde cumule"}
          description="Engagement fournisseurs"
          icon={<HandshakeOutlined />}
        />
        <StatBox
          title="Bons de commande"
          value={isLoading ? "..." : data?.bonsCommandeTotal ?? 0}
          increase={isLoading ? "Chargement" : `${data?.bonsCommandeValidees ?? 0} validées`}
          description="Total commandes achat"
          icon={<ReceiptLongOutlined />}
        />
        <StatBox
          title="Brouillons"
          value={isLoading ? "..." : data?.bonsCommandeBrouillon ?? 0}
          increase={isLoading ? "Chargement" : "En attente de validation"}
          description="Commandes non validées"
          icon={<ReceiptLongOutlined />}
        />
        <StatBox
          title="Total TTC valide"
          value={isLoading ? "..." : formatDecimal(data?.totalTtcCommandesValidees)}
          increase={isLoading ? "Chargement" : "Commandes validees"}
          description="Cumul des commandes valides"
          icon={<MoneyOutlined />}
        />
        <StatBox
          title="Receptions brouillon"
          value={isLoading ? "..." : data?.bonsReceptionBrouillon ?? 0}
          increase={isLoading ? "Chargement" : "A valider"}
          description="Bons de reception en attente"
          icon={<ReceiptLongOutlined />}
        />
        <StatBox
          title="Receptions validees"
          value={isLoading ? "..." : data?.bonsReceptionValidees ?? 0}
          increase={isLoading ? "Chargement" : "Stock impacte"}
          description="Bons de reception valides"
          icon={<ReceiptLongOutlined />}
        />
        <StatBox
          title="Cmds en attente reception"
          value={isLoading ? "..." : data?.commandesEnAttenteReception ?? 0}
          increase={isLoading ? "Chargement" : `${data?.commandesPartiellementReceptionnees ?? 0} partielles`}
          description="Commandes a recevoir"
          icon={<Inventory2Outlined />}
        />
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} lg={7}>
          <PageCard sx={{ height: "100%" }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h5">Derniers fournisseurs crees</Typography>
              {isFetching ? <Typography variant="body2" color="text.secondary">Actualisation...</Typography> : null}
            </Stack>

            {fournisseursRecents.length === 0 ? (
              <Alert severity="info">Aucun fournisseur enregistre pour le moment.</Alert>
            ) : (
              <Stack spacing={1.5}>
                {fournisseursRecents.map((fournisseur) => (
                  <Box key={fournisseur.codeFournisseur} p={1.5} border="1px solid rgba(255,255,255,0.08)" borderRadius="0.9rem">
                    <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={1}>
                      <Box>
                        <Typography variant="body1" fontWeight={700}>
                          {fournisseur.codeFournisseur} - {fournisseur.nom}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {fournisseur.nomEntreprise || "Sans entreprise"} | {fournisseur.ville} | {fournisseur.email}
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        Cree le {formatDateTime(fournisseur.creeLe)}
                      </Typography>
                    </Stack>
                  </Box>
                ))}
              </Stack>
            )}
          </PageCard>
        </Grid>

        <Grid item xs={12} lg={5}>
          <PageCard sx={{ height: "100%" }}>
            <Typography variant="h5" mb={2}>
              Dernieres commandes
            </Typography>
            {data?.derniersBonsCommande?.length ? (
              <Stack spacing={1.5}>
                {data.derniersBonsCommande.map((commande) => (
                  <Box key={commande.numero} p={1.5} border="1px solid rgba(255,255,255,0.08)" borderRadius="0.9rem">
                    <Typography variant="body1" fontWeight={700}>
                      {commande.numero}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {commande.fournisseur?.nom} | {statutBonCommandeLabel(commande.statut)} | {formatDecimal(commande.totalTtc)} DT
                    </Typography>
                  </Box>
                ))}
              </Stack>
            ) : (
              <Alert severity="info">Aucune commande enregistrée.</Alert>
            )}
            <Stack spacing={1.5} mt={3}>
              <Button variant="outlined" fullWidth onClick={() => navigate("/achats/fournisseurs")}>
                Voir les fournisseurs
              </Button>
              <Button variant="contained" color="secondary" fullWidth onClick={() => navigate("/achats/commandes")}>
                Voir les commandes
              </Button>
            </Stack>
          </PageCard>
        </Grid>

        <Grid item xs={12} lg={12}>
          <PageCard>
            <Typography variant="h5" mb={2}>
              Dernieres receptions
            </Typography>
            {data?.derniersBonsReception?.length ? (
              <Stack spacing={1.5}>
                {data.derniersBonsReception.map((reception) => (
                  <Box key={reception.numero} p={1.5} border="1px solid rgba(255,255,255,0.08)" borderRadius="0.9rem">
                    <Typography variant="body1" fontWeight={700}>
                      {reception.numero}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {reception.fournisseur?.nom} | {reception.bonCommande?.numero || "-"} | {reception._count?.lignes ?? 0} ligne(s)
                    </Typography>
                  </Box>
                ))}
              </Stack>
            ) : (
              <Alert severity="info">Aucune reception enregistree.</Alert>
            )}
          </PageCard>
        </Grid>
      </Grid>
    </PageView>
  );
};

export default AchatsDashboardPage;
