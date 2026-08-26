import React, { useState } from 'react';
import { 
  Eye, 
  Download, 
  Trash2, 
  Tag, 
  Maximize2, 
  Check, 
  Sparkles
} from 'lucide-react';
import { VaultImage, GridSize } from '../types';

interface ImageCardProps {
  image: VaultImage;
  gridSize: GridSize;
  onView: (image: VaultImage) => void;
  onDelete: (image: VaultImage) => void;
  onDownload: (image: VaultImage) => void;
  isSelected?: boolean;
  onToggleSelect?: (image: VaultImage) => void;
}

export const ImageCard: React.FC<ImageCardProps> = ({
  image,
  gridSize,
  onView,
  onDelete,
  onDownload,
  isSelected = false,
  onToggleSelect,
}) => {
  const [isLoaded, setIsLoaded] = useState(false);

  // Format bytes
  const formatSize = (bytes: number) => {
    if (!bytes) return '0 KB';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const cardHeightMap = {
    compact: 'h-36',
    medium: 'h-48',
    large: 'h-64',
    huge: 'h-80',
  };

  return (
    <div
      id={`image-card-${image.id}`}
      className={`group relative flex flex-col bg-[#1A1A1E] border-2 ${
        isSelected ? 'border-indigo-400 shadow-[6px_6px_0px_0px_rgba(99,102,241,0.5)]' : 'border-slate-800 hover:border-indigo-500 shadow-[6px_6px_0px_0px_rgba(79,70,229,0.12)]'
      } transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 select-none`}
    >
      {/* Image Preview Container */}
      <div 
        onClick={() => onView(image)}
        className={`w-full ${cardHeightMap[gridSize]} relative bg-[#0F0F12] flex items-center justify-center cursor-pointer overflow-hidden`}
      >
        <img
          src={image.dataUri}
          alt={image.name}
          referrerPolicy="no-referrer"
          onLoad={() => setIsLoaded(true)}
          className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Loading skeleton */}
        {!isLoaded && (
          <div className="absolute inset-0 bg-[#1A1A1E] animate-pulse flex items-center justify-center text-slate-500 text-xs font-mono">
            FETCHING...
          </div>
        )}

        {/* Top Floating Badge: File Size & Selection */}
        <div className="absolute top-2 left-2 right-2 flex items-center justify-between pointer-events-none">
          <span className="px-1.5 py-0.5 bg-black/90 border border-slate-700 text-[9px] font-mono text-slate-300 uppercase">
            {formatSize(image.sizeBytes)}
          </span>

          {onToggleSelect && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleSelect(image);
              }}
              className={`pointer-events-auto w-5 h-5 flex items-center justify-center transition-all ${
                isSelected 
                  ? 'bg-indigo-600 border border-indigo-400 text-white' 
                  : 'bg-black/80 border border-slate-700 text-transparent hover:text-slate-400'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Hover Overlay with Quick Action Buttons */}
        <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2.5">
          <div className="flex items-center justify-center gap-2">
            <button
              id={`btn-view-${image.id}`}
              onClick={(e) => {
                e.stopPropagation();
                onView(image);
              }}
              className="p-2 bg-[#111114] border border-slate-700 hover:border-indigo-400 text-indigo-400 hover:text-white transition-all shadow-md active:scale-95"
              title="View Full Resolution & Edit"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>

            <button
              id={`btn-download-${image.id}`}
              onClick={(e) => {
                e.stopPropagation();
                onDownload(image);
              }}
              className="p-2 bg-[#111114] border border-slate-700 hover:border-emerald-400 text-emerald-400 hover:text-white transition-all shadow-md active:scale-95"
              title="Download Image"
            >
              <Download className="w-3.5 h-3.5" />
            </button>

            <button
              id={`btn-delete-${image.id}`}
              onClick={(e) => {
                e.stopPropagation();
                onDelete(image);
              }}
              className="p-2 bg-[#111114] border border-slate-700 hover:border-rose-400 text-rose-400 hover:text-white transition-all shadow-md active:scale-95"
              title="Move to Trash"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Card Info Footer */}
      <div className="p-2.5 bg-[#111114] border-t border-slate-800">
        <h4 
          onClick={() => onView(image)}
          className="text-xs font-bold font-mono text-slate-200 truncate group-hover:text-indigo-400 transition-colors cursor-pointer uppercase"
          title={image.name}
        >
          {image.name}
        </h4>

        {/* Tags or Dimensions */}
        <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 mt-1">
          {image.width && image.height ? (
            <span>{image.width}×{image.height}</span>
          ) : (
            <span>{new Date(image.createdAt).toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' })}</span>
          )}

          {image.tags && image.tags.length > 0 ? (
            <span className="px-1 py-0.2 bg-[#1A1A1E] border border-slate-700 text-indigo-400 text-[9px] uppercase font-mono">
              #{image.tags[0]}
            </span>
          ) : null}
        </div>
      </div>

    </div>
  );
};

