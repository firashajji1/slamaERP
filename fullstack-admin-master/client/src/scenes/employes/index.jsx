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
import { useGetEmployesQuery } from "state/api";

const Employes = () => {
  const [recherche, setRecherche] = useState("");
  const queryArgs = useMemo(
    () => ({ page: 1, limite: 20, recherche: recherche.trim() }),
    [recherche]
  );
  const { data, isLoading, isFetching, isError, error } =
    useGetEmployesQuery(queryArgs);
  const employes = data?.items ?? [];
  const total = data?.total ?? 0;

  return (
    <PageView
      title="Employes"
      subtitle="Vue simple du referentiel RH deja disponible dans l'ERP."
      actions={
        <TextField
          label="Recherche"
          placeholder="Nom, prenom, matricule..."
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
          Impossible de charger les employes.
          {error?.status ? ` Code: ${error.status}` : ""}
        </Alert>
      ) : (
        <PageCard sx={{ overflow: "hidden", p: 0 }}>
          <Typography variant="body2" color="text.secondary" px={3} py={2}>
            {isFetching ? "Actualisation..." : `${total} employe(s)`}
          </Typography>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Matricule</TableCell>
                <TableCell>Nom</TableCell>
                <TableCell>Utilisateur</TableCell>
                <TableCell>Departement</TableCell>
                <TableCell>Statut</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {employes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>Aucun employe trouve.</TableCell>
                </TableRow>
              ) : (
                employes.map((employe) => (
                  <TableRow key={employe.id} hover>
                    <TableCell>{employe.matricule || "-"}</TableCell>
                    <TableCell>
                      {[employe.prenom, employe.nom].filter(Boolean).join(" ")}
                    </TableCell>
                    <TableCell>{employe.utilisateur?.email || "-"}</TableCell>
                    <TableCell>{employe.departement?.nom || "-"}</TableCell>
                    <TableCell>{employe.actif ? "Actif" : "Inactif"}</TableCell>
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

export default Employes;
