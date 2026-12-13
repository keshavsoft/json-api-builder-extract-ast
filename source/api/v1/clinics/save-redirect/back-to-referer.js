import { appendRow, resolveDataFile } from "../handlers/dataStore.js";
import { getSafeRefererPath } from "./refererPath.js";

export default function redirectBackToReferer(input) {
  const dataFilePath = resolveDataFile(input);
  return async c => {
    const row = await c.req.parseBody();
    await appendRow(dataFilePath, row);
    const backPath = getSafeRefererPath(c, "/create/fromHtml/redirect-back-to-referer/");
    return c.redirect(`${backPath}?saved=1`, 303);
  };
}
