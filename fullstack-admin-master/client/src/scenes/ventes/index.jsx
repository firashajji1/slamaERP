import React from "react";
import {
  Alert,
  Box,
  Button,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import {
  GroupOutlined,
  LocalShippingOutlined,
  PaymentsOutlined,
  PersonAddAltOutlined,
  ReceiptLongOutlined,
  RequestQuoteOutlined,
  SellOutlined,
  ShoppingCartOutlined,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

import PageCard from "components/PageCard";
import PageView from "components/PageView";
import StatBox from "components/StatBox";
import { useGetVentesDashboardQuery } from "state/api";
import { formatCurrency, getErrorMessage } from "./utils";

const actions = [
  { label: "Nouveau client", path: "/ventes/clients/nouveau", icon: <PersonAddAltOutlined /> },
  { label: "Nouveau devis", path: "/ventes/devis/nouveau", icon: <RequestQuoteOutlined /> },
  { label: "Nouvelle commande", path: "/ventes/commandes/nouveau", icon: <ShoppingCartOutlined /> },
  { label: "Nouvelle facture", path: "/ventes/factures/nouveau", icon: <ReceiptLongOutlined /> },
  { label: "Nouvel encaissement", path: "/ventes/encaissements", icon: <PaymentsOutlined /> },
];

const modules = [
  { title: "Clients", path: "/ventes/clients", icon: <GroupOutlined />, description: "Base client, credit, historique et suivi." },
  { title: "Devis", path: "/ventes/devis", icon: <RequestQuoteOutlined />, description: "Brouillons, validation commerciale et transformation." },
  { title: "Commandes client", path: "/ventes/commandes", icon: <ShoppingCartOutlined />, description: "Suivi des commandes et alertes de plafond." },
  { title: "Bons de livraison", path: "/ventes/livraisons", icon: <LocalShippingOutlined />, description: "Livraisons avec impact stock sur les PF." },
  { title: "Factures", path: "/ventes/factures", icon: <ReceiptLongOutlined />, description: "Facturation client et suivi de paiement." },
  { title: "Avoirs", path: "/ventes/avoirs", icon: <SellOutlined />, description: "Avoirs client relies aux factures quand necessaire." },
  { title: "Encaissements", path: "/ventes/encaissements", icon: <PaymentsOutlined />, description: "Suivi des reglements et solde client." },
];

const VentesDashboardPage = () => {
  const navigate = useNavigate();
  const { data, error, isLoading } = useGetVentesDashboardQuery();

  return (
    <PageView
      title="Module Ventes"
      subtitle="Clients, devis, commandes, livraisons, factures et encaissements."
    >
      {error ? (
        <Alert severity="error" sx={{ mb: 3 }}>
          {getErrorMessage(error, "Impossible de charger le module ventes.")}
        </Alert>
      ) : null}

      <Box display="grid" gridTemplateColumns="repeat(12, minmax(0, 1fr))" gap="1.5rem" mb={3}>
        <StatBox title="Clients actifs" value={isLoading ? "..." : data?.clientsActifs ?? 0} description="Base active" icon={<GroupOutlined />} />
        <StatBox title="Devis ouverts" value={isLoading ? "..." : data?.devisOuverts ?? 0} description="A suivre" icon={<RequestQuoteOutlined />} />
        <StatBox title="Commandes en cours" value={isLoading ? "..." : data?.commandesEnCours ?? 0} description="Cycle commercial" icon={<ShoppingCartOutlined />} />
        <StatBox title="Livraisons en attente" value={isLoading ? "..." : data?.livraisonsEnAttente ?? 0} description="Preparation" icon={<LocalShippingOutlined />} />
        <StatBox title="Factures impayees" value={isLoading ? "..." : data?.facturesImpayees ?? 0} description="Relances" icon={<ReceiptLongOutlined />} />
        <StatBox title="CA periode" value={isLoading ? "..." : formatCurrency(data?.chiffreAffairesPeriode)} description="Total facture" icon={<SellOutlined />} />
        <StatBox title="Encaissements mois" value={isLoading ? "..." : formatCurrency(data?.encaissementsMois)} description="Reglements" icon={<PaymentsOutlined />} />
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} lg={4}>
          <PageCard sx={{ height: "100%" }}>
            <Typography variant="h5" fontWeight={700} mb={2}>
              Actions rapides
            </Typography>
            <Stack spacing={1.25}>
              {actions.map((action) => (
                <Button key={action.path} variant="contained" color="secondary" startIcon={action.icon} onClick={() => navigate(action.path)}>
                  {action.label}
                </Button>
              ))}
            </Stack>
          </PageCard>
        </Grid>

        <Grid item xs={12} lg={8}>
          <PageCard sx={{ height: "100%" }}>
            <Typography variant="h5" fontWeight={700} mb={2}>
              Dernieres factures
            </Typography>
            {data?.dernieresFactures?.length ? (
              <Stack spacing={1.25}>
                {data.dernieresFactures.map((facture) => (
                  <Box key={facture.numero} p={1.5} border="1px solid rgba(255,255,255,0.08)" borderRadius="0.9rem">
                    <Typography fontWeight={700}>{facture.numero}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {facture.client?.nom} | {formatCurrency(facture.totalTtc)} | {facture.statut}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            ) : (
              <Alert severity="info">Aucune facture vente enregistree.</Alert>
            )}
          </PageCard>
        </Grid>

        <Grid item xs={12}>
          <Grid container spacing={2}>
            {modules.map((item) => (
              <Grid item xs={12} sm={6} lg={4} key={item.path}>
                <PageCard sx={{ height: "100%" }}>
                  <Stack spacing={1.5}>
                    <Box color="secondary.main">{item.icon}</Box>
                    <Typography variant="h6" fontWeight={700}>{item.title}</Typography>
                    <Typography variant="body2" color="text.secondary">{item.description}</Typography>
                    <Button variant="outlined" color="secondary" onClick={() => navigate(item.path)}>
                      Ouvrir
                    </Button>
                  </Stack>
                </PageCard>
              </Grid>
            ))}
          </Grid>
        </Grid>
      </Grid>
    </PageView>
  );
};

export default VentesDashboardPage;
