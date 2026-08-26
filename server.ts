import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// High limit JSON parser for base64 image data
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ extended: true, limit: '100mb' }));

// Data storage file path
const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'vault_data.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

interface VaultFolder {
  id: string;
  name: string;
  coverImage?: string;
  colorTheme?: string;
  isLocked: boolean;
  pin?: string;
  createdAt: number;
  updatedAt: number;
}

interface VaultImage {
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

interface TrashItem {
  id: string;
  type: 'folder' | 'image';
  item: VaultFolder | VaultImage;
  deletedAt: number;
  associatedImages?: VaultImage[];
}

interface VaultStore {
  folders: VaultFolder[];
  images: VaultImage[];
  trash: TrashItem[];
}

// Initial sample data if file doesn't exist
const initialData: VaultStore = {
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

// Helper to read store
function readStore(): VaultStore {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const content = fs.readFileSync(DATA_FILE, 'utf8');
      return JSON.parse(content);
    }
  } catch (err) {
    console.error('Error reading data file, using defaults:', err);
  }
  // Initialize with initial data if file missing or invalid
  writeStore(initialData);
  return initialData;
}

// Helper to write store
function writeStore(data: VaultStore): boolean {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error writing data file:', err);
    return false;
  }
}

// =================== REST API ROUTES ===================

// GET full vault data
app.get('/api/vault', (req, res) => {
  const store = readStore();
  res.json({ success: true, data: store });
});

// CREATE / UPDATE Folder
app.post('/api/folders', (req, res) => {
  const { name, coverImage, colorTheme, isLocked, pin } = req.body;
  if (!name || typeof name !== 'string') {
    return res.status(400).json({ success: false, error: 'Folder name is required' });
  }

  const store = readStore();
  const newFolder: VaultFolder = {
    id: 'f_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    name: name.trim(),
    coverImage: coverImage || '',
    colorTheme: colorTheme || 'cyan',
    isLocked: !!isLocked,
    pin: isLocked ? (pin || '') : undefined,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  store.folders.unshift(newFolder);
  writeStore(store);
  res.json({ success: true, folder: newFolder });
});

// UPDATE Folder by ID
app.put('/api/folders/:id', (req, res) => {
  const { id } = req.params;
  const { name, coverImage, colorTheme, isLocked, pin, currentPin } = req.body;

  const store = readStore();
  const folderIndex = store.folders.findIndex(f => f.id === id);

  if (folderIndex === -1) {
    return res.status(404).json({ success: false, error: 'Folder not found' });
  }

  const existingFolder = store.folders[folderIndex];

  // If folder was locked, require pin check unless currentPin matches
  if (existingFolder.isLocked && existingFolder.pin) {
    if (currentPin !== existingFolder.pin) {
      return res.status(403).json({ success: false, error: 'Incorrect PIN code. Authorization required to edit.' });
    }
  }

  store.folders[folderIndex] = {
    ...existingFolder,
    name: name !== undefined ? name.trim() : existingFolder.name,
    coverImage: coverImage !== undefined ? coverImage : existingFolder.coverImage,
    colorTheme: colorTheme !== undefined ? colorTheme : existingFolder.colorTheme,
    isLocked: isLocked !== undefined ? !!isLocked : existingFolder.isLocked,
    pin: isLocked ? (pin !== undefined ? pin : existingFolder.pin) : undefined,
    updatedAt: Date.now(),
  };

  writeStore(store);
  res.json({ success: true, folder: store.folders[folderIndex] });
});

// DELETE Folder (Move to Trash)
app.delete('/api/folders/:id', (req, res) => {
  const { id } = req.params;
  const { pin } = req.body || {};

  const store = readStore();
  const folderIndex = store.folders.findIndex(f => f.id === id);

  if (folderIndex === -1) {
    return res.status(404).json({ success: false, error: 'Folder not found' });
  }

  const folder = store.folders[folderIndex];

  // If folder is locked, require pin verification
  if (folder.isLocked && folder.pin && pin !== folder.pin) {
    return res.status(403).json({ success: false, error: 'PIN verification required to delete locked folder.' });
  }

  // Remove folder and its images from active collections
  const associatedImages = store.images.filter(img => img.folderId === id);
  store.folders.splice(folderIndex, 1);
  store.images = store.images.filter(img => img.folderId !== id);

  // Add to trash
  const trashEntry: TrashItem = {
    id: 'trash_' + Date.now() + '_' + id,
    type: 'folder',
    item: folder,
    deletedAt: Date.now(),
    associatedImages: associatedImages,
  };

  store.trash.unshift(trashEntry);
  writeStore(store);
  res.json({ success: true, message: 'Folder moved to Recycle Bin', trashEntry });
});

// UPLOAD / ADD Image(s)
app.post('/api/images', (req, res) => {
  const { folderId, name, dataUri, sizeBytes, width, height, tags } = req.body;

  if (!folderId || !dataUri) {
    return res.status(400).json({ success: false, error: 'folderId and dataUri are required' });
  }

  const store = readStore();
  const folder = store.folders.find(f => f.id === folderId);
  if (!folder) {
    return res.status(404).json({ success: false, error: 'Target folder not found' });
  }

  const newImage: VaultImage = {
    id: 'img_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    folderId,
    name: (name || 'Untitled Image').trim(),
    dataUri,
    sizeBytes: sizeBytes || Math.round((dataUri.length * 3) / 4),
    width: width || 0,
    height: height || 0,
    tags: Array.isArray(tags) ? tags : [],
    createdAt: Date.now(),
  };

  store.images.unshift(newImage);
  folder.updatedAt = Date.now();
  writeStore(store);
  res.json({ success: true, image: newImage });
});

// BATCH UPLOAD Images
app.post('/api/images/batch', (req, res) => {
  const { folderId, images } = req.body;

  if (!folderId || !Array.isArray(images) || images.length === 0) {
    return res.status(400).json({ success: false, error: 'folderId and images array are required' });
  }

  const store = readStore();
  const folder = store.folders.find(f => f.id === folderId);
  if (!folder) {
    return res.status(404).json({ success: false, error: 'Target folder not found' });
  }

  const addedImages: VaultImage[] = [];

  for (const item of images) {
    if (!item.dataUri) continue;
    const newImage: VaultImage = {
      id: 'img_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8),
      folderId,
      name: (item.name || 'Image ' + (addedImages.length + 1)).trim(),
      dataUri: item.dataUri,
      sizeBytes: item.sizeBytes || Math.round((item.dataUri.length * 3) / 4),
      width: item.width || 0,
      height: item.height || 0,
      tags: Array.isArray(item.tags) ? item.tags : [],
      createdAt: Date.now(),
    };
    store.images.unshift(newImage);
    addedImages.push(newImage);
  }

  folder.updatedAt = Date.now();
  writeStore(store);
  res.json({ success: true, count: addedImages.length, images: addedImages });
});

// UPDATE Image by ID
app.put('/api/images/:id', (req, res) => {
  const { id } = req.params;
  const { name, folderId, tags } = req.body;

  const store = readStore();
  const imageIndex = store.images.findIndex(img => img.id === id);

  if (imageIndex === -1) {
    return res.status(404).json({ success: false, error: 'Image not found' });
  }

  const existingImage = store.images[imageIndex];

  store.images[imageIndex] = {
    ...existingImage,
    name: name !== undefined ? name.trim() : existingImage.name,
    folderId: folderId !== undefined ? folderId : existingImage.folderId,
    tags: tags !== undefined ? tags : existingImage.tags,
  };

  writeStore(store);
  res.json({ success: true, image: store.images[imageIndex] });
});

// DELETE Image (Move to Trash)
app.delete('/api/images/:id', (req, res) => {
  const { id } = req.params;

  const store = readStore();
  const imageIndex = store.images.findIndex(img => img.id === id);

  if (imageIndex === -1) {
    return res.status(404).json({ success: false, error: 'Image not found' });
  }

  const image = store.images[imageIndex];
  store.images.splice(imageIndex, 1);

  const trashEntry: TrashItem = {
    id: 'trash_' + Date.now() + '_' + id,
    type: 'image',
    item: image,
    deletedAt: Date.now(),
  };

  store.trash.unshift(trashEntry);
  writeStore(store);
  res.json({ success: true, message: 'Image moved to Recycle Bin', trashEntry });
});

// RECYCLE BIN: Get All Trash
app.get('/api/trash', (req, res) => {
  const store = readStore();
  res.json({ success: true, trash: store.trash });
});

// RECYCLE BIN: Restore single item
app.post('/api/trash/restore/:id', (req, res) => {
  const { id } = req.params;

  const store = readStore();
  const trashIndex = store.trash.findIndex(t => t.id === id);

  if (trashIndex === -1) {
    return res.status(404).json({ success: false, error: 'Item not found in Recycle Bin' });
  }

  const trashItem = store.trash[trashIndex];

  if (trashItem.type === 'folder') {
    const folder = trashItem.item as VaultFolder;
    // Restore folder if ID not already taken
    if (!store.folders.some(f => f.id === folder.id)) {
      store.folders.unshift(folder);
    }
    // Restore associated images
    if (trashItem.associatedImages && trashItem.associatedImages.length > 0) {
      for (const img of trashItem.associatedImages) {
        if (!store.images.some(existing => existing.id === img.id)) {
          store.images.unshift(img);
        }
      }
    }
  } else if (trashItem.type === 'image') {
    const image = trashItem.item as VaultImage;
    // Check if parent folder still exists; if not, link to first available folder or root
    const folderExists = store.folders.some(f => f.id === image.folderId);
    if (!folderExists && store.folders.length > 0) {
      image.folderId = store.folders[0].id;
    }
    if (!store.images.some(existing => existing.id === image.id)) {
      store.images.unshift(image);
    }
  }

  store.trash.splice(trashIndex, 1);
  writeStore(store);
  res.json({ success: true, message: 'Item restored successfully', restoredId: id });
});

// RECYCLE BIN: Restore ALL items
app.post('/api/trash/restore-all', (req, res) => {
  const store = readStore();

  for (const trashItem of store.trash) {
    if (trashItem.type === 'folder') {
      const folder = trashItem.item as VaultFolder;
      if (!store.folders.some(f => f.id === folder.id)) {
        store.folders.unshift(folder);
      }
      if (trashItem.associatedImages) {
        for (const img of trashItem.associatedImages) {
          if (!store.images.some(existing => existing.id === img.id)) {
            store.images.unshift(img);
          }
        }
      }
    } else if (trashItem.type === 'image') {
      const image = trashItem.item as VaultImage;
      const folderExists = store.folders.some(f => f.id === image.folderId);
      if (!folderExists && store.folders.length > 0) {
        image.folderId = store.folders[0].id;
      }
      if (!store.images.some(existing => existing.id === image.id)) {
        store.images.unshift(image);
      }
    }
  }

  const restoredCount = store.trash.length;
  store.trash = [];
  writeStore(store);
  res.json({ success: true, message: `Restored ${restoredCount} items successfully` });
});

// RECYCLE BIN: Permanently delete single item
app.delete('/api/trash/:id', (req, res) => {
  const { id } = req.params;

  const store = readStore();
  const trashIndex = store.trash.findIndex(t => t.id === id);

  if (trashIndex === -1) {
    return res.status(404).json({ success: false, error: 'Item not found in Recycle Bin' });
  }

  store.trash.splice(trashIndex, 1);
  writeStore(store);
  res.json({ success: true, message: 'Item permanently deleted' });
});

// RECYCLE BIN: Empty Entire Bin (1-click delete all)
app.delete('/api/trash', (req, res) => {
  const store = readStore();
  const count = store.trash.length;
  store.trash = [];
  writeStore(store);
  res.json({ success: true, message: `Recycle Bin emptied (${count} items permanently removed)` });
});

// EXPORT Full Backup
app.get('/api/export', (req, res) => {
  const store = readStore();
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename=images_vault_backup_${Date.now()}.json`);
  res.send(JSON.stringify(store, null, 2));
});

// IMPORT Full Backup
app.post('/api/import', (req, res) => {
  const { folders, images, trash, mode } = req.body;

  if (!Array.isArray(folders)) {
    return res.status(400).json({ success: false, error: 'Invalid backup format: folders array is required' });
  }

  const store = readStore();

  if (mode === 'replace') {
    store.folders = folders;
    store.images = Array.isArray(images) ? images : [];
    store.trash = Array.isArray(trash) ? trash : [];
  } else {
    // Merge mode (default)
    for (const f of folders) {
      const idx = store.folders.findIndex(existing => existing.id === f.id);
      if (idx >= 0) {
        store.folders[idx] = f;
      } else {
        store.folders.push(f);
      }
    }
    if (Array.isArray(images)) {
      for (const img of images) {
        const idx = store.images.findIndex(existing => existing.id === img.id);
        if (idx >= 0) {
          store.images[idx] = img;
        } else {
          store.images.push(img);
        }
      }
    }
    if (Array.isArray(trash)) {
      for (const t of trash) {
        if (!store.trash.some(existing => existing.id === t.id)) {
          store.trash.push(t);
        }
      }
    }
  }

  writeStore(store);
  res.json({ success: true, message: 'Data imported successfully', store });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Start Server with Vite Middleware
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Images Vault Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
