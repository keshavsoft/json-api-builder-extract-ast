import path from "node:path";
import parseFileToAst from "../v2/parseToAst.js";

const HTTP_METHODS = new Set(["get", "post", "put", "delete", "patch"]);

function findRouteCalls(ast) {
  const calls = [];
  for (const node of ast.body) {
    if (
      node.type === "ExportDefaultDeclaration" &&
      node.declaration?.body?.type === "BlockStatement"
    ) {
      for (const stmt of node.declaration.body.body) {
        const expr = stmt.expression;
        if (
          stmt.type === "ExpressionStatement" &&
          expr?.type === "CallExpression" &&
          expr.callee?.type === "MemberExpression" &&
          expr.callee.object?.name === "routes" &&
          HTTP_METHODS.has(expr.callee.property?.name)
        ) {
          const method = expr.callee.property.name;
          const routePath = expr.arguments?.[0]?.value ?? "/";
          const handlerName = expr.arguments?.[1]?.callee?.name ?? method;
          calls.push({ method, routePath, handlerName });
        }
      }
    }
  }
  return calls;
}

/** Extracts an OpenAPI 3.0.3 spec from end-points.js under api/v1/clinics/. */
export function extractOpenApi(sourceRoot) {
  const endPointsPath = path.join(sourceRoot, "api", "v1", "clinics", "end-points.js");
  const ast = parseFileToAst(endPointsPath);
  const calls = findRouteCalls(ast);
  const paths = {};

  for (const { method, routePath, handlerName } of calls) {
    const fullPath = routePath === "/" ? "/api/v1/clinics" : `/api/v1/clinics${routePath}`;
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

  return {
    openapi: "3.0.3",
    info: { title: "Clinics API", version: "1.0.0" },
    paths,
  };
}

export default extractOpenApi;
