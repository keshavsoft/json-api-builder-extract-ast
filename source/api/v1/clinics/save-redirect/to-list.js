import { appendRow, resolveDataFile } from "../handlers/dataStore.js";

export default function redirectToList(input) {
  const dataFilePath = resolveDataFile(input);
  return async c => {
    const row = await c.req.parseBody();
    await appendRow(dataFilePath, row);
    return c.redirect("/api/v1/clinics", 303);
  };
}
