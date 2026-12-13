function isLocalRouteImport(node) {
  return (
    node.type === "ImportDeclaration" &&
    typeof node.source?.value === "string" &&
    node.source.value.startsWith(".")
  );
}

function isMountStatement(node, appVarName) {
  const callee = node.expression?.callee;
  return (
    node.type === "ExpressionStatement" &&
    node.expression?.type === "CallExpression" &&
    callee?.type === "MemberExpression" &&
    callee.object?.name === appVarName &&
    ["route", "get", "post", "put", "delete", "patch"].includes(callee.property?.name)
  );
}

/** Extracts a clean router skeleton AST by removing local child imports and route mounts. */
export function extractRouterSkeleton(ast, appVarName = "app") {
  const cloned = JSON.parse(JSON.stringify(ast));

  cloned.body = cloned.body.filter(node => !isLocalRouteImport(node));

  for (const node of cloned.body) {
    const isExportedFn =
      node.type === "ExportDefaultDeclaration" &&
      (node.declaration?.type === "FunctionDeclaration" ||
        node.declaration?.type === "ArrowFunctionExpression") &&
      node.declaration.body?.type === "BlockStatement";

    if (isExportedFn) {
      node.declaration.body.body = node.declaration.body.body.filter(
        stmt => !isMountStatement(stmt, appVarName),
      );
    }
  }

  cloned.body = cloned.body.filter(node => !isMountStatement(node, appVarName));
  return cloned;
}

/** Builds the standard route import AST snippet matching json-api-builder-input. */
export function createRouteImportSnippet() {
  return {
    type: "ImportDeclaration",
    specifiers: [
      {
        type: "ImportDefaultSpecifier",
        local: { type: "Identifier", name: "__LOCAL_NAME__" },
      },
    ],
    source: {
      type: "Literal",
      value: "__IMPORT_PATH__",
      raw: "\"__IMPORT_PATH__\"",
    },
  };
}

/** Builds the standard route mount AST snippet forwarding `input`. */
export function createRouteMountSnippet() {
  return {
    type: "ExpressionStatement",
    expression: {
      type: "CallExpression",
      callee: {
        type: "MemberExpression",
        computed: false,
        object: { type: "Identifier", name: "app" },
        property: { type: "Identifier", name: "route" },
      },
      arguments: [
        { type: "Literal", value: "__ROUTE_PATH__", raw: "\"__ROUTE_PATH__\"" },
        {
          type: "CallExpression",
          callee: { type: "Identifier", name: "__LOCAL_NAME__" },
          arguments: [{ type: "Identifier", name: "input" }],
          optional: false,
        },
      ],
      optional: false,
    },
  };
}
