import fs from "node:fs";
import path from "node:path";
import buildTree from "../v2/buildTree.js";
import extractTemplatesAndSnippets from "./extractTemplates.js";

/** Extracts populated tree.json, flat deduplicated templates, and snippets from sourceRoot. */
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

  const tree = buildTree(sourceRoot);
  extractTemplatesAndSnippets({ sourceRoot, outputRoot, tree });

  const treePath = path.join(outputRoot, "tree.json");
  fs.writeFileSync(treePath, JSON.stringify(tree, null, 2) + "\n", "utf8");

  return {
    outputRoot,
    treePath,
    tree,
  };
}

export default extractAst;
