import fs from "node:fs";
import { parse } from "acorn";

const STRIPPED_KEYS = new Set(["start", "end", "loc"]);

/** Recursively removes parser offset fields (start, end, loc) from an ESTree node. */
export function stripPositions(node) {
  if (Array.isArray(node)) {
    return node.map(stripPositions);
  }
  if (node && typeof node === "object") {
    const clean = {};
    for (const [key, value] of Object.entries(node)) {
      if (!STRIPPED_KEYS.has(key)) {
        clean[key] = stripPositions(value);
      }
    }
    return clean;
  }
  return node;
}

/** Parses a JavaScript file into a clean ESTree Program AST without offset metadata. */
export function parseFileToAst(filePath) {
  const source = fs.readFileSync(filePath, "utf8");
  return stripPositions(
    parse(source, {
      ecmaVersion: "latest",
      sourceType: "module",
    }),
  );
}

export default parseFileToAst;
