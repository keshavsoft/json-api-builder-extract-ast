import { appendRow, resolveDataFile } from "./dataStore.js";

export default function create(input) {
  const dataFilePath = resolveDataFile(input);
  return async c => {
    const row = await c.req.json();
    const created = await appendRow(dataFilePath, row);
    return c.json(created, 201);
  };
}
