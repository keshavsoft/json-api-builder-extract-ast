import resolveFile from "../dataStore/resolveFile.js";
import append from "../dataStore/append.js";
import { getSafeRefererPath } from "./refererPath.js";

export default function createRedirectBackToReferer(input) {
  const dataFilePath = resolveFile(input);
  return async c => {
    const row = await c.req.parseBody();
    await append(dataFilePath, row);
    const backPath = getSafeRefererPath(c, "/create/fromHtml/redirect-back-to-referer/");
    return c.redirect(`${backPath}?saved=1`, 303);
  };
}
