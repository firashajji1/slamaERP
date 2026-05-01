import React from "react";
import { Alert, Box, Button, Grid, Stack, Typography, Chip } from "@mui/material";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import ExportButton from "components/documents/ExportButton";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import { openBusinessPrintDocument } from "components/businessPrint";
import {
  useAnnulerBonReceptionAchatMutation,
  useGetBonReceptionAchatQuery,
  useValiderBonReceptionAchatMutation,
} from "state/api";
import {
  formatDateTime,
  formatDecimal,
  getErrorMessage,
  statutBonReceptionColor,
  statutBonReceptionLabel,
  typeStockSourceLabel,
} from "../utils";

const BonReceptionAchatDetailPage = () => {
  const navigate = useNavigate();
  const { numero = "" } = useParams();
  const location = useLocation();
  const { data, isLoading, isError, error } = useGetBonReceptionAchatQuery(numero, {
    skip: !numero,
  });
  const [validerBonReception, validerState] = useValiderBonReceptionAchatMutation();
  const [annulerBonReception, annulerState] = useAnnulerBonReceptionAchatMutation();

  const handleValider = async () => {
    if (!window.confirm(`Valider le bon de réception ${numero} ?`)) {
      return;
    }
    await validerBonReception(numero).unwrap();
  };

  const handleAnnuler = async () => {
    if (!window.confirm(`Annuler le bon de réception ${numero} ?`)) {
      return;
    }
    await annulerBonReception(numero).unwrap();
  };

  const stockables = (data?.lignes ?? []).filter((ligne) => ligne.typeStockSource && ligne.codeStockSource);
  const handleExportPdf = () => {
    if (!data?.lignes?.length) {
      window.alert("Aucune ligne disponible pour generer le PDF.");
      return;
    }

    openBusinessPrintDocument({
      title: "Bon de reception fournisseur",
      subtitle: "Reception achat et impact stock",
      filename: `bon-reception-${numero}`,
      documentNumber: data.numero,
      date: formatDateTime(data.dateReception),
      sections: [
        {
          title: "Reception",
          items: [
            { label: "Date reception", value: formatDateTime(data.dateReception) },
            { label: "Statut", value: statutBonReceptionLabel(data.statut) },
            { label: "Commande liee", value: data.bonCommande?.numero || data.bonCommandeNumero || "-" },
            { label: "Commentaire", value: data.commentaire || "-" },
          ],
        },
        {
          title: "Fournisseur",
          items: [
            { label: "Code", value: data.fournisseur?.codeFournisseur || "-" },
            { label: "Nom", value: data.fournisseur?.nom || "-" },
            { label: "Contact", value: data.fournisseur?.email || data.fournisseur?.telephone || "-" },
            { label: "Ville", value: data.fournisseur?.ville || "-" },
          ],
        },
      ],
      columns: [
        { key: "articleCode", label: "Article" },
        { key: "designation", label: "Designation" },
        { label: "Qte recue", render: (row) => formatDecimal(row.quantiteRecue) },
        { label: "Qte commandee", render: (row) => row.quantiteCommandee ? formatDecimal(row.quantiteCommandee) : "-" },
        { label: "Stock source", render: (row) => row.codeStockSource || "-" },
        { label: "Type stock", render: (row) => row.typeStockSource ? typeStockSourceLabel(row.typeStockSource) : "-" },
      ],
      rows: data.lignes,
      totals: [
        { label: "Lignes receptionnees", value: `${data.lignes.length}` },
        { label: "Lignes stockables", value: `${stockables.length}` },
        { label: "Statut", value: statutBonReceptionLabel(data.statut) },
      ],
      notes: [
        "Reception fournisseur generee depuis SlamaERP.",
        "L'impact stock est applique a la validation.",
      ],
    });
  };

  return (
    <PageView
      title={`Bon de réception ${numero || ""}`}
      subtitle="Traçabilité complète de la réception et de l'impact stock. La réception est figée après validation."
      actions={
        <Stack direction="row" spacing={1.5}>
          <Button variant="outlined" onClick={() => navigate("/achats/receptions")}>
            Retour
          </Button>
          <ExportButton onPdf={handleExportPdf} disabled={!data} />
          {data?.statut === "BROUILLON" ? (
            <Button variant="contained" onClick={() => navigate(`/achats/receptions/${numero}/modifier`)}>
              Modifier
            </Button>
          ) : null}
        </Stack>
      }
    >
      {location.state?.message ? (
        <Alert severity="success" sx={{ mb: 3 }}>
          {location.state.message}
        </Alert>
      ) : null}
      {isError ? (
        <Alert severity="error">{getErrorMessage(error, "Impossible de charger le bon de réception.")}</Alert>
      ) : null}
      {isLoading ? <Alert severity="info">Chargement du bon de réception...</Alert> : null}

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
                    <Typography variant="body2" color="text.secondary">
                      Commande liée: {data.bonCommande?.numero || data.bonCommandeNumero || "-"}
                    </Typography>
                  </Box>
                  <Chip
                    label={statutBonReceptionLabel(data.statut)}
                    color={statutBonReceptionColor(data.statut)}
                    variant="outlined"
                  />
                </Stack>

                <Stack spacing={0.5}>
                  <Typography variant="body2" color="text.secondary">
                    Date réception: {formatDateTime(data.dateReception)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Créé le: {formatDateTime(data.creeLe)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Validé le: {formatDateTime(data.valideLe)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Commentaire: {data.commentaire || "-"}
                  </Typography>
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
                    spacing={1}
                    p={1.5}
                    border="1px solid rgba(255,255,255,0.08)"
                    borderRadius="0.9rem"
                  >
                    <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={1}>
                      <Box>
                        <Typography variant="body1" fontWeight={700}>
                          {ligne.articleCode} - {ligne.designation}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Réception: {formatDecimal(ligne.quantiteRecue)} | TVA {ligne.tauxTva || "-"} |{" "}
                          {ligne.prixUnitaireHt ? `${formatDecimal(ligne.prixUnitaireHt)} HT` : "-"}
                        </Typography>
                      </Box>
                      <Chip
                        size="small"
                        label={ligne.typeStockSource ? `Stockable ${typeStockSourceLabel(ligne.typeStockSource)}` : "Non stockable"}
                        color={ligne.typeStockSource ? "success" : "default"}
                        variant="outlined"
                      />
                    </Stack>

                    <Typography variant="body2" color="text.secondary">
                      Commandée: {ligne.quantiteCommandee ? formatDecimal(ligne.quantiteCommandee) : "-"} | Déjà reçue: {formatDecimal(ligne.quantiteDejaRecue)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Code stock: {ligne.codeStockSource || "-"}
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
                  Synthèse stock
                </Typography>
                <Stack spacing={1}>
                  <Typography variant="body2" color="text.secondary">
                    Lignes stockables: {stockables.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Impact physique appliqué lors de la validation.
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Les services ou lignes sans source stock restent tracés sans mouvement.
                  </Typography>
                </Stack>
              </PageCard>

              <PageCard>
                <Typography variant="h6" mb={2}>
                  Actions
                </Typography>
                <Stack spacing={1.5}>
                  {data.statut === "BROUILLON" ? (
                    <>
                      <Button variant="outlined" onClick={() => navigate(`/achats/receptions/${numero}/modifier`)}>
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
                      <Button
                        variant="outlined"
                        color="error"
                        onClick={handleAnnuler}
                        disabled={annulerState.isLoading}
                      >
                        Annuler
                      </Button>
                    </>
                  ) : null}
                  {data.statut === "VALIDEE" ? (
                    <Alert severity="success">Stock mis à jour et mouvements stock générés.</Alert>
                  ) : null}
                  {data.bonCommandeNumero ? (
                    <Alert severity="info">
                      Commande mise à jour si la réception est liée à un bon de commande validé.
                    </Alert>
                  ) : null}
                </Stack>
              </PageCard>
            </Stack>
          </Grid>
        </Grid>
      ) : null}
    </PageView>
  );
};

export default BonReceptionAchatDetailPage;
