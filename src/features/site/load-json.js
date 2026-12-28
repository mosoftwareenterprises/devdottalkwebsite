import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const sourceRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../.."
);

export function loadJson(relativePath) {
  const absolutePath = path.resolve(sourceRoot, relativePath);
  return JSON.parse(readFileSync(absolutePath, "utf8"));
}

export function loadSharedJson(filename) {
  return loadJson(path.join("src", "_data", filename));
}
