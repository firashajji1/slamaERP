import React, { useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import { AddOutlined, EditOutlined, VisibilityOutlined } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import ERPDataTable from "components/ERPDataTable";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import {
  useDeleteEmployeMutation,
  useGetDepartementsQuery,
  useGetEmployesQuery,
} from "state/api";
import { EMPLOYEE_STATUS_OPTIONS, employeeStatusLabel, formatDate } from "../constants";

const RhEmployesPage = () => {
  const navigate = useNavigate();
  const [recherche, setRecherche] = useState("");
  const [statutEmploye, setStatutEmploye] = useState("");
  const [departementId, setDepartementId] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const queryArgs = useMemo(
    () => ({
      page: page + 1,
      limite: pageSize,
      recherche: recherche.trim(),
      statutEmploye: statutEmploye || undefined,
      departementId: departementId || undefined,
    }),
    [departementId, page, pageSize, recherche, statutEmploye]
  );

  const {
    data: employesData,
    isLoading,
    isFetching,
    isError,
    error,
  } = useGetEmployesQuery(queryArgs);
  const { data: departementsData } = useGetDepartementsQuery({
    page: 1,
    limite: 100,
    recherche: "",
  });
  const [supprimerEmploye, { isLoading: suppressionEnCours }] = useDeleteEmployeMutation();

  const employes = employesData?.items ?? [];
  const total = employesData?.total ?? 0;
  const departements = departementsData?.items ?? [];

  const resetPagination = () => setPage(0);

  const handleDesactivation = async (id) => {
    await supprimerEmploye(id).unwrap();
  };

  const columns = [
    {
      field: "identite",
      headerName: "Employe",
      flex: 1.2,
      minWidth: 210,
      valueGetter: (params) => [params.row.prenom, params.row.nom].filter(Boolean).join(" "),
    },
    { field: "matricule", headerName: "Matricule", minWidth: 130 },
    { field: "poste", headerName: "Poste", flex: 1, minWidth: 170 },
    {
      field: "departement",
      headerName: "Departement",
      flex: 1,
      minWidth: 170,
      valueGetter: (params) => params.row.departement?.nom || "-",
    },
    { field: "telephone", headerName: "Telephone", minWidth: 140, valueGetter: (params) => params.row.telephone || "-" },
    {
      field: "emailProfessionnel",
      headerName: "Email pro",
      flex: 1.1,
      minWidth: 220,
      valueGetter: (params) => params.row.emailProfessionnel || "-",
    },
    {
      field: "statutEmploye",
      headerName: "Statut",
      minWidth: 140,
      renderCell: ({ value }) => (
        <Chip size="small" label={employeeStatusLabel(value)} color="secondary" variant="outlined" />
      ),
    },
    {
      field: "dateEmbauche",
      headerName: "Date d'embauche",
      minWidth: 150,
      valueGetter: (params) => formatDate(params.row.dateEmbauche),
    },
    {
      field: "actions",
      headerName: "Actions",
      minWidth: 220,
      sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={1}>
          <Button size="small" startIcon={<VisibilityOutlined />} onClick={() => navigate(`/rh/employes/${row.id}`)}>
            Voir
          </Button>
          <Button size="small" startIcon={<EditOutlined />} onClick={() => navigate(`/rh/employes/${row.id}`)}>
            Modifier
          </Button>
          <Button size="small" color="error" disabled={!row.actif || suppressionEnCours} onClick={() => handleDesactivation(row.id)}>
            Desactiver
          </Button>
        </Stack>
      ),
    },
  ];

  return (
    <PageView
      title="Employes RH"
      subtitle="Referentiel employes, edition du dossier RH et suivi des statuts dans le frontend principal."
      actions={
        <Button variant="contained" color="secondary" startIcon={<AddOutlined />} onClick={() => navigate("/rh/employes/nouveau")}>
          Ajouter un employe
        </Button>
      }
    >
      <PageCard sx={{ mb: 3 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={2} alignItems={{ md: "center" }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="body2" color="text.secondary" mb={1}>
              Recherche globale
            </Typography>
            <input
              value={recherche}
              onChange={(event) => {
                setRecherche(event.target.value);
                resetPagination();
              }}
              placeholder="Nom, prenom, matricule, poste, departement..."
              style={{ width: "100%", padding: 12, borderRadius: 10, border: "1px solid #8884" }}
            />
          </Box>
          <FormControl sx={{ minWidth: 220 }}>
            <InputLabel>Statut</InputLabel>
            <Select
              value={statutEmploye}
              label="Statut"
              onChange={(event) => {
                setStatutEmploye(event.target.value);
                resetPagination();
              }}
            >
              <MenuItem value="">Tous</MenuItem>
              {EMPLOYEE_STATUS_OPTIONS.map((item) => (
                <MenuItem key={item.value} value={item.value}>{item.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl sx={{ minWidth: 240 }}>
            <InputLabel>Departement</InputLabel>
            <Select
              value={departementId}
              label="Departement"
              onChange={(event) => {
                setDepartementId(event.target.value);
                resetPagination();
              }}
            >
              <MenuItem value="">Tous</MenuItem>
              {departements.map((departement) => (
                <MenuItem key={departement.id} value={departement.id}>{departement.nom}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </PageCard>

      <ERPDataTable
        rows={employes}
        columns={columns}
        loading={isLoading}
        fetching={isFetching}
        error={isError ? error : null}
        errorMessage={`Impossible de charger les employes RH.${error?.status ? ` Code: ${error.status}` : ""}`}
        emptyMessage="Aucun employe ne correspond aux filtres actifs."
        total={total}
        rowCount={total}
        page={page}
        onPageChange={(nextPage) => setPage(nextPage)}
        pageSize={pageSize}
        onPageSizeChange={(nextSize) => {
          setPageSize(nextSize);
          setPage(0);
        }}
        getRowId={(row) => row.id}
        title="Liste employes RH"
        subtitle="Filtres RH, tri par colonnes, export et pagination serveur"
        exportConfig={{
          filename: "slamaerp-employes",
          title: "Liste des employes",
          columns: [
            { label: "Employe", value: (row) => [row.prenom, row.nom].filter(Boolean).join(" ") },
            { key: "matricule", label: "Matricule" },
            { key: "poste", label: "Poste" },
            { label: "Departement", value: (row) => row.departement?.nom || "-" },
            { label: "Telephone", value: (row) => row.telephone || "-" },
            { label: "Email pro", value: (row) => row.emailProfessionnel || "-" },
            { label: "Statut", value: (row) => employeeStatusLabel(row.statutEmploye) },
            { label: "Date embauche", value: (row) => formatDate(row.dateEmbauche) },
          ],
        }}
        renderMobileCard={(row) => (
          <PageCard>
            <Stack spacing={1}>
              <Box>
                <Typography fontWeight={700}>
                  {[row.prenom, row.nom].filter(Boolean).join(" ")}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {row.poste || "-"} | {row.departement?.nom || "Sans departement"}
                </Typography>
              </Box>
              <Chip size="small" label={employeeStatusLabel(row.statutEmploye)} />
              <Stack direction="row" spacing={1}>
                <Button size="small" onClick={() => navigate(`/rh/employes/${row.id}`)}>
                  Voir
                </Button>
                <Button size="small" onClick={() => navigate(`/rh/employes/${row.id}`)}>
                  Modifier
                </Button>
              </Stack>
            </Stack>
          </PageCard>
        )}
      />
    </PageView>
  );
};

export default RhEmployesPage;
