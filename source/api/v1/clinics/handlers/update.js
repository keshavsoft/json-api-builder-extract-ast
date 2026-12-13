import { readRows, resolveDataFile, writeRows } from "./dataStore.js";

export default function update(input) {
  const dataFilePath = resolveDataFile(input);
  return async c => {
    const rows = await readRows(dataFilePath);
    const index = rows.findIndex(item => String(item["id"]) === c.req.param("id"));
    if (index < 0) return c.json({
      error: "Not found"
    }, 404);
    rows[index] = {
      ...rows[index],
      ...await c.req.json(),
      ["id"]: rows[index]["id"]
    };
    await writeRows(dataFilePath, rows);
    return c.json(rows[index]);
  };
}
