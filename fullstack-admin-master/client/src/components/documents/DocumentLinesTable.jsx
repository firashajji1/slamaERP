import React from "react";
import { Table, TableBody, TableCell, TableHead, TableRow } from "@mui/material";

const DocumentLinesTable = ({ columns = [], rows = [] }) => (
  <Table size="small">
    <TableHead>
      <TableRow>
        {columns.map((column) => (
          <TableCell key={column.key || column.label}>{column.label}</TableCell>
        ))}
      </TableRow>
    </TableHead>
    <TableBody>
      {rows.map((row, index) => (
        <TableRow key={row.id || row.code || row.numero || index}>
          {columns.map((column) => (
            <TableCell key={column.key || column.label}>
              {column.render ? column.render(row) : row[column.key] ?? "-"}
            </TableCell>
          ))}
        </TableRow>
      ))}
    </TableBody>
  </Table>
);

export default DocumentLinesTable;
