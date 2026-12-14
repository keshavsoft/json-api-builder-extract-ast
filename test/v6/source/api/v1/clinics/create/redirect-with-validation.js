import resolveFile from "../dataStore/resolveFile.js";
import append from "../dataStore/append.js";
import { getSafeRefererPath } from "./refererPath.js";

export default function createRedirectWithValidation(input) {
  const dataFilePath = resolveFile(input);
  return async c => {
    const row = await c.req.parseBody();
    const backPath = getSafeRefererPath(c, "/create/fromHtml/redirect-with-validation/");

    if (!String(row.patientName ?? "").trim()) {
      return c.redirect(`${backPath}?error=patientName_required`, 303);
    }

    const created = await append(dataFilePath, row);
    return c.redirect(`${backPath}?saved=1&id=${encodeURIComponent(created.id)}`, 303);
  };
}
