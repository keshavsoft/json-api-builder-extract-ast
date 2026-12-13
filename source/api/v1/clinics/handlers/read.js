import { readRows, resolveDataFile } from "./dataStore.js";

export default function read(input) {
  const dataFilePath = resolveDataFile(input);
  return async c => {
    const rows = await readRows(dataFilePath);
    const row = rows.find(item => String(item["id"]) === c.req.param("id"));
    return row ? c.json(row) : c.json({
      error: "Not found"
    }, 404);
  };
}
