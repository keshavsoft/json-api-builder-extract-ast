import { appendRow, resolveDataFile } from "../handlers/dataStore.js";

export default function saveUrlEncoded(input) {
  const dataFilePath = resolveDataFile(input);
  return async c => {
    const row = await c.req.parseBody();
    const created = await appendRow(dataFilePath, row);
    return c.json(created, 201);
  };
}
