import { readRows, resolveDataFile, writeRows } from "./dataStore.js";

export default function remove(input) {
  const dataFilePath = resolveDataFile(input);
  return async c => {
    const rows = await readRows(dataFilePath);
    const next = rows.filter(item => String(item["id"]) !== c.req.param("id"));
    if (next.length === rows.length) return c.json({
      error: "Not found"
    }, 404);
    await writeRows(dataFilePath, next);
    return c.json({
      deleted: true
    });
  };
}
