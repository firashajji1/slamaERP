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

export const formatCurrency = (value) => {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return "-";
  }

  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3,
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

export const uniteLabel = (value) => {
  const labels = {
    KG: "kg",
    G: "g",
    L: "l",
    PIECE: "piece",
  };

  return labels[value] || value || "-";
};

export const typeElementLabel = (value) => {
  const labels = {
    MATIERE_PREMIERE: "Matiere premiere",
    PSF: "PSF",
    PF: "PF",
  };

  return labels[value] || value || "-";
};

export const typeMouvementLabel = (value) => {
  const labels = {
    ENTREE: "Entree",
    SORTIE: "Sortie",
    AJUSTEMENT: "Ajustement",
    TRANSFORMATION_ENTREE: "Transformation entree",
    TRANSFORMATION_SORTIE: "Transformation sortie",
  };

  return labels[value] || value || "-";
};

export const typeTransformationLabel = (value) => {
  const labels = {
    MATIERES_VERS_PSF: "Matieres vers PSF",
    PSF_VERS_PF: "PSF vers PF",
  };

  return labels[value] || value || "-";
};

export const stockLinkForType = (type, code) => {
  switch (type) {
    case "MATIERE_PREMIERE":
      return `/stock/matieres?recherche=${encodeURIComponent(code)}`;
    case "PSF":
      return `/stock/psf?recherche=${encodeURIComponent(code)}`;
    case "PF":
      return `/stock/pf?recherche=${encodeURIComponent(code)}`;
    default:
      return "/stock";
  }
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
