import React from "react";
import { Box, Typography, useTheme } from "@mui/material";
import FlexBetween from "./FlexBetween";

const StatBox = ({ title, value, increase, icon, description }) => {
  const theme = useTheme();
  return (
    <Box
      gridColumn="span 2"
      gridRow="span 1"
      display="flex"
      flexDirection="column"
      justifyContent="space-between"
      p="1.25rem 1rem"
      flex="1 1 100%"
      backgroundColor={theme.palette.background.paper}
      border={`1px solid ${theme.palette.divider}`}
      borderRadius="1.25rem"
      boxShadow="0 10px 24px rgba(15, 23, 42, 0.04)"
    >
      <FlexBetween>
        <Typography variant="h6" sx={{ color: theme.palette.text.primary }}>
          {title}
        </Typography>
        {icon}
      </FlexBetween>

      <Typography
        variant="h3"
        fontWeight="600"
        sx={{ color: theme.palette.text.primary }}
      >
        {value}
      </Typography>
      <FlexBetween gap="1rem">
        <Typography
          variant="h5"
          fontStyle="italic"
          sx={{ color: theme.palette.primary.main }}
        >
          {increase}
        </Typography>
        <Typography color="text.secondary">{description}</Typography>
      </FlexBetween>
    </Box>
  );
};

export default StatBox;
