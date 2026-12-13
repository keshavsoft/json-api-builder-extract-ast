import fs from "node:fs";
import path from "node:path";
import parseFileToAst from "./parseToAst.js";
import buildTree from "./buildTree.js";
import {
  createRouteImportSnippet,
  createRouteMountSnippet,
  extractRouterSkeleton,
} from "./extractSkeleton.js";

function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
}

/** Extracts clean ESTree AST templates, router skeletons, snippets, and tree.json from backend source files. */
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

  const appAst = parseFileToAst(appFile);
  writeJson(path.join(outputRoot, "templates", "app.json"), appAst);

  const { tree, files } = buildTree(apiDir);
  writeJson(path.join(outputRoot, "tree.json"), tree);

  let routesSkeleton = null;
  let endPointsSkeleton = null;

  for (const file of files) {
    const ast = parseFileToAst(file.fullPath);
    const destAstPath = path.join(
      outputRoot,
      "templates",
      "files",
      `${file.relPosix.replace(/\.js$/, "")}.estree.json`,
    );
    writeJson(destAstPath, ast);

    if (!routesSkeleton && file.templateKey === "routesJson") {
      routesSkeleton = extractRouterSkeleton(ast, "app");
    }
    if (!endPointsSkeleton && file.templateKey === "endPointsJson") {
      endPointsSkeleton = extractRouterSkeleton(ast, "routes");
    }
  }

  if (routesSkeleton) {
    writeJson(path.join(outputRoot, "templates", "routes.estree.json"), routesSkeleton);
  }
  if (endPointsSkeleton) {
    writeJson(path.join(outputRoot, "templates", "end-points.estree.json"), endPointsSkeleton);
  }

  writeJson(path.join(outputRoot, "snippets", "routes", "import.json"), createRouteImportSnippet());
  writeJson(path.join(outputRoot, "snippets", "routes", "mount.json"), createRouteMountSnippet());

  return {
    outputRoot,
    extractedFiles: files.length + 1,
    treePath: path.join(outputRoot, "tree.json"),
  };
}

export default extractAst;
