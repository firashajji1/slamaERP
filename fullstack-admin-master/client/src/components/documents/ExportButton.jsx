import React, { useState } from "react";
import {
  Button,
  Menu,
  MenuItem,
} from "@mui/material";
import { DownloadOutlined } from "@mui/icons-material";

const ExportButton = ({
  label = "Exporter",
  onExcel,
  onPdf,
  disabled = false,
  variant = "outlined",
}) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleClose = () => setAnchorEl(null);

  return (
    <>
      <Button
        variant={variant}
        color="secondary"
        startIcon={<DownloadOutlined />}
        disabled={disabled}
        onClick={(event) => setAnchorEl(event.currentTarget)}
      >
        {label}
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <MenuItem
          onClick={() => {
            handleClose();
            onExcel?.();
          }}
          disabled={!onExcel}
        >
          Export Excel
        </MenuItem>
        <MenuItem
          onClick={() => {
            handleClose();
            onPdf?.();
          }}
          disabled={!onPdf}
        >
          Export PDF
        </MenuItem>
      </Menu>
    </>
  );
};

export default ExportButton;
