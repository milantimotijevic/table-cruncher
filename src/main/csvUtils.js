function parseCsv(text) {
  // Minimal RFC4180-style parser (handles quotes, commas, newlines, and "" escapes)
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        const next = text[i + 1];
        if (next === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
      continue;
    }

    if (ch === ',') {
      row.push(field);
      field = '';
      continue;
    }

    if (ch === '\n' || ch === '\r') {
      // handle CRLF or standalone CR
      if (ch === '\r' && text[i + 1] === '\n') i++;

      row.push(field);
      field = '';
      rows.push(row);
      row = [];
      continue;
    }

    field += ch;
  }

  // flush last field/row
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  // Remove trailing empty row(s) that can occur from ending newline
  while (rows.length > 0 && rows[rows.length - 1].every((c) => c === '')) {
    rows.pop();
  }

  if (rows.length === 0) return [];

  const headers = rows[0].map((h, idx) => {
    const key = String(h ?? '').trim();
    return key.length ? key : `column_${idx + 1}`;
  });

  const records = [];
  for (let r = 1; r < rows.length; r++) {
    const values = rows[r];
    if (values.every((v) => (v ?? '') === '')) continue;

    const obj = {};
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = values[c] ?? '';
    }
    records.push(obj);
  }

  return records;
}

function buildResultCsv(data1, data2, data3) {
  const safeLength = (arr) => (Array.isArray(arr) ? arr.length : 0);

  const summaryRows = [
    ['dataset', 'rows'],
    ['data1', String(safeLength(data1))],
    ['data2', String(safeLength(data2))],
    ['data3', String(safeLength(data3))]
  ];

  const csvLines = summaryRows.map((row) =>
    row
      .map((value) => {
        const text = String(value ?? '');
        if (/[",\r\n]/.test(text)) {
          return `"${text.replace(/"/g, '""')}"`;
        }
        return text;
      })
      .join(',')
  );

  return csvLines.join('\r\n');
}

module.exports = {
  parseCsv,
  buildResultCsv
};

