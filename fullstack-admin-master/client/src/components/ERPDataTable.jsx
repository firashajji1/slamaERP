import React from "react";
import {
  Alert,
  Box,
  Grid,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import PageCard from "./PageCard";
import ExportButton from "./documents/ExportButton";
import { downloadCsv, openPrintDocument } from "./erpExport";

const ERPDataTable = ({
  rows = [],
  columns = [],
  loading = false,
  fetching = false,
  error,
  errorMessage = "Impossible de charger les donnees.",
  emptyMessage = "Aucune donnee disponible.",
  total = 0,
  page = 0,
  onPageChange,
  pageSize = 10,
  onPageSizeChange,
  rowCount = 0,
  getRowId,
  title,
  subtitle,
  toolbarActions,
  exportConfig,
  renderMobileCard,
  serverPagination = true,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const effectivePageSize = Math.max(1, Number(pageSize) || 10);
  const rowsPerPageOptions = Array.from(new Set([effectivePageSize, 10, 25, 50, 100])).sort(
    (a, b) => a - b
  );

  if (error) {
    return (
      <PageCard>
        <Alert severity="error">{errorMessage}</Alert>
      </PageCard>
    );
  }

  if (!loading && rows.length === 0) {
    return (
      <PageCard>
        <Stack spacing={1.5}>
          {title ? <Typography variant="h5">{title}</Typography> : null}
          <Alert severity="info">{emptyMessage}</Alert>
        </Stack>
      </PageCard>
    );
  }

  const handleExportExcel = () => {
    if (!exportConfig) {
      return;
    }
    downloadCsv({
      filename: exportConfig.filename,
      columns: exportConfig.columns,
      rows: exportConfig.rows || rows,
    });
  };

  const handleExportPdf = () => {
    if (!exportConfig) {
      return;
    }
    openPrintDocument({
      title: exportConfig.title || title || "Export SlamaERP",
      subtitle: exportConfig.subtitle || subtitle,
      filename: exportConfig.filename,
      columns: exportConfig.columns,
      rows: exportConfig.rows || rows,
      meta: exportConfig.meta,
    });
  };

  return (
    <PageCard sx={{ p: 0, overflow: "hidden" }}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", md: "center" }}
        spacing={2}
        px={3}
        py={2}
      >
        <Box>
          {title ? <Typography variant="h5">{title}</Typography> : null}
          <Typography variant="body2" color="text.secondary">
            {fetching ? "Actualisation..." : `${total} element(s)`}
            {subtitle ? ` | ${subtitle}` : ""}
          </Typography>
        </Box>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          {toolbarActions}
          {exportConfig ? (
            <ExportButton
              onExcel={handleExportExcel}
              onPdf={handleExportPdf}
              disabled={loading || rows.length === 0}
            />
          ) : null}
        </Stack>
      </Stack>

      {isMobile && renderMobileCard ? (
        <Box px={2} pb={2}>
          <Grid container spacing={1.5}>
            {rows.map((row) => (
              <Grid item xs={12} key={getRowId(row)}>
                {renderMobileCard(row)}
              </Grid>
            ))}
          </Grid>
        </Box>
      ) : (
        <Box
          sx={{
            width: "100%",
            "& .MuiDataGrid-toolbarContainer": {
              borderTop: `1px solid ${theme.palette.divider}`,
              backgroundColor: theme.palette.background.paper,
            },
          }}
        >
          <DataGrid
            autoHeight
            rows={rows}
            columns={columns}
            loading={loading}
            getRowId={getRowId}
            disableSelectionOnClick
            pagination
            paginationMode={serverPagination ? "server" : "client"}
            rowCount={rowCount}
            page={page}
            onPageChange={onPageChange}
            pageSize={effectivePageSize}
            onPageSizeChange={onPageSizeChange}
            rowsPerPageOptions={rowsPerPageOptions}
          />
        </Box>
      )}
    </PageCard>
  );
};

export default ERPDataTable;
