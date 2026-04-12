import { useState } from "preact/hooks";
import type { BookmarkFolder, BookmarkLink } from "../types.ts";
import { isFolder } from "../types.ts";
import { LinkRow } from "./LinkRow.tsx";

interface Props {
  folder: BookmarkFolder;
  onAddFolder: (parentId: string | null, name: string) => void;
  onRenameFolder: (folderId: string, name: string) => void;
  onRemoveFolder: (folderId: string) => void;
  onAddLink: (folderId: string, link: BookmarkLink) => void;
  onUpdateLink: (folderId: string, childIndex: number, link: BookmarkLink) => void;
  onRemoveChild: (folderId: string, childIndex: number) => void;
  onMoveChild: (folderId: string, from: number, to: number) => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}

export function FolderNode({
  folder,
  onAddFolder,
  onRenameFolder,
  onRemoveFolder,
  onAddLink,
  onUpdateLink,
  onRemoveChild,
  onMoveChild,
  onMoveUp,
  onMoveDown,
}: Props) {
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(folder.name);
  const [addingLink, setAddingLink] = useState(false);
  const [newLinkLabel, setNewLinkLabel] = useState("");
  const [newLinkUrl, setNewLinkUrl] = useState("");

  // Single drag state for all children (links and folders are interleaved)
  const [childDrag, setChildDrag] = useState<number | null>(null);
  const [childDrop, setChildDrop] = useState<number | null>(null);

  function submitRename(e: Event) {
    e.preventDefault();
    if (renameValue.trim()) {
      onRenameFolder(folder.id, renameValue.trim());
    }
    setIsRenaming(false);
  }

  function submitAddLink(e: Event) {
    e.preventDefault();
    if (newLinkLabel.trim() && newLinkUrl.trim()) {
      onAddLink(folder.id, { label: newLinkLabel.trim(), url: newLinkUrl.trim() });
      setNewLinkLabel("");
      setNewLinkUrl("");
      setAddingLink(false);
    }
  }

  function handleChildDrop(toIdx: number) {
    if (childDrag !== null && childDrag !== toIdx) {
      onMoveChild(folder.id, childDrag, toIdx);
    }
    setChildDrag(null);
    setChildDrop(null);
  }

  const total = folder.children.length;

  return (
    <details class="folder" open>
      <summary class="folder-summary">
        <span class="drag-handle" aria-hidden="true">
          ⠿
        </span>

        {isRenaming ? (
          <form class="inline-form" onSubmit={submitRename}>
            <input
              type="text"
              value={renameValue}
              onInput={(e) => setRenameValue((e.currentTarget as HTMLInputElement).value)}
              aria-label="Folder name"
              autoFocus
              required
            />
            <button type="submit" aria-label="Save name">
              ✓
            </button>
            <button type="button" aria-label="Cancel rename" onClick={() => setIsRenaming(false)}>
              ✕
            </button>
          </form>
        ) : (
          <span class="folder-name">{folder.name}</span>
        )}

        <span class="folder-actions" role="group" aria-label={`Actions for ${folder.name}`}>
          <button
            type="button"
            aria-label={`Move ${folder.name} up`}
            disabled={!onMoveUp}
            onClick={(e) => {
              e.preventDefault();
              onMoveUp?.();
            }}
          >
            ↑
          </button>
          <button
            type="button"
            aria-label={`Move ${folder.name} down`}
            disabled={!onMoveDown}
            onClick={(e) => {
              e.preventDefault();
              onMoveDown?.();
            }}
          >
            ↓
          </button>
          <button
            type="button"
            aria-label={`Rename ${folder.name}`}
            onClick={(e) => {
              e.preventDefault();
              setRenameValue(folder.name);
              setIsRenaming(true);
            }}
          >
            ✎
          </button>
          <button
            type="button"
            aria-label={`Add subfolder to ${folder.name}`}
            onClick={(e) => {
              e.preventDefault();
              onAddFolder(folder.id, "New folder");
            }}
          >
            + Folder
          </button>
          <button
            type="button"
            aria-label={`Add link to ${folder.name}`}
            onClick={(e) => {
              e.preventDefault();
              setAddingLink(true);
            }}
          >
            + Link
          </button>
          <button
            type="button"
            class="danger"
            aria-label={`Delete ${folder.name}`}
            onClick={(e) => {
              e.preventDefault();
              if (confirm(`Delete folder "${folder.name}" and all its contents?`)) {
                onRemoveFolder(folder.id);
              }
            }}
          >
            ✕
          </button>
        </span>
      </summary>

      <div class="folder-content">
        {folder.children.map((child, i) => (
          <div
            key={isFolder(child) ? child.id : `${folder.id}-link-${i}`}
            class={`sortable-item${childDrop === i && childDrag !== i ? " drag-over" : ""}${childDrag === i ? " dragging" : ""}`}
            draggable
            onDragStart={(e) => {
              e.stopPropagation();
              setChildDrag(i);
            }}
            onDragOver={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setChildDrop(i);
            }}
            onDrop={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleChildDrop(i);
            }}
            onDragEnd={(e) => {
              e.stopPropagation();
              setChildDrag(null);
              setChildDrop(null);
            }}
          >
            {isFolder(child) ? (
              <FolderNode
                folder={child}
                onAddFolder={onAddFolder}
                onRenameFolder={onRenameFolder}
                onRemoveFolder={onRemoveFolder}
                onAddLink={onAddLink}
                onUpdateLink={onUpdateLink}
                onRemoveChild={onRemoveChild}
                onMoveChild={onMoveChild}
                onMoveUp={i > 0 ? () => onMoveChild(folder.id, i, i - 1) : undefined}
                onMoveDown={i < total - 1 ? () => onMoveChild(folder.id, i, i + 1) : undefined}
              />
            ) : (
              <LinkRow
                link={child}
                index={i}
                total={total}
                onUpdate={(updated) => onUpdateLink(folder.id, i, updated)}
                onRemove={() => onRemoveChild(folder.id, i)}
                onMoveUp={() => onMoveChild(folder.id, i, i - 1)}
                onMoveDown={() => onMoveChild(folder.id, i, i + 1)}
              />
            )}
          </div>
        ))}

        {addingLink && (
          <form class="add-link-form" onSubmit={submitAddLink}>
            <input
              type="text"
              placeholder="Label"
              value={newLinkLabel}
              onInput={(e) => setNewLinkLabel((e.currentTarget as HTMLInputElement).value)}
              required
              aria-label="Link label"
              autoFocus
            />
            <input
              type="url"
              placeholder="https://..."
              value={newLinkUrl}
              onInput={(e) => setNewLinkUrl((e.currentTarget as HTMLInputElement).value)}
              required
              aria-label="Link URL"
            />
            <button type="submit">Add</button>
            <button type="button" onClick={() => setAddingLink(false)}>
              Cancel
            </button>
          </form>
        )}
      </div>
    </details>
  );
}
