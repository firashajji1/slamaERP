import React from "react";
import { Box, Stack } from "@mui/material";
import Header from "./Header";

const PageView = ({ title, subtitle, actions, children }) => {
  return (
    <Box px={{ xs: 2, md: 3 }} py={{ xs: 2, md: 3 }}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        alignItems={{ xs: "flex-start", md: "center" }}
        justifyContent="space-between"
        spacing={2}
        mb={3}
      >
        <Header title={title} subtitle={subtitle} />
        {actions}
      </Stack>
      {children}
    </Box>
  );
};

export default PageView;
