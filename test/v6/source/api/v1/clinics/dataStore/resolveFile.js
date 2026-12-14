import path from "node:path";

/** Resolves the clinics JSON file path from app input config. */
export default function resolveFile(input) {
  return path.join(input.dataRoot, "clinics.json");
}
