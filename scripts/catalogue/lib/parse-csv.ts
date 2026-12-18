export interface CsvRow {
  /** Line in the file, as a spreadsheet shows it when no cell holds a line break. */
  row: number;
  cells: Record<string, string>;
}

/** Comma-separated values with quoted cells (RFC 4180), as Excel and Google Sheets save them. */
export function parseCsv(text: string): { columns: string[]; rows: CsvRow[] } {
  const table: string[][] = [[]];
  let cell = "";
  let quoted = false;
  const source = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (source[index + 1] === '"') { cell += '"'; index += 1; }
      else quoted = false;
    } else if (char === '"' && cell === "") quoted = true;
    else if (char === "," || char === "\n") {
      table[table.length - 1].push(cell.trim());
      cell = "";
      if (char === "\n") table.push([]);
    } else cell += char;
  }
  if (quoted) throw new Error("A quoted cell is never closed. Save the file as CSV again from the spreadsheet.");
  table[table.length - 1].push(cell.trim());

  const [columns, ...body] = table;
  const rows = body
    .map((values, index) => ({ row: index + 2, extra: values.length > columns.length, cells: Object.fromEntries(columns.map((column, at) => [column, values[at] ?? ""])) }))
    .filter(({ cells }) => Object.values(cells).some(Boolean));
  const broken = rows.find(({ extra }) => extra);
  if (broken) throw new Error(`Row ${broken.row} has more cells than the header. A text with a comma needs quotes around it.`);
  return { columns, rows };
}
