import { appendRow, resolveDataFile } from "../handlers/dataStore.js";

export default function saveNative(input) {
  const dataFilePath = resolveDataFile(input);
  return async c => {
    const row = await c.req.parseBody();
    await appendRow(dataFilePath, row);
    return c.redirect("/create/fromHtml/save-native/?saved=1", 303);
  };
}
