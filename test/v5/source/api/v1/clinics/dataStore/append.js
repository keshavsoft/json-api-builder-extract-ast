import readAll from "./readAll.js";
import writeAll from "./writeAll.js";

/** Assigns an id if missing, appends the row, persists, and returns it. */
export default async function append(dataFilePath, row) {
  const rows = await readAll(dataFilePath);
  if (row.id == null) row.id = Date.now();
  rows.push(row);
  await writeAll(dataFilePath, rows);
  return row;
}
