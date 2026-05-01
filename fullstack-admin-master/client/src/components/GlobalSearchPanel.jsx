import React, { useDeferredValue, useMemo, useState } from "react";
import {
  Box,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  InputAdornment,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { SearchOutlined } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useGlobalSearchQuery } from "state/api";

const GROUP_LABELS = {
  articles: "Articles",
  stock: "Stock",
  fournisseurs: "Fournisseurs",
  employes: "Employes",
  commandes: "Bons de commande achat",
  receptions: "Bons de reception achat",
  absences: "Absences RH",
};

const GroupSection = ({ title, rows, onSelect }) => {
  if (!rows?.length) {
    return null;
  }

  return (
    <Box>
      <Typography variant="overline" color="text.secondary">
        {title}
      </Typography>
      <List disablePadding>
        {rows.map((row, index) => (
          <ListItemButton
            key={`${title}-${row.id || row.codeArticle || row.code || row.numero || index}`}
            onClick={() => onSelect(row)}
            sx={{ borderRadius: 2 }}
          >
            <ListItemText
              primary={
                row.primary ||
                row.nomComplet ||
                row.designation ||
                row.nom ||
                row.numero ||
                row.codeArticle ||
                row.code ||
                row.codeFournisseur
              }
              secondary={
                row.secondary ||
                row.typeArticle ||
                row.type ||
                row.nomEntreprise ||
                row.fournisseurCode ||
                row.matricule
              }
            />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );
};

const GlobalSearchPanel = ({ open, onClose }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim());
  const enabled = deferredQuery.length >= 2;
  const searchQuery = useGlobalSearchQuery(deferredQuery, { skip: !enabled });

  const groups = useMemo(() => searchQuery.data?.groups ?? {}, [searchQuery.data?.groups]);
  const totalResults = searchQuery.data?.total ?? 0;

  const handleSelect = (row) => {
    if (row.lien) {
      navigate(row.lien);
    }
    onClose();
    setQuery("");
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Recherche globale ERP</DialogTitle>
      <DialogContent dividers sx={{ bgcolor: "background.paper" }}>
        <Stack spacing={2}>
          <TextField
            autoFocus
            fullWidth
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Rechercher articles, stock, fournisseurs, employes..."
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchOutlined />
                </InputAdornment>
              ),
            }}
          />
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="body2" color="text.secondary">
              {enabled ? `${totalResults} resultat(s)` : "Saisir au moins 2 caracteres"}
            </Typography>
            <Chip size="small" label="Recherche backend permissionnee" />
          </Stack>
          {Object.entries(groups).map(([key, rows]) => (
            <GroupSection
              key={key}
              title={GROUP_LABELS[key] || key}
              rows={rows}
              onSelect={handleSelect}
            />
          ))}
          {enabled && !searchQuery.isLoading && totalResults === 0 ? (
            <Typography color="text.secondary">Aucun resultat.</Typography>
          ) : null}
        </Stack>
      </DialogContent>
    </Dialog>
  );
};

export default GlobalSearchPanel;
