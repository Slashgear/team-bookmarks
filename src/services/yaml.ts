import * as jsYaml from "js-yaml";
import { BookmarkFileSchema } from "../schema.ts";
import type { BookmarkFile, BookmarkFolder } from "../types.ts";
import { isFolder } from "../types.ts";

// This entire module is lazy-loaded as a single chunk (js-yaml + zod + schemas).
// It is preloaded via requestIdleCallback — see src/utils/preload.ts.

// Normalize old format (links/folders arrays) to new format (children array).
// This ensures backward compatibility when importing files created before the
// data model migration.
function normalizeChild(raw: unknown): unknown {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return raw;
  const obj = raw as Record<string, unknown>;
  return "label" in obj ? obj : normalizeFolder(obj);
}

function normalizeFolder(obj: Record<string, unknown>): Record<string, unknown> {
  if (Array.isArray(obj.children)) {
    return { ...obj, children: obj.children.map(normalizeChild) };
  }
  // Old format: merge links then folders into a single children array
  const links = Array.isArray(obj.links) ? obj.links : [];
  const folders = Array.isArray(obj.folders)
    ? (obj.folders as Record<string, unknown>[]).map(normalizeFolder)
    : [];
  return { name: obj.name, children: [...links, ...folders] };
}

function normalizeFile(raw: unknown): unknown {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return raw;
  const obj = raw as Record<string, unknown>;
  return {
    ...obj,
    folders: Array.isArray(obj.folders)
      ? (obj.folders as Record<string, unknown>[]).map(normalizeFolder)
      : [],
  };
}

function attachIds(folder: Omit<BookmarkFolder, "id"> & { children: unknown[] }): BookmarkFolder {
  return {
    ...folder,
    id: crypto.randomUUID(),
    children: folder.children.map((c) => {
      const child = c as Record<string, unknown>;
      return "label" in child
        ? (child as { label: string; url: string })
        : attachIds(child as Omit<BookmarkFolder, "id"> & { children: unknown[] });
    }),
  };
}

export function parseYaml(content: string): BookmarkFile {
  const raw = normalizeFile(jsYaml.load(content));
  const parsed = BookmarkFileSchema.parse(raw);
  return { ...parsed, folders: parsed.folders.map(attachIds) };
}

function stripIds(folder: BookmarkFolder): Omit<BookmarkFolder, "id"> {
  return {
    name: folder.name,
    children: folder.children.map((c) => (isFolder(c) ? stripIds(c) : c)),
  };
}

export function serializeYaml(file: BookmarkFile): string {
  const stripped = { name: file.name, folders: file.folders.map(stripIds) };
  return jsYaml.dump(stripped, { indent: 2, lineWidth: 120 });
}
