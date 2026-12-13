import fs from "node:fs";
import path from "node:path";
import parseFileToAst from "../v2/parseToAst.js";

const HTTP_METHODS = new Set(["get", "post", "put", "delete", "patch"]);

function toOpenApiPath(basePath, subPath) {
  const combined = subPath === "/" ? basePath : `${basePath}${subPath}`;
  return combined.replace(/:([a-zA-Z0-9_]+)/g, "{$1}");
}

function collectEndpointCalls(filePath, basePath, paths) {
  if (!fs.existsSync(filePath)) return;
  const ast = parseFileToAst(filePath);

  for (const node of ast.body) {
    if (
      node.type === "ExportDefaultDeclaration" &&
      node.declaration?.body?.type === "BlockStatement"
    ) {
      for (const stmt of node.declaration.body.body) {
        const expr = stmt.expression;
        if (
          stmt.type !== "ExpressionStatement" ||
          expr?.type !== "CallExpression" ||
          expr.callee?.type !== "MemberExpression" ||
          expr.callee.object?.name !== "routes"
        ) {
          continue;
        }

        const method = expr.callee.property?.name;
        if (!HTTP_METHODS.has(method)) continue;

        const subPath = expr.arguments?.[0]?.value ?? "/";
        const handlerName = expr.arguments?.[1]?.callee?.name ?? method;
        const fullPath = toOpenApiPath(basePath, subPath);

        if (!paths[fullPath]) paths[fullPath] = {};
        paths[fullPath][method] = {
          operationId: handlerName.replace(/Handler$/, ""),
          responses: {
            [method === "post" ? "201" : "200"]: {
              description: method === "post" ? "Created" : "OK",
            },
          },
        };
      }
    }
  }
}

/** Extracts an OpenAPI 3.0.3 spec across create/routes.js and show/routes.js. */
export function extractOpenApi(sourceRoot) {
  const clinicsDir = path.join(sourceRoot, "api", "v1", "clinics");
  const paths = {};

  collectEndpointCalls(
    path.join(clinicsDir, "create", "routes.js"),
    "/api/v1/clinics/create",
    paths,
  );
  collectEndpointCalls(
    path.join(clinicsDir, "show", "routes.js"),
    "/api/v1/clinics/show",
    paths,
  );

  return {
    openapi: "3.0.3",
    info: { title: "Clinics API", version: "1.0.0" },
    paths,
  };
}

export default extractOpenApi;
