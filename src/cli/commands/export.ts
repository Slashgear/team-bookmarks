import { readFileSync, writeFileSync } from "node:fs";
import { resolve, basename, dirname } from "node:path";
import * as jsYaml from "js-yaml";
import { BookmarkFileSchema } from "../../schema.ts";
import { buildNetscape, buildJson } from "../../services/export.ts";
import type { BookmarkFolder } from "../../types.ts";

type RawChild = Record<string, unknown>;

function attachIds(raw: RawChild): BookmarkFolder {
  return {
    id: crypto.randomUUID(),
    name: raw.name as string,
    children: Array.isArray(raw.children)
      ? (raw.children.map((c: RawChild) =>
          "label" in c ? c : attachIds(c),
        ) as BookmarkFolder["children"])
      : [],
  };
}

// Normalize old format (links/folders) to new format (children)
function normalizeFolder(obj: RawChild): RawChild {
  if (Array.isArray(obj.children)) {
    return { ...obj, children: (obj.children as RawChild[]).map(normalizeChild) };
  }
  const links = Array.isArray(obj.links) ? obj.links : [];
  const folders = Array.isArray(obj.folders)
    ? (obj.folders as RawChild[]).map(normalizeFolder)
    : [];
  return { name: obj.name, children: [...links, ...folders] };
}

function normalizeChild(raw: RawChild): RawChild {
  return "label" in raw ? raw : normalizeFolder(raw);
}

export function runExport(args: string[], flags: Record<string, boolean>): void {
  const inputArg = args[0];
  if (!inputArg) {
    // eslint-disable-next-line no-console
    console.error("Error: missing input file.\n  Usage: team-bookmarks export <bookmarks.yml>");
    process.exit(1);
  }

  const input = resolve(process.cwd(), inputArg);
  let content: string;
  try {
    content = readFileSync(input, "utf-8");
  } catch {
    // eslint-disable-next-line no-console
    console.error(`Error: cannot read file "${input}"`);
    process.exit(1);
  }

  let parsed;
  try {
    const raw = jsYaml.load(content) as Record<string, unknown>;
    const normalized = {
      ...raw,
      folders: Array.isArray(raw.folders) ? (raw.folders as RawChild[]).map(normalizeFolder) : [],
    };
    parsed = BookmarkFileSchema.parse(normalized);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(`Error: invalid YAML, ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }

  const file = { ...parsed, folders: parsed.folders.map(attachIds) };

  const isJson = flags["json"] ?? false;
  const ext = isJson ? ".json" : ".html";
  const stem = basename(inputArg).replace(/\.(yml|yaml)$/i, "");
  const defaultOutput = resolve(dirname(input), stem + ext);
  const outputArg = args[1] ?? defaultOutput;
  const output = resolve(process.cwd(), outputArg);

  const result = isJson ? buildJson(file) : buildNetscape(file);

  writeFileSync(output, result, "utf-8");
  // eslint-disable-next-line no-console
  console.log(`Exported → ${output}`);
}
