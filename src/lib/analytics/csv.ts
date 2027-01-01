/**
 * Rows as a CSV file that Excel and Google Sheets open without questions: a byte order mark for the
 * accents, quotes where needed, and no cell that a spreadsheet would run as a formula. Names and
 * messages come from strangers, and "=HYPERLINK(…)" in a name must stay a name.
 */
export function toCsv(head: string[], rows: (string | number | null)[][]): string {
  const cell = (value: string | number | null) => {
    if (value === null) return "";
    if (typeof value === "number") return String(value);
    const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
    return /[",\n\r;]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
  };
  return `\uFEFF${[head, ...rows].map((row) => row.map(cell).join(",")).join("\r\n")}\r\n`;
}
