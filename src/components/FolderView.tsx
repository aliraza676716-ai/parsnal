import React, { useState } from 'react';
import { 
  ArrowLeft, 
  UploadCloud, 
  Download, 
  Edit3, 
  Lock, 
  Search, 
  Image as ImageIcon,
  CheckSquare,
  Square
} from 'lucide-react';
import { VaultFolder, VaultImage, GridSize, ViewLayout } from '../types';
import { ImageCard } from './ImageCard';
import { SizeControlBar } from './SizeControlBar';

interface FolderViewProps {
  folder: VaultFolder;
  images: VaultImage[];
  allFolders: VaultFolder[];
  gridSize: GridSize;
  onGridSizeChange: (size: GridSize) => void;
  onBack: () => void;
  onOpenUpload: () => void;
  onEditFolder: (folder: VaultFolder) => void;
  onDownloadFolderZip: (folder: VaultFolder) => void;
  onViewImage: (image: VaultImage) => void;
  onDeleteImage: (image: VaultImage) => void;
  onDownloadImage: (image: VaultImage) => void;
}

export const FolderView: React.FC<FolderViewProps> = ({
  folder,
  images,
  allFolders,
  gridSize,
  onGridSizeChange,
  onBack,
  onOpenUpload,
  onEditFolder,
  onDownloadFolderZip,
  onViewImage,
  onDeleteImage,
  onDownloadImage,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [layout, setLayout] = useState<ViewLayout>('grid');
  const [selectedImageIds, setSelectedImageIds] = useState<string[]>([]);

  // Filter images by inside-folder search query
  const filteredImages = images.filter((img) => {
    const q = searchQuery.toLowerCase();
    const nameMatch = img.name.toLowerCase().includes(q);
    const tagMatch = img.tags?.some((t) => t.toLowerCase().includes(q));
    return nameMatch || tagMatch;
  });

  const totalBytes = images.reduce((acc, img) => acc + (img.sizeBytes || 0), 0);
  const totalMb = (totalBytes / (1024 * 1024)).toFixed(2);

  const handleToggleSelect = (image: VaultImage) => {
    setSelectedImageIds((prev) =>
      prev.includes(image.id) ? prev.filter((id) => id !== image.id) : [...prev, image.id]
    );
  };

  const handleSelectAll = () => {
    if (selectedImageIds.length === filteredImages.length) {
      setSelectedImageIds([]);
    } else {
      setSelectedImageIds(filteredImages.map((img) => img.id));
    }
  };

  // Dynamic grid column classes
  const gridColumnClass = {
    compact: 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3',
    medium: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4',
    large: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5',
    huge: 'grid-cols-1 sm:grid-cols-2 gap-6',
  };

  return (
    <div id="folder-view-container" className="space-y-6 animate-in fade-in duration-200">
      
      {/* Top Banner / Geometric Breadcrumb Header */}
      <div className="relative bg-[#111114] border-2 border-slate-800 p-5 shadow-[6px_6px_0px_0px_rgba(0,0,0,0.6)]">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          
          {/* Left: Back button & Folder info */}
          <div className="flex items-center gap-4">
            <button
              id="btn-back-to-folders"
              onClick={onBack}
              className="p-2.5 bg-[#1A1A1E] border border-slate-700 hover:border-indigo-400 text-slate-300 hover:text-white shadow-sm transition-all active:scale-95 group"
              title="Back to all folders"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            </button>

            {/* Folder Custom Image Icon / Thumbnail */}
            <div className="w-12 h-12 bg-[#1A1A1E] border border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
              {folder.coverImage ? (
                <img
                  src={folder.coverImage}
                  alt={folder.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <ImageIcon className="w-6 h-6 text-indigo-400" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg md:text-xl font-bold uppercase italic tracking-tight text-white font-display">
                  {folder.name}
                </h2>
                {folder.isLocked && (
                  <span className="flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase bg-rose-950 border border-rose-600 text-rose-300">
                    <Lock className="w-2.5 h-2.5" />
                    <span>PIN LOCKED</span>
                  </span>
                )}
              </div>
              <p className="text-[11px] font-mono text-slate-400 mt-0.5 flex items-center gap-2 uppercase">
                <span>{images.length} ASSETS</span>
                <span className="text-slate-600">|</span>
                <span>{totalMb} MB</span>
                <span className="text-slate-600">|</span>
                <span>{new Date(folder.createdAt).toLocaleDateString()}</span>
              </p>
            </div>
          </div>

          {/* Right: Geometric Actions */}
          <div className="flex items-center gap-2 flex-wrap w-full md:w-auto justify-end">
            
            {/* Edit Folder */}
            <button
              id="btn-edit-current-folder"
              onClick={() => onEditFolder(folder)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1A1A1E] border border-slate-700 hover:border-indigo-400 text-slate-300 hover:text-white text-xs font-mono font-bold uppercase tracking-wider transition-all"
              title="Edit folder name, icon, or lock"
            >
              <Edit3 className="w-3.5 h-3.5 text-indigo-400" />
              <span>Edit</span>
            </button>

            {/* Download Folder as ZIP */}
            <button
              id="btn-download-folder-zip"
              onClick={() => onDownloadFolderZip(folder)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1A1A1E] border border-slate-700 hover:border-emerald-400 text-slate-300 hover:text-white text-xs font-mono font-bold uppercase tracking-wider transition-all"
              title="Download all images in this folder as ZIP"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>Export ZIP</span>
            </button>

            {/* Upload Images */}
            <button
              id="btn-open-upload-modal"
              onClick={onOpenUpload}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold uppercase tracking-widest border-b-4 border-indigo-900 active:translate-y-[1px] active:border-b-2 transition-all"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload Assets</span>
            </button>

          </div>

        </div>

      </div>

      {/* Controls & Size Toolbar */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          
          {/* Inside Folder Search Bar */}
          <div className="relative w-full sm:w-80">
            <div className="relative flex items-center bg-[#1A1A1E] border border-slate-700 px-3 py-1.5 focus-within:border-indigo-500">
              <Search className="w-3.5 h-3.5 text-slate-500 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search assets in this folder..."
                className="bg-transparent border-none outline-none text-xs px-2 w-full text-slate-200 placeholder-slate-500 font-mono"
              />
            </div>
          </div>

          {/* Select all toggle */}
          {images.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleSelectAll}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1A1A1E] border border-slate-700 text-slate-300 hover:text-white text-xs font-mono uppercase font-bold"
              >
                {selectedImageIds.length === filteredImages.length ? (
                  <CheckSquare className="w-3.5 h-3.5 text-indigo-400" />
                ) : (
                  <Square className="w-3.5 h-3.5 text-slate-500" />
                )}
                <span>Select All ({selectedImageIds.length})</span>
              </button>
            </div>
          )}

        </div>

        {/* Dynamic Size & Zoom Control Bar */}
        <SizeControlBar
          gridSize={gridSize}
          onGridSizeChange={onGridSizeChange}
          layout={layout}
          onLayoutChange={setLayout}
          label="ASSET SCALE"
          totalCount={filteredImages.length}
        />
      </div>

      {/* Images Grid / Empty State */}
      {images.length === 0 ? (
        <div className="p-12 bg-[#111114] border-2 border-dashed border-slate-800 text-center flex flex-col items-center justify-center">
          <div className="w-12 h-12 bg-[#1A1A1E] border border-slate-700 flex items-center justify-center text-indigo-400 mb-3">
            <UploadCloud className="w-6 h-6 animate-pulse" />
          </div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white font-mono">FOLDER CONTAINS NO ASSETS</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm font-mono">
            Upload images to &ldquo;{folder.name}&rdquo;. High resolution files, batch drag-and-drop, and sizing supported.
          </p>
          <button
            onClick={onOpenUpload}
            className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold uppercase tracking-widest border-b-4 border-indigo-900 active:translate-y-[1px] transition-all"
          >
            Upload Images Now
          </button>
        </div>
      ) : filteredImages.length === 0 ? (
        <div className="p-10 text-center text-slate-400 text-xs font-mono uppercase bg-[#111114] border border-slate-800">
          No assets matched query &ldquo;{searchQuery}&rdquo;.
        </div>
      ) : (
        <div className={`grid ${gridColumnClass[gridSize]} animate-in fade-in duration-300`}>
          {filteredImages.map((image) => (
            <ImageCard
              key={image.id}
              image={image}
              gridSize={gridSize}
              onView={onViewImage}
              onDelete={onDeleteImage}
              onDownload={onDownloadImage}
              isSelected={selectedImageIds.includes(image.id)}
              onToggleSelect={handleToggleSelect}
            />
          ))}
        </div>
      )}

    </div>
  );
};
