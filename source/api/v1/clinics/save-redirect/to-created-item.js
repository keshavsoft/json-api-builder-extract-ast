import { appendRow, resolveDataFile } from "../handlers/dataStore.js";

export default function redirectToCreatedItem(input) {
  const dataFilePath = resolveDataFile(input);
  return async c => {
    const row = await c.req.parseBody();
    const created = await appendRow(dataFilePath, row);
    return c.redirect(`/api/v1/clinics/${encodeURIComponent(created.id)}`, 303);
  };
}
