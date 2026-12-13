import resolveFile from "../dataStore/resolveFile.js";
import append from "../dataStore/append.js";

export default function createRedirectToList(input) {
  const dataFilePath = resolveFile(input);
  return async c => {
    const row = await c.req.parseBody();
    await append(dataFilePath, row);
    return c.redirect("/api/v1/clinics/show", 303);
  };
}
