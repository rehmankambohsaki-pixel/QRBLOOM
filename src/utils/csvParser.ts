/**
 * Dynamically loaded CSV row parser for the Bulk QR Code Generator.
 * Supports quoted fields, escaped quotes, header detection, and blank row filtering.
 */
export function parseCsvRow(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

export async function parseBulkCsvFile(
  file: File,
  maxItems: number
): Promise<string[]> {
  const text = await file.text();
  const rawLines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (rawLines.length === 0) return [];

  const normalized: string[] = [];
  rawLines.forEach((raw, idx) => {
    const cols = parseCsvRow(raw).filter((c) => c.length > 0);
    if (cols.length === 0) return;
    if (
      idx === 0 &&
      cols.length >= 2 &&
      /^(name|label|title)$/i.test(cols[0]) &&
      /^(url|value|link|data|text)$/i.test(cols[1])
    ) {
      return;
    }
    if (cols.length >= 2) {
      normalized.push(`${cols[0].replace(/,/g, ' ')}, ${cols[1]}`);
    } else {
      normalized.push(cols[0]);
    }
  });

  return normalized.slice(0, maxItems);
}
