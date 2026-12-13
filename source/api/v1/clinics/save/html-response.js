import { appendRow, resolveDataFile } from "../handlers/dataStore.js";

function escapeHtml(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export default function saveHtmlResponse(input) {
  const dataFilePath = resolveDataFile(input);
  return async c => {
    const row = await c.req.parseBody();
    const created = await appendRow(dataFilePath, row);

    return c.html(`<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Clinic Saved</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-light">
  <main class="container py-5">
    <div class="alert alert-success">
      <h1 class="h5 mb-2">Saved Clinic Record</h1>
      <p class="mb-1"><strong>ID:</strong> ${escapeHtml(created.id)}</p>
      <p class="mb-1"><strong>Patient Name:</strong> ${escapeHtml(created.patientName)}</p>
      <p class="mb-0"><strong>Mobile:</strong> ${escapeHtml(created.mobile)}</p>
    </div>
    <a class="btn btn-primary" href="/create/fromHtml/save-html-response/">Back to Form</a>
    <a class="btn btn-outline-secondary" href="/create/fromHtml/">Menu</a>
  </main>
</body>
</html>`, 201);
  };
}
