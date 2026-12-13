import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";

/** Ensures the parent directory exists and writes all rows as formatted JSON. */
export default async function writeAll(dataFilePath, rows) {
  await mkdir(path.dirname(dataFilePath), { recursive: true });
  await writeFile(dataFilePath, JSON.stringify(rows, null, 2) + "\n");
}
