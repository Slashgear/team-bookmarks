import { describe, expect, it } from "vitest";
import { parseYaml, serializeYaml } from "./yaml.ts";

// New format: children array (links and folders interleaved)
const NEW_FORMAT_YAML = `
name: My Team
folders:
  - name: Dev Tools
    children:
      - label: GitHub
        url: https://github.com
      - name: Monitoring
        children:
          - label: Grafana
            url: https://grafana.com
`;

// Old format: separate links and folders arrays (backward compat)
const OLD_FORMAT_YAML = `
name: My Team
folders:
  - name: Dev Tools
    links:
      - label: GitHub
        url: https://github.com
    folders:
      - name: Monitoring
        links:
          - label: Grafana
            url: https://grafana.com
`;

describe("parseYaml (new format)", () => {
  it("parses a valid YAML file", () => {
    const result = parseYaml(NEW_FORMAT_YAML);
    expect(result.name).toBe("My Team");
    expect(result.folders).toHaveLength(1);
    expect(result.folders[0]?.name).toBe("Dev Tools");
  });

  it("attaches a unique id to each folder", () => {
    const result = parseYaml(NEW_FORMAT_YAML);
    const root = result.folders[0];
    const sub = root?.children[1];
    expect(root?.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
    expect("id" in (sub ?? {})).toBe(true);
    if (sub && "id" in sub) {
      expect(sub.id).not.toBe(root?.id);
    }
  });

  it("preserves link order within children", () => {
    const result = parseYaml(NEW_FORMAT_YAML);
    const first = result.folders[0]?.children[0];
    expect(first && "label" in first ? first.label : null).toBe("GitHub");
  });

  it("defaults missing children to empty array", () => {
    const result = parseYaml("name: Empty\nfolders:\n  - name: A\n");
    expect(result.folders[0]?.children).toEqual([]);
  });

  it("throws on invalid YAML structure", () => {
    expect(() => parseYaml("not_valid: [unclosed")).toThrow();
  });

  it("throws when name is missing", () => {
    expect(() => parseYaml("folders: []")).toThrow();
  });
});

describe("parseYaml (old format — backward compat)", () => {
  it("parses links and folders arrays into children", () => {
    const result = parseYaml(OLD_FORMAT_YAML);
    expect(result.name).toBe("My Team");
    const devTools = result.folders[0];
    expect(devTools?.children).toHaveLength(2);
  });

  it("places links before folders when converting from old format", () => {
    const result = parseYaml(OLD_FORMAT_YAML);
    const first = result.folders[0]?.children[0];
    expect(first && "label" in first ? first.label : null).toBe("GitHub");
  });

  it("nested old-format folders are also converted", () => {
    const result = parseYaml(OLD_FORMAT_YAML);
    const monitoring = result.folders[0]?.children[1];
    expect(monitoring && "name" in monitoring ? monitoring.name : null).toBe("Monitoring");
  });
});

describe("serializeYaml", () => {
  it("round-trips a parsed file without ids", () => {
    const parsed = parseYaml(NEW_FORMAT_YAML);
    const serialized = serializeYaml(parsed);
    expect(serialized).not.toContain("id:");
    expect(serialized).toContain("name: My Team");
    expect(serialized).toContain("label: GitHub");
  });

  it("serializes using the children key", () => {
    const parsed = parseYaml(NEW_FORMAT_YAML);
    const serialized = serializeYaml(parsed);
    expect(serialized).toContain("children:");
    expect(serialized).not.toContain("links:");
    expect(serialized).not.toContain("  folders:");
  });

  it("produces valid YAML that can be re-parsed", () => {
    const parsed = parseYaml(NEW_FORMAT_YAML);
    const serialized = serializeYaml(parsed);
    const reparsed = parseYaml(serialized);
    expect(reparsed.name).toBe(parsed.name);
    expect(reparsed.folders[0]?.name).toBe(parsed.folders[0]?.name);
  });

  it("old-format files round-trip correctly after migration", () => {
    const parsed = parseYaml(OLD_FORMAT_YAML);
    const serialized = serializeYaml(parsed);
    const reparsed = parseYaml(serialized);
    expect(reparsed.folders[0]?.name).toBe("Dev Tools");
    expect(reparsed.folders[0]?.children).toHaveLength(2);
  });
});
