import { appendRow, resolveDataFile } from "./dataStore.js";

/** Handles multipart/form-data or URL-encoded form submissions directly. */
export default function createFromForm(input) {
  const dataFilePath = resolveDataFile(input);
  return async c => {
    const row = await c.req.parseBody();
    const created = await appendRow(dataFilePath, row);
    return c.json(created, 201);
  };
}
