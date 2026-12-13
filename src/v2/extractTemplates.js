import fs from "node:fs";
import path from "node:path";
import parseFileToAst from "./parseToAst.js";

const MOUNT_METHODS = new Set(["route", "get", "post", "put", "delete", "patch"]);

function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
}

function isLocalImport(node) {
  return (
    node.type === "ImportDeclaration" &&
    typeof node.source?.value === "string" &&
    node.source.value.startsWith(".")
  );
}

function isMountCall(node, targetVar) {
  const callee = node.expression?.callee;
  return (
    node.type === "ExpressionStatement" &&
    node.expression?.type === "CallExpression" &&
    callee?.type === "MemberExpression" &&
    callee.object?.name === targetVar &&
    MOUNT_METHODS.has(callee.property?.name)
  );
}

function getExportedBlockStatements(ast) {
  for (const node of ast.body) {
    if (
      node.type === "ExportDefaultDeclaration" &&
      (node.declaration?.type === "FunctionDeclaration" ||
        node.declaration?.type === "ArrowFunctionExpression") &&
      node.declaration.body?.type === "BlockStatement"
    ) {
      return node.declaration.body.body;
    }
  }
  return null;
}

function extractSkeletonAndSnippets(ast, targetVar, { parameterizeMethod = false } = {}) {
  const skeleton = JSON.parse(JSON.stringify(ast));
  const firstImport = skeleton.body.find(isLocalImport);
  skeleton.body = skeleton.body.filter(node => !isLocalImport(node));

  let firstMount = null;
  const fnBody = getExportedBlockStatements(skeleton);

  if (fnBody) {
    firstMount = fnBody.find(stmt => isMountCall(stmt, targetVar)) ?? null;
    const filtered = fnBody.filter(stmt => !isMountCall(stmt, targetVar));
    fnBody.splice(0, fnBody.length, ...filtered);
  } else {
    firstMount = skeleton.body.find(stmt => isMountCall(stmt, targetVar)) ?? null;
    skeleton.body = skeleton.body.filter(stmt => !isMountCall(stmt, targetVar));
  }

  const importSnippet = firstImport
    ? parameterizeImport(firstImport)
    : null;
  const mountSnippet = firstMount
    ? parameterizeMount(firstMount, { parameterizeMethod })
    : null;

  return { skeleton, importSnippet, mountSnippet };
}

function parameterizeImport(importNode) {
  const snippet = JSON.parse(JSON.stringify(importNode));
  if (snippet.specifiers?.[0]?.local) {
    snippet.specifiers[0].local.name = "__LOCAL_NAME__";
  }
  snippet.source.value = "__IMPORT_PATH__";
  snippet.source.raw = "\"__IMPORT_PATH__\"";
  return snippet;
}

function parameterizeMount(mountNode, { parameterizeMethod = false } = {}) {
  const snippet = JSON.parse(JSON.stringify(mountNode));
  if (parameterizeMethod && snippet.expression?.callee?.property) {
    snippet.expression.callee.property.name = "__METHOD__";
  }
  const args = snippet.expression?.arguments;
  if (args?.[0]?.type === "Literal") {
    args[0].value = "__ROUTE_PATH__";
    args[0].raw = "\"__ROUTE_PATH__\"";
  }
  if (args?.[1]?.type === "CallExpression" && args[1].callee?.type === "Identifier") {
    args[1].callee.name = "__LOCAL_NAME__";
  }
  return snippet;
}

function collectTreeFiles(tree, segments = []) {
  const files = [];
  for (const [name, value] of Object.entries(tree)) {
    const nextSegments = [...segments, name];
    if (value === null) {
      files.push({ name, segments: nextSegments });
    } else if (typeof value === "object") {
      files.push(...collectTreeFiles(value, nextSegments));
    }
  }
  return files;
}

/** Extracts templates and snippets from backend files identified by tree.json. */
export function extractTemplatesAndSnippets({ sourceRoot, outputRoot, tree }) {
  const files = collectTreeFiles(tree);
  let extractedRoutes = false;
  let extractedEndPoints = false;

  for (const { name, segments } of files) {
    if (!name.endsWith(".js")) continue;

    const fullPath = path.join(sourceRoot, ...segments);
    const ast = parseFileToAst(fullPath);

    if (segments.length === 1 && name === "app.js") {
      writeJson(path.join(outputRoot, "templates", "app.json"), ast);
      continue;
    }

    // Write every implementation / subrouter file AST mirroring its path in tree.json
    const relNoExt = segments.join("/").replace(/\.js$/, "");
    writeJson(path.join(outputRoot, "templates", "files", `${relNoExt}.estree.json`), ast);

    if (!extractedRoutes && name === "routes.js") {
      const { skeleton, importSnippet, mountSnippet } = extractSkeletonAndSnippets(ast, "app");
      writeJson(path.join(outputRoot, "templates", "routes.estree.json"), skeleton);
      if (importSnippet) {
        writeJson(path.join(outputRoot, "snippets", "routes", "import.json"), importSnippet);
      }
      if (mountSnippet) {
        writeJson(path.join(outputRoot, "snippets", "routes", "mount.json"), mountSnippet);
      }
      extractedRoutes = true;
    }

    if (!extractedEndPoints && name === "end-points.js") {
      const { skeleton, importSnippet, mountSnippet } = extractSkeletonAndSnippets(ast, "routes", {
        parameterizeMethod: true,
      });
      writeJson(path.join(outputRoot, "templates", "end-points.estree.json"), skeleton);
      if (importSnippet) {
        writeJson(path.join(outputRoot, "snippets", "endpoints", "import.json"), importSnippet);
      }
      if (mountSnippet) {
        writeJson(path.join(outputRoot, "snippets", "endpoints", "mount.json"), mountSnippet);
      }
      extractedEndPoints = true;
    }
  }

  return { fileCount: files.length };
}

export default extractTemplatesAndSnippets;
