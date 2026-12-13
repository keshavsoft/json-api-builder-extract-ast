import { appendRow, resolveDataFile } from "../handlers/dataStore.js";

export default function redirectToFixedPage(input) {
  const dataFilePath = resolveDataFile(input);
  return async c => {
    const row = await c.req.parseBody();
    await appendRow(dataFilePath, row);
    return c.redirect("/create/fromHtml/redirect-to-fixed-page/?saved=1", 303);
  };
}
