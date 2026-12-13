import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { parse } from "acorn";
import { generate } from "astring";

import extractAst from "../../src/v4/index.js";

const sourceRoot = path.resolve("test/v4/source");
const outputRoot = path.resolve("test/v4/output");

test("v4 extracts skeleton tree.json, actual.json, openapi.json, and flat templates for create & show", () => {
  const result = extractAst({ sourceRoot, outputRoot });

  const actual = JSON.parse(fs.readFileSync(result.actualPath, "utf8"));
  const tree = JSON.parse(fs.readFileSync(result.treePath, "utf8"));
  const openapi = JSON.parse(fs.readFileSync(result.openApiPath, "utf8"));

  // actual.json includes handlers
  assert.equal(actual.api.v1.clinics.handlers["list.js"], "handlersListJson");
  assert.equal(actual.api.v1.clinics.handlers["create.js"], "handlersCreateJson");
  assert.equal(actual.api.v1.clinics.handlers["dataStore.js"], "handlersDataStoreJson");

  // tree.json stops at end-points.js
  assert.equal(tree["app.js"], "appJson");
  assert.equal(tree.api["routes.js"], "routesJson");
  assert.equal(tree.api.v1["routes.js"], "routesJson");
  assert.equal(tree.api.v1.clinics["end-points.js"], "endPointsJson");
  assert.equal(tree.api.v1.clinics.handlers, undefined);

  // openapi.json has only GET (show) and POST (create)
  assert.equal(openapi.openapi, "3.0.3");
  assert.deepEqual(Object.keys(openapi.paths["/api/v1/clinics"]).sort(), ["get", "post"]);

  // templates/ is flat and regenerates valid ES module JS
  const templatesDir = path.join(outputRoot, "templates");
  for (const entry of fs.readdirSync(templatesDir, { withFileTypes: true })) {
    assert.equal(entry.isFile(), true);
    const ast = JSON.parse(fs.readFileSync(path.join(templatesDir, entry.name), "utf8"));
    assert.doesNotThrow(() => {
      parse(generate(ast), { ecmaVersion: "latest", sourceType: "module" });
    }, `${entry.name} must regenerate valid JS`);
  }
});
