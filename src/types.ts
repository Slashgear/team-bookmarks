export interface BookmarkLink {
  label: string;
  url: string;
}

export interface BookmarkFolder {
  id: string;
  name: string;
  children: Array<BookmarkLink | BookmarkFolder>;
}

export interface BookmarkFile {
  name: string;
  folders: BookmarkFolder[];
}

export function isFolder(child: BookmarkLink | BookmarkFolder): child is BookmarkFolder {
  return "id" in child;
}
