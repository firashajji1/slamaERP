export const EMPLOYEE_STATUS_OPTIONS = [
  { value: "ACTIF", label: "Actif" },
  { value: "INACTIF", label: "Inactif" },
  { value: "EN_CONGE", label: "En conge" },
  { value: "SUSPENDU", label: "Suspendu" },
  { value: "SORTI", label: "Sorti" },
];

export const ABSENCE_TYPE_OPTIONS = [
  { value: "ABSENCE_SIMPLE", label: "Absence simple" },
  { value: "CONGE_MALADIE", label: "Conge maladie" },
];

export const ABSENCE_STATUS_OPTIONS = [
  { value: "EN_ATTENTE", label: "En attente" },
  { value: "VALIDEE", label: "Validee" },
  { value: "REFUSEE", label: "Refusee" },
];

export const formatDate = (value) => {
  if (!value) {
    return "-";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(date);
};

export const employeeStatusLabel = (value) =>
  EMPLOYEE_STATUS_OPTIONS.find((item) => item.value === value)?.label ?? value ?? "-";

export const absenceTypeLabel = (value) =>
  ABSENCE_TYPE_OPTIONS.find((item) => item.value === value)?.label ?? value ?? "-";

export const absenceStatusLabel = (value) =>
  ABSENCE_STATUS_OPTIONS.find((item) => item.value === value)?.label ?? value ?? "-";
