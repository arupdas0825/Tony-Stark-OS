export type VfsNodeKind = "folder" | "file";

export type VfsSection =
  | "root"
  | "home"
  | "desktop"
  | "documents"
  | "downloads"
  | "images"
  | "videos"
  | "projects"
  | "trash";

export interface VfsNode {
  id: string;
  parentId: string | null;
  name: string;
  kind: VfsNodeKind;
  mimeType: string;
  size: number;
  content?: string;
  dataUrl?: string;
  starred: boolean;
  trashed: boolean;
  originalParentId?: string | null;
  systemFolder?: boolean;
  createdAt: string;
  updatedAt: string;
}

export const VFS_ROOT_ID = "vfs-root";
export const VFS_HOME_ID = "vfs-home";
export const VFS_DESKTOP_ID = "vfs-desktop";
export const VFS_DOCUMENTS_ID = "vfs-documents";
export const VFS_DOWNLOADS_ID = "vfs-downloads";
export const VFS_IMAGES_ID = "vfs-images";
export const VFS_VIDEOS_ID = "vfs-videos";
export const VFS_PROJECTS_ID = "vfs-projects";
