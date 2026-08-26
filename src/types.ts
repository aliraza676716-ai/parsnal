export interface VaultFolder {
  id: string;
  name: string;
  coverImage?: string;
  colorTheme?: 'cyan' | 'emerald' | 'violet' | 'amber' | 'rose' | 'slate' | string;
  isLocked: boolean;
  pin?: string;
  createdAt: number;
  updatedAt: number;
}

export interface VaultImage {
  id: string;
  folderId: string;
  name: string;
  dataUri: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  tags?: string[];
  createdAt: number;
}

export interface TrashItem {
  id: string;
  type: 'folder' | 'image';
  item: VaultFolder | VaultImage;
  deletedAt: number;
  associatedImages?: VaultImage[];
}

export interface VaultStore {
  folders: VaultFolder[];
  images: VaultImage[];
  trash: TrashItem[];
}

export type GridSize = 'compact' | 'medium' | 'large' | 'huge';
export type ViewLayout = 'grid' | 'masonry' | 'list';
