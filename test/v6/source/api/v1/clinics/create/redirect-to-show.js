import resolveFile from "../dataStore/resolveFile.js";
import append from "../dataStore/append.js";

export default function createRedirectToShow(input) {
  const dataFilePath = resolveFile(input);
  return async c => {
    const row = await c.req.parseBody();
    await append(dataFilePath, row);
    return c.redirect("/show/", 303);
  };
}
