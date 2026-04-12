import { z } from "zod";
import type { BookmarkFolder } from "./types.ts";

export const BookmarkLinkSchema = z.object({
  label: z.string(),
  url: z.string(),
});

// Children are either links (have `label`) or folders (have `name`).
// z.union tries each schema in order; link schema is first so objects with
// `label` + `url` are matched before the folder schema is attempted.
export const BookmarkFolderSchema: z.ZodType<Omit<BookmarkFolder, "id">> = z.object({
  name: z.string(),
  children: z.lazy(() => z.array(z.union([BookmarkLinkSchema, BookmarkFolderSchema]))).default([]),
});

export const BookmarkFileSchema = z.object({
  name: z.string(),
  folders: z.array(BookmarkFolderSchema).default([]),
});
