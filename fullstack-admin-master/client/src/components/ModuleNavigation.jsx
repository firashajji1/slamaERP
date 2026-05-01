import React from "react";
import {
  Box,
  ButtonBase,
  Chip,
  Grid,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import { ArrowOutwardOutlined } from "@mui/icons-material";
import { useLocation, useNavigate } from "react-router-dom";
import PageCard from "./PageCard";
import ModuleStatusChip from "./ModuleStatusChip";
import {
  getActiveModuleNavigation,
  isNavigationPathActive,
} from "../navigation";

const ModuleNavigation = ({ user }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const moduleNavigation = getActiveModuleNavigation(pathname, user);

  if (!moduleNavigation) {
    return null;
  }

  const itemsVisibles = moduleNavigation.items.filter((item) =>
    typeof item.visible === "function" ? item.visible(user) : true
  );

  return (
    <Box px={{ xs: 2, md: 3 }} pt={2}>
      <PageCard
        sx={{
          p: { xs: 2, md: 2.5 },
          border: "1px solid",
          borderColor: "divider",
          background:
            theme.palette.mode === "dark"
              ? "linear-gradient(135deg, rgba(34,53,79,0.9) 0%, rgba(24,36,54,0.95) 100%)"
              : "linear-gradient(135deg, rgba(241,246,252,0.96) 0%, rgba(255,255,255,0.98) 100%)",
        }}
      >
        <Stack spacing={2}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={1.5}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
          >
            <Box>
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                <Chip
                  label={`Module ${moduleNavigation.label}`}
                  size="small"
                  color="secondary"
                />
                <ModuleStatusChip
                  status={moduleNavigation.statutModule}
                  size="small"
                  variant="outlined"
                />
              </Stack>
              <Typography variant="h4" fontWeight={700} mt={1}>
                {moduleNavigation.title}
              </Typography>
              <Typography color="text.secondary" mt={0.5}>
                {moduleNavigation.description}
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary">
              {itemsVisibles.length} acces disponible(s)
            </Typography>
          </Stack>

          <Grid container spacing={1.5}>
            {itemsVisibles.map((item) => {
              const Icon = item.icon;
              const actif = isNavigationPathActive(pathname, item);

              return (
                <Grid item xs={12} sm={6} md={4} lg={3} key={item.path}>
                  <ButtonBase
                    onClick={() => navigate(item.path)}
                    sx={{
                      width: "100%",
                      textAlign: "left",
                      borderRadius: "1rem",
                      border: "1px solid",
                      borderColor: actif ? theme.palette.primary.main : "divider",
                      backgroundColor: actif
                        ? theme.palette.background.paper
                        : "transparent",
                      p: 2,
                      transition: "background-color 150ms ease, border-color 150ms ease, transform 150ms ease",
                      "&:hover": {
                        backgroundColor: theme.palette.action.hover,
                        transform: "translateY(-1px)",
                      },
                    }}
                  >
                    <Stack spacing={1.25} width="100%">
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: "0.85rem",
                            display: "grid",
                            placeItems: "center",
                            bgcolor: actif
                              ? theme.palette.primary.light
                              : theme.palette.background.alt,
                            color: actif
                              ? theme.palette.primary.main
                              : theme.palette.text.secondary,
                          }}
                        >
                          <Icon fontSize="small" />
                        </Box>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <ModuleStatusChip
                            status={item.statutModule}
                            size="small"
                            variant={actif ? "filled" : "outlined"}
                          />
                          {actif ? (
                            <Chip label="Actif" size="small" color="secondary" />
                          ) : (
                            <ArrowOutwardOutlined fontSize="small" color="action" />
                          )}
                        </Stack>
                      </Stack>
                      <Box>
                        <Typography fontWeight={700}>{item.label}</Typography>
                        <Typography variant="body2" color="text.secondary" mt={0.5}>
                          {item.subtitle}
                        </Typography>
                      </Box>
                    </Stack>
                  </ButtonBase>
                </Grid>
              );
            })}
          </Grid>
        </Stack>
      </PageCard>
    </Box>
  );
};

export default ModuleNavigation;
