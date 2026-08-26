import { VaultFolder, VaultImage, TrashItem, VaultStore } from '../types';
import { loadFromIndexedDB, saveToIndexedDB } from './db';

const defaultData: VaultStore = {
  folders: [
    {
      id: 'f-nature-sample',
      name: 'Nature & Landscapes',
      coverImage: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80',
      colorTheme: 'emerald',
      isLocked: false,
      createdAt: Date.now() - 86400000 * 2,
      updatedAt: Date.now() - 86400000,
    },
    {
      id: 'f-vault-sample',
      name: 'Private Vault',
      coverImage: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&auto=format&fit=crop&q=80',
      colorTheme: 'cyan',
      isLocked: true,
      pin: '1234',
      createdAt: Date.now() - 86400000 * 3,
      updatedAt: Date.now() - 86400000 * 2,
    },
    {
      id: 'f-creatives-sample',
      name: 'Designs & Wallpapers',
      coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
      colorTheme: 'violet',
      isLocked: false,
      createdAt: Date.now() - 86400000,
      updatedAt: Date.now(),
    }
  ],
  images: [
    {
      id: 'img-1',
      folderId: 'f-nature-sample',
      name: 'Misty Alpine Lake',
      dataUri: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&auto=format&fit=crop&q=80',
      sizeBytes: 245000,
      width: 1920,
      height: 1080,
      tags: ['mountains', 'lake', 'serene'],
      createdAt: Date.now() - 86400000 * 2,
    },
    {
      id: 'img-2',
      folderId: 'f-nature-sample',
      name: 'Autumn Forest Trail',
      dataUri: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200&auto=format&fit=crop&q=80',
      sizeBytes: 310000,
      width: 1920,
      height: 1280,
      tags: ['forest', 'autumn', 'sunlight'],
      createdAt: Date.now() - 86400000,
    },
    {
      id: 'img-3',
      folderId: 'f-vault-sample',
      name: 'Cyber Security Core',
      dataUri: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200&auto=format&fit=crop&q=80',
      sizeBytes: 198000,
      width: 1920,
      height: 1080,
      tags: ['security', 'tech', 'lock'],
      createdAt: Date.now() - 86400000 * 2,
    },
    {
      id: 'img-4',
      folderId: 'f-creatives-sample',
      name: 'Vibrant Neon Waves',
      dataUri: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
      sizeBytes: 420000,
      width: 2560,
      height: 1440,
      tags: ['abstract', 'neon', 'waves'],
      createdAt: Date.now() - 40000000,
    }
  ],
  trash: []
};

class VaultApiService {
  private localCache: VaultStore | null = null;

  async getVault(): Promise<VaultStore> {
    try {
      const res = await fetch('/api/vault');
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          this.localCache = json.data;
          await saveToIndexedDB(json.data);
          return json.data;
        }
      }
    } catch (err) {
      console.warn('Server fetch failed, checking IndexedDB cache', err);
    }

    // Fallback to IndexedDB
    const idbData = await loadFromIndexedDB();
    if (idbData && idbData.folders) {
      this.localCache = idbData;
      return idbData;
    }

    this.localCache = defaultData;
    await saveToIndexedDB(defaultData);
    return defaultData;
  }

  async createFolder(data: { name: string; coverImage?: string; colorTheme?: string; isLocked: boolean; pin?: string }): Promise<VaultFolder> {
    try {
      const res = await fetch('/api/folders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.folder) {
          return json.folder;
        }
      }
    } catch (err) {
      console.warn('Server folder create failed, using local mode', err);
    }

    // Local fallback
    const newFolder: VaultFolder = {
      id: 'f_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      name: data.name.trim(),
      coverImage: data.coverImage || '',
      colorTheme: data.colorTheme || 'cyan',
      isLocked: !!data.isLocked,
      pin: data.isLocked ? data.pin : undefined,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    return newFolder;
  }

  async updateFolder(id: string, data: { name?: string; coverImage?: string; colorTheme?: string; isLocked?: boolean; pin?: string; currentPin?: string }): Promise<VaultFolder> {
    try {
      const res = await fetch(`/api/folders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to update folder');
      }
      return json.folder;
    } catch (err: any) {
      if (err.message && err.message.includes('PIN')) {
        throw err;
      }
      console.warn('Server folder update failed', err);
      throw err;
    }
  }

  async deleteFolder(id: string, pin?: string): Promise<{ success: boolean; trashEntry?: TrashItem }> {
    const res = await fetch(`/api/folders/${id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Failed to delete folder');
    }
    return json;
  }

  async addImage(data: { folderId: string; name: string; dataUri: string; sizeBytes?: number; width?: number; height?: number; tags?: string[] }): Promise<VaultImage> {
    const res = await fetch('/api/images', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Failed to save image');
    }
    return json.image;
  }

  async addImagesBatch(folderId: string, images: Array<{ name: string; dataUri: string; sizeBytes?: number; width?: number; height?: number; tags?: string[] }>): Promise<VaultImage[]> {
    const res = await fetch('/api/images/batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ folderId, images }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Failed to upload images');
    }
    return json.images;
  }

  async updateImage(id: string, data: { name?: string; folderId?: string; tags?: string[] }): Promise<VaultImage> {
    const res = await fetch(`/api/images/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Failed to update image');
    }
    return json.image;
  }

  async deleteImage(id: string): Promise<TrashItem> {
    const res = await fetch(`/api/images/${id}`, {
      method: 'DELETE',
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Failed to delete image');
    }
    return json.trashEntry;
  }

  async restoreTrashItem(id: string): Promise<void> {
    const res = await fetch(`/api/trash/restore/${id}`, {
      method: 'POST',
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Failed to restore item');
    }
  }

  async restoreAllTrash(): Promise<void> {
    const res = await fetch('/api/trash/restore-all', {
      method: 'POST',
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Failed to restore all items');
    }
  }

  async permanentlyDeleteTrashItem(id: string): Promise<void> {
    const res = await fetch(`/api/trash/${id}`, {
      method: 'DELETE',
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Failed to delete item permanently');
    }
  }

  async emptyTrash(): Promise<void> {
    const res = await fetch('/api/trash', {
      method: 'DELETE',
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Failed to empty trash');
    }
  }

  async importData(data: VaultStore, mode: 'merge' | 'replace' = 'merge'): Promise<void> {
    const res = await fetch('/api/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, mode }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || 'Failed to import data');
    }
  }
}

export const vaultApi = new VaultApiService();
