import resolveFile from "../dataStore/resolveFile.js";
import append from "../dataStore/append.js";

function escapeHtml(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export default function createHtmlResponse(input) {
  const dataFilePath = resolveFile(input);
  return async c => {
    const row = await c.req.parseBody();
    const created = await append(dataFilePath, row);

    return c.html(`<!doctype html>
<html lang="en">
<head><meta charset="UTF-8"><title>Clinic Saved</title></head>
<body>
  <h1>Saved Clinic Record</h1>
  <p>ID: ${escapeHtml(created.id)}</p>
  <p>Patient Name: ${escapeHtml(created.patientName)}</p>
  <p>Mobile: ${escapeHtml(created.mobile)}</p>
  <a href="/create/fromHtml/save-html-response/">Back</a>
</body>
</html>`, 201);
  };
}
