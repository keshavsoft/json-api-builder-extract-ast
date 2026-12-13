import { appendRow, resolveDataFile } from "../handlers/dataStore.js";

export default function saveNoContent(input) {
  const dataFilePath = resolveDataFile(input);
  return async c => {
    const row = await c.req.parseBody();
    await appendRow(dataFilePath, row);
    return c.body(null, 204);
  };
}
