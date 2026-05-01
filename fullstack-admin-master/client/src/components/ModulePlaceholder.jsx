import React from "react";
import { Alert, Box, Stack, Typography } from "@mui/material";
import PageCard from "./PageCard";
import ModuleStatusChip from "./ModuleStatusChip";

const ModulePlaceholder = ({
  title,
  description,
  status = "A_VENIR",
  plannedFeatures = [],
  dataAvailable = false,
}) => {
  return (
    <PageCard>
      <Stack spacing={2.5}>
        <Box>
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
            <Alert severity="warning" sx={{ py: 0, alignItems: "center" }}>
              Module en preparation
            </Alert>
            <ModuleStatusChip status={status} size="small" variant="outlined" />
          </Stack>
        </Box>
        <Typography variant="h5" fontWeight="bold">
          {title}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {description}
        </Typography>
        <Alert severity="info">
          Donnees non encore disponibles dans ce module. Les statistiques et
          ecrans finaux ne sont pas encore exposes pour eviter une lecture
          trompeuse.
        </Alert>
        {plannedFeatures.length > 0 ? (
          <Box>
            <Typography variant="subtitle1" fontWeight={700} mb={1}>
              Fonctionnalites prevues
            </Typography>
            <Stack spacing={0.75}>
              {plannedFeatures.map((feature) => (
                <Typography key={feature} variant="body2" color="text.secondary">
                  - {feature}
                </Typography>
              ))}
            </Stack>
          </Box>
        ) : null}
        {!dataAvailable ? (
          <Typography variant="body2" color="text.secondary">
            Les routes et la structure de navigation sont conservees, mais le
            contenu metier reste a livrer.
          </Typography>
        ) : null}
      </Stack>
    </PageCard>
  );
};

export default ModulePlaceholder;
