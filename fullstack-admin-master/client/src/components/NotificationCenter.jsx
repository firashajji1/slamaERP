import React, { useMemo, useState } from "react";
import {
  Alert,
  Badge,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  List,
  ListItemButton,
  Menu,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  CheckCircleOutline,
  DoneAll,
  ErrorOutline,
  InfoOutlined,
  MarkEmailReadOutlined,
  NotificationsOutlined,
  OpenInNew,
  WarningAmberOutlined,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import {
  useGetNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from "state/api";

const severityLabel = {
  INFO: "Info",
  WARNING: "Alerte",
  ERROR: "Erreur",
  SUCCESS: "Succes",
};

const severityIcon = {
  INFO: InfoOutlined,
  WARNING: WarningAmberOutlined,
  ERROR: ErrorOutline,
  SUCCESS: CheckCircleOutline,
};

const severityColor = {
  INFO: "info.main",
  WARNING: "warning.main",
  ERROR: "error.main",
  SUCCESS: "success.main",
};

const NotificationCenter = ({ user }) => {
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const peutLireNotifications = (user?.permissions ?? []).includes("notifications.lecture");
  const notificationsQuery = useGetNotificationsQuery(
    { page: 1, limite: 8, recherche: "" },
    { skip: !peutLireNotifications }
  );
  const [markRead] = useMarkNotificationReadMutation();
  const [markAllRead] = useMarkAllNotificationsReadMutation();

  const notifications = useMemo(
    () => notificationsQuery.data?.items ?? [],
    [notificationsQuery.data?.items]
  );
  const unreadCount = notificationsQuery.data?.nonLues ?? 0;

  const handleMarkRead = async (event, notification) => {
    event.stopPropagation();
    if (notification.lu) {
      return;
    }

    try {
      await markRead(notification.id).unwrap();
    } catch {
      // no-op
    }
  };

  const handleOpenNotification = async (notification) => {
    if (!notification.lu) {
      try {
        await markRead(notification.id).unwrap();
      } catch {
        // no-op
      }
    }

    const destination = notification.lien || notification.lienCible;
    if (destination) {
      navigate(destination);
    }
    setAnchorEl(null);
  };

  if (!peutLireNotifications) {
    return null;
  }

  return (
    <>
      <IconButton onClick={(event) => setAnchorEl(event.currentTarget)}>
        <Badge badgeContent={unreadCount} color="error" max={99}>
          <NotificationsOutlined />
        </Badge>
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{ sx: { width: 380, maxWidth: "95vw", p: 0, borderRadius: 3 } }}
      >
        <Box px={2} py={1.5}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography fontWeight={700}>Notifications</Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <Chip
                size="small"
                color={unreadCount > 0 ? "primary" : "default"}
                label={`${unreadCount} non lue(s)`}
              />
              <Tooltip title="Tout marquer comme lu">
                <span>
                  <IconButton
                    size="small"
                    disabled={unreadCount === 0}
                    onClick={() => markAllRead().unwrap().catch(() => {})}
                  >
                    <DoneAll fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </Stack>
          </Stack>
        </Box>
        <Divider />
        {notificationsQuery.isLoading ? (
          <Stack p={3} alignItems="center">
            <CircularProgress size={20} />
          </Stack>
        ) : notificationsQuery.isError ? (
          <Box p={2}>
            <Alert severity="error" variant="outlined">
              Impossible de charger les notifications
            </Alert>
          </Box>
        ) : notifications.length === 0 ? (
          <Box p={3}>
            <Typography fontWeight={600}>Aucune notification pour le moment</Typography>
            <Typography variant="body2" color="text.secondary">
              Les prochaines alertes ERP apparaitront ici.
            </Typography>
          </Box>
        ) : (
          <List disablePadding sx={{ maxHeight: 420, overflowY: "auto" }}>
            {notifications.map((item, index) => {
              const Icon = severityIcon[item.niveau] || NotificationsOutlined;

              return (
                <Box key={item.id}>
                  <ListItemButton
                    onClick={() => handleOpenNotification(item)}
                    sx={{
                      alignItems: "flex-start",
                      py: 1.5,
                      px: 2,
                      backgroundColor: item.lu ? "transparent" : "action.hover",
                      borderLeft: 4,
                      borderLeftColor: item.lu ? "transparent" : severityColor[item.niveau] || "primary.main",
                    }}
                  >
                    <Stack direction="row" spacing={1.5} width="100%" alignItems="flex-start">
                      <Box
                        sx={{
                          mt: 0.25,
                          color: severityColor[item.niveau] || "text.secondary",
                          display: "flex",
                        }}
                      >
                        <Icon fontSize="small" />
                      </Box>
                      <Box flexGrow={1} minWidth={0}>
                        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                          <Typography fontWeight={700} noWrap>
                            {item.titre}
                          </Typography>
                          <Chip
                            size="small"
                            color={item.lu ? "default" : "primary"}
                            label={item.lu ? "Lue" : "Non lue"}
                          />
                          <Chip size="small" variant="outlined" label={item.module} />
                        </Stack>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                          {item.message}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.75 }}>
                          {severityLabel[item.niveau] || item.niveau} | {new Date(item.creeLe).toLocaleString()}
                        </Typography>
                        <Stack direction="row" spacing={1} sx={{ mt: 1.25 }}>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<OpenInNew fontSize="small" />}
                            onClick={(event) => {
                              event.stopPropagation();
                              handleOpenNotification(item);
                            }}
                          >
                            Ouvrir
                          </Button>
                          <Button
                            size="small"
                            variant="text"
                            startIcon={<MarkEmailReadOutlined fontSize="small" />}
                            disabled={item.lu}
                            onClick={(event) => handleMarkRead(event, item)}
                          >
                            Marquer comme lu
                          </Button>
                        </Stack>
                      </Box>
                    </Stack>
                  </ListItemButton>
                  {index < notifications.length - 1 ? <Divider /> : null}
                </Box>
              );
            })}
          </List>
        )}
      </Menu>
    </>
  );
};

export default NotificationCenter;
