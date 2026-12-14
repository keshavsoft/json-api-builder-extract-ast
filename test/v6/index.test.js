import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { parse } from "acorn";
import { generate } from "astring";

import extractAst from "../../src/v5/index.js";

const sourceRoot = path.resolve("test/v5/source");
const outputRoot = path.resolve("test/v5/output");

function collectEstreeFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectEstreeFiles(full));
    } else if (entry.isFile() && entry.name.endsWith(".json")) {
      results.push(full);
    }
  }
  return results;
}

test("v5 extracts symmetrical create/ and show/ endpoints, dataStore/, tree.json, actual.json, and openapi.json", () => {
  const result = extractAst({ sourceRoot, outputRoot });

  const actual = JSON.parse(fs.readFileSync(result.actualPath, "utf8"));
  const tree = JSON.parse(fs.readFileSync(result.treePath, "utf8"));
  const openapi = JSON.parse(fs.readFileSync(result.openApiPath, "utf8"));

  // actual.json reflects split dataStore, create, and show (and excludes public)
  assert.equal(actual.public, undefined);
  assert.equal(actual.api.v1.clinics.dataStore["append.js"], "dataStoreAppendJson");
  assert.equal(actual.api.v1.clinics.create["formdata.js"], "createFormdataJson");
  assert.equal(actual.api.v1.clinics.create["redirect-to-show.js"], "createRedirectToShowJson");
  assert.equal(actual.api.v1.clinics.show["all.js"], "showAllJson");
  assert.equal(actual.api.v1.clinics.show["count.js"], "showCountJson");

  // tree.json stops at end-points.js
  assert.equal(tree["app.js"], "appJson");
  assert.equal(tree.api["routes.js"], "routesJson");
  assert.equal(tree.api.v1["routes.js"], "routesJson");
  assert.equal(tree.api.v1.clinics["end-points.js"], "endPointsJson");
  assert.equal(tree.api.v1.clinics.dataStore, undefined);
  assert.equal(tree.api.v1.clinics.create, undefined);
  assert.equal(tree.api.v1.clinics.show, undefined);

  // templates/ is grouped by role
  const templateFolders = fs
    .readdirSync(path.join(outputRoot, "templates"), { withFileTypes: true })
    .filter(e => e.isDirectory())
    .map(e => e.name)
    .sort();
  assert.deepEqual(templateFolders, ["create", "dataStore", "endpoints", "routes", "show"]);

  // openapi.json covers /create/* and /show/*
  assert.ok(openapi.paths["/api/v1/clinics/create/json"].post);
  assert.ok(openapi.paths["/api/v1/clinics/create/formdata"].post);
  assert.ok(openapi.paths["/api/v1/clinics/create/redirect-to-show"].post);
  assert.ok(openapi.paths["/api/v1/clinics/show"].get);
  assert.ok(openapi.paths["/api/v1/clinics/show/count"].get);

  // Every extracted AST regenerates valid ES module JS
  const astFiles = collectEstreeFiles(path.join(outputRoot, "templates"));
  assert.ok(astFiles.length >= 20);
  for (const file of astFiles) {
    const ast = JSON.parse(fs.readFileSync(file, "utf8"));
    assert.equal(ast.type, "Program", `${file} must be a Program AST`);
    assert.doesNotThrow(() => {
      parse(generate(ast), { ecmaVersion: "latest", sourceType: "module" });
    }, `${file} must regenerate valid ES module JS`);
  }
});
