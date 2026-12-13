// Keeps only the chats listed for an export, so the rest never reaches the app.
// Each export has its own folder, which git ignores:
//   exports/<name>/conversations.json          the export as downloaded
//   exports/<name>/keep-titles.txt             titles to keep, one per line
//   exports/<name>/trimmed/conversations.json  written here: the file to upload
// Usage: pnpm export:trim <name>
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";

const [name] = process.argv.slice(2);
if (!name || basename(name) !== name || name === "." || name === "..") {
  console.error("Usage: pnpm export:trim <name>, where the export is in exports/<name>/");
  process.exit(1);
}

const folder = join("exports", name);

async function read(file: string) {
  try {
    return await readFile(join(folder, file), "utf8");
  } catch {
    console.error(`Cannot read ${join(folder, file)}`);
    process.exit(1);
  }
}

const wanted = (await read("keep-titles.txt")).split("\n").map((t) => t.trim()).filter(Boolean);
const all: { title: string }[] = JSON.parse(await read("conversations.json"));

const kept = all.filter((c) => wanted.includes(c.title));
const missing = wanted.filter((t) => !all.some((c) => c.title === t));
const repeated = wanted.filter((t) => all.filter((c) => c.title === t).length > 1);

const output = join(folder, "trimmed", "conversations.json");
await mkdir(join(folder, "trimmed"), { recursive: true });
await writeFile(output, JSON.stringify(kept));
console.log(`Kept ${kept.length} of ${all.length} chats -> ${output}`);
if (missing.length) console.warn(`Not found: ${missing.join("; ")}`);
if (repeated.length) console.warn(`Several chats share these titles, all kept: ${repeated.join("; ")}`);
