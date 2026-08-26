import React, { useState, useEffect, useCallback } from 'react';
import { 
  FolderPlus, 
  Trash2, 
  DownloadCloud, 
  UploadCloud, 
  Search, 
  ShieldCheck, 
  Lock, 
  Sparkles, 
  Layers, 
  HardDrive,
  Bot,
  Sliders,
  Folder as FolderIcon,
  Image as ImageIcon,
  FolderOpen
} from 'lucide-react';
import { VaultFolder, VaultImage, TrashItem, VaultStore, GridSize } from './types';
import { vaultApi } from './services/api';
import { Header } from './components/Header';
import { FolderCard } from './components/FolderCard';
import { FolderView } from './components/FolderView';
import { SizeControlBar } from './components/SizeControlBar';
import { CreateFolderModal } from './components/CreateFolderModal';
import { EditFolderModal } from './components/EditFolderModal';
import { PinUnlockModal } from './components/PinUnlockModal';
import { ImageModal } from './components/ImageModal';
import { ImageUploadModal } from './components/ImageUploadModal';
import { RecycleBinModal } from './components/RecycleBinModal';
import { ImportExportModal } from './components/ImportExportModal';
import { BotAssistantModal } from './components/BotAssistantModal';
import { Toast, ToastMessage } from './components/Toast';
import JSZip from 'jszip';

export default function App() {
  // Main Data State
  const [vaultData, setVaultData] = useState<VaultStore>({
    folders: [],
    images: [],
    trash: [],
  });
  const [isLoading, setIsLoading] = useState(true);

  // Active View State
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [gridSize, setGridSize] = useState<GridSize>('medium');

  // Modals State
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState<VaultFolder | null>(null);
  const [pinTargetFolder, setPinTargetFolder] = useState<VaultFolder | null>(null);
  const [selectedImage, setSelectedImage] = useState<VaultImage | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isRecycleBinOpen, setIsRecycleBinOpen] = useState(false);
  const [isImportExportOpen, setIsImportExportOpen] = useState(false);
  const [isBotAssistantOpen, setIsBotAssistantOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (text: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = 'toast_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Load vault data on startup
  const refreshVault = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await vaultApi.getVault();
      setVaultData(data);
    } catch (err) {
      console.error('Failed to load vault data:', err);
      addToast('Error loading vault data', 'error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshVault();
  }, [refreshVault]);

  // Current folder object if inside folder
  const currentFolder = vaultData.folders.find((f) => f.id === currentFolderId) || null;
  const currentFolderImages = currentFolder
    ? vaultData.images.filter((img) => img.folderId === currentFolder.id)
    : [];

  // Filtered folders by search query
  const filteredFolders = vaultData.folders.filter((f) => {
    const q = searchQuery.toLowerCase();
    return f.name.toLowerCase().includes(q);
  });

  // Filtered images in global search if searching across whole app
  const globalMatchingImages = searchQuery
    ? vaultData.images.filter((img) => {
        const q = searchQuery.toLowerCase();
        return (
          img.name.toLowerCase().includes(q) ||
          img.tags?.some((t) => t.toLowerCase().includes(q))
        );
      })
    : [];

  // =================== FOLDER ACTIONS ===================

  const handleOpenFolder = (folder: VaultFolder) => {
    if (folder.isLocked && folder.pin) {
      setPinTargetFolder(folder);
    } else {
      setCurrentFolderId(folder.id);
    }
  };

  const handlePinSuccess = (folder: VaultFolder) => {
    setCurrentFolderId(folder.id);
    addToast(`Folder "${folder.name}" unlocked`, 'success');
  };

  const handleCreateFolder = async (folderData: {
    name: string;
    coverImage?: string;
    colorTheme: string;
    isLocked: boolean;
    pin?: string;
  }) => {
    try {
      const newFolder = await vaultApi.createFolder(folderData);
      setVaultData((prev) => ({
        ...prev,
        folders: [newFolder, ...prev.folders],
      }));
      addToast(`Folder "${newFolder.name}" created successfully`, 'success');
    } catch (err: any) {
      addToast(err.message || 'Failed to create folder', 'error');
    }
  };

  const handleUpdateFolder = async (
    id: string,
    updatedData: {
      name: string;
      coverImage?: string;
      colorTheme: string;
      isLocked: boolean;
      pin?: string;
      currentPin?: string;
    }
  ) => {
    const updated = await vaultApi.updateFolder(id, updatedData);
    setVaultData((prev) => ({
      ...prev,
      folders: prev.folders.map((f) => (f.id === id ? updated : f)),
    }));
    addToast(`Folder "${updated.name}" updated`, 'success');
  };

  const handleDeleteFolder = async (folder: VaultFolder) => {
    try {
      const res = await vaultApi.deleteFolder(folder.id, folder.pin);
      if (res.success) {
        setVaultData((prev) => ({
          ...prev,
          folders: prev.folders.filter((f) => f.id !== folder.id),
          images: prev.images.filter((img) => img.folderId !== folder.id),
          trash: res.trashEntry ? [res.trashEntry, ...prev.trash] : prev.trash,
        }));
        if (currentFolderId === folder.id) {
          setCurrentFolderId(null);
        }
        addToast(`Folder "${folder.name}" moved to Recycle Bin`, 'info');
      }
    } catch (err: any) {
      addToast(err.message || 'Failed to delete folder', 'error');
    }
  };

  // =================== IMAGE ACTIONS ===================

  const handleUploadBatch = async (
    images: Array<{
      name: string;
      dataUri: string;
      sizeBytes: number;
      width: number;
      height: number;
      tags?: string[];
    }>
  ) => {
    if (!currentFolder) return;
    try {
      const addedImages = await vaultApi.addImagesBatch(currentFolder.id, images);
      setVaultData((prev) => ({
        ...prev,
        images: [...addedImages, ...prev.images],
        folders: prev.folders.map((f) =>
          f.id === currentFolder.id ? { ...f, updatedAt: Date.now() } : f
        ),
      }));
      addToast(`Uploaded ${addedImages.length} images to "${currentFolder.name}"`, 'success');
    } catch (err: any) {
      addToast(err.message || 'Failed to upload images', 'error');
      throw err;
    }
  };

  const handleUpdateImage = async (
    id: string,
    data: { name?: string; folderId?: string; tags?: string[] }
  ) => {
    try {
      const updated = await vaultApi.updateImage(id, data);
      setVaultData((prev) => ({
        ...prev,
        images: prev.images.map((img) => (img.id === id ? updated : img)),
      }));
      if (selectedImage && selectedImage.id === id) {
        setSelectedImage(updated);
      }
      addToast('Image updated', 'success');
    } catch (err: any) {
      addToast(err.message || 'Failed to update image', 'error');
    }
  };

  const handleDeleteImage = async (image: VaultImage) => {
    try {
      const trashEntry = await vaultApi.deleteImage(image.id);
      setVaultData((prev) => ({
        ...prev,
        images: prev.images.filter((img) => img.id !== image.id),
        trash: [trashEntry, ...prev.trash],
      }));
      if (selectedImage && selectedImage.id === image.id) {
        setSelectedImage(null);
      }
      addToast(`"${image.name}" moved to Recycle Bin`, 'info');
    } catch (err: any) {
      addToast(err.message || 'Failed to delete image', 'error');
    }
  };

  const handleDownloadImage = (
    image: VaultImage,
    customWidth?: number,
    customHeight?: number
  ) => {
    if (customWidth && customHeight && (customWidth !== image.width || customHeight !== image.height)) {
      // Create offscreen canvas to scale and download
      const canvas = document.createElement('canvas');
      canvas.width = customWidth;
      canvas.height = customHeight;
      const ctx = canvas.getContext('2d');
      const img = new Image();
      img.onload = () => {
        ctx?.drawImage(img, 0, 0, customWidth, customHeight);
        const scaledUri = canvas.toDataURL('image/jpeg', 0.95);
        const link = document.createElement('a');
        link.href = scaledUri;
        link.download = `${image.name}_${customWidth}x${customHeight}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        addToast(`Downloaded resized image (${customWidth}×${customHeight})`, 'success');
      };
      img.src = image.dataUri;
    } else {
      const link = document.createElement('a');
      link.href = image.dataUri;
      link.download = `${image.name}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      addToast(`Downloaded "${image.name}"`, 'success');
    }
  };

  const handleDownloadFolderZip = async (folder: VaultFolder) => {
    const folderImages = vaultData.images.filter((img) => img.folderId === folder.id);
    if (folderImages.length === 0) {
      addToast(`Folder "${folder.name}" is empty`, 'info');
      return;
    }

    try {
      addToast(`Compressing "${folder.name}" to ZIP...`, 'info');
      const zip = new JSZip();

      for (const img of folderImages) {
        if (img.dataUri.startsWith('data:image')) {
          const base64Data = img.dataUri.split(',')[1];
          const extension = img.dataUri.substring(img.dataUri.indexOf('/') + 1, img.dataUri.indexOf(';')) || 'png';
          zip.file(`${img.name.replace(/[/\\?%*:|"<>]/g, '_')}.${extension}`, base64Data, { base64: true });
        } else if (img.dataUri.startsWith('http')) {
          try {
            const res = await fetch(img.dataUri);
            const blob = await res.blob();
            zip.file(`${img.name.replace(/[/\\?%*:|"<>]/g, '_')}.jpg`, blob);
          } catch (e) {
            console.warn(e);
          }
        }
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${folder.name.replace(/[/\\?%*:|"<>]/g, '_')}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      addToast(`Downloaded ZIP for "${folder.name}"`, 'success');
    } catch (err: any) {
      addToast('Failed to create ZIP: ' + err.message, 'error');
    }
  };

  // =================== RECYCLE BIN ACTIONS ===================

  const handleRestoreTrashItem = async (id: string) => {
    try {
      await vaultApi.restoreTrashItem(id);
      await refreshVault();
      addToast('Item restored successfully', 'success');
    } catch (err: any) {
      addToast(err.message || 'Failed to restore item', 'error');
    }
  };

  const handleRestoreAllTrash = async () => {
    try {
      await vaultApi.restoreAllTrash();
      await refreshVault();
      addToast('All items restored from Recycle Bin', 'success');
    } catch (err: any) {
      addToast(err.message || 'Failed to restore items', 'error');
    }
  };

  const handlePermanentDeleteItem = async (id: string) => {
    try {
      await vaultApi.permanentlyDeleteTrashItem(id);
      setVaultData((prev) => ({
        ...prev,
        trash: prev.trash.filter((t) => t.id !== id),
      }));
      addToast('Item permanently deleted', 'info');
    } catch (err: any) {
      addToast(err.message || 'Failed to delete permanently', 'error');
    }
  };

  const handleEmptyTrash = async () => {
    try {
      await vaultApi.emptyTrash();
      setVaultData((prev) => ({
        ...prev,
        trash: [],
      }));
      addToast('Recycle Bin emptied', 'info');
    } catch (err: any) {
      addToast(err.message || 'Failed to empty bin', 'error');
    }
  };

  const handleImportData = async (data: VaultStore, mode: 'merge' | 'replace') => {
    await vaultApi.importData(data, mode);
    await refreshVault();
    addToast('Vault backup imported successfully', 'success');
  };

  // Folder Grid Column layouts based on gridSize
  const folderGridClasses = {
    compact: 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5',
    medium: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5',
    large: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6',
    huge: 'grid-cols-1 sm:grid-cols-2 gap-7',
  };

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-slate-100 flex flex-col selection:bg-indigo-600 selection:text-white font-sans antialiased">
      
      {/* Main App Header */}
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        trashCount={vaultData.trash.length}
        onOpenRecycleBin={() => setIsRecycleBinOpen(true)}
        onOpenCreateFolder={() => setIsCreateFolderOpen(true)}
        onOpenImportExport={() => setIsImportExportOpen(true)}
        onOpenBotAssistant={() => setIsBotAssistantOpen(true)}
        gridSize={gridSize}
        onGridSizeChange={setGridSize}
        currentFolderId={currentFolderId}
        onBackToRoot={() => setCurrentFolderId(null)}
        totalImagesCount={vaultData.images.length}
        totalFoldersCount={vaultData.folders.length}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-5">
        
        {currentFolder ? (
          /* INSIDE FOLDER VIEW */
          <FolderView
            folder={currentFolder}
            images={currentFolderImages}
            allFolders={vaultData.folders}
            gridSize={gridSize}
            onGridSizeChange={setGridSize}
            onBack={() => setCurrentFolderId(null)}
            onOpenUpload={() => setIsUploadOpen(true)}
            onEditFolder={(f) => setEditingFolder(f)}
            onDownloadFolderZip={handleDownloadFolderZip}
            onViewImage={(img) => setSelectedImage(img)}
            onDeleteImage={handleDeleteImage}
            onDownloadImage={(img) => handleDownloadImage(img)}
          />
        ) : (
          /* ROOT GALLERY / ALL FOLDERS VIEW */
          <div className="space-y-4">
            
            {/* Top Overview & Controls */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div>
                <h2 className="text-base font-bold uppercase tracking-tight text-white font-display flex items-center gap-2">
                  <span>DIRECTORIES</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 bg-[#1A1A1E] border border-slate-700 text-indigo-400 font-bold">
                    {filteredFolders.length} FOLDERS
                  </span>
                </h2>
                <p className="text-[11px] font-mono text-slate-400 uppercase mt-0.5">
                  Private storage directories with custom image covers and PIN credentials
                </p>
              </div>

              {/* Quick Actions */}
              <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                <button
                  id="btn-bot-quick"
                  onClick={() => setIsBotAssistantOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-[#111114] border border-slate-700 hover:border-indigo-400 text-indigo-300 hover:text-white text-xs font-mono font-bold uppercase transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,0.6)]"
                >
                  <Bot className="w-3.5 h-3.5 text-indigo-400" />
                  <span>BOT AGENT</span>
                </button>

                <button
                  id="btn-create-folder-main"
                  onClick={() => setIsCreateFolderOpen(true)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold uppercase border-b-2 border-indigo-900 active:translate-y-0.5 transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,0.8)]"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                  <span>NEW DIRECTORY</span>
                </button>
              </div>
            </div>

            {/* Folder Size Adjuster Toolbar */}
            <SizeControlBar
              gridSize={gridSize}
              onGridSizeChange={setGridSize}
              label="Folder Size"
              totalCount={filteredFolders.length}
            />

            {/* Folders Grid */}
            {filteredFolders.length === 0 ? (
              <div className="p-12 bg-[#111114] border-2 border-dashed border-slate-800 text-center flex flex-col items-center justify-center">
                <div className="w-12 h-12 bg-[#1A1A1E] border border-slate-800 flex items-center justify-center text-slate-500 mb-2">
                  <FolderIcon className="w-6 h-6 text-indigo-400" />
                </div>
                <h3 className="text-xs font-mono uppercase font-bold text-white">NO DIRECTORIES FOUND</h3>
                <p className="text-[11px] font-mono text-slate-400 uppercase mt-1 max-w-sm">
                  {searchQuery
                    ? `No directory matches filter "${searchQuery}".`
                    : 'Create your first personal directory to organize photo assets.'}
                </p>
                <button
                  onClick={() => setIsCreateFolderOpen(true)}
                  className="mt-3 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold uppercase border-b-2 border-indigo-900 shadow-md"
                >
                  CREATE DIRECTORY
                </button>
              </div>
            ) : (
              <div className={`grid ${folderGridClasses[gridSize]} animate-in fade-in duration-150`}>
                {filteredFolders.map((folder) => {
                  const imgCount = vaultData.images.filter((img) => img.folderId === folder.id).length;
                  return (
                    <FolderCard
                      key={folder.id}
                      folder={folder}
                      imageCount={imgCount}
                      gridSize={gridSize}
                      onOpenFolder={handleOpenFolder}
                      onEditFolder={(f) => setEditingFolder(f)}
                      onDeleteFolder={handleDeleteFolder}
                      onDownloadFolderZip={handleDownloadFolderZip}
                    />
                  );
                })}
              </div>
            )}

            {/* Global Search Results for Images if search query exists */}
            {searchQuery && globalMatchingImages.length > 0 && (
              <div className="mt-8 pt-6 border-t border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-mono uppercase font-bold text-white flex items-center gap-2">
                    <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
                    <span>MATCHING ASSETS ACROSS VAULT ({globalMatchingImages.length})</span>
                  </h3>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                  {globalMatchingImages.map((image) => (
                    <div
                      key={image.id}
                      onClick={() => setSelectedImage(image)}
                      className="group bg-[#111114] border border-slate-800 hover:border-indigo-500 cursor-pointer transition-all p-2"
                    >
                      <div className="w-full h-28 bg-black mb-2 overflow-hidden border border-slate-900">
                        <img
                          src={image.dataUri}
                          alt={image.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <h4 className="text-xs font-mono font-bold text-slate-200 truncate">{image.name}</h4>
                      <p className="text-[10px] font-mono text-slate-500 uppercase">
                        In {vaultData.folders.find((f) => f.id === image.folderId)?.name || 'Folder'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

      </main>

      {/* MODALS */}

      {/* 1. Create Folder Modal */}
      <CreateFolderModal
        isOpen={isCreateFolderOpen}
        onClose={() => setIsCreateFolderOpen(false)}
        onCreate={handleCreateFolder}
      />

      {/* 2. Edit Folder Modal */}
      <EditFolderModal
        isOpen={!!editingFolder}
        folder={editingFolder}
        onClose={() => setEditingFolder(null)}
        onUpdate={handleUpdateFolder}
        onDelete={handleDeleteFolder}
      />

      {/* 3. PIN Unlock Modal */}
      <PinUnlockModal
        isOpen={!!pinTargetFolder}
        folder={pinTargetFolder}
        onClose={() => setPinTargetFolder(null)}
        onSuccess={handlePinSuccess}
      />

      {/* 4. Fullscreen Lightbox & Image Dimension Editor Modal */}
      <ImageModal
        isOpen={!!selectedImage}
        image={selectedImage}
        folders={vaultData.folders}
        onClose={() => setSelectedImage(null)}
        onUpdate={handleUpdateImage}
        onDelete={handleDeleteImage}
        onDownload={handleDownloadImage}
      />

      {/* 5. Image Batch Upload Modal */}
      <ImageUploadModal
        isOpen={isUploadOpen}
        folder={currentFolder}
        onClose={() => setIsUploadOpen(false)}
        onUploadBatch={handleUploadBatch}
      />

      {/* 6. Recycle Bin Modal */}
      <RecycleBinModal
        isOpen={isRecycleBinOpen}
        trash={vaultData.trash}
        onClose={() => setIsRecycleBinOpen(false)}
        onRestoreItem={handleRestoreTrashItem}
        onRestoreAll={handleRestoreAllTrash}
        onPermanentDeleteItem={handlePermanentDeleteItem}
        onEmptyTrash={handleEmptyTrash}
        onDownloadItem={(item) => {
          if ('dataUri' in item) {
            handleDownloadImage(item as VaultImage);
          } else {
            handleDownloadFolderZip(item as VaultFolder);
          }
        }}
      />

      {/* 7. Import / Export Backup Modal */}
      <ImportExportModal
        isOpen={isImportExportOpen}
        vaultData={vaultData}
        onClose={() => setIsImportExportOpen(false)}
        onImportData={handleImportData}
      />

      {/* 8. Folder Bot Assistant Modal */}
      <BotAssistantModal
        isOpen={isBotAssistantOpen}
        vaultData={vaultData}
        onClose={() => setIsBotAssistantOpen(false)}
        onOpenFolder={handleOpenFolder}
        onEditFolder={(f) => setEditingFolder(f)}
        onDeleteFolder={handleDeleteFolder}
        onDownloadFolderZip={handleDownloadFolderZip}
      />

      {/* Floating Notifications Toaster */}
      <Toast toasts={toasts} onDismiss={removeToast} />

    </div>
  );
}
