import React from "react";
import {
  Avatar,
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  useTheme,
} from "@mui/material";
import {
  ChevronLeft,
  ChevronRightOutlined,
} from "@mui/icons-material";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import FlexBetween from "./FlexBetween";
import { isNavigationPathActive, sidebarSections } from "../navigation";

const Sidebar = ({
  user,
  drawerWidth,
  isSidebarOpen,
  setIsSidebarOpen,
  isNonMobile,
}) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const profilePhotoUrl = useSelector((state) => state.global.preferences?.profilePhotoUrl || "");

  return (
    <Box component="nav">
      {isSidebarOpen && (
        <Drawer
          open={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          variant={isNonMobile ? "persistent" : "temporary"}
          anchor="left"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            "& .MuiDrawer-paper": {
              color: theme.palette.text.primary,
              backgroundColor: theme.palette.background.paper,
              boxSizing: "border-box",
              borderWidth: "1px",
              borderColor: theme.palette.divider,
              width: drawerWidth,
            },
          }}
        >
          <FlexBetween
            color={theme.palette.text.primary}
            px="1.75rem"
            py="1.5rem"
            sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}
          >
            <Box>
              <Typography variant="h4" fontWeight="bold">
                SlamaERP
              </Typography>
              <Typography variant="body2" color="text.secondary">
                ERP centralise
              </Typography>
            </Box>
            {!isNonMobile && (
              <IconButton onClick={() => setIsSidebarOpen(false)}>
                <ChevronLeft />
              </IconButton>
            )}
          </FlexBetween>

          <Box px="0.75rem" pb={2} sx={{ overflowY: "auto" }}>
            {sidebarSections.map((section) => {
              const itemsVisibles = section.items.filter((item) =>
                typeof item.visible === "function" ? item.visible(user) : true
              );

              if (itemsVisibles.length === 0) {
                return null;
              }

              return (
              <Box key={section.title} mb={1.5}>
                <Typography
                  variant="overline"
                  sx={{
                    display: "block",
                    px: "1rem",
                    py: "0.75rem",
                    color: theme.palette.text.disabled,
                    letterSpacing: "0.08em",
                  }}
                >
                  {section.title}
                </Typography>
                <List disablePadding>
                  {itemsVisibles.map((item) => {
                    const estActif = isNavigationPathActive(pathname, item);
                    const Icon = item.icon;

                    return (
                      <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                        <ListItemButton
                          onClick={() => {
                            navigate(item.path);
                            if (!isNonMobile) {
                              setIsSidebarOpen(false);
                            }
                          }}
                          sx={{
                            mx: 1,
                            borderRadius: "0.9rem",
                            minHeight: 64,
                            position: "relative",
                            backgroundColor: estActif
                              ? theme.palette.primary[50]
                              : "transparent",
                            color: estActif
                              ? theme.palette.primary.main
                              : theme.palette.text.primary,
                            "&::before": estActif
                              ? {
                                  content: '""',
                                  position: "absolute",
                                  left: 0,
                                  top: 10,
                                  bottom: 10,
                                  width: 4,
                                  borderRadius: 999,
                                  backgroundColor: theme.palette.primary.main,
                                }
                              : undefined,
                            "&:hover": {
                              backgroundColor: estActif
                                ? theme.palette.primary[100]
                                : theme.palette.background.alt,
                            },
                          }}
                        >
                          <ListItemIcon
                            sx={{
                            minWidth: 44,
                            color: estActif
                              ? theme.palette.primary.main
                              : theme.palette.text.secondary,
                          }}
                          >
                            <Icon />
                          </ListItemIcon>
                          <ListItemText
                            primary={item.label}
                            secondary={item.subtitle}
                            primaryTypographyProps={{
                              fontWeight: estActif ? 700 : 500,
                            }}
                            secondaryTypographyProps={{
                              sx: {
                                color: estActif
                                  ? theme.palette.primary.main
                                  : theme.palette.text.secondary,
                              },
                            }}
                          />
                          {estActif && <ChevronRightOutlined sx={{ ml: 1 }} />}
                        </ListItemButton>
                      </ListItem>
                    );
                  })}
                </List>
              </Box>
            );
            })}
          </Box>

          <Box mt="auto" px="1.5rem" py="1.25rem">
            <Divider sx={{ borderColor: theme.palette.divider, mb: 2 }} />
            <Box
              sx={{
                border: "1px solid",
                borderColor: "divider",
                borderRadius: "1rem",
                backgroundColor: "background.alt",
                p: 1.25,
              }}
            >
              <FlexBetween gap="0.9rem">
                <Avatar sx={{ bgcolor: theme.palette.primary.light, color: theme.palette.primary.main }} src={profilePhotoUrl || undefined}>
                  {profilePhotoUrl ? null : user?.prenom?.[0] ?? "U"}
                </Avatar>
                <Box flexGrow={1} minWidth={0}>
                  <Typography
                    fontWeight="bold"
                    fontSize="0.9rem"
                    noWrap
                    sx={{ color: theme.palette.text.primary }}
                  >
                    {[user?.prenom, user?.nom].filter(Boolean).join(" ") || "Utilisateur"}
                  </Typography>
                  <Typography
                    fontSize="0.8rem"
                    noWrap
                    sx={{ color: theme.palette.text.secondary }}
                  >
                    {user?.email || "Session active"}
                  </Typography>
                  <Typography
                    fontSize="0.75rem"
                    noWrap
                    sx={{ color: theme.palette.text.disabled, mt: 0.5 }}
                  >
                    {(user?.rolesGlobaux ?? [])[0] || (user?.rolesModules ?? [])[0]?.module || "Role non defini"}
                  </Typography>
                </Box>
              </FlexBetween>
            </Box>
          </Box>
        </Drawer>
      )}
    </Box>
  );
};

export default Sidebar;
