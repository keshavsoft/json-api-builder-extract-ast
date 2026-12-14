import { readFile } from "node:fs/promises";

/** Reads all clinic rows, returning an empty array if the file does not exist yet. */
export default async function readAll(dataFilePath) {
  try {
    return JSON.parse(await readFile(dataFilePath, "utf8"));
  } catch (err) {
    if (err?.code === "ENOENT") return [];
    throw err;
  }
}
