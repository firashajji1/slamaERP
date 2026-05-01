import React from "react";
import ImportWorkflow from "components/ImportWorkflow";
import {
  useConfirmFournisseursImportMutation,
  usePreviewFournisseursImportMutation,
} from "state/api";

const columnsDefinition = [
  { field: "numeroLigne", headerName: "#", width: 90 },
  { field: "codeFournisseur", headerName: "Code", minWidth: 150, flex: 0.8 },
  { field: "nom", headerName: "Nom", minWidth: 180, flex: 0.9 },
  { field: "nomEntreprise", headerName: "Entreprise", minWidth: 180, flex: 0.9 },
  { field: "matriculeFiscal", headerName: "MF", minWidth: 140, flex: 0.7 },
  { field: "rib", headerName: "RIB", minWidth: 160, flex: 0.8 },
];

const FournisseursImportPage = () => (
  <ImportWorkflow
    title="Import fournisseurs"
    subtitle="Preview et import reel du referentiel fournisseurs avec controles d'unicite et rapport final."
    backTo="/achats/fournisseurs"
    backLabel="Retour aux Fournisseurs"
    expectedColumns={[
      "codeFournisseur",
      "nom",
      "nomEntreprise",
      "matriculeFiscal",
      "rib",
      "telephone",
      "email",
      "adresse",
      "ville",
      "pays",
      "plafondCredit",
      "soldeCourant",
      "actif",
      "notes",
    ]}
    columnsDefinition={columnsDefinition}
    previewMutation={usePreviewFournisseursImportMutation}
    confirmMutation={useConfirmFournisseursImportMutation}
  />
);

export default FournisseursImportPage;
