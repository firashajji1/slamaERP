export const ARTICLE_TYPE_OPTIONS = [
  { value: "MATIERE_PREMIERE", label: "Matiere premiere" },
  { value: "PSF", label: "PSF" },
  { value: "PF", label: "PF" },
  { value: "SERVICE", label: "Service" },
  { value: "AUTRE", label: "Autre" },
];

export const STOCK_SOURCE_OPTIONS = [
  { value: "MATIERE_PREMIERE", label: "Matiere premiere" },
  { value: "PSF", label: "PSF" },
  { value: "PF", label: "PF" },
];

export const TVA_OPTIONS = [
  { value: "TVA_0", label: "0%" },
  { value: "TVA_7", label: "7%" },
  { value: "TVA_12", label: "12%" },
  { value: "TVA_19", label: "19%" },
];

export const TVA_TO_RATE = {
  TVA_0: 0,
  TVA_7: 7,
  TVA_12: 12,
  TVA_19: 19,
};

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

export const getErrorMessage = (error, fallback = "Une erreur est survenue.") => {
  if (!error) {
    return fallback;
  }

  if (typeof error === "string") {
    return error;
  }

  if (error?.data?.message) {
    return Array.isArray(error.data.message)
      ? error.data.message.join(" ")
      : error.data.message;
  }

  if (error?.error) {
    return error.error;
  }

  return fallback;
};

export const articleTypeLabel = (value) =>
  ARTICLE_TYPE_OPTIONS.find((option) => option.value === value)?.label || value || "-";

export const stockSourceLabel = (value) =>
  STOCK_SOURCE_OPTIONS.find((option) => option.value === value)?.label || value || "-";

export const tvaLabel = (value) =>
  TVA_OPTIONS.find((option) => option.value === value)?.label || value || "-";

export const calculerPrixTtc = (prixHt, tauxTva) => {
  const ht = Number(prixHt ?? 0);
  const taux = TVA_TO_RATE[tauxTva] ?? 0;
  if (!Number.isFinite(ht)) {
    return 0;
  }
  return ht * (1 + taux / 100);
};
