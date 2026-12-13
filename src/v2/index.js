import fs from "node:fs";
import path from "node:path";
import buildTree from "./buildTree.js";
import extractTemplatesAndSnippets from "./extractTemplates.js";

/** Extracts pure structural tree.json, AST templates, and snippets from backend sourceRoot. */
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
  const treePath = path.join(outputRoot, "tree.json");
  fs.writeFileSync(treePath, JSON.stringify(tree, null, 2) + "\n", "utf8");

  const { fileCount } = extractTemplatesAndSnippets({ sourceRoot, outputRoot, tree });

  return {
    outputRoot,
    treePath,
    tree,
    fileCount,
  };
}

export const extractTree = extractAst;
export default extractAst;
