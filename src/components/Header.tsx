import React from 'react';
import { 
  FolderPlus, 
  Trash2, 
  DownloadCloud, 
  UploadCloud, 
  Search, 
  Sparkles,
  Lock,
  Layers,
  Bot
} from 'lucide-react';
import { GridSize } from '../types';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  trashCount: number;
  onOpenRecycleBin: () => void;
  onOpenCreateFolder: () => void;
  onOpenImportExport: () => void;
  onOpenBotAssistant: () => void;
  gridSize: GridSize;
  onGridSizeChange: (size: GridSize) => void;
  currentFolderId: string | null;
  onBackToRoot: () => void;
  totalImagesCount: number;
  totalFoldersCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  trashCount,
  onOpenRecycleBin,
  onOpenCreateFolder,
  onOpenImportExport,
  onOpenBotAssistant,
  gridSize,
  onGridSizeChange,
  currentFolderId,
  onBackToRoot,
  totalImagesCount,
  totalFoldersCount,
}) => {
  return (
    <header id="main-header" className="sticky top-0 z-40 bg-[#111114] border-b border-slate-800 px-4 lg:px-8 py-3 shrink-0">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3.5">
        
        {/* Brand & Geometric Identity */}
        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-start">
          <div 
            onClick={onBackToRoot}
            id="brand-logo-btn"
            className="flex items-center gap-3.5 cursor-pointer group select-none"
          >
            {/* Diamond 45deg Geometric Logo */}
            <div className="w-10 h-10 bg-indigo-600 rotate-45 flex items-center justify-center overflow-hidden border-2 border-indigo-400 shadow-[2px_2px_0px_0px_rgba(79,70,229,0.4)] group-hover:scale-105 transition-transform">
              <div className="-rotate-45 text-white font-black text-xs font-mono tracking-tighter">
                IM
              </div>
            </div>
            
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold uppercase italic tracking-tighter text-white font-display">
                  Images <span className="text-indigo-400 not-italic">Vault</span>
                </h1>
                <span className="text-[9px] font-mono uppercase tracking-[0.15em] px-1.5 py-0.5 bg-indigo-950/80 border border-indigo-500/40 text-indigo-300 font-bold">
                  Node v1.0
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider flex items-center gap-2">
                <span>{totalFoldersCount} Folders</span>
                <span className="text-slate-700">|</span>
                <span>{totalImagesCount} Assets</span>
              </p>
            </div>
          </div>

          {/* Mobile Quick Action Buttons */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              id="mobile-bot-btn"
              onClick={onOpenBotAssistant}
              className="p-2 bg-[#1A1A1E] border border-slate-700 text-indigo-400 hover:bg-slate-800"
              title="Folder Assistant Bot"
            >
              <Bot className="w-4 h-4" />
            </button>
            <button
              id="mobile-bin-btn"
              onClick={onOpenRecycleBin}
              className="relative p-2 bg-[#1A1A1E] border border-slate-700 text-slate-300 hover:text-white"
              title="Recycle Bin"
            >
              <Trash2 className="w-4 h-4" />
              {trashCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 text-white text-[10px] font-mono font-bold flex items-center justify-center">
                  {trashCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Global Geometric Search Bar */}
        <div className="w-full md:max-w-md relative">
          <div className="relative flex items-center bg-[#1A1A1E] border border-slate-700 px-3.5 py-1.5 focus-within:border-indigo-500 transition-colors">
            <Search className="w-4 h-4 text-slate-500 pointer-events-none" />
            <input
              id="global-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={currentFolderId ? "Search assets in this folder..." : "Search folders, tags, image assets..."}
              className="bg-transparent border-none outline-none text-xs px-2.5 w-full text-slate-200 placeholder-slate-500 font-mono"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="text-slate-400 hover:text-white text-[10px] font-mono font-bold px-1.5 py-0.5 bg-slate-800 border border-slate-700"
              >
                CLEAR
              </button>
            )}
          </div>
        </div>

        {/* Geometric Action Controls */}
        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end flex-wrap">
          
          {/* Bot Assistant */}
          <button
            id="header-bot-btn"
            onClick={onOpenBotAssistant}
            className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-[#1A1A1E] border border-indigo-500/40 text-indigo-300 hover:text-white hover:bg-indigo-950/40 text-xs font-bold font-mono uppercase tracking-wider transition-all"
          >
            <Bot className="w-3.5 h-3.5 text-indigo-400" />
            <span>Folder Bot</span>
          </button>

          {/* Import / Export */}
          <button
            id="header-backup-btn"
            onClick={onOpenImportExport}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1A1A1E] border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white text-xs font-bold font-mono uppercase tracking-wider transition-all"
            title="Import / Export Data Backup"
          >
            <DownloadCloud className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">Backup</span>
          </button>

          {/* Recycle Bin */}
          <button
            id="header-recycle-bin-btn"
            onClick={onOpenRecycleBin}
            className="relative flex items-center gap-1.5 px-3 py-1.5 bg-[#1A1A1E] border border-slate-700 hover:border-rose-500/60 text-slate-300 hover:text-rose-300 text-xs font-bold font-mono uppercase tracking-wider transition-all"
            title="Recycle Bin (Trash)"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-400" />
            <span className="hidden sm:inline">Bin</span>
            {trashCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-rose-950 border border-rose-600 text-rose-300 text-[10px] font-mono font-bold">
                {trashCount}
              </span>
            )}
          </button>

          {/* Create Folder Button */}
          <button
            id="header-new-folder-btn"
            onClick={onOpenCreateFolder}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold font-mono uppercase tracking-widest transition-colors border-b-4 border-indigo-900 active:translate-y-[1px] active:border-b-2"
          >
            <FolderPlus className="w-4 h-4" />
            <span>New Folder</span>
          </button>
        </div>

      </div>
    </header>
  );
};

