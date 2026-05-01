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
  TextField,
  Typography,
} from "@mui/material";
import { AddOutlined, EditOutlined, VisibilityOutlined } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import ERPDataTable from "components/ERPDataTable";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import { useGetEmployesQuery, useGetRhAbsencesQuery } from "state/api";
import {
  ABSENCE_STATUS_OPTIONS,
  ABSENCE_TYPE_OPTIONS,
  absenceStatusLabel,
  absenceTypeLabel,
  formatDate,
} from "../constants";

const RhAbsencesPage = ({
  defaultTypeAbsence = "",
  title = "Absences RH",
  subtitle = "Gestion professionnelle des absences simples et des conges maladie, avec filtres et suivi de statut.",
}) => {
  const navigate = useNavigate();
  const [recherche, setRecherche] = useState("");
  const [employeId, setEmployeId] = useState("");
  const [statut, setStatut] = useState("");
  const [typeAbsence, setTypeAbsence] = useState(defaultTypeAbsence);
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const queryArgs = useMemo(
    () => ({
      page: page + 1,
      limite: pageSize,
      recherche: recherche.trim(),
      employeId: employeId || undefined,
      statut: statut || undefined,
      typeAbsence: typeAbsence || undefined,
      dateDebut: dateDebut || undefined,
      dateFin: dateFin || undefined,
    }),
    [dateDebut, dateFin, employeId, page, pageSize, recherche, statut, typeAbsence]
  );

  const {
    data: absencesData,
    isLoading,
    isFetching,
    isError,
    error,
  } = useGetRhAbsencesQuery(queryArgs);
  const { data: employesData } = useGetEmployesQuery({
    page: 1,
    limite: 100,
    recherche: "",
  });

  const absences = absencesData?.items ?? [];
  const total = absencesData?.total ?? 0;
  const employes = employesData?.items ?? [];

  const resetPagination = () => setPage(0);
  const statusColor = {
    EN_ATTENTE: "warning",
    VALIDEE: "success",
    REFUSEE: "error",
    ANNULEE: "default",
  };

  const columns = [
    {
      field: "employe",
      headerName: "Employe",
      flex: 1.1,
      minWidth: 220,
      valueGetter: (params) => [params.row.employe?.prenom, params.row.employe?.nom].filter(Boolean).join(" "),
    },
    {
      field: "matricule",
      headerName: "Matricule",
      minWidth: 130,
      valueGetter: (params) => params.row.employe?.matricule || "-",
    },
    {
      field: "typeAbsence",
      headerName: "Type",
      minWidth: 160,
      renderCell: ({ row }) => (
        <Chip
          size="small"
          color={row.estCongeMaladie ? "error" : "secondary"}
          label={row.estCongeMaladie ? "Conge maladie" : absenceTypeLabel(row.typeAbsence)}
        />
      ),
    },
    { field: "dateDebut", headerName: "Debut", minWidth: 130, valueGetter: (params) => formatDate(params.row.dateDebut) },
    { field: "dateFin", headerName: "Fin", minWidth: 130, valueGetter: (params) => formatDate(params.row.dateFin) },
    { field: "motif", headerName: "Motif", flex: 1, minWidth: 200 },
    {
      field: "statut",
      headerName: "Statut",
      minWidth: 140,
      renderCell: ({ value }) => (
        <Chip size="small" label={absenceStatusLabel(value)} color={statusColor[value] || "default"} variant="outlined" />
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      minWidth: 180,
      sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={1}>
          <Button size="small" startIcon={<VisibilityOutlined />} onClick={() => navigate(`/rh/absences/${row.id}`)}>
            Voir
          </Button>
          <Button size="small" startIcon={<EditOutlined />} onClick={() => navigate(`/rh/absences/${row.id}`)}>
            Modifier
          </Button>
        </Stack>
      ),
    },
  ];

  return (
    <PageView
      title={title}
      subtitle={subtitle}
      actions={
        <Button variant="contained" color="secondary" startIcon={<AddOutlined />} onClick={() => navigate("/rh/absences/nouvelle")}>
          Nouvelle absence
        </Button>
      }
    >
      <PageCard sx={{ mb: 3 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={2} alignItems={{ md: "center" }} flexWrap="wrap">
          <Box sx={{ flex: 1, minWidth: 220 }}>
            <TextField
              fullWidth
              label="Recherche globale"
              value={recherche}
              onChange={(event) => {
                setRecherche(event.target.value);
                resetPagination();
              }}
              placeholder="Employe, motif, commentaire..."
            />
          </Box>
          <FormControl sx={{ minWidth: 220 }}>
            <InputLabel>Employe</InputLabel>
            <Select
              value={employeId}
              label="Employe"
              onChange={(event) => {
                setEmployeId(event.target.value);
                resetPagination();
              }}
            >
              <MenuItem value="">Tous</MenuItem>
              {employes.map((employe) => (
                <MenuItem key={employe.id} value={employe.id}>
                  {[employe.prenom, employe.nom].filter(Boolean).join(" ")} - {employe.matricule}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl sx={{ minWidth: 180 }}>
            <InputLabel>Type</InputLabel>
            <Select
              value={typeAbsence}
              label="Type"
              onChange={(event) => {
                setTypeAbsence(event.target.value);
                resetPagination();
              }}
            >
              <MenuItem value="">Tous</MenuItem>
              {ABSENCE_TYPE_OPTIONS.map((item) => (
                <MenuItem key={item.value} value={item.value}>{item.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl sx={{ minWidth: 180 }}>
            <InputLabel>Statut</InputLabel>
            <Select
              value={statut}
              label="Statut"
              onChange={(event) => {
                setStatut(event.target.value);
                resetPagination();
              }}
            >
              <MenuItem value="">Tous</MenuItem>
              {ABSENCE_STATUS_OPTIONS.map((item) => (
                <MenuItem key={item.value} value={item.value}>{item.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            label="Debut >= "
            type="date"
            value={dateDebut}
            onChange={(event) => {
              setDateDebut(event.target.value);
              resetPagination();
            }}
            InputLabelProps={{ shrink: true }}
            sx={{ minWidth: 180 }}
          />
          <TextField
            label="Fin <= "
            type="date"
            value={dateFin}
            onChange={(event) => {
              setDateFin(event.target.value);
              resetPagination();
            }}
            InputLabelProps={{ shrink: true }}
            sx={{ minWidth: 180 }}
          />
        </Stack>
      </PageCard>

      <ERPDataTable
        rows={absences}
        columns={columns}
        loading={isLoading}
        fetching={isFetching}
        error={isError ? error : null}
        errorMessage={`Impossible de charger les absences RH.${error?.status ? ` Code: ${error.status}` : ""}`}
        emptyMessage="Aucune absence ne correspond aux filtres actifs."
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
        title="Liste des absences"
        subtitle="Filtres employe, type, statut et periode"
        exportConfig={{
          filename: "slamaerp-rh-absences",
          title: "Absences RH",
          columns: [
            { label: "Employe", value: (row) => [row.employe?.prenom, row.employe?.nom].filter(Boolean).join(" ") || "-" },
            { label: "Matricule", value: (row) => row.employe?.matricule || "-" },
            { label: "Type absence", value: (row) => row.estCongeMaladie ? "Conge maladie" : absenceTypeLabel(row.typeAbsence) },
            { label: "Date debut", value: (row) => formatDate(row.dateDebut) },
            { label: "Date fin", value: (row) => formatDate(row.dateFin) },
            { label: "Statut", value: (row) => absenceStatusLabel(row.statut) },
            { label: "Motif", value: (row) => row.motif || "-" },
          ],
          meta: [
            { label: "Employe", value: employeId || "Tous" },
            { label: "Type", value: typeAbsence || "Tous" },
            { label: "Statut", value: statut || "Tous" },
            { label: "Date debut", value: dateDebut || "Non filtre" },
            { label: "Date fin", value: dateFin || "Non filtre" },
          ],
        }}
        renderMobileCard={(row) => (
          <PageCard>
            <Stack spacing={1.25}>
              <Box>
                <Typography fontWeight={700}>
                  {[row.employe?.prenom, row.employe?.nom].filter(Boolean).join(" ")}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {row.employe?.matricule || "-"} | {row.estCongeMaladie ? "Conge maladie" : absenceTypeLabel(row.typeAbsence)}
                </Typography>
              </Box>
              <Chip size="small" label={absenceStatusLabel(row.statut)} color={statusColor[row.statut] || "default"} variant="outlined" />
              <Typography variant="body2" color="text.secondary">
                {formatDate(row.dateDebut)} au {formatDate(row.dateFin)}
              </Typography>
              <Typography variant="body2">{row.motif || "-"}</Typography>
              <Stack direction="row" spacing={1}>
                <Button size="small" onClick={() => navigate(`/rh/absences/${row.id}`)}>
                  Voir
                </Button>
                <Button size="small" onClick={() => navigate(`/rh/absences/${row.id}`)}>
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

export default RhAbsencesPage;
