# Contributing to Team Bookmarks

Thank you for your interest in contributing! Here's everything you need to get started.

## Local setup

### Requirements

- Node.js 22+
- pnpm 10+

### Fork and clone

```bash
git clone https://github.com/<your-fork>/team-bookmarks.git
cd team-bookmarks
pnpm install
pnpm dev
```

## Development workflow

1. **Create a branch** from `main`

   ```bash
   git checkout -b feat/my-feature
   ```

2. **Make your changes**, keep them focused and minimal

3. **Check your work** before opening a PR

   ```bash
   pnpm format       # auto-format
   pnpm lint         # lint check
   pnpm test:run     # run all tests
   pnpm build        # verify the full build passes (web app + server + CLI)
   ```

4. **Add a changeset** to describe your change

   ```bash
   pnpm changeset
   ```

   Choose the bump type:
   - `patch`: bug fix or small improvement
   - `minor`: new feature, backwards compatible
   - `major`: breaking change

5. **Open a pull request** against `main`

## Code conventions

- **TypeScript strict mode**: no `any`, no implicit types
- **Formatting**: enforced by oxfmt, runs automatically in CI
- **Linting**: enforced by Oxlint, fix with `pnpm lint`
- **Tests**: every new service or utility should have Vitest unit tests
- **Bundle size**: the main bundle must stay under 20 KB gzipped; heavy deps must be lazy-loaded
- **Accessibility**: Lighthouse accessibility score must remain at 100
- **CLI**: changes to `src/cli/` must work with Node.js 22+ and no extra runtime dependencies

## Project structure

```
src/
├── cli/            CLI entry point and commands (npx @slashgear/team-bookmarks)
│   ├── index.ts    Argument parsing and command routing
│   └── commands/
│       ├── init.ts     `init`: create a starter bookmarks.yml
│       └── export.ts   `export`: convert YAML to HTML or JSON
├── components/     Preact UI components
├── hooks/          Stateful hooks (useBookmarks)
├── services/       Domain services (yaml, export, storage)
├── utils/          Pure utilities (tree, download, preload)
└── types.ts        Shared TypeScript types

server/
└── index.ts        HonoJS static server

scripts/
└── compress.mjs    Post-build Brotli + Zopfli compression

.agents/
└── skills/
    └── edit-bookmarks/
        └── SKILL.md  Generic AI agent skill for editing bookmarks YAML
```

## Testing the CLI locally

After building, the CLI is available at `dist/cli.js`:

```bash
pnpm build
node dist/cli.js --help
node dist/cli.js init "My Team"
node dist/cli.js export bookmarks.yml
```

You can also link it globally to test the `team-bookmarks` binary:

```bash
pnpm link --global
team-bookmarks --help
```

## Release pipeline

Releases are fully automated via [Changesets](https://github.com/changesets/changesets) and GitHub Actions:

1. Merge a PR that includes a `.changeset/*.md` file
2. The release workflow opens a **"Version Packages"** PR that bumps the version and updates `CHANGELOG.md`
3. Merging that PR triggers the publish job, which:
   - Builds the project (`pnpm build`)
   - Publishes the CLI to **npm** (`@slashgear/team-bookmarks`), requires `NPM_TOKEN` secret
   - Builds and pushes the **Docker image** to `ghcr.io`
   - **Deploys** to Scaleway Serverless Containers

Required repository secrets:

| Secret                | Description                                                         |
| --------------------- | ------------------------------------------------------------------- |
| `NPM_TOKEN`           | npm access token with publish rights on `@slashgear/team-bookmarks` |
| `SCW_ACCESS_KEY`      | Scaleway access key                                                 |
| `SCW_SECRET_KEY`      | Scaleway secret key                                                 |
| `SCW_ORGANIZATION_ID` | Scaleway organization ID                                            |
| `SCW_PROJECT_ID`      | Scaleway project ID                                                 |
| `SCW_CONTAINER_ID`    | Scaleway Serverless Container ID                                    |

## Opening an issue

- **Bug?** Use the [bug report template](.github/ISSUE_TEMPLATE/bug_report.yml)
- **Feature idea?** Use the [feature request template](.github/ISSUE_TEMPLATE/feature_request.yml)

## Code of Conduct

This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md). Please be respectful and welcoming to all contributors.
