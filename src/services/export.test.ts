import { describe, expect, it } from "vitest";
import type { BookmarkFile } from "../types.ts";
import { buildJson, buildNetscape } from "./export.ts";

const SAMPLE: BookmarkFile = {
  name: "My Team",
  folders: [
    {
      id: "1",
      name: "Dev Tools",
      children: [
        { label: "GitHub", url: "https://github.com" },
        {
          id: "2",
          name: "Monitoring",
          children: [{ label: "Grafana", url: "https://grafana.com" }],
        },
      ],
    },
  ],
};

describe("buildNetscape", () => {
  it("starts with the NETSCAPE doctype", () => {
    const result = buildNetscape(SAMPLE);
    expect(result).toMatch(/^<!DOCTYPE NETSCAPE-Bookmark-file-1>/);
  });

  it("includes the collection name as title and h1", () => {
    const result = buildNetscape(SAMPLE);
    expect(result).toContain("<TITLE>My Team</TITLE>");
    expect(result).toContain("<H1>My Team</H1>");
  });

  it("renders folder names as H3", () => {
    const result = buildNetscape(SAMPLE);
    expect(result).toContain("<H3 ADD_DATE=");
    expect(result).toContain(">Dev Tools</H3>");
    expect(result).toContain(">Monitoring</H3>");
  });

  it("renders links as anchor tags", () => {
    const result = buildNetscape(SAMPLE);
    expect(result).toContain('HREF="https://github.com"');
    expect(result).toContain(">GitHub</A>");
    expect(result).toContain('HREF="https://grafana.com"');
  });

  it("nests subfolders inside their parent DL", () => {
    const result = buildNetscape(SAMPLE);
    const devIdx = result.indexOf("Dev Tools");
    const monIdx = result.indexOf("Monitoring");
    expect(devIdx).toBeLessThan(monIdx);
  });

  it("preserves child order (link before subfolder)", () => {
    const result = buildNetscape(SAMPLE);
    const githubIdx = result.indexOf("GitHub");
    const monIdx = result.indexOf("Monitoring");
    expect(githubIdx).toBeLessThan(monIdx);
  });

  it("preserves child order (subfolder before link)", () => {
    const file: BookmarkFile = {
      name: "Test",
      folders: [
        {
          id: "x",
          name: "Parent",
          children: [
            { id: "y", name: "Sub", children: [] },
            { label: "Link after folder", url: "https://example.com" },
          ],
        },
      ],
    };
    const result = buildNetscape(file);
    const subIdx = result.indexOf("Sub");
    const linkIdx = result.indexOf("Link after folder");
    expect(subIdx).toBeLessThan(linkIdx);
  });

  it("escapes HTML special characters in labels", () => {
    const file: BookmarkFile = {
      name: "Team & Co",
      folders: [
        {
          id: "x",
          name: "<Scripts>",
          children: [{ label: 'A "link"', url: "https://example.com" }],
        },
      ],
    };
    const result = buildNetscape(file);
    expect(result).toContain("Team &amp; Co");
    expect(result).toContain("&lt;Scripts&gt;");
    expect(result).toContain('A "link"');
  });
});

describe("buildJson", () => {
  it("produces valid JSON", () => {
    expect(() => JSON.parse(buildJson(SAMPLE))).not.toThrow();
  });

  it("includes name and folders", () => {
    const parsed = JSON.parse(buildJson(SAMPLE));
    expect(parsed.name).toBe("My Team");
    expect(parsed.folders).toHaveLength(1);
    expect(parsed.folders[0].name).toBe("Dev Tools");
  });

  it("does not include folder ids", () => {
    const result = buildJson(SAMPLE);
    expect(result).not.toContain('"id"');
  });

  it("preserves nested structure via children", () => {
    const parsed = JSON.parse(buildJson(SAMPLE));
    const subfolder = parsed.folders[0].children[1];
    expect(subfolder.name).toBe("Monitoring");
    expect(subfolder.children[0].label).toBe("Grafana");
  });
});
