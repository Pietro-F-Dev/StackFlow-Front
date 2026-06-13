export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let field = "";
  let row: string[] = [];
  let inQuotes = false;
  let i = 0;
  const BOM = String.fromCharCode(0xfeff);
  const src = text.startsWith(BOM) ? text.slice(1) : text;

  while (i < src.length) {
    const c = src[i];

    if (inQuotes) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i++;
        continue;
      }
      field += c;
      i++;
      continue;
    }

    if (c === '"') {
      inQuotes = true;
      i++;
      continue;
    }
    if (c === "," || c === ";" || c === "\t") {
      row.push(field);
      field = "";
      i++;
      continue;
    }
    if (c === "\r") {
      i++;
      continue;
    }
    if (c === "\n") {
      row.push(field);
      rows.push(row);
      field = "";
      row = [];
      i++;
      continue;
    }
    field += c;
    i++;
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell.trim().length > 0));
}

export function parseMoneyToCents(raw: string): number | null {
  const cleaned = raw.trim().replace(/[R$\s]/g, "");
  if (!cleaned) return null;
  const negative = cleaned.startsWith("-");
  const abs = cleaned.replace(/^-/, "");

  let cents: number;
  if (abs.includes(",")) {
    const num = Number(abs.replace(/\./g, "").replace(",", "."));
    if (!Number.isFinite(num)) return null;
    cents = Math.round(num * 100);
  } else if (abs.includes(".")) {
    const num = Number(abs);
    if (!Number.isFinite(num)) return null;
    cents = Math.round(num * 100);
  } else {
    const num = Number(abs);
    if (!Number.isInteger(num)) return null;
    cents = num;
  }

  return negative ? -cents : cents;
}

export function parseIntStrict(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  if (!Number.isInteger(num)) return null;
  return num;
}
