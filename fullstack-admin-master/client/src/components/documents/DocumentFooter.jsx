import React from "react";
import { Divider, Stack, Typography } from "@mui/material";

const DocumentFooter = ({
  note = "Document genere depuis SlamaERP.",
  legal = "Pied de page professionnel a completer.",
}) => (
  <Stack spacing={1.25}>
    <Divider />
    <Typography variant="body2" color="text.secondary">
      {note}
    </Typography>
    <Typography variant="caption" color="text.secondary">
      {legal}
    </Typography>
  </Stack>
);

export default DocumentFooter;
