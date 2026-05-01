import React from "react";
import { Box, Stack, Typography } from "@mui/material";

const DocumentTotals = ({ items = [] }) => (
  <Box
    sx={{
      ml: "auto",
      width: { xs: "100%", md: 360 },
      border: "1px solid",
      borderColor: "divider",
      borderRadius: "1rem",
      p: 2,
    }}
  >
    <Stack spacing={1}>
      {items.map((item) => (
        <Stack
          key={item.label}
          direction="row"
          justifyContent="space-between"
          spacing={2}
        >
          <Typography color="text.secondary">{item.label}</Typography>
          <Typography fontWeight={700}>{item.value}</Typography>
        </Stack>
      ))}
    </Stack>
  </Box>
);

export default DocumentTotals;
