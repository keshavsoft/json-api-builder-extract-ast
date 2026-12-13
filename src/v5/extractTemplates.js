import fs from "node:fs";
import path from "node:path";
import parseFileToAst from "../v2/parseToAst.js";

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
    skeleton.body = skeleton.body.filter(node => !isMountCall(node, targetVar));
  }

  return {
    skeleton,
    importSnippet: firstImport ? parameterizeImport(firstImport) : null,
    mountSnippet: firstMount ? parameterizeMount(firstMount, { parameterizeMethod }) : null,
  };
}

function toTemplateKey(roleFolder, fileName) {
  const base = fileName.replace(/\.js$/, "");
  const parts = [...roleFolder.split(/[-.]+/), ...base.split(/[-.]+/)].filter(Boolean);
  const camel = parts
    .map((part, idx) =>
      idx === 0
        ? part.charAt(0).toLowerCase() + part.slice(1)
        : part.charAt(0).toUpperCase() + part.slice(1),
    )
    .join("");
  return `${camel}Json`;
}

/** Extracts role-grouped templates (routes, endpoints, dataStore, handlers, save, save-redirect) and snippets. */
export function extractRoleTemplates({ sourceRoot, outputRoot, tree }) {
  const seenAstHashes = new Map();
  let extractedRoutes = false;
  let extractedEndPoints = false;

  function visit(node, segments = []) {
    for (const [name, value] of Object.entries(node)) {
      const nextSegments = [...segments, name];

      if (value !== null && typeof value === "object") {
        visit(value, nextSegments);
        continue;
      }

      if (!name.endsWith(".js")) continue;

      const fullPath = path.join(sourceRoot, ...nextSegments);
      const ast = parseFileToAst(fullPath);

      if (nextSegments.length === 1 && name === "app.js") {
        writeJson(path.join(outputRoot, "templates", "app.json"), ast);
        node[name] = "appJson";
        continue;
      }

      if (name === "routes.js" && nextSegments.length <= 3) {
        if (!extractedRoutes) {
          const { skeleton, importSnippet, mountSnippet } = extractSkeletonAndSnippets(ast, "app");
          writeJson(path.join(outputRoot, "templates", "routes", "routes.estree.json"), skeleton);
          if (importSnippet) {
            writeJson(path.join(outputRoot, "snippets", "routes", "import.json"), importSnippet);
          }
          if (mountSnippet) {
            writeJson(path.join(outputRoot, "snippets", "routes", "mount.json"), mountSnippet);
          }
          extractedRoutes = true;
        }
        node[name] = "routesJson";
        continue;
      }

      if (name === "end-points.js") {
        if (!extractedEndPoints) {
          const { skeleton, importSnippet, mountSnippet } = extractSkeletonAndSnippets(
            ast,
            "routes",
            { parameterizeMethod: true },
          );
          writeJson(
            path.join(outputRoot, "templates", "endpoints", "end-points.estree.json"),
            skeleton,
          );
          if (importSnippet) {
            writeJson(path.join(outputRoot, "snippets", "endpoints", "import.json"), importSnippet);
          }
          if (mountSnippet) {
            writeJson(path.join(outputRoot, "snippets", "endpoints", "mount.json"), mountSnippet);
          }
          extractedEndPoints = true;
        }
        node[name] = "endPointsJson";
        continue;
      }

      // Group by immediate parent role folder: dataStore, handlers, save, save-redirect
      const roleFolder = segments[segments.length - 1] ?? "misc";
      const astHash = JSON.stringify(ast);
      if (seenAstHashes.has(astHash)) {
        node[name] = seenAstHashes.get(astHash);
        continue;
      }

      const templateKey = toTemplateKey(roleFolder, name);
      const estreeFileName = `${name.replace(/\.js$/, "")}.estree.json`;
      seenAstHashes.set(astHash, templateKey);
      node[name] = templateKey;

      writeJson(path.join(outputRoot, "templates", roleFolder, estreeFileName), ast);
    }
  }

  visit(tree);
}

export default extractRoleTemplates;
