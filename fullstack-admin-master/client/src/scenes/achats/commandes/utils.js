export const formatDecimal = (value, digits = 3) => {
  const number = Number(value ?? 0);
  if (!Number.isFinite(number)) {
    return "-";
  }

  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  }).format(number);
};

export const formatDateTime = (value) => {
  if (!value) {
    return "-";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
};

export const formatDateInput = (value) => {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toISOString().slice(0, 10);
};

export const getErrorMessage = (error, fallback = "Une erreur est survenue.") => {
  if (!error) {
    return fallback;
  }

  if (typeof error === "string") {
    return error;
  }

  if (error?.data?.message) {
    return Array.isArray(error.data.message) ? error.data.message.join(" ") : error.data.message;
  }

  if (error?.error) {
    return error.error;
  }

  return fallback;
};

export const statutBonCommandeLabel = (value) => {
  const labels = {
    BROUILLON: "Brouillon",
    VALIDEE: "Validée",
    PARTIELLEMENT_RECEPTIONNEE: "Partiellement réceptionnée",
    RECEPTIONNEE: "Réceptionnée",
    ANNULEE: "Annulée",
  };

  return labels[value] || value || "-";
};

export const statutBonCommandeColor = (value) => {
  const colors = {
    BROUILLON: "warning",
    VALIDEE: "info",
    PARTIELLEMENT_RECEPTIONNEE: "warning",
    RECEPTIONNEE: "success",
    ANNULEE: "error",
  };

  return colors[value] || "default";
};

export const calculerLigne = (quantite, prixUnitaireHt, tauxTva) => {
  const qte = Number(quantite ?? 0);
  const prix = Number(prixUnitaireHt ?? 0);
  const tauxMap = {
    TVA_0: 0,
    TVA_7: 7,
    TVA_12: 12,
    TVA_19: 19,
  };
  const tva = tauxMap[tauxTva] ?? 0;
  const totalHt = qte * prix;
  const totalTva = totalHt * (tva / 100);
  return {
    totalHt,
    totalTva,
    totalTtc: totalHt + totalTva,
  };
};

export const creerLigneVide = (ordre = 1) => ({
  articleCode: "",
  designation: "",
  quantite: "1",
  prixUnitaireHt: "0",
  tauxTva: "TVA_0",
  ordre,
});
