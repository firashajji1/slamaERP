import React from "react";
import { Chip } from "@mui/material";
import { getModuleStatusMeta } from "../navigation";

const ModuleStatusChip = ({ status, size = "small", variant = "filled" }) => {
  const meta = getModuleStatusMeta(status);

  return (
    <Chip
      label={meta.label}
      size={size}
      color={meta.color}
      variant={variant}
      title={meta.description}
    />
  );
};

export default ModuleStatusChip;
