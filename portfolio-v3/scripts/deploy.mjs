/**
 * Copies the static export (out/) over the repository root, which is what
 * GitHub Pages serves. Overwrites index.html, resume.html, cover-letter.html
 * and _next/. Nothing else at the root is deleted.
 */
import { cpSync, existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(app, "out");
const root = join(app, "..");
const pages = ["index.html", "resume.html", "cover-letter.html"];

const missing = pages.filter((p) => !existsSync(join(out, p)));
if (missing.length) {
  console.error(`Not deploying: out/ is missing ${missing.join(", ")}. Run the build first.`);
  process.exit(1);
}
writeFileSync(join(out, ".nojekyll"), "");
cpSync(out, root, { recursive: true, force: true });
console.log(`Copied ${pages.join(", ")} and assets to ${root}. Commit and push to publish.`);
