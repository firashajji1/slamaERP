export const formatCurrency = (value) => {
  const number = Number(value ?? 0);
  if (!Number.isFinite(number)) {
    return "0.000";
  }
  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  }).format(number);
};

export const formatDate = (value) => {
  if (!value) {
    return "-";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }
  return date.toLocaleDateString("fr-FR");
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

export const getErrorMessage = (error, fallback) => {
  const message = error?.data?.erreur?.message ?? error?.data?.message ?? error?.error;
  if (Array.isArray(message)) {
    return message.join(", ");
  }
  return message || fallback;
};

export const getInitiales = (prenom, nom) =>
  [prenom?.[0], nom?.[0]].filter(Boolean).join("").toUpperCase() || "U";

const tvaMap = {
  TVA_0: 0,
  TVA_7: 7,
  TVA_12: 12,
  TVA_19: 19,
};

export const calculerLigne = (quantite, prixUnitaireHt, tauxTva) => {
  const qte = Number(quantite || 0);
  const prix = Number(prixUnitaireHt || 0);
  const taux = tvaMap[tauxTva] ?? 0;
  const totalHt = qte * prix;
  const totalTva = totalHt * (taux / 100);
  const totalTtc = totalHt + totalTva;

  return { totalHt, totalTva, totalTtc };
};

export const lignesTotaux = (lignes) =>
  lignes.reduce(
    (acc, ligne) => {
      if (!ligne.articleCode && !ligne.designation) {
        return acc;
      }
      const calc = calculerLigne(ligne.quantite, ligne.prixUnitaireHt, ligne.tauxTva);
      return {
        totalHt: acc.totalHt + calc.totalHt,
        totalTva: acc.totalTva + calc.totalTva,
        totalTtc: acc.totalTtc + calc.totalTtc,
      };
    },
    { totalHt: 0, totalTva: 0, totalTtc: 0 }
  );

export const creerLigneVide = (ordre = 1) => ({
  articleCode: "",
  designation: "",
  quantite: "1",
  prixUnitaireHt: "0",
  tauxTva: "TVA_19",
  ordre,
});

export const SALES_STATUS_LABELS = {
  BROUILLON: "Brouillon",
  ENVOYE: "Envoye",
  ACCEPTE: "Accepte",
  REFUSE: "Refuse",
  ANNULE: "Annule",
  TRANSFORME: "Transforme",
  VALIDEE: "Validee",
  PARTIELLEMENT_LIVREE: "Partiellement livree",
  LIVREE: "Livree",
  FACTUREE: "Facturee",
  PAYEE: "Payee",
  PARTIELLEMENT_PAYEE: "Partiellement payee",
};

export const SALES_STATUS_COLOR = {
  BROUILLON: "default",
  ENVOYE: "info",
  ACCEPTE: "success",
  REFUSE: "error",
  ANNULE: "error",
  TRANSFORME: "secondary",
  VALIDEE: "success",
  PARTIELLEMENT_LIVREE: "warning",
  LIVREE: "success",
  FACTUREE: "secondary",
  PAYEE: "success",
  PARTIELLEMENT_PAYEE: "warning",
};

export const PAYMENT_MODE_LABELS = {
  ESPECE: "Espece",
  CHEQUE: "Cheque",
  TRAITE: "Traite",
  VIREMENT: "Virement",
  CARTE: "Carte",
  AUTRE: "Autre",
};
