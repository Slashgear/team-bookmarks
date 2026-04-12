import { writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const TEMPLATE = (name: string) => `\
# ─────────────────────────────────────────────────────────────
#  Team Bookmarks: ${name}
#  Commit this file to share bookmarks with your team.
# ─────────────────────────────────────────────────────────────
#
# yaml-language-server: $schema=https://team-bookmarks.slashgear.dev/schema.json
#
# Useful commands:
#   npx @slashgear/team-bookmarks export bookmarks.yml          # → bookmarks.html
#   npx @slashgear/team-bookmarks export bookmarks.yml --json   # → bookmarks.json
#   npx @slashgear/team-bookmarks init "My Team"                # create a fresh file
#
# Edit with an AI agent (opencode, claude, cursor…):
#   skill: edit-bookmarks — add a link to Figma in the Design folder
# ─────────────────────────────────────────────────────────────

name: ${name}
folders:
  - name: General
    links:
      - label: Example
        url: https://example.com
    folders: []
`;

export function runInit(args: string[]): void {
  const name = args[0] ?? "My Team";
  const output = resolve(process.cwd(), "bookmarks.yml");

  if (existsSync(output)) {
    // eslint-disable-next-line no-console
    console.error(`Error: ${output} already exists. Remove it first or rename it.`);
    process.exit(1);
  }

  writeFileSync(output, TEMPLATE(name), "utf-8");
  // eslint-disable-next-line no-console
  console.log(`Created bookmarks.yml for "${name}"`);
  // eslint-disable-next-line no-console
  console.log(`\nNext steps:`);
  // eslint-disable-next-line no-console
  console.log(`  Edit bookmarks.yml, then run:`);
  // eslint-disable-next-line no-console
  console.log(`  npx @slashgear/team-bookmarks export bookmarks.yml`);
}
