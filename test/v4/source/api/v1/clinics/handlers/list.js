import { readRows, resolveDataFile } from "./dataStore.js";

export default function list(input) {
  const dataFilePath = resolveDataFile(input);
  return async c => {
    const rows = await readRows(dataFilePath);
    return c.json(rows);
  };
}
