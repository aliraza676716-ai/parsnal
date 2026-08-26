import React, { useState } from 'react';
import { 
  Lock, 
  Unlock, 
  Folder, 
  MoreVertical, 
  Edit3, 
  Trash2, 
  Image as ImageIcon, 
  Bot, 
  Download, 
  Sparkles,
  Maximize2
} from 'lucide-react';
import { VaultFolder, GridSize } from '../types';

interface FolderCardProps {
  folder: VaultFolder;
  imageCount: number;
  gridSize: GridSize;
  onOpenFolder: (folder: VaultFolder) => void;
  onEditFolder: (folder: VaultFolder) => void;
  onDeleteFolder: (folder: VaultFolder) => void;
  onDownloadFolderZip: (folder: VaultFolder) => void;
}

export const FolderCard: React.FC<FolderCardProps> = ({
  folder,
  imageCount,
  gridSize,
  onOpenFolder,
  onEditFolder,
  onDeleteFolder,
  onDownloadFolderZip,
}) => {
  const [showMenu, setShowMenu] = useState(false);

  // Geometric style theme
  const cardSizeClasses = {
    compact: 'p-3 min-h-[170px]',
    medium: 'p-4 min-h-[220px]',
    large: 'p-5 min-h-[280px]',
    huge: 'p-6 min-h-[340px]',
  };

  const imagePreviewHeight = {
    compact: 'h-24',
    medium: 'h-32',
    large: 'h-44',
    huge: 'h-60',
  };

  return (
    <div
      id={`folder-card-${folder.id}`}
      className={`group relative flex flex-col justify-between bg-[#1A1A1E] hover:bg-[#1f1f24] border-2 border-slate-800 hover:border-indigo-500 ${cardSizeClasses[gridSize]} transition-all duration-200 shadow-[6px_6px_0px_0px_rgba(79,70,229,0.12)] hover:shadow-[8px_8px_0px_0px_rgba(79,70,229,0.25)] hover:-translate-x-0.5 hover:-translate-y-0.5 cursor-pointer select-none`}
      onClick={() => onOpenFolder(folder)}
    >
      {/* Top Floating Geometric Bot Assistant / Action Button */}
      <div className="flex items-center justify-between w-full z-10 mb-2">
        
        {/* Status Indicator Chip */}
        <div className="flex items-center gap-1.5">
          {folder.isLocked ? (
            <span className="flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase tracking-wider bg-rose-950/90 border border-rose-600/60 text-rose-300">
              <Lock className="w-2.5 h-2.5 text-rose-400" />
              <span>PIN Locked</span>
            </span>
          ) : (
            <span className="flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase tracking-wider bg-slate-900 border border-slate-700 text-slate-400">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-none"></span>
              <span>Open</span>
            </span>
          )}
        </div>

        {/* Action / Bot Trigger Button */}
        <div className="relative" onClick={(e) => e.stopPropagation()}>
          <button
            id={`folder-bot-btn-${folder.id}`}
            onClick={() => setShowMenu(!showMenu)}
            className="w-7 h-7 bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center border border-indigo-400 shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)] transition-all hover:scale-105"
            title="Folder Bot & Action Menu"
          >
            <Bot className="w-3.5 h-3.5 text-white" />
          </button>

          {/* Quick Geometric Action Popup Menu */}
          {showMenu && (
            <>
              <div 
                className="fixed inset-0 z-20" 
                onClick={() => setShowMenu(false)} 
              />
              <div className="absolute right-0 mt-2 w-48 bg-[#111114] border-2 border-indigo-500/80 p-2 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.8)] z-30 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-2 py-1 text-[9px] font-mono uppercase font-bold tracking-widest text-indigo-400 border-b border-slate-800 mb-1 flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-indigo-500"></div>
                  <span>Folder Controls</span>
                </div>

                <button
                  id={`btn-action-open-${folder.id}`}
                  onClick={() => {
                    setShowMenu(false);
                    onOpenFolder(folder);
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 text-[11px] font-mono uppercase font-bold text-slate-200 hover:text-indigo-400 hover:bg-slate-800/80 text-left transition-colors"
                >
                  <div className="w-1.5 h-1.5 bg-indigo-500"></div>
                  <span>Open Folder</span>
                </button>

                <button
                  id={`btn-action-edit-${folder.id}`}
                  onClick={() => {
                    setShowMenu(false);
                    onEditFolder(folder);
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 text-[11px] font-mono uppercase font-bold text-slate-200 hover:text-indigo-400 hover:bg-slate-800/80 text-left transition-colors"
                >
                  <div className="w-1.5 h-1.5 bg-emerald-500"></div>
                  <span>Edit Name / PIN</span>
                </button>

                <button
                  id={`btn-action-zip-${folder.id}`}
                  onClick={() => {
                    setShowMenu(false);
                    onDownloadFolderZip(folder);
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 text-[11px] font-mono uppercase font-bold text-slate-200 hover:text-indigo-400 hover:bg-slate-800/80 text-left transition-colors"
                >
                  <div className="w-1.5 h-1.5 bg-cyan-500"></div>
                  <span>Download ZIP</span>
                </button>

                <div className="my-1 border-t border-slate-800"></div>

                <button
                  id={`btn-action-delete-${folder.id}`}
                  onClick={() => {
                    setShowMenu(false);
                    onDeleteFolder(folder);
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 text-[11px] font-mono uppercase font-bold text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 text-left transition-colors"
                >
                  <div className="w-1.5 h-1.5 bg-rose-500"></div>
                  <span>Move to Trash</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Center Visual: Uploaded Browser Image Icon / Geometric Cover Box */}
      <div className={`w-full ${imagePreviewHeight[gridSize]} overflow-hidden relative bg-[#111114] border border-slate-700 flex items-center justify-center my-1`}>
        {folder.coverImage ? (
          <img
            src={folder.coverImage}
            alt={folder.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center bg-gradient-to-br from-indigo-950/40 to-slate-900/60">
            {/* Geometric SVG cross-pattern background */}
            <svg className="w-10 h-10 text-indigo-500/50 mb-1" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="3">
              <rect x="5" y="5" width="90" height="90" stroke="currentColor" strokeWidth="2" fill="#1A1A1E" />
              <line x1="15" y1="15" x2="85" y2="85" />
              <line x1="85" y1="15" x2="15" y2="85" />
            </svg>
            <span className="text-[9px] font-mono uppercase tracking-widest text-indigo-400/80">
              {folder.name.substring(0, 8)}
            </span>
          </div>
        )}

        {/* Lock Overlay Shield if folder is locked */}
        {folder.isLocked && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-[1px] flex flex-col items-center justify-center gap-1">
            <div className="w-8 h-8 bg-rose-950 border-2 border-rose-500 flex items-center justify-center text-rose-400 shadow-md">
              <Lock className="w-4 h-4" />
            </div>
            <span className="text-[9px] font-mono uppercase font-bold text-rose-400">PIN Protected</span>
          </div>
        )}
      </div>

      {/* Bottom Info: Folder Title & Image Count in Geometric Monospace */}
      <div className="mt-2 pt-1.5 border-t border-slate-800">
        <h3 className="font-bold text-slate-100 text-xs md:text-sm uppercase italic tracking-tighter group-hover:text-indigo-400 transition-colors truncate">
          {folder.name}
        </h3>
        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mt-1">
          <span className="flex items-center gap-1">
            <span className="w-1 h-1 bg-indigo-500"></span>
            {imageCount} {imageCount === 1 ? 'FILE' : 'FILES'}
          </span>
          <span className="text-[9px] text-slate-500 uppercase">
            {new Date(folder.updatedAt || folder.createdAt).toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' })}
          </span>
        </div>
      </div>

    </div>
  );
};

