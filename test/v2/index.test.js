import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { parse } from "acorn";
import { generate } from "astring";

import extractAst from "../../src/v2/index.js";

const sourceRoot = path.resolve("source");
const outputRoot = path.resolve("test/v2/output");

function collectJsonFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectJsonFiles(full));
    } else if (entry.isFile() && entry.name.endsWith(".json")) {
      results.push(full);
    }
  }
  return results;
}

test("v2 generates pure structural tree.json, templates, snippets, and valid round-trip JS", () => {
  const result = extractAst({ sourceRoot, outputRoot });

  assert.equal(fs.existsSync(result.treePath), true, "tree.json must exist");
  const tree = JSON.parse(fs.readFileSync(result.treePath, "utf8"));

  assert.equal(tree["app.js"], null);
  assert.equal(tree.api["routes.js"], null);
  assert.equal(tree.api.v1["routes.js"], null);
  assert.equal(tree.api.v1.clinics["end-points.js"], null);
  assert.equal(tree.api.v1.clinics.save["formdata.js"], null);
  assert.equal(tree.api.v1.clinics["save-redirect"]["to-show.js"], null);
  assert.equal(tree.public, undefined);

  for (const expected of [
    "templates/app.json",
    "templates/routes.estree.json",
    "templates/end-points.estree.json",
    "templates/files/api/v1/clinics/save/formdata.estree.json",
    "templates/files/api/v1/clinics/save-redirect/to-show.estree.json",
    "snippets/routes/import.json",
    "snippets/routes/mount.json",
    "snippets/endpoints/import.json",
    "snippets/endpoints/mount.json",
  ]) {
    assert.equal(fs.existsSync(path.join(outputRoot, expected)), true, `${expected} must exist`);
  }

  const routesMount = JSON.parse(
    fs.readFileSync(path.join(outputRoot, "snippets/routes/mount.json"), "utf8"),
  );
  assert.equal(routesMount.expression.arguments[0].value, "__ROUTE_PATH__");
  assert.equal(routesMount.expression.arguments[1].callee.name, "__LOCAL_NAME__");

  const endpointsMount = JSON.parse(
    fs.readFileSync(path.join(outputRoot, "snippets/endpoints/mount.json"), "utf8"),
  );
  assert.equal(endpointsMount.expression.callee.object.name, "routes");
  assert.equal(endpointsMount.expression.callee.property.name, "__METHOD__");

  const templateFiles = collectJsonFiles(path.join(outputRoot, "templates"));
  assert.ok(templateFiles.length >= 25);

  for (const file of templateFiles) {
    const ast = JSON.parse(fs.readFileSync(file, "utf8"));
    assert.equal(ast.type, "Program", `${file} must be a Program AST`);
    const code = generate(ast);
    assert.doesNotThrow(() => {
      parse(code, { ecmaVersion: "latest", sourceType: "module" });
    }, `${file} must regenerate valid ES module code`);
  }
});
