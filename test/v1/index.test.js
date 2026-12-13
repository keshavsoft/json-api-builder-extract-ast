import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { parse } from "acorn";
import { generate } from "astring";

import extractAst from "../../src/index.js";

const sourceRoot = path.resolve("source");
const outputRoot = path.resolve("test/v1/output");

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

test("v1 extracts backend AST templates, tree.json, and round-trips cleanly via astring", () => {
  const result = extractAst({ sourceRoot, outputRoot });

  assert.equal(fs.existsSync(result.treePath), true, "tree.json must exist");
  assert.equal(
    fs.existsSync(path.join(outputRoot, "templates", "app.json")),
    true,
    "templates/app.json must exist",
  );
  assert.equal(
    fs.existsSync(path.join(outputRoot, "templates", "routes.estree.json")),
    true,
    "templates/routes.estree.json must exist",
  );
  assert.equal(
    fs.existsSync(path.join(outputRoot, "templates", "end-points.estree.json")),
    true,
    "templates/end-points.estree.json must exist",
  );
  assert.equal(
    fs.existsSync(path.join(outputRoot, "snippets", "routes", "import.json")),
    true,
    "snippets/routes/import.json must exist",
  );
  assert.equal(
    fs.existsSync(path.join(outputRoot, "snippets", "routes", "mount.json")),
    true,
    "snippets/routes/mount.json must exist",
  );

  const tree = JSON.parse(fs.readFileSync(result.treePath, "utf8"));
  assert.equal(tree.api["routes.js"], "routesJson");
  assert.equal(tree.api.v1["routes.js"], "routesJson");
  assert.equal(tree.api.v1.clinics["end-points.js"], "endPointsJson");
  assert.ok(tree.api.v1.clinics.save["formdata.js"]);
  assert.ok(tree.api.v1.clinics["save-redirect"]["to-show.js"]);

  // Verify every extracted template Program AST regenerates valid ES module JS
  const templateFiles = collectEstreeFiles(path.join(outputRoot, "templates"));
  assert.ok(templateFiles.length >= 25, "all backend AST files should be extracted");

  for (const file of templateFiles) {
    const ast = JSON.parse(fs.readFileSync(file, "utf8"));
    assert.equal(ast.type, "Program", `${file} must be a Program AST`);
    const regenerated = generate(ast);
    assert.doesNotThrow(() => {
      parse(regenerated, { ecmaVersion: "latest", sourceType: "module" });
    }, `Regenerated JS from ${file} must parse cleanly`);
  }
});
