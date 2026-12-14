import resolveFile from "../dataStore/resolveFile.js";
import readAll from "../dataStore/readAll.js";

export default function showCount(input) {
  const dataFilePath = resolveFile(input);
  return async c => {
    const rows = await readAll(dataFilePath);
    return c.json({ count: rows.length });
  };
}
