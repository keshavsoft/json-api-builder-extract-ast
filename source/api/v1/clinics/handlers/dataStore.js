import path from "node:path";
import { mkdir, readFile, writeFile } from "node:fs/promises";

/** Resolves the clinics data file path from the app input config. */
export function resolveDataFile(input) {
  return path.join(input.dataRoot, "clinics.json");
}

/** Reads all rows from the JSON file, returning an empty array if missing. */
export async function readRows(dataFilePath) {
  try {
    return JSON.parse(await readFile(dataFilePath, "utf8"));
  } catch (err) {
    if (err?.code === "ENOENT") return [];
    throw err;
  }
}

/** Ensures the parent directory exists and writes rows formatted as JSON. */
export async function writeRows(dataFilePath, rows) {
  await mkdir(path.dirname(dataFilePath), { recursive: true });
  await writeFile(dataFilePath, JSON.stringify(rows, null, 2) + "\n");
}

/** Assigns an id if missing, appends the row, persists it, and returns it. */
export async function appendRow(dataFilePath, row) {
  const rows = await readRows(dataFilePath);
  if (row["id"] == null) row["id"] = Date.now();
  rows.push(row);
  await writeRows(dataFilePath, rows);
  return row;
}
