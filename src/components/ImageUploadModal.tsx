import React, { useState, useRef } from 'react';
import { 
  X, 
  UploadCloud, 
  AlertCircle,
  Plus
} from 'lucide-react';
import { VaultFolder } from '../types';

interface ImageUploadModalProps {
  isOpen: boolean;
  folder: VaultFolder | null;
  onClose: () => void;
  onUploadBatch: (images: Array<{ name: string; dataUri: string; sizeBytes: number; width: number; height: number; tags?: string[] }>) => Promise<void>;
}

interface PendingImage {
  id: string;
  name: string;
  dataUri: string;
  sizeBytes: number;
  width: number;
  height: number;
  previewUrl: string;
}

export const ImageUploadModal: React.FC<ImageUploadModalProps> = ({
  isOpen,
  folder,
  onClose,
  onUploadBatch,
}) => {
  const [pendingImages, setPendingImages] = useState<PendingImage[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen || !folder) return null;

  const processFiles = (files: FileList | File[]) => {
    setError(null);
    const fileArray = Array.from(files);

    const imageFiles = fileArray.filter((file) => file.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      setError('SELECT VALID IMAGE ASSET FILES (PNG, JPG, WEBP, GIF, SVG)');
      return;
    }

    imageFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUri = e.target?.result as string;
        if (!dataUri) return;

        const img = new Image();
        img.onload = () => {
          setPendingImages((prev) => [
            ...prev,
            {
              id: 'pending_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
              name: file.name.replace(/\.[^/.]+$/, ''),
              dataUri,
              sizeBytes: file.size,
              width: img.naturalWidth || 1920,
              height: img.naturalHeight || 1080,
              previewUrl: dataUri,
            },
          ]);
        };
        img.src = dataUri;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleRemovePending = (id: string) => {
    setPendingImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleNameChange = (id: string, newName: string) => {
    setPendingImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, name: newName } : img))
    );
  };

  const handleSubmit = async () => {
    if (pendingImages.length === 0) {
      setError('Select at least one image to upload');
      return;
    }

    try {
      setIsUploading(true);
      setError(null);
      await onUploadBatch(
        pendingImages.map((img) => ({
          name: img.name,
          dataUri: img.dataUri,
          sizeBytes: img.sizeBytes,
          width: img.width,
          height: img.height,
        }))
      );
      setPendingImages([]);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to upload images');
    } finally {
      setIsUploading(false);
    }
  };

  const totalSizeMb = (
    pendingImages.reduce((sum, img) => sum + img.sizeBytes, 0) /
    (1024 * 1024)
  ).toFixed(2);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        id="image-upload-modal"
        className="w-full max-w-2xl bg-[#111114] border-2 border-slate-700 p-6 shadow-[10px_10px_0px_0px_rgba(0,0,0,0.8)] overflow-y-auto max-h-[90vh] text-slate-100 flex flex-col justify-between"
      >
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 border border-indigo-400 flex items-center justify-center text-white">
                <UploadCloud className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold uppercase tracking-tight text-white font-display">
                  UPLOAD ASSETS &rarr; &ldquo;{folder.name}&rdquo;
                </h2>
                <p className="text-[11px] font-mono text-slate-400 uppercase">
                  Batch drop or select high resolution image assets
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 bg-[#1A1A1E] border border-slate-700 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {error && (
            <div className="mt-3 p-2.5 bg-rose-950 border border-rose-600 text-xs font-mono font-bold uppercase text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Hidden File Input */}
          <input
            type="file"
            ref={fileInputRef}
            multiple
            accept="image/*"
            onChange={(e) => {
              if (e.target.files) processFiles(e.target.files);
            }}
            className="hidden"
          />

          {/* Drag and Drop Zone */}
          <div
            id="image-dropzone-box"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`mt-4 w-full border-2 border-dashed p-6 text-center cursor-pointer transition-all duration-150 ${
              isDragging
                ? 'border-indigo-400 bg-indigo-950/40'
                : 'border-slate-700 hover:border-indigo-500 bg-[#1A1A1E]'
            }`}
          >
            <div className="w-10 h-10 bg-[#111114] border border-slate-700 text-indigo-400 flex items-center justify-center mx-auto mb-2">
              <UploadCloud className="w-5 h-5 animate-pulse" />
            </div>
            <h4 className="text-xs font-mono font-bold uppercase text-white">
              DRAG & DROP ASSETS HERE, OR <span className="text-indigo-400 underline">BROWSE SYSTEM</span>
            </h4>
            <p className="text-[10px] font-mono text-slate-400 mt-1 uppercase">
              Supports PNG, JPG, JPEG, WEBP, GIF, SVG (Multi-file queue supported)
            </p>
          </div>

          {/* Pending Images Preview List */}
          {pendingImages.length > 0 && (
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400 uppercase">
                <span className="font-bold text-slate-200">
                  UPLOAD QUEUE ({pendingImages.length} ITEMS, {totalSizeMb} MB)
                </span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>ADD MORE</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-56 overflow-y-auto p-2 bg-[#0A0A0C] border border-slate-800">
                {pendingImages.map((img) => (
                  <div
                    key={img.id}
                    className="relative group bg-[#111114] border border-slate-700 p-1.5 flex flex-col"
                  >
                    <div className="w-full h-20 overflow-hidden bg-black relative border border-slate-800">
                      <img
                        src={img.previewUrl}
                        alt={img.name}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemovePending(img.id)}
                        className="absolute top-1 right-1 p-1 bg-rose-950 text-rose-300 hover:text-white border border-rose-600 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remove"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={img.name}
                      onChange={(e) => handleNameChange(img.id, e.target.value)}
                      className="mt-1.5 w-full bg-[#1A1A1E] border border-slate-700 focus:border-indigo-500 px-1.5 py-0.5 text-[10px] font-mono text-slate-200 outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 mt-4 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-[#1A1A1E] border border-slate-700 hover:bg-slate-800 text-xs font-mono uppercase font-bold text-slate-300 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            id="btn-confirm-upload"
            onClick={handleSubmit}
            disabled={isUploading || pendingImages.length === 0}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold uppercase tracking-widest border-b-4 border-indigo-900 active:translate-y-[1px] transition-all disabled:opacity-40"
          >
            {isUploading ? 'SAVING ASSETS...' : `UPLOAD ${pendingImages.length} ASSETS`}
          </button>
        </div>

      </div>
    </div>
  );
};

