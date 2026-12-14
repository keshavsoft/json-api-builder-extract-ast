import resolveFile from "../dataStore/resolveFile.js";
import append from "../dataStore/append.js";
import { getSafeRefererPath } from "./refererPath.js";

export default function createRedirectBackWithId(input) {
  const dataFilePath = resolveFile(input);
  return async c => {
    const row = await c.req.parseBody();
    const created = await append(dataFilePath, row);
    const backPath = getSafeRefererPath(c, "/create/fromHtml/redirect-back-with-id/");
    return c.redirect(`${backPath}?saved=1&id=${encodeURIComponent(created.id)}`, 303);
  };
}
