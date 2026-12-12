// Boost X entry: copy the post list into the output folder.
// The house reads POSTS.json from the repository itself and scores the
// posts it names; this program only has to run cleanly, twice, and
// write the same bytes both times.
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const candidates = [
  process.env.MAKEFUN_BOT_DIR ? join(process.env.MAKEFUN_BOT_DIR, "POSTS.json") : "",
  join(here, "POSTS.json"),
  join(process.cwd(), "POSTS.json"),
].filter((p) => p.length > 0);

const source = candidates.find((p) => existsSync(p));
if (!source) {
  throw new Error("POSTS.json not found next to main.ts");
}

// Fail loudly on a malformed list instead of copying it through:
// the gate wants 1 to 4 post addresses, as strings, in one list.
const parsed = JSON.parse(readFileSync(source, "utf8"));
if (!Array.isArray(parsed.posts) || parsed.posts.length < 1 || parsed.posts.length > 4) {
  throw new Error("POSTS.json must name 1 to 4 posts");
}
for (const post of parsed.posts) {
  if (typeof post !== "string" || !post.startsWith("https://x.com/")) {
    throw new Error("each post must be an https://x.com/ address");
  }
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outputDir, { recursive: true });
const destination = join(outputDir, "POSTS.json");
copyFileSync(source, destination);
chmodSync(destination, 0o644);
