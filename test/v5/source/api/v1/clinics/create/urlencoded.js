import resolveFile from "../dataStore/resolveFile.js";
import append from "../dataStore/append.js";

export default function createUrlEncoded(input) {
  const dataFilePath = resolveFile(input);
  return async c => {
    const row = await c.req.parseBody();
    const created = await append(dataFilePath, row);
    return c.json(created, 201);
  };
}
