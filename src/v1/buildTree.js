import fs from "node:fs";
import path from "node:path";

function toCamelKey(relPath) {
  const withoutExt = relPath.replace(/\.js$/, "");
  const parts = withoutExt.split(/[\\/.-]+/).filter(Boolean);
  const camel = parts
    .map((part, idx) =>
      idx === 0 ? part.toLowerCase() : part.charAt(0).toUpperCase() + part.slice(1),
    )
    .join("");
  return `${camel}Json`;
}

function getTemplateKey(fileName, relPosix) {
  if (fileName === "routes.js" && relPosix.split("/").length <= 3) {
    return "routesJson";
  }
  if (fileName === "end-points.js") {
    return "endPointsJson";
  }
  return toCamelKey(relPosix);
}

/** Recursively walks `apiDir` and builds `tree.json` plus a flat list of backend JS files. */
export function buildTree(apiDir) {
  const files = [];

  function walk(currentDir, relParts) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
    const node = {};

    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "node_modules") continue;
        node[entry.name] = walk(fullPath, [...relParts, entry.name]);
      } else if (entry.isFile() && entry.name.endsWith(".js")) {
        const relPosix = [...relParts, entry.name].join("/");
        const templateKey = getTemplateKey(entry.name, relPosix);
        node[entry.name] = templateKey;
        files.push({
          fileName: entry.name,
          fullPath,
          relPosix,
          templateKey,
        });
      }
    }

    return node;
  }

  return {
    tree: { api: walk(apiDir, ["api"]) },
    files,
  };
}

export default buildTree;
