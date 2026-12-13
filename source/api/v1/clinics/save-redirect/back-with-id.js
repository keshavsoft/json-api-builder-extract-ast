import { appendRow, resolveDataFile } from "../handlers/dataStore.js";
import { getSafeRefererPath } from "./refererPath.js";

export default function redirectBackWithId(input) {
  const dataFilePath = resolveDataFile(input);
  return async c => {
    const row = await c.req.parseBody();
    const created = await appendRow(dataFilePath, row);
    const backPath = getSafeRefererPath(c, "/create/fromHtml/redirect-back-with-id/");
    return c.redirect(`${backPath}?saved=1&id=${encodeURIComponent(created.id)}`, 303);
  };
}
