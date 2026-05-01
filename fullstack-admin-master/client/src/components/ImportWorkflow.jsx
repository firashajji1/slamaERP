import React, { useMemo, useState } from "react";
import {
  Alert,
  Button,
  Chip,
  Stack,
  Typography,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import ERPDataTable from "./ERPDataTable";
import PageCard from "./PageCard";
import PageView from "./PageView";

const buildReportCsv = (preview) => {
  const rows = [
    ["numeroLigne", "statut", "messages"],
    ...(preview?.erreurs ?? []).map((item) => [
      item.numeroLigne,
      "ERREUR",
      (item.messages ?? []).join(" | "),
    ]),
  ];

  return rows.map((row) => row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
};

const downloadTextFile = (filename, content, type = "text/csv;charset=utf-8") => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
};

const ImportWorkflow = ({
  title,
  subtitle,
  backTo,
  backLabel,
  columnsDefinition,
  expectedColumns,
  previewMutation,
  confirmMutation,
}) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [confirmReport, setConfirmReport] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [runPreview, previewState] = previewMutation();
  const [runConfirm, confirmState] = confirmMutation();

  const previewRows = useMemo(
    () =>
      (preview?.apercu ?? []).map((item) => ({
        ...item,
        resumeErreurs: (item.erreurs ?? []).join(" | "),
        resumeAvertissements: (item.avertissements ?? []).join(" | "),
      })),
    [preview]
  );

  const columns = useMemo(
    () => [
      ...columnsDefinition,
      {
        field: "resumeErreurs",
        headerName: "Erreurs",
        flex: 1.2,
        minWidth: 220,
      },
      {
        field: "resumeAvertissements",
        headerName: "Avertissements",
        flex: 1,
        minWidth: 180,
      },
    ],
    [columnsDefinition]
  );

  const handlePreview = async () => {
    if (!file) {
      setFeedback({ type: "warning", message: "Selectionner un fichier avant la previsualisation." });
      return;
    }

    setFeedback(null);
    setConfirmReport(null);
    try {
      const response = await runPreview(file).unwrap();
      setPreview(response);
      setFeedback({
        type: response.statutGlobal === "SUCCES" ? "success" : "warning",
        message: `${response.lignesValides}/${response.totalLignes} ligne(s) valide(s).`,
      });
    } catch (error) {
      setFeedback({ type: "error", message: error?.data?.message || "Impossible de previsualiser ce fichier." });
    }
  };

  const handleConfirm = async () => {
    if (!file) {
      setFeedback({ type: "warning", message: "Selectionner un fichier avant la confirmation." });
      return;
    }

    setFeedback(null);
    try {
      const response = await runConfirm(file).unwrap();
      setConfirmReport(response);
      setPreview(response);
      setFeedback({
        type: response.statutGlobal === "SUCCES" ? "success" : "warning",
        message: `Import termine: ${response.lignesImportees ?? response.lignesValides} ligne(s) importee(s).`,
      });
    } catch (error) {
      setFeedback({ type: "error", message: error?.data?.message || "Impossible de confirmer cet import." });
    }
  };

  return (
    <PageView
      title={title}
      subtitle={subtitle}
      actions={
        <Button component={RouterLink} to={backTo} variant="contained" color="secondary">
          {backLabel}
        </Button>
      }
    >
      <Stack spacing={3}>
        <PageCard>
          <Stack spacing={2}>
            <Typography variant="h5" fontWeight={700}>
              Fichier source
            </Typography>
            <Stack direction={{ xs: "column", md: "row" }} spacing={2} alignItems={{ md: "center" }}>
              <Button variant="outlined" component="label">
                Choisir un fichier CSV/TXT
                <input
                  hidden
                  type="file"
                  accept=".csv,.txt,.tsv"
                  onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                />
              </Button>
              <Typography color="text.secondary">
                {file ? file.name : "Aucun fichier selectionne"}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {expectedColumns.map((column) => (
                <Chip key={column} size="small" label={column} />
              ))}
            </Stack>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
              <Button variant="contained" color="secondary" onClick={handlePreview} disabled={previewState.isLoading}>
                Preview
              </Button>
              <Button
                variant="outlined"
                onClick={handleConfirm}
                disabled={!preview || confirmState.isLoading || preview?.lignesValides === 0}
              >
                Confirmer l import
              </Button>
              <Button
                variant="text"
                disabled={!preview}
                onClick={() =>
                  downloadTextFile(
                    `rapport-import-${(file?.name || "slamaerp").replace(/\.[^.]+$/, "")}.csv`,
                    buildReportCsv(preview)
                  )
                }
              >
                Exporter le rapport CSV
              </Button>
            </Stack>
            {feedback ? <Alert severity={feedback.type}>{feedback.message}</Alert> : null}
          </Stack>
        </PageCard>

        {preview ? (
          <PageCard>
            <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} flexWrap="wrap" useFlexGap>
              <Chip label={`Lignes: ${preview.totalLignes}`} />
              <Chip label={`Valides: ${preview.lignesValides}`} color="success" />
              <Chip label={`Ignorees: ${preview.lignesIgnorees}`} color={preview.lignesIgnorees > 0 ? "warning" : "default"} />
              <Chip label={`Doublons: ${preview.doublons ?? 0}`} />
              <Chip label={`Statut: ${preview.statutGlobal}`} color={preview.statutGlobal === "SUCCES" ? "success" : "warning"} />
            </Stack>
          </PageCard>
        ) : null}

        {preview ? (
          <ERPDataTable
            rows={previewRows}
            columns={columns}
            loading={previewState.isLoading || confirmState.isLoading}
            total={previewRows.length}
            rowCount={previewRows.length}
            page={0}
            pageSize={Math.min(previewRows.length || 10, 100)}
            serverPagination={false}
            getRowId={(row) => row.numeroLigne}
            title="Preview import"
            subtitle="Lignes validees, erreurs et avertissements detectes cote backend"
            emptyMessage="Aucune ligne exploitable dans ce fichier."
          />
        ) : null}

        {confirmReport ? (
          <PageCard>
            <Typography variant="h5" fontWeight={700} mb={2}>
              Rapport final
            </Typography>
            <Stack spacing={1}>
              <Typography>Fichier: {confirmReport.nomFichier}</Typography>
              <Typography>Total lignes: {confirmReport.totalLignes}</Typography>
              <Typography>Lignes valides: {confirmReport.lignesValides}</Typography>
              <Typography>Lignes importees: {confirmReport.lignesImportees ?? confirmReport.lignesValides}</Typography>
              <Typography>Lignes ignorees: {confirmReport.lignesIgnorees ?? 0}</Typography>
              <Typography>Doublons: {confirmReport.doublons ?? 0}</Typography>
              <Typography>Statut global: {confirmReport.statutGlobal}</Typography>
            </Stack>
          </PageCard>
        ) : null}
      </Stack>
    </PageView>
  );
};

export default ImportWorkflow;
