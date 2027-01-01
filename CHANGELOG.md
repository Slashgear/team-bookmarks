# @slashgear/team-bookmarks

## 1.0.2

### Patch Changes

- d5a0791: Fix the CLI crashing at startup with `require is not defined in ES module scope`
- 9256d21: Update dependencies to fix known security vulnerabilities

## 1.0.1

### Patch Changes

- 546fe82: Add keywords, author, homepage, repository and bugs fields to package.json for a richer npm page.

## 1.0.0

### Major Changes

- 9e0ee93: First stable release (v1.0.0).

  - CLI with `init` and `export` commands (`npx/bunx/pnpx @slashgear/team-bookmarks`)
  - Unified `children[]` data model: links and folders can be freely interleaved at any nesting level
  - Drag-and-drop and keyboard (up/down buttons) reordering for links and folders
  - Backward-compatible YAML parser: old `links`/`folders` format is automatically migrated
  - Open agent skill at `.agents/skills/edit-bookmarks/SKILL.md` (opencode, Claude Code, Cursor)
  - Published to npm as a public scoped package

## 0.2.3

### Patch Changes

- 9bd0c35: Fix Scaleway deploy step: replace deprecated `redeploy=true` flag with explicit `scw container container deploy` command.

## 0.2.2

### Patch Changes

- 4d713f8: Fix HTML export modal layout and add Scaleway Serverless Container deploy to release pipeline.

## 0.2.1

### Patch Changes

- 3ec2cfb: Fix changeset and Docker release pipeline for private packages.

## 0.2.0

### Minor Changes

- ee5a23e: Dark purple UI redesign inspired by poker.slashgear.dev — glassmorphism cards, purple accent colour, gradient headings, hover-reveal actions on folders and links.

  New HTML export modal with step-by-step import instructions for Chrome/Edge/Brave, Firefox and Safari, each linking to the official documentation.

  Exported YAML files now include a header comment with the app URL and a `yaml-language-server` schema reference for inline editor validation.
