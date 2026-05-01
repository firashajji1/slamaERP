import React from "react";
import ImportWorkflow from "components/ImportWorkflow";
import {
  useConfirmStockCatalogueImportMutation,
  usePreviewStockCatalogueImportMutation,
} from "state/api";

const columnsDefinition = [
  { field: "numeroLigne", headerName: "#", width: 90 },
  { field: "codePsf", headerName: "Code PSF", minWidth: 160, flex: 0.8 },
  { field: "codePf", headerName: "Code PF", minWidth: 180, flex: 0.9 },
  { field: "designation", headerName: "Designation", minWidth: 220, flex: 1.2 },
  { field: "prix", headerName: "Prix", minWidth: 120, flex: 0.6 },
];

const StockImportCataloguePage = () => (
  <ImportWorkflow
    title="Import catalogue stock"
    subtitle="Flux backend reel pour preview, validation et confirmation du catalogue PSF/PF."
    backTo="/stock"
    backLabel="Retour au Stock"
    expectedColumns={["codePsf", "codePf", "designation", "prix"]}
    columnsDefinition={columnsDefinition}
    previewMutation={usePreviewStockCatalogueImportMutation}
    confirmMutation={useConfirmStockCatalogueImportMutation}
  />
);

export default StockImportCataloguePage;
