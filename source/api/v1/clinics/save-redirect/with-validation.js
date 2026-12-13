import { appendRow, resolveDataFile } from "../handlers/dataStore.js";
import { getSafeRefererPath } from "./refererPath.js";

export default function redirectWithValidation(input) {
  const dataFilePath = resolveDataFile(input);
  return async c => {
    const row = await c.req.parseBody();
    const backPath = getSafeRefererPath(c, "/create/fromHtml/redirect-with-validation/");

    if (!String(row.patientName ?? "").trim()) {
      return c.redirect(`${backPath}?error=patientName_required`, 303);
    }

    const created = await appendRow(dataFilePath, row);
    return c.redirect(`${backPath}?saved=1&id=${encodeURIComponent(created.id)}`, 303);
  };
}
