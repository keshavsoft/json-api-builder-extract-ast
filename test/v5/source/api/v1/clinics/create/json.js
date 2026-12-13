import resolveFile from "../dataStore/resolveFile.js";
import append from "../dataStore/append.js";

export default function createJson(input) {
  const dataFilePath = resolveFile(input);
  return async c => {
    const row = await c.req.json();
    const created = await append(dataFilePath, row);
    return c.json(created, 201);
  };
}
