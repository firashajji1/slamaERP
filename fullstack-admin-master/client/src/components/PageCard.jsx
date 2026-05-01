import React from "react";
import { Paper } from "@mui/material";

const PageCard = ({ children, sx = {}, ...props }) => {
  return (
    <Paper
      {...props}
      sx={{
        p: 3,
        borderRadius: "1.25rem",
        backgroundColor: "background.paper",
        border: "1px solid",
        borderColor: "divider",
        boxShadow: "0 10px 30px rgba(15, 23, 42, 0.04)",
        ...sx,
      }}
    >
      {children}
    </Paper>
  );
};

export default PageCard;
