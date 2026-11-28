import { customerList } from "./dashboard.js";

// The columns the dashboard's customer list shows, in display order.
export const COLUMNS = ["id", "name", "contact", "email", "city", "since"];

// Characters that make a spreadsheet treat a cell as a formula.
const FORMULA_START = /^[=+\-@]/;

// One CSV cell: guard against formulas, then quote if the value needs it.
export function csvCell(value) {
  let s = value == null ? "" : String(value);
  if (FORMULA_START.test(s)) s = "'" + s;
  if (/[",\r\n]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
  return s;
}

// Rows of objects -> CSV text (header first, CRLF line endings).
export function toCsv(rows, columns = COLUMNS) {
  const lines = [columns.map(csvCell).join(",")];
  for (const row of rows) lines.push(columns.map((col) => csvCell(row[col])).join(","));
  return lines.join("\r\n") + "\r\n";
}

// The customer list as a CSV download. Rows come from the dashboard's own
// customerList(), so non-admins get its 403 "forbidden" error and only the
// columns the dashboard shows can reach the file (never payment notes).
export function customersCsv(user) {
  return toCsv(customerList(user));
}
