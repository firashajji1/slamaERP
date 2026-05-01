import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { WarningAmberOutlined } from "@mui/icons-material";
import PageCard from "components/PageCard";
import { formatCurrency, formatDecimal, getErrorMessage, uniteLabel } from "./utils";

export const StockAlertChip = ({ stock, seuil }) => {
  const numericStock = Number(stock ?? 0);
  const numericSeuil = Number(seuil ?? 0);
  const rupture = numericStock <= 0;
  const enAlerte =
    Number.isFinite(numericSeuil) && numericSeuil > 0 && numericStock <= numericSeuil;

  if (rupture) {
    return (
      <Chip
        size="small"
        color="error"
        icon={<WarningAmberOutlined />}
        label="Rupture"
      />
    );
  }

  if (enAlerte) {
    return (
      <Chip
        size="small"
        color="warning"
        icon={<WarningAmberOutlined />}
        label="Sous seuil"
      />
    );
  }

  return <Chip size="small" color="success" label="OK" variant="outlined" />;
};

export const RecipeStatusChip = ({ configured, labelConfigured = "Configuree" }) => (
  <Chip
    size="small"
    color={configured ? "success" : "warning"}
    variant={configured ? "outlined" : "filled"}
    label={configured ? labelConfigured : "A configurer"}
  />
);

export const CapaciteCard = ({ title, data, loading, error, emptyMessage }) => {
  if (loading) {
    return (
      <PageCard>
        <Typography variant="body2" color="text.secondary">
          Chargement de la capacite...
        </Typography>
      </PageCard>
    );
  }

  if (error) {
    return (
      <PageCard>
        <Alert severity="error">{getErrorMessage(error, "Impossible de calculer la capacite.")}</Alert>
      </PageCard>
    );
  }

  if (!data) {
    return (
      <PageCard>
        <Alert severity="info">{emptyMessage}</Alert>
      </PageCard>
    );
  }

  return (
    <PageCard>
      <Typography variant="h5" mb={1}>
        {title}
      </Typography>
      {data.recetteConfiguree === false ? (
        <Alert severity="warning">{data.message || "recette non configuree"}</Alert>
      ) : (
        <Stack spacing={1.5}>
          <Typography variant="body1">
            Capacite maximale: <strong>{formatDecimal(data.capaciteMaximale)}</strong>
          </Typography>
          {"stockPsfDisponible" in data && (
            <Typography variant="body2" color="text.secondary">
              Stock PSF disponible: {formatDecimal(data.stockPsfDisponible)}
            </Typography>
          )}
          {"details" in data && Array.isArray(data.details) && (
            <Stack spacing={1}>
              {data.details.map((detail) => (
                <Box
                  key={detail.codeMatiere || detail.codePsf}
                  p={1.5}
                  border="1px solid rgba(255,255,255,0.08)"
                  borderRadius="0.75rem"
                >
                  <Typography variant="body2" fontWeight={700}>
                    {detail.codeMatiere || `PSF ${detail.codePsf}`}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Stock: {formatDecimal(detail.stockDisponible)} {uniteLabel(detail.unite)} | Besoin unitaire:{" "}
                    {formatDecimal(detail.quantiteParUnitePsf ?? detail.quantiteParUnitePf)}{" "}
                    {uniteLabel(detail.unite)} | Capacite: {formatDecimal(detail.capaciteTheorique)}
                  </Typography>
                  {detail.designationPsf ? (
                    <Typography variant="body2" color="text.secondary">
                      {detail.designationPsf}
                    </Typography>
                  ) : null}
                </Box>
              ))}
            </Stack>
          )}
        </Stack>
      )}
    </PageCard>
  );
};

export const StockElementDialog = ({ open, onClose, title, rows = [] }) => (
  <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
    <DialogTitle>{title}</DialogTitle>
    <DialogContent dividers>
      <Stack spacing={1.5}>
        {rows.map((row) => (
          <Box key={row.label} p={1.5} border="1px solid rgba(255,255,255,0.08)" borderRadius="0.8rem">
            <Typography variant="caption" color="text.secondary">
              {row.label}
            </Typography>
            <Typography fontWeight={700}>{row.value || "-"}</Typography>
          </Box>
        ))}
      </Stack>
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose}>Fermer</Button>
    </DialogActions>
  </Dialog>
);

export const StockMovementDialog = ({
  open,
  onClose,
  title,
  confirmLabel,
  codeElement,
  typeElement,
  unite,
  action,
  loading,
}) => {
  const [quantite, setQuantite] = useState("");
  const [motif, setMotif] = useState("");
  const [reference, setReference] = useState("");
  const [erreurLocale, setErreurLocale] = useState("");

  useEffect(() => {
    if (open) {
      setQuantite("");
      setMotif("");
      setReference("");
      setErreurLocale("");
    }
  }, [open]);

  const handleSubmit = async () => {
    setErreurLocale("");

    if (!quantite || Number(quantite) <= 0) {
      setErreurLocale("Saisir une quantite strictement positive.");
      return;
    }

    if (!window.confirm(`${title} pour ${codeElement} ?`)) {
      return;
    }

    try {
      await action({
        typeElement,
        codeElement,
        quantite,
        motif,
        reference,
      }).unwrap();
      onClose();
    } catch (error) {
      setErreurLocale(getErrorMessage(error, "Echec de l'enregistrement du mouvement."));
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          <Alert severity="info">
            Element: <strong>{codeElement}</strong> | Unite: <strong>{uniteLabel(unite)}</strong>
          </Alert>
          {erreurLocale ? <Alert severity="error">{erreurLocale}</Alert> : null}
          <TextField
            label="Quantite"
            value={quantite}
            onChange={(event) => setQuantite(event.target.value)}
            type="number"
            inputProps={{ min: 0, step: "0.001" }}
            fullWidth
          />
          <TextField
            label="Motif"
            value={motif}
            onChange={(event) => setMotif(event.target.value)}
            fullWidth
          />
          <TextField
            label="Reference"
            value={reference}
            onChange={(event) => setReference(event.target.value)}
            fullWidth
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Annuler</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading}>
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export const StockMetricCard = ({
  title,
  value,
  subtitle,
  helper,
  icon,
  highlight = "default",
}) => {
  const borderColor =
    highlight === "warning"
      ? "warning.main"
      : highlight === "error"
        ? "error.main"
        : highlight === "success"
          ? "success.main"
          : "divider";

  return (
    <PageCard
      sx={{
        height: "100%",
        border: "1px solid",
        borderColor,
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
        <Box>
          <Typography variant="overline" color="text.secondary">
            {title}
          </Typography>
          <Typography variant="h3" fontWeight={700} mt={0.5}>
            {value}
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={1}>
            {subtitle}
          </Typography>
          {helper ? (
            <Typography variant="caption" color="text.secondary" display="block" mt={1}>
              {helper}
            </Typography>
          ) : null}
        </Box>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: "1rem",
            display: "grid",
            placeItems: "center",
            bgcolor: "background.default",
          }}
        >
          {icon}
        </Box>
      </Stack>
    </PageCard>
  );
};

export const StockSummaryRows = ({ rows, emptyMessage, renderSubtitle }) => {
  if (!rows?.length) {
    return <Alert severity="info">{emptyMessage}</Alert>;
  }

  return (
    <Stack spacing={1.25}>
      {rows.map((row) => (
        <Box
          key={row.id || row.code || row.codeArticle}
          p={1.5}
          border="1px solid rgba(255,255,255,0.08)"
          borderRadius="0.9rem"
        >
          <Typography variant="body1" fontWeight={700}>
            {row.code || row.codeArticle || row.numero || row.codeDestination || "-"}{" "}
            {"designation" in row ? `- ${row.designation}` : "nom" in row ? `- ${row.nom}` : ""}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {renderSubtitle ? renderSubtitle(row) : row.reference || row.commentaire || "-"}
          </Typography>
        </Box>
      ))}
    </Stack>
  );
};

export const formatStockCurrency = (value, calculable) => {
  if (!calculable && Number(value ?? 0) <= 0) {
    return "A configurer";
  }
  return `${formatCurrency(value)} DT`;
};
