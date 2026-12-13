// Keeps only the chats you list from a ChatGPT export, so the rest never reaches the app.
// Usage: pnpm export:trim <export folder or conversations.json> [titles file] [output file]
// Defaults: titles from exports/keep-titles.txt (one per line), output to exports/trimmed/conversations.json.
// Everything it reads and writes lives in exports/, which git ignores.
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const [input, titlesFile = "exports/keep-titles.txt", output = "exports/trimmed/conversations.json"] = process.argv.slice(2);
if (!input) {
  console.error("Usage: pnpm export:trim <export folder or conversations.json> [titles file] [output file]");
  process.exit(1);
}

const source = (await stat(input)).isDirectory() ? join(input, "conversations.json") : input;
const wanted = (await readFile(titlesFile, "utf8")).split("\n").map((t) => t.trim()).filter(Boolean);
const all: { title: string }[] = JSON.parse(await readFile(source, "utf8"));

const kept = all.filter((c) => wanted.includes(c.title));
const missing = wanted.filter((t) => !all.some((c) => c.title === t));
const repeated = wanted.filter((t) => all.filter((c) => c.title === t).length > 1);

await mkdir(dirname(output), { recursive: true });
await writeFile(output, JSON.stringify(kept));
console.log(`Kept ${kept.length} of ${all.length} chats -> ${output}`);
if (missing.length) console.warn(`Not found: ${missing.join("; ")}`);
if (repeated.length) console.warn(`Several chats share these titles, all kept: ${repeated.join("; ")}`);
