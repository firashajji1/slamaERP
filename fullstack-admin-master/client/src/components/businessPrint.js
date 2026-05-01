const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const renderInfoGrid = (sections = []) =>
  sections
    .map(
      (section) => `
        <section class="info-card">
          <h3>${escapeHtml(section.title)}</h3>
          <div class="info-grid">
            ${(section.items ?? [])
              .map(
                (item) => `
                  <div class="info-item">
                    <span class="info-label">${escapeHtml(item.label)}</span>
                    <strong>${escapeHtml(item.value || "-")}</strong>
                  </div>
                `
              )
              .join("")}
          </div>
        </section>
      `
    )
    .join("");

const renderTable = (columns = [], rows = []) => {
  const head = columns.map((column) => `<th>${escapeHtml(column.label)}</th>`).join("");
  const body = rows
    .map(
      (row) => `
        <tr>
          ${columns
            .map((column) => {
              const value = column.render ? column.render(row) : row[column.key] ?? "-";
              return `<td>${escapeHtml(value)}</td>`;
            })
            .join("")}
        </tr>
      `
    )
    .join("");

  return `
    <table>
      <thead><tr>${head}</tr></thead>
      <tbody>
        ${body || `<tr><td colspan="${columns.length}">Aucune donnee disponible</td></tr>`}
      </tbody>
    </table>
  `;
};

const renderTotals = (items = []) => {
  if (!items.length) {
    return "";
  }

  return `
    <section class="totals-card">
      ${items
        .map(
          (item) => `
            <div class="total-row">
              <span>${escapeHtml(item.label)}</span>
              <strong>${escapeHtml(item.value)}</strong>
            </div>
          `
        )
        .join("")}
    </section>
  `;
};

export const openBusinessPrintDocument = ({
  title,
  filename,
  subtitle,
  documentNumber,
  date,
  companyName = "SlamaERP",
  sections = [],
  columns = [],
  rows = [],
  totals = [],
  notes = [],
  signatureLabel = "Signature / cachet",
}) => {
  const popup = window.open("", "_blank", "width=1280,height=900");
  if (!popup) {
    return;
  }

  popup.document.write(`
    <html>
      <head>
        <title>${escapeHtml(title)}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 28px; color: #162033; }
          .brand { text-transform: uppercase; letter-spacing: 0.12em; color: #6b7280; font-size: 11px; }
          .header { display: grid; grid-template-columns: 1.5fr 1fr; gap: 20px; margin-bottom: 22px; }
          .header-card, .info-card, .totals-card, .footer-card, .signature-card {
            border: 1px solid #d7dce5; border-radius: 16px; padding: 16px; background: #fff;
          }
          .header-card h1 { margin: 8px 0 6px; font-size: 28px; color: #111827; }
          .subtitle { color: #6b7280; }
          .meta-row { margin-top: 8px; font-size: 13px; }
          .sections { display: grid; gap: 16px; margin-bottom: 18px; }
          .info-card h3 { margin: 0 0 12px; font-size: 15px; }
          .info-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
          .info-label { display: block; color: #6b7280; font-size: 12px; margin-bottom: 4px; }
          table { width: 100%; border-collapse: collapse; margin: 18px 0; }
          th, td { border: 1px solid #d7dce5; padding: 10px; text-align: left; font-size: 12px; vertical-align: top; }
          th { background: #f6f7fb; }
          .totals-card { width: 360px; margin-left: auto; margin-bottom: 18px; }
          .total-row { display: flex; justify-content: space-between; gap: 16px; padding: 6px 0; }
          .footer-card { margin-top: 18px; }
          .signature-card { margin-top: 18px; min-height: 110px; }
          ul { margin: 0; padding-left: 18px; }
          @media print {
            body { padding: 10px; }
            .header { grid-template-columns: 1.4fr 1fr; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <section class="header-card">
            <div class="brand">${escapeHtml(companyName)}</div>
            <h1>${escapeHtml(title)}</h1>
            <div class="subtitle">${escapeHtml(subtitle || "Document exporte depuis SlamaERP")}</div>
          </section>
          <section class="header-card">
            <div class="meta-row"><strong>Numero:</strong> ${escapeHtml(documentNumber || filename || "-")}</div>
            <div class="meta-row"><strong>Date:</strong> ${escapeHtml(date || new Date().toLocaleString())}</div>
            <div class="meta-row"><strong>Export:</strong> ${escapeHtml(new Date().toLocaleString())}</div>
          </section>
        </div>

        <div class="sections">${renderInfoGrid(sections)}</div>
        ${renderTable(columns, rows)}
        ${renderTotals(totals)}

        <section class="signature-card">
          <strong>${escapeHtml(signatureLabel)}</strong>
        </section>

        <section class="footer-card">
          <strong>Notes</strong>
          ${
            notes.length
              ? `<ul>${notes.map((note) => `<li>${escapeHtml(note)}</li>`).join("")}</ul>`
              : "<p>Document genere depuis SlamaERP pour impression PDF navigateur.</p>"
          }
        </section>
      </body>
    </html>
  `);
  popup.document.close();
  popup.focus();
  popup.print();
};
