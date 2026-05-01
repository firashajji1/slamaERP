const escapeCsv = (value) => {
  const text = String(value ?? "");
  if (/[",;\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
};

export const downloadCsv = ({ filename, columns, rows }) => {
  const headers = columns.map((column) => escapeCsv(column.label)).join(";");
  const lines = rows.map((row) =>
    columns
      .map((column) =>
        escapeCsv(column.value ? column.value(row) : row[column.key] ?? "")
      )
      .join(";")
  );

  const blob = new Blob([[headers, ...lines].join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export const openPrintDocument = ({
  title,
  subtitle,
  filename,
  columns,
  rows,
  meta = [],
}) => {
  const headCells = columns
    .map((column) => `<th>${escapeHtml(column.label)}</th>`)
    .join("");
  const bodyRows = rows
    .map(
      (row) => `<tr>${columns
        .map((column) =>
          `<td>${escapeHtml(column.value ? column.value(row) : row[column.key] ?? "")}</td>`
        )
        .join("")}</tr>`
    )
    .join("");
  const metaRows = meta
    .map(
      (item) =>
        `<div><strong>${escapeHtml(item.label)}:</strong> ${escapeHtml(item.value)}</div>`
    )
    .join("");

  const popup = window.open("", "_blank", "width=1200,height=900");
  if (!popup) {
    return;
  }

  popup.document.write(`
    <html>
      <head>
        <title>${escapeHtml(title)}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 32px; color: #1f2937; }
          .header { display:flex; justify-content:space-between; gap:24px; margin-bottom:24px; }
          .brand { font-size:12px; text-transform:uppercase; letter-spacing:0.08em; color:#6b7280; }
          h1 { margin:6px 0; font-size:28px; }
          .subtitle { color:#6b7280; margin-top:4px; }
          .meta { border:1px solid #d1d5db; border-radius:16px; padding:16px; min-width:280px; }
          table { width:100%; border-collapse:collapse; margin-top:24px; }
          th, td { border:1px solid #d1d5db; padding:10px; text-align:left; font-size:12px; }
          th { background:#f3f4f6; }
          .footer { margin-top:24px; color:#6b7280; font-size:12px; border-top:1px solid #d1d5db; padding-top:16px; }
          @media print { body { padding: 12px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand">SlamaERP</div>
            <h1>${escapeHtml(title)}</h1>
            <div class="subtitle">${escapeHtml(subtitle || "Document exporte depuis SlamaERP")}</div>
          </div>
          <div class="meta">
            <div><strong>Document:</strong> ${escapeHtml(filename || title)}</div>
            ${metaRows}
            <div><strong>Date:</strong> ${escapeHtml(new Date().toLocaleString())}</div>
          </div>
        </div>
        <table>
          <thead><tr>${headCells}</tr></thead>
          <tbody>${bodyRows || `<tr><td colspan="${columns.length}">Aucune donnee</td></tr>`}</tbody>
        </table>
        <div class="footer">
          Document genere depuis SlamaERP. Utiliser "Enregistrer au format PDF" depuis la fenetre d'impression.
        </div>
      </body>
    </html>
  `);
  popup.document.close();
  popup.focus();
  popup.print();
};
