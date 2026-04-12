import { triggerDownload } from "../utils/download.ts";
import type { BookmarkFile, BookmarkFolder, BookmarkLink } from "../types.ts";
import { isFolder } from "../types.ts";

// --- NETSCAPE Bookmark HTML ---

function folderToNetscape(folder: BookmarkFolder, indent: number): string {
  const pad = "    ".repeat(indent);
  const now = Math.floor(Date.now() / 1000);
  let out = `${pad}<DT><H3 ADD_DATE="${now}">${escapeHtml(folder.name)}</H3>\n`;
  out += `${pad}<DL><p>\n`;
  for (const child of folder.children) {
    if (isFolder(child)) {
      out += folderToNetscape(child, indent + 1);
    } else {
      out += linkToNetscape(child, indent + 1);
    }
  }
  out += `${pad}</DL><p>\n`;
  return out;
}

function linkToNetscape(link: BookmarkLink, indent: number): string {
  const pad = "    ".repeat(indent);
  const now = Math.floor(Date.now() / 1000);
  return `${pad}<DT><A HREF="${escapeAttr(link.url)}" ADD_DATE="${now}">${escapeHtml(link.label)}</A>\n`;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeAttr(s: string): string {
  return escapeHtml(s).replace(/"/g, "&quot;");
}

export function buildNetscape(file: BookmarkFile): string {
  let out = `<!DOCTYPE NETSCAPE-Bookmark-file-1>\n`;
  out += `<!-- This is an automatically generated file. -->\n`;
  out += `<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">\n`;
  out += `<TITLE>${escapeHtml(file.name)}</TITLE>\n`;
  out += `<H1>${escapeHtml(file.name)}</H1>\n`;
  out += `<DL><p>\n`;
  for (const folder of file.folders) {
    out += folderToNetscape(folder, 1);
  }
  out += `</DL><p>\n`;
  return out;
}

// --- JSON ---

function stripFolder(folder: BookmarkFolder): object {
  return {
    name: folder.name,
    children: folder.children.map((c) => (isFolder(c) ? stripFolder(c) : c)),
  };
}

export function buildJson(file: BookmarkFile): string {
  return JSON.stringify({ name: file.name, folders: file.folders.map(stripFolder) }, null, 2);
}

// --- Download triggers ---

export async function downloadYaml(file: BookmarkFile): Promise<void> {
  const { serializeYaml } = await import("./yaml.ts");
  const appUrl = window.location.origin + window.location.pathname;
  const header =
    `# ─────────────────────────────────────────────────────────────\n` +
    `#  Team Bookmarks: ${file.name}\n` +
    `#  Commit this file to share bookmarks with your team.\n` +
    `# ─────────────────────────────────────────────────────────────\n` +
    `#\n` +
    `# Edit in browser: ${appUrl}\n` +
    `# yaml-language-server: $schema=${appUrl}schema.json\n` +
    `#\n` +
    `# Useful commands:\n` +
    `#   npx @slashgear/team-bookmarks export bookmarks.yml          # → bookmarks.html\n` +
    `#   npx @slashgear/team-bookmarks export bookmarks.yml --json   # → bookmarks.json\n` +
    `#   npx @slashgear/team-bookmarks init "My Team"                # create a fresh file\n` +
    `#\n` +
    `# Edit with an AI agent (opencode, claude, cursor…):\n` +
    `#   skill: edit-bookmarks — add a link to Figma in the Design folder\n` +
    `# ─────────────────────────────────────────────────────────────\n\n`;
  triggerDownload(header + serializeYaml(file), "bookmarks.yml", "text/yaml;charset=utf-8");
}

export function downloadNetscape(file: BookmarkFile): void {
  triggerDownload(buildNetscape(file), "bookmarks.html", "text/html;charset=utf-8");
}

export function downloadJson(file: BookmarkFile): void {
  triggerDownload(buildJson(file), "bookmarks.json", "application/json;charset=utf-8");
}
