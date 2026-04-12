---
"@slashgear/team-bookmarks": major
---

First stable release (v1.0.0).

- CLI with `init` and `export` commands (`npx/bunx/pnpx @slashgear/team-bookmarks`)
- Unified `children[]` data model: links and folders can be freely interleaved at any nesting level
- Drag-and-drop and keyboard (up/down buttons) reordering for links and folders
- Backward-compatible YAML parser: old `links`/`folders` format is automatically migrated
- Open agent skill at `.agents/skills/edit-bookmarks/SKILL.md` (opencode, Claude Code, Cursor)
- Published to npm as a public scoped package
