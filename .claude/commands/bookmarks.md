Edit the team bookmarks YAML file based on the user's request: $ARGUMENTS

## Your task

You are editing a YAML bookmarks file for a development team. The file follows this schema:

```yaml
name: string # collection name
folders:
  - name: string # folder name
    links:
      - label: string # display name for the link
        url: string # full URL
    folders: [] # nested sub-folders (same structure)
```

## Steps

1. Find the bookmarks YAML file in the current directory. It is usually named `bookmarks.yml` but could be any `.yml` or `.yaml` file matching the schema above. Use Glob to locate it if needed.
2. Read the file carefully.
3. Apply the requested change: add/remove/rename folders or links, reorder items, fix URLs, etc.
4. Preserve the header comments at the top of the file exactly as-is (the block starting with `# ───`).
5. Write the updated file.
6. Briefly confirm what you changed (folder/link name, action taken).

## Rules

- Never remove or alter the comment header block.
- Preserve existing indentation (2 spaces).
- When adding a link, place it in the most semantically appropriate folder — ask if ambiguous.
- URLs must start with `https://` unless the user explicitly provides a different scheme.
- Do not touch any other file in the repository.
