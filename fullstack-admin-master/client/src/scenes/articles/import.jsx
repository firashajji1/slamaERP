import React from "react";
import ImportWorkflow from "components/ImportWorkflow";
import {
  useConfirmArticlesImportMutation,
  usePreviewArticlesImportMutation,
} from "state/api";

const columnsDefinition = [
  { field: "numeroLigne", headerName: "#", width: 90 },
  { field: "codeArticle", headerName: "Code", minWidth: 160, flex: 0.8 },
  { field: "designation", headerName: "Designation", minWidth: 220, flex: 1.2 },
  { field: "familleArticleCode", headerName: "Famille", minWidth: 140, flex: 0.7 },
  { field: "typeArticle", headerName: "Type", minWidth: 130, flex: 0.6 },
  { field: "codeStockSource", headerName: "Stock source", minWidth: 160, flex: 0.9 },
];

const ArticlesImportPage = () => (
  <ImportWorkflow
    title="Import articles"
    subtitle="Import transactionnel du referentiel articles avec calculs backend TVA, TTC et marge."
    backTo="/articles"
    backLabel="Retour aux Articles"
    expectedColumns={[
      "codeArticle",
      "designation",
      "familleArticleCode",
      "typeArticle",
      "typeStockSource",
      "codeStockSource",
      "prixAchatHt",
      "prixVenteHt",
      "tauxTva",
      "unite",
      "seuilAlerte",
      "disponible",
      "actif",
    ]}
    columnsDefinition={columnsDefinition}
    previewMutation={usePreviewArticlesImportMutation}
    confirmMutation={useConfirmArticlesImportMutation}
  />
);

export default ArticlesImportPage;
