import React, { useMemo, useState } from "react";
import {
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import { useGetModulesMetiersQuery } from "state/api";

const ModulesMetiers = () => {
  const [recherche, setRecherche] = useState("");
  const queryArgs = useMemo(
    () => ({ page: 1, limite: 20, recherche: recherche.trim() }),
    [recherche]
  );
  const { data, isLoading, isFetching, isError, error } =
    useGetModulesMetiersQuery(queryArgs);
  const modulesMetiers = data?.items ?? [];

  return (
    <PageView
      title="Modules metiers"
      subtitle="Catalogue simple des modules ERP actives ou en construction."
      actions={
        <TextField
          label="Recherche"
          placeholder="Nom du module..."
          size="small"
          value={recherche}
          onChange={(event) => setRecherche(event.target.value)}
        />
      }
    >
      {isLoading ? (
        <CircularProgress />
      ) : isError ? (
        <Alert severity="error">
          Impossible de charger les modules metiers.
          {error?.status ? ` Code: ${error.status}` : ""}
        </Alert>
      ) : (
        <PageCard sx={{ overflow: "hidden", p: 0 }}>
          <Typography variant="body2" color="text.secondary" px={3} py={2}>
            {isFetching
              ? "Actualisation..."
              : `${data?.total ?? modulesMetiers.length} module(s)`}
          </Typography>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Nom</TableCell>
                <TableCell>Code</TableCell>
                <TableCell>Statut</TableCell>
                <TableCell>Roles lies</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {modulesMetiers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4}>Aucun module trouve.</TableCell>
                </TableRow>
              ) : (
                modulesMetiers.map((moduleMetier) => (
                  <TableRow key={moduleMetier.id} hover>
                    <TableCell>{moduleMetier.nom}</TableCell>
                      <TableCell>{moduleMetier.codeModule || moduleMetier.code || "-"}</TableCell>
                    <TableCell>{moduleMetier.statut || "-"}</TableCell>
                    <TableCell>
                      {moduleMetier.rolesModules?.length ?? 0}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </PageCard>
      )}
    </PageView>
  );
};

export default ModulesMetiers;
