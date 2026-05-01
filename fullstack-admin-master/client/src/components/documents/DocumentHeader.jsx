import React from "react";
import { Box, Grid, Stack, Typography } from "@mui/material";

const DocumentHeader = ({
  title,
  subtitle,
  documentNumber,
  date,
  companyName = "SlamaERP",
}) => (
  <Grid container spacing={2} alignItems="flex-start">
    <Grid item xs={12} md={7}>
      <Stack spacing={0.75}>
        <Typography variant="overline" color="text.secondary">
          {companyName}
        </Typography>
        <Typography variant="h4" fontWeight={700}>
          {title}
        </Typography>
        {subtitle ? (
          <Typography color="text.secondary">{subtitle}</Typography>
        ) : null}
      </Stack>
    </Grid>
    <Grid item xs={12} md={5}>
      <Box
        sx={{
          border: "1px solid",
          borderColor: "divider",
          borderRadius: "1rem",
          p: 2,
        }}
      >
        <Typography variant="body2">
          <strong>Numero:</strong> {documentNumber || "A configurer"}
        </Typography>
        <Typography variant="body2" mt={0.75}>
          <strong>Date:</strong> {date || "Donnee indisponible"}
        </Typography>
      </Box>
    </Grid>
  </Grid>
);

export default DocumentHeader;
