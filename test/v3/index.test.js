import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { parse } from "acorn";
import { generate } from "astring";

import extractAst from "../../src/v3/index.js";

const sourceRoot = path.resolve("source");
const outputRoot = path.resolve("test/v3/output");

test("v3 populates template keys in tree.json with flat deduplicated templates and snippets", () => {
  const result = extractAst({ sourceRoot, outputRoot });

  assert.equal(fs.existsSync(result.treePath), true, "tree.json must exist");
  const tree = JSON.parse(fs.readFileSync(result.treePath, "utf8"));

  assert.equal(tree["app.js"], "appJson");
  assert.equal(tree.api["routes.js"], "routesJson");
  assert.equal(tree.api.v1["routes.js"], "routesJson");
  assert.equal(tree.api.v1.clinics["end-points.js"], "endPointsJson");
  assert.equal(tree.api.v1.clinics.save["formdata.js"], "saveFormdataJson");
  assert.equal(tree.api.v1.clinics["save-redirect"]["to-show.js"], "saveRedirectToShowJson");

  // templates/ must be completely flat (no subdirectories)
  const templatesDir = path.join(outputRoot, "templates");
  const entries = fs.readdirSync(templatesDir, { withFileTypes: true });
  assert.equal(entries.every(e => e.isFile()), true, "templates/ must contain only files");

  for (const snippet of [
    "snippets/routes/import.json",
    "snippets/routes/mount.json",
    "snippets/endpoints/import.json",
    "snippets/endpoints/mount.json",
  ]) {
    assert.equal(fs.existsSync(path.join(outputRoot, snippet)), true, `${snippet} must exist`);
  }

  for (const entry of entries) {
    const ast = JSON.parse(fs.readFileSync(path.join(templatesDir, entry.name), "utf8"));
    assert.equal(ast.type, "Program", `${entry.name} must be a Program AST`);
    const code = generate(ast);
    assert.doesNotThrow(() => {
      parse(code, { ecmaVersion: "latest", sourceType: "module" });
    }, `${entry.name} must regenerate valid ES module code`);
  }
});
