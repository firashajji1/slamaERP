import React, { useEffect, useMemo, useState } from "react";
import {
  AppBar,
  Avatar,
  Box,
  Button,
  CircularProgress,
  IconButton,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
  useTheme,
} from "@mui/material";
import {
  ArrowDropDownOutlined,
  DarkModeOutlined,
  KeyboardCommandKeyOutlined,
  LightModeOutlined,
  LogoutOutlined,
  ManageAccountsOutlined,
  Menu as MenuIcon,
  PersonOutlineOutlined,
  SecurityOutlined,
  StarOutlineOutlined,
  SearchOutlined,
} from "@mui/icons-material";
import GlobalSearchPanel from "components/GlobalSearchPanel";
import NotificationCenter from "components/NotificationCenter";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import FlexBetween from "components/FlexBetween";
import { setMode } from "state";
import {
  api,
  enregistrerMessageAuth,
  resolveApiAssetUrl,
  useLogoutMutation,
} from "state/api";
import { getNavigationItem } from "../navigation";
import { FAVORITE_PATHS } from "utils/userPreferences";

const Navbar = ({ user, setIsSidebarOpen }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const theme = useTheme();
  const preferences = useSelector((state) => state.global.preferences);
  const profilePhotoUrl = resolveApiAssetUrl(user?.photoProfilUrl);
  const [anchorEl, setAnchorEl] = useState(null);
  const [favoritesAnchorEl, setFavoritesAnchorEl] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [logout, { isLoading: deconnexionEnCours }] = useLogoutMutation();

  const pageCourante = useMemo(
    () => getNavigationItem(pathname),
    [pathname]
  );
  const isOpen = Boolean(anchorEl);
  const favoritesOpen = Boolean(favoritesAnchorEl);
  const favoritePaths = preferences?.favoritePaths ?? [];
  const favoriteItems = FAVORITE_PATHS.filter((path) => favoritePaths.includes(path)).map((path) => ({
    path,
    label: getNavigationItem(path)?.label || path,
  }));

  const handleOpenMenu = (event) => setAnchorEl(event.currentTarget);
  const handleCloseMenu = () => setAnchorEl(null);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleLogout = async () => {
    handleCloseMenu();

    try {
      await logout().unwrap();
    } catch {
      // Le backend peut deja considerer la session comme invalide.
    } finally {
      dispatch(api.util.resetApiState());
      enregistrerMessageAuth("Vous avez ete deconnecte.");
      navigate("/login", { replace: true });
    }
  };

  return (
    <AppBar
      sx={{
        position: "sticky",
        top: 0,
        backgroundColor: theme.palette.background.paper,
        boxShadow: "none",
        borderBottom: `1px solid ${theme.palette.divider}`,
      }}
    >
      <Toolbar sx={{ justifyContent: "space-between", gap: 2, py: 1 }}>
        <FlexBetween gap="0.75rem">
          <IconButton onClick={() => setIsSidebarOpen((open) => !open)}>
            <MenuIcon />
          </IconButton>
          <Box>
            <Typography
              variant="h5"
              fontWeight="bold"
              color={theme.palette.text.primary}
            >
              {pageCourante?.label || "SlamaERP"}
            </Typography>
            <Typography
              variant="body2"
              color={theme.palette.text.secondary}
            >
              {pageCourante?.subtitle || "ERP centralise"}
            </Typography>
          </Box>
        </FlexBetween>

        <FlexBetween gap="1rem">
          <Button
            variant="outlined"
            color="primary"
            startIcon={<SearchOutlined />}
            onClick={() => setSearchOpen(true)}
            sx={{
              display: { xs: "none", md: "inline-flex" },
              minWidth: 220,
              justifyContent: "space-between",
              borderColor: "divider",
              bgcolor: "background.paper",
              color: "text.secondary",
            }}
          >
            Recherche globale
          </Button>
          <IconButton
            onClick={() => setSearchOpen(true)}
            sx={{ display: { xs: "inline-flex", md: "none" } }}
          >
            <SearchOutlined />
          </IconButton>

          <NotificationCenter user={user} />

          <IconButton onClick={(event) => setFavoritesAnchorEl(event.currentTarget)}>
            <StarOutlineOutlined />
          </IconButton>

          <IconButton onClick={() => dispatch(setMode())}>
            {theme.palette.mode === "dark" ? (
              <DarkModeOutlined sx={{ fontSize: "25px" }} />
            ) : (
              <LightModeOutlined sx={{ fontSize: "25px" }} />
            )}
          </IconButton>

          <Button
            onClick={handleOpenMenu}
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              textTransform: "none",
              borderRadius: "999px",
              gap: "0.85rem",
              px: 1.25,
              py: 0.5,
              color: theme.palette.text.primary,
              backgroundColor: theme.palette.background.alt,
              border: `1px solid ${theme.palette.divider}`,
            }}
          >
            <Avatar
              sx={{
                width: 32,
                height: 32,
                bgcolor: theme.palette.primary.light,
                color: theme.palette.primary.main,
              }}
              src={profilePhotoUrl || undefined}
            >
              {[user?.prenom?.[0], user?.nom?.[0]].filter(Boolean).join("").toUpperCase() || "U"}
            </Avatar>
            <Box textAlign="left" sx={{ display: { xs: "none", sm: "block" } }}>
              <Typography fontWeight="bold" fontSize="0.85rem">
                {[user?.prenom, user?.nom].filter(Boolean).join(" ") || "Utilisateur"}
              </Typography>
              <Typography fontSize="0.75rem" color={theme.palette.text.secondary}>
                {user?.email || "Session active"}
              </Typography>
            </Box>
            <ArrowDropDownOutlined
              sx={{ color: theme.palette.text.secondary, fontSize: "25px" }}
            />
          </Button>

          <Menu
            anchorEl={favoritesAnchorEl}
            open={favoritesOpen}
            onClose={() => setFavoritesAnchorEl(null)}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
          >
            {favoriteItems.length === 0 ? (
              <MenuItem disabled>Aucun favori configure</MenuItem>
            ) : (
              favoriteItems.map((item) => (
                <MenuItem
                  key={item.path}
                  onClick={() => {
                    setFavoritesAnchorEl(null);
                    navigate(item.path);
                  }}
                >
                  {item.label}
                </MenuItem>
              ))
            )}
          </Menu>

          <Menu
            anchorEl={anchorEl}
            open={isOpen}
            onClose={handleCloseMenu}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
            PaperProps={{ sx: { width: 320, p: 1 } }}
          >
            <Box px={1.5} py={1}>
              <FlexBetween gap="0.9rem">
                <Avatar
                  sx={{
                    width: 44,
                    height: 44,
                    bgcolor: theme.palette.primary.light,
                    color: theme.palette.primary.main,
                  }}
                  src={profilePhotoUrl || undefined}
                >
                  {[user?.prenom?.[0], user?.nom?.[0]].filter(Boolean).join("").toUpperCase() || "U"}
                </Avatar>
                <Box flexGrow={1} minWidth={0}>
                  <Typography fontWeight={700} noWrap>
                    {[user?.prenom, user?.nom].filter(Boolean).join(" ") || "Utilisateur"}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {user?.email || "-"}
                  </Typography>
                  <Typography variant="caption" color="text.disabled" noWrap>
                    {(user?.rolesGlobaux ?? [])[0] || (user?.rolesModules ?? [])[0]?.module || "Session active"}
                  </Typography>
                </Box>
              </FlexBetween>
            </Box>
            <MenuItem onClick={() => { handleCloseMenu(); navigate("/profil"); }}>
              <PersonOutlineOutlined fontSize="small" sx={{ mr: 1.5 }} />
              Mon profil
            </MenuItem>
            <MenuItem onClick={() => { handleCloseMenu(); navigate("/profil?tab=preferences"); }}>
              <ManageAccountsOutlined fontSize="small" sx={{ mr: 1.5 }} />
              Parametres compte
            </MenuItem>
            <MenuItem onClick={() => { handleCloseMenu(); navigate("/profil?tab=securite"); }}>
              <SecurityOutlined fontSize="small" sx={{ mr: 1.5 }} />
              Securite & acces
            </MenuItem>
            <MenuItem onClick={handleCloseMenu}>
              <KeyboardCommandKeyOutlined fontSize="small" sx={{ mr: 1.5 }} />
              Raccourcis clavier
            </MenuItem>
            <MenuItem
              onClick={handleLogout}
              disabled={deconnexionEnCours}
              sx={{ minWidth: 180, color: "error.main" }}
            >
              {deconnexionEnCours ? (
                <CircularProgress size={18} sx={{ mr: 1.5 }} />
              ) : (
                <LogoutOutlined fontSize="small" sx={{ mr: 1.5 }} />
              )}
              Se deconnecter
            </MenuItem>
          </Menu>
        </FlexBetween>
      </Toolbar>
      <GlobalSearchPanel
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        user={user}
      />
    </AppBar>
  );
};

export default Navbar;
