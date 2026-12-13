import fs from "node:fs";
import path from "node:path";
import buildTree from "../v2/buildTree.js";
import extractTemplatesAndSnippets from "../v3/extractTemplates.js";
import extractOpenApi from "./extractOpenApi.js";

function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
}

/** Builds skeleton tree.json stopping at end-points.js (omitting handler implementation folders). */
function buildSkeletonTree(actualTree) {
  const skeleton = {};
  for (const [name, value] of Object.entries(actualTree)) {
    if (name === "app.js") {
      skeleton[name] = value;
    } else if (value && typeof value === "object") {
      if (Object.hasOwn(value, "end-points.js")) {
        skeleton[name] = { "end-points.js": value["end-points.js"] };
      } else {
        skeleton[name] = buildSkeletonTree(value);
      }
    } else if (name === "routes.js") {
      skeleton[name] = value;
    }
  }
  return skeleton;
}

/** Extracts actual.json, skeleton tree.json, openapi.json, flat templates, and snippets. */
export function extractAst({ sourceRoot, outputRoot }) {
  if (!sourceRoot || !outputRoot) {
    throw new Error("Both sourceRoot and outputRoot are required.");
  }

  const appFile = path.join(sourceRoot, "app.js");
  const apiDir = path.join(sourceRoot, "api");

  if (!fs.existsSync(appFile) || !fs.existsSync(apiDir)) {
    throw new Error(`Expected app.js and api/ inside sourceRoot: ${sourceRoot}`);
  }

  fs.rmSync(outputRoot, { recursive: true, force: true });
  fs.mkdirSync(outputRoot, { recursive: true });

  const actual = buildTree(sourceRoot);
  extractTemplatesAndSnippets({ sourceRoot, outputRoot, tree: actual });

  const tree = buildSkeletonTree(actual);
  const openapi = extractOpenApi(sourceRoot);

  const actualPath = path.join(outputRoot, "actual.json");
  const treePath = path.join(outputRoot, "tree.json");
  const openApiPath = path.join(outputRoot, "openapi.json");

  writeJson(actualPath, actual);
  writeJson(treePath, tree);
  writeJson(openApiPath, openapi);

  return {
    outputRoot,
    actualPath,
    treePath,
    openApiPath,
  };
}

export default extractAst;
