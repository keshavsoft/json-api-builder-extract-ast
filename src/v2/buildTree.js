import fs from "node:fs";
import path from "node:path";

const BACKEND_ROOT_ENTRIES = new Set(["app.js", "api"]);

function walkDirectory(dirPath) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  const node = {};

  for (const entry of entries) {
    if (entry.name === "node_modules") continue;
    const fullPath = path.join(dirPath, entry.name);

    if (entry.isDirectory()) {
      node[entry.name] = walkDirectory(fullPath);
    } else if (entry.isFile()) {
      node[entry.name] = null;
    }
  }

  return node;
}

/** Builds a pure structural tree.json (folders as objects, files as null) from backend sourceRoot. */
export function buildTree(sourceRoot) {
  const entries = fs.readdirSync(sourceRoot, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  const tree = {};

  for (const entry of entries) {
    if (!BACKEND_ROOT_ENTRIES.has(entry.name)) continue;
    const fullPath = path.join(sourceRoot, entry.name);

    if (entry.isDirectory()) {
      tree[entry.name] = walkDirectory(fullPath);
    } else if (entry.isFile()) {
      tree[entry.name] = null;
    }
  }

  return tree;
}

export default buildTree;
