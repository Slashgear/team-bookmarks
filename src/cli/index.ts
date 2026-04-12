import { parseArgs } from "node:util";
import { runInit } from "./commands/init.ts";
import { runExport } from "./commands/export.ts";

const HELP = `\
Team Bookmarks CLI

Usage:
  team-bookmarks init [name]                  Create a starter bookmarks.yml
  team-bookmarks export <file.yml> [options]  Generate HTML or JSON from YAML

Options for export:
  --json        Output JSON instead of Netscape HTML
  --output, -o  Output file path (default: same name as input with new extension)

Examples:
  npx @slashgear/team-bookmarks init "My Team"
  npx @slashgear/team-bookmarks export bookmarks.yml
  npx @slashgear/team-bookmarks export bookmarks.yml --json
  npx @slashgear/team-bookmarks export bookmarks.yml -o dist/bookmarks.html
`;

const { values, positionals } = parseArgs({
  allowPositionals: true,
  strict: false,
  options: {
    json: { type: "boolean", default: false },
    output: { type: "string", short: "o" },
    help: { type: "boolean", short: "h", default: false },
  },
});

if (values["help"]) {
  // eslint-disable-next-line no-console
  console.log(HELP);
  process.exit(0);
}

const [command, ...rest] = positionals;

// Support "export file.yml -o out.html" — inject --output value into rest args
const args = values["output"] ? [rest[0] ?? "", values["output"]] : rest;

switch (command) {
  case "init":
    runInit(rest);
    break;

  case "export":
    runExport(args, { json: values["json"] ?? false });
    break;

  default:
    if (!command) {
      // eslint-disable-next-line no-console
      console.log(HELP);
    } else {
      // eslint-disable-next-line no-console
      console.error(`Unknown command: "${command}"\n`);
      // eslint-disable-next-line no-console
      console.log(HELP);
      process.exit(1);
    }
}
