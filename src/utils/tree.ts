import type { BookmarkFile, BookmarkFolder, BookmarkLink } from "../types.ts";
import { isFolder } from "../types.ts";

// --- Folder mutations ---

export function addFolder(file: BookmarkFile, parentId: string | null, name: string): BookmarkFile {
  const newFolder: BookmarkFolder = {
    id: crypto.randomUUID(),
    name,
    children: [],
  };

  if (parentId === null) {
    return { ...file, folders: [...file.folders, newFolder] };
  }

  return { ...file, folders: file.folders.map((f) => insertFolderInto(f, parentId, newFolder)) };
}

function insertFolderInto(
  folder: BookmarkFolder,
  parentId: string,
  newFolder: BookmarkFolder,
): BookmarkFolder {
  if (folder.id === parentId) {
    return { ...folder, children: [...folder.children, newFolder] };
  }
  return {
    ...folder,
    children: folder.children.map((c) =>
      isFolder(c) ? insertFolderInto(c, parentId, newFolder) : c,
    ),
  };
}

export function renameFolder(file: BookmarkFile, folderId: string, name: string): BookmarkFile {
  return { ...file, folders: file.folders.map((f) => applyRename(f, folderId, name)) };
}

function applyRename(folder: BookmarkFolder, folderId: string, name: string): BookmarkFolder {
  if (folder.id === folderId) return { ...folder, name };
  return {
    ...folder,
    children: folder.children.map((c) => (isFolder(c) ? applyRename(c, folderId, name) : c)),
  };
}

export function removeFolder(file: BookmarkFile, folderId: string): BookmarkFile {
  return {
    ...file,
    folders: file.folders
      .filter((f) => f.id !== folderId)
      .map((f) => applyRemoveFolder(f, folderId)),
  };
}

function applyRemoveFolder(folder: BookmarkFolder, folderId: string): BookmarkFolder {
  return {
    ...folder,
    children: folder.children
      .filter((c) => !(isFolder(c) && c.id === folderId))
      .map((c) => (isFolder(c) ? applyRemoveFolder(c, folderId) : c)),
  };
}

// --- Link mutations ---

export function addLink(file: BookmarkFile, folderId: string, link: BookmarkLink): BookmarkFile {
  return { ...file, folders: file.folders.map((f) => applyAddLink(f, folderId, link)) };
}

function applyAddLink(
  folder: BookmarkFolder,
  folderId: string,
  link: BookmarkLink,
): BookmarkFolder {
  if (folder.id === folderId) {
    return { ...folder, children: [...folder.children, link] };
  }
  return {
    ...folder,
    children: folder.children.map((c) => (isFolder(c) ? applyAddLink(c, folderId, link) : c)),
  };
}

export function removeChild(
  file: BookmarkFile,
  folderId: string,
  childIndex: number,
): BookmarkFile {
  return { ...file, folders: file.folders.map((f) => applyRemoveChild(f, folderId, childIndex)) };
}

function applyRemoveChild(
  folder: BookmarkFolder,
  folderId: string,
  childIndex: number,
): BookmarkFolder {
  if (folder.id === folderId) {
    return { ...folder, children: folder.children.filter((_, i) => i !== childIndex) };
  }
  return {
    ...folder,
    children: folder.children.map((c) =>
      isFolder(c) ? applyRemoveChild(c, folderId, childIndex) : c,
    ),
  };
}

export function updateLink(
  file: BookmarkFile,
  folderId: string,
  childIndex: number,
  link: BookmarkLink,
): BookmarkFile {
  return {
    ...file,
    folders: file.folders.map((f) => applyUpdateLink(f, folderId, childIndex, link)),
  };
}

function applyUpdateLink(
  folder: BookmarkFolder,
  folderId: string,
  childIndex: number,
  link: BookmarkLink,
): BookmarkFolder {
  if (folder.id === folderId) {
    return {
      ...folder,
      children: folder.children.map((c, i) => (i === childIndex ? link : c)),
    };
  }
  return {
    ...folder,
    children: folder.children.map((c) =>
      isFolder(c) ? applyUpdateLink(c, folderId, childIndex, link) : c,
    ),
  };
}

// --- Order mutations ---

/** Reorder a child (link or folder) within its parent folder. */
export function moveChild(
  file: BookmarkFile,
  folderId: string,
  from: number,
  to: number,
): BookmarkFile {
  return { ...file, folders: file.folders.map((f) => applyMoveChild(f, folderId, from, to)) };
}

function applyMoveChild(
  folder: BookmarkFolder,
  folderId: string,
  from: number,
  to: number,
): BookmarkFolder {
  if (folder.id === folderId) {
    const children = [...folder.children];
    const [item] = children.splice(from, 1);
    children.splice(to, 0, item);
    return { ...folder, children };
  }
  return {
    ...folder,
    children: folder.children.map((c) => (isFolder(c) ? applyMoveChild(c, folderId, from, to) : c)),
  };
}

/** Reorder root-level folders. */
export function moveFolder(file: BookmarkFile, from: number, to: number): BookmarkFile {
  const folders = [...file.folders];
  const [item] = folders.splice(from, 1);
  folders.splice(to, 0, item);
  return { ...file, folders };
}
