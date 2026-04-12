import type { RefObject } from "preact";
import { useState } from "preact/hooks";

interface Props {
  onCreateEmpty: (name: string) => void;
  onLoadExample: () => void;
  onImport: () => void;
  importRef: RefObject<HTMLInputElement>;
  onImportChange: (e: Event) => void;
}

export function Welcome({
  onCreateEmpty,
  onLoadExample,
  onImport,
  importRef,
  onImportChange,
}: Props) {
  const [name, setName] = useState("My Team");

  return (
    <main class="welcome">
      <header class="welcome-hero">
        <h1>Team Bookmarks</h1>
        <p class="welcome-tagline">Your team's useful links, versioned in Git.</p>
        <p class="welcome-problem">
          Links pile up in Slack threads, scattered across personal browsers: impossible to share,
          never up to date, gone when someone leaves. Team Bookmarks gives your whole team a single{" "}
          <code>.yml</code> file: edit it visually or from the terminal, commit it, and everyone
          stays in sync.
        </p>
      </header>

      <section class="welcome-modes" aria-labelledby="modes-heading">
        <h2 id="modes-heading">Two ways to use it</h2>
        <div class="modes-grid">
          <div class="mode-card">
            <div class="mode-card-header">
              <span class="mode-icon" aria-hidden="true">
                🖥️
              </span>
              <div>
                <h3>Browser app</h3>
                <span class="mode-badge">No setup</span>
              </div>
            </div>
            <p>
              Visual editor: create folders, add links, then export as <code>.yml</code> to commit
              to your repository. Import the file anytime to keep editing.
            </p>
            <ul class="mode-features">
              <li>Drag-and-drop friendly interface</li>
              <li>Export to YAML, HTML or JSON</li>
              <li>Works in any browser, no install</li>
            </ul>
          </div>

          <div class="mode-card mode-card--dev">
            <div class="mode-card-header">
              <span class="mode-icon" aria-hidden="true">
                ⚡
              </span>
              <div>
                <h3>CLI</h3>
                <span class="mode-badge mode-badge--dev">For developers</span>
              </div>
            </div>
            <p>
              Keep the <code>.yml</code> directly in your repository. Generate the HTML from your
              terminal, automate it in CI, or let an AI agent edit it for you.
            </p>
            <pre class="code-block" aria-label="CLI usage examples">
              <code>{`# Create a starter bookmarks.yml
npx @slashgear/team-bookmarks init "My Team"

# Generate HTML from YAML
npx @slashgear/team-bookmarks export bookmarks.yml

# Edit with an AI agent (opencode, claude, cursor…)
skill: edit-bookmarks — add Figma to Design`}</code>
            </pre>
            <p class="mode-compat">
              Works with <code>npx</code>, <code>bunx</code> and <code>pnpx</code>. Node.js 22+
            </p>
          </div>
        </div>
      </section>

      <section class="welcome-how" aria-labelledby="how-heading">
        <h2 id="how-heading">How it works</h2>
        <ol class="steps">
          <li>
            <span class="step-icon" aria-hidden="true">
              ✏️
            </span>
            <div>
              <strong>Build your collection</strong>
              <p>
                Create folders and sub-folders, add links with labels. Use the browser app for a
                visual experience, or initialise a <code>.yml</code> file directly with the CLI.
              </p>
            </div>
          </li>
          <li>
            <span class="step-icon" aria-hidden="true">
              📦
            </span>
            <div>
              <strong>Commit to Git</strong>
              <p>
                Export as <code>.yml</code> and commit it to your team repository. The file is
                human-readable, diff-friendly, and carries inline usage hints.
              </p>
            </div>
          </li>
          <li>
            <span class="step-icon" aria-hidden="true">
              🔁
            </span>
            <div>
              <strong>Share &amp; iterate</strong>
              <p>
                Anyone can re-import the file, edit it and push back. Export as <code>.html</code>{" "}
                to import directly into any browser, or as <code>.json</code> for custom
                integrations.
              </p>
            </div>
          </li>
        </ol>
      </section>

      <section aria-labelledby="start-heading">
        <h2 id="start-heading">Get started</h2>

        <div class="welcome-actions">
          <div class="welcome-card">
            <h3>New collection</h3>
            <p>Start from scratch with an empty bookmark list.</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (name.trim()) onCreateEmpty(name.trim());
              }}
            >
              <label for="collection-name">Collection name</label>
              <input
                id="collection-name"
                type="text"
                value={name}
                onInput={(e) => setName((e.currentTarget as HTMLInputElement).value)}
                required
                minLength={1}
                maxLength={80}
              />
              <button type="submit">Create empty</button>
            </form>
          </div>

          <div class="welcome-card">
            <h3>Try an example</h3>
            <p>
              Load a pre-filled collection with{" "}
              <a href="https://blog.slashgear.dev/tools/" target="_blank" rel="noopener noreferrer">
                Slashgear's favorite tools
              </a>{" "}
              to explore all features.
            </p>
            <button type="button" onClick={onLoadExample}>
              Load example
            </button>
          </div>

          <div class="welcome-card">
            <h3>Import YAML</h3>
            <p>
              Already have a <code>.yml</code> bookmark file? Import it and keep editing.
            </p>
            <button type="button" onClick={onImport}>
              Import file
            </button>
            <input
              ref={importRef}
              type="file"
              accept=".yml,.yaml"
              aria-label="Import YAML file"
              class="visually-hidden"
              onChange={onImportChange}
            />
          </div>
        </div>
      </section>

      <footer class="welcome-footer">
        <p>
          Open source · MIT ·{" "}
          <a
            href="https://github.com/slashgear/team-bookmarks"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
        </p>
      </footer>
    </main>
  );
}
