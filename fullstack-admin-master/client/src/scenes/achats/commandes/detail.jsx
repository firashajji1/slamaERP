import React from "react";
import { Alert, Box, Button, Grid, Stack, Typography } from "@mui/material";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import ExportButton from "components/documents/ExportButton";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import { openBusinessPrintDocument } from "components/businessPrint";
import {
  useCreerReceptionDepuisCommandeAchatMutation,
  useAnnulerBonCommandeAchatMutation,
  useGetBonCommandeAchatQuery,
  useValiderBonCommandeAchatMutation,
} from "state/api";
import {
  formatDateTime,
  formatDecimal,
  getErrorMessage,
  statutBonCommandeColor,
  statutBonCommandeLabel,
} from "./utils";

const BonCommandeAchatDetailPage = () => {
  const navigate = useNavigate();
  const { numero = "" } = useParams();
  const location = useLocation();
  const { data, isLoading, isError, error } = useGetBonCommandeAchatQuery(numero, {
    skip: !numero,
  });
  const [validerBonCommande, validerState] = useValiderBonCommandeAchatMutation();
  const [annulerBonCommande, annulerState] = useAnnulerBonCommandeAchatMutation();
  const [creerReceptionDepuisCommande, creerReceptionState] = useCreerReceptionDepuisCommandeAchatMutation();

  const handleExportPdf = () => {
    if (!data?.lignes?.length) {
      window.alert("Aucune ligne disponible pour generer le PDF.");
      return;
    }

    openBusinessPrintDocument({
      title: "Bon de commande fournisseur",
      subtitle: "Document achat pret pour impression PDF navigateur",
      filename: `bon-commande-${numero}`,
      documentNumber: data.numero,
      date: formatDateTime(data.dateCommande),
      sections: [
        {
          title: "Informations commande",
          items: [
            { label: "Date commande", value: formatDateTime(data.dateCommande) },
            { label: "Livraison prevue", value: formatDateTime(data.dateLivraisonPrevue) },
            { label: "Statut", value: statutBonCommandeLabel(data.statut) },
            { label: "Commentaire", value: data.commentaire || "-" },
          ],
        },
        {
          title: "Fournisseur",
          items: [
            { label: "Code", value: data.fournisseur?.codeFournisseur || "-" },
            { label: "Nom", value: data.fournisseur?.nom || "-" },
            { label: "Entreprise", value: data.fournisseur?.nomEntreprise || "-" },
            { label: "Contact", value: data.fournisseur?.email || data.fournisseur?.telephone || "-" },
          ],
        },
      ],
      columns: [
        { key: "articleCode", label: "Article" },
        { key: "designation", label: "Designation" },
        { label: "Quantite", render: (row) => formatDecimal(row.quantite) },
        { label: "PU HT", render: (row) => formatDecimal(row.prixUnitaireHt) },
        { label: "TVA", render: (row) => row.tauxTva || "-" },
        { label: "Total TTC", render: (row) => formatDecimal(row.totalTtc) },
      ],
      rows: data.lignes,
      totals: [
        { label: "Total HT", value: formatDecimal(data.totalHt) },
        { label: "Total TVA", value: formatDecimal(data.totalTva) },
        { label: "Total TTC", value: formatDecimal(data.totalTtc) },
      ],
      notes: [
        "Bon de commande genere depuis SlamaERP.",
        "Utiliser la boite de dialogue navigateur pour l'enregistrement PDF.",
      ],
    });
  };

  const handleValider = async () => {
    if (!window.confirm(`Valider le bon de commande ${numero} ?`)) {
      return;
    }
    await validerBonCommande(numero).unwrap();
  };

  const handleAnnuler = async () => {
    if (!window.confirm(`Annuler le bon de commande ${numero} ?`)) {
      return;
    }
    await annulerBonCommande(numero).unwrap();
  };

  const handleCreerReception = async () => {
    if (!window.confirm(`Créer une réception depuis le bon de commande ${numero} ?`)) {
      return;
    }

    const reception = await creerReceptionDepuisCommande(numero).unwrap();
    navigate(`/achats/receptions/${reception.numero}`, {
      state: { message: "Reception pre-remplie creee avec succes." },
    });
  };

  return (
    <PageView
      title={`Bon de commande ${numero || ""}`}
      subtitle="Consultation et actions sur la commande. La reception sera geree a l'etape suivante."
      actions={
        <Stack direction="row" spacing={1.5}>
          <Button variant="outlined" onClick={() => navigate("/achats/commandes")}>
            Retour
          </Button>
          <ExportButton onPdf={handleExportPdf} disabled={!data} />
          {data?.statut === "BROUILLON" ? (
            <Button variant="contained" onClick={() => navigate(`/achats/commandes/${numero}`)}>
              Modifier
            </Button>
          ) : null}
        </Stack>
      }
    >
      {location.state?.message ? <Alert severity="success" sx={{ mb: 3 }}>{location.state.message}</Alert> : null}
      {isError ? <Alert severity="error">{getErrorMessage(error, "Impossible de charger le bon de commande.")}</Alert> : null}
      {isLoading ? <Alert severity="info">Chargement du bon de commande...</Alert> : null}

      {data ? (
        <Grid container spacing={3}>
          <Grid item xs={12} lg={8}>
            <PageCard>
              <Stack spacing={2}>
                <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={1}>
                  <Box>
                    <Typography variant="h6">{data.fournisseur?.nom}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {data.fournisseur?.codeFournisseur} | {data.fournisseur?.ville} | {data.fournisseur?.email}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {statutBonCommandeLabel(data.statut)}
                  </Typography>
                </Stack>

                <Stack spacing={0.5}>
                  <Typography variant="body2" color="text.secondary">Date commande: {formatDateTime(data.dateCommande)}</Typography>
                  <Typography variant="body2" color="text.secondary">Livraison prevue: {formatDateTime(data.dateLivraisonPrevue)}</Typography>
                  <Typography variant="body2" color="text.secondary">Commentaire: {data.commentaire || "-"}</Typography>
                </Stack>
              </Stack>
            </PageCard>

            <PageCard sx={{ mt: 3 }}>
              <Typography variant="h6" mb={2}>
                Lignes
              </Typography>
              <Stack spacing={1.5}>
                {data.lignes.map((ligne) => (
                  <Stack
                    key={ligne.id}
                    direction={{ xs: "column", md: "row" }}
                    justifyContent="space-between"
                    spacing={1}
                    p={1.5}
                    border="1px solid rgba(255,255,255,0.08)"
                    borderRadius="0.9rem"
                  >
                    <Box>
                      <Typography variant="body1" fontWeight={700}>
                        {ligne.articleCode} - {ligne.designation}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {formatDecimal(ligne.quantite)} x {formatDecimal(ligne.prixUnitaireHt)} | TVA {ligne.tauxTva}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      {formatDecimal(ligne.totalTtc)}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </PageCard>
          </Grid>

          <Grid item xs={12} lg={4}>
            <Stack spacing={3}>
              <PageCard>
                <Typography variant="h6" mb={2}>
                  Totaux
                </Typography>
                <Stack spacing={1}>
                  <Typography variant="body2" color="text.secondary">Total HT: {formatDecimal(data.totalHt)}</Typography>
                  <Typography variant="body2" color="text.secondary">Total TVA: {formatDecimal(data.totalTva)}</Typography>
                  <Typography variant="body2" color="text.secondary">Total TTC: {formatDecimal(data.totalTtc)}</Typography>
                </Stack>
              </PageCard>

              <PageCard>
                <Typography variant="h6" mb={2}>
                  Actions
                </Typography>
                <Stack spacing={1.5}>
                  {data.statut === "BROUILLON" ? (
                    <>
                      <Button variant="outlined" onClick={() => navigate(`/achats/commandes/${numero}/modifier`)}>
                        Modifier
                      </Button>
                      <Button
                        variant="contained"
                        color="success"
                        onClick={handleValider}
                        disabled={validerState.isLoading}
                      >
                        Valider
                      </Button>
                    </>
                  ) : null}
                  {data.statut !== "ANNULEE" && data.statut !== "RECEPTIONNEE" && data.statut !== "PARTIELLEMENT_RECEPTIONNEE" ? (
                    <Button
                      variant="outlined"
                      color="error"
                      onClick={handleAnnuler}
                      disabled={annulerState.isLoading}
                    >
                      Annuler
                    </Button>
                  ) : null}
                  {data.statut === "VALIDEE" || data.statut === "PARTIELLEMENT_RECEPTIONNEE" ? (
                    <Button
                      variant="contained"
                      color="secondary"
                      onClick={handleCreerReception}
                      disabled={creerReceptionState.isLoading}
                    >
                      Créer une réception
                    </Button>
                  ) : null}
                  <Alert severity={statutBonCommandeColor(data.statut)}>
                    Les receptions seront gerees a l&apos;etape suivante.
                  </Alert>
                </Stack>
              </PageCard>
            </Stack>
          </Grid>
        </Grid>
      ) : null}
    </PageView>
  );
};

export default BonCommandeAchatDetailPage;
