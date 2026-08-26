import React, { useState } from 'react';
import { 
  X, 
  Bot, 
  Lock, 
  Unlock, 
  Folder, 
  Edit3, 
  Trash2, 
  Download
} from 'lucide-react';
import { VaultFolder, VaultStore } from '../types';

interface BotAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  vaultData: VaultStore;
  onOpenFolder: (folder: VaultFolder) => void;
  onEditFolder: (folder: VaultFolder) => void;
  onDeleteFolder: (folder: VaultFolder) => void;
  onDownloadFolderZip: (folder: VaultFolder) => void;
}

export const BotAssistantModal: React.FC<BotAssistantModalProps> = ({
  isOpen,
  onClose,
  vaultData,
  onOpenFolder,
  onEditFolder,
  onDeleteFolder,
  onDownloadFolderZip,
}) => {
  const [selectedFolderId, setSelectedFolderId] = useState<string>(vaultData.folders[0]?.id || '');
  const [activeTab, setActiveTab] = useState<'manager' | 'stats'>('manager');

  if (!isOpen) return null;

  const currentFolder = vaultData.folders.find((f) => f.id === selectedFolderId);
  const folderImages = currentFolder ? vaultData.images.filter((img) => img.folderId === currentFolder.id) : [];

  const lockedFoldersCount = vaultData.folders.filter((f) => f.isLocked).length;
  const totalSizeBytes = vaultData.images.reduce((acc, img) => acc + (img.sizeBytes || 0), 0);
  const totalSizeMb = (totalSizeBytes / (1024 * 1024)).toFixed(2);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        id="bot-assistant-modal"
        className="w-full max-w-2xl bg-[#111114] border-2 border-slate-700 p-6 shadow-[10px_10px_0px_0px_rgba(0,0,0,0.8)] overflow-y-auto max-h-[90vh] text-slate-100 flex flex-col justify-between"
      >
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 border border-indigo-400 flex items-center justify-center text-white">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold uppercase tracking-tight text-white font-display flex items-center gap-2">
                  DIRECTORY BOT AGENT
                  <span className="text-[10px] font-mono px-1.5 py-0.5 bg-indigo-950 border border-indigo-500 text-indigo-300">
                    AUTOMATION
                  </span>
                </h2>
                <p className="text-[11px] font-mono text-slate-400 uppercase">
                  Automate folder locks, directory edits, and diagnostic statistics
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

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1 mt-3 bg-[#0A0A0C] p-1 border border-slate-800">
            <button
              onClick={() => setActiveTab('manager')}
              className={`flex-1 py-1.5 text-xs font-mono font-bold uppercase transition-all ${
                activeTab === 'manager'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              DIRECTORY CONTROLLER
            </button>
            <button
              onClick={() => setActiveTab('stats')}
              className={`flex-1 py-1.5 text-xs font-mono font-bold uppercase transition-all ${
                activeTab === 'stats'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              SYSTEM METRICS & HEALTH
            </button>
          </div>

          {/* Tab 1: Folder Control */}
          {activeTab === 'manager' && (
            <div className="mt-4 space-y-3">
              
              {/* Folder Selector Dropdown */}
              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                  Target Directory
                </label>
                <select
                  value={selectedFolderId}
                  onChange={(e) => setSelectedFolderId(e.target.value)}
                  className="w-full bg-[#1A1A1E] border border-slate-700 focus:border-indigo-500 px-3 py-2 text-xs font-mono text-white outline-none"
                >
                  {vaultData.folders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} {f.isLocked ? '[PIN LOCKED]' : '[OPEN]'}
                    </option>
                  ))}
                </select>
              </div>

              {currentFolder && (
                <div className="p-4 bg-[#1A1A1E] border border-slate-800 space-y-3">
                  
                  {/* Folder Overview Info */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[#111114] border border-slate-700 overflow-hidden flex items-center justify-center">
                        {currentFolder.coverImage ? (
                          <img
                            src={currentFolder.coverImage}
                            alt={currentFolder.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Folder className="w-5 h-5 text-indigo-400" />
                        )}
                      </div>
                      <div>
                        <h4 className="text-xs font-mono font-bold text-white uppercase">{currentFolder.name}</h4>
                        <p className="text-[10px] font-mono text-slate-400 uppercase">
                          {folderImages.length} ASSETS • {currentFolder.isLocked ? 'PIN PROTECTED' : 'NO LOCK'}
                        </p>
                      </div>
                    </div>

                    <span className={`px-2 py-0.5 text-[10px] font-mono uppercase font-bold flex items-center gap-1 border ${
                      currentFolder.isLocked
                        ? 'bg-rose-950 border-rose-600 text-rose-300'
                        : 'bg-emerald-950 border-emerald-600 text-emerald-300'
                    }`}>
                      {currentFolder.isLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                      <span>{currentFolder.isLocked ? 'LOCKED' : 'OPEN'}</span>
                    </span>
                  </div>

                  {/* Smart Actions Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-800">
                    
                    <button
                      onClick={() => {
                        onClose();
                        onOpenFolder(currentFolder);
                      }}
                      className="p-2.5 bg-[#111114] hover:bg-slate-900 border border-slate-700 hover:border-indigo-400 flex items-center gap-2 text-left text-xs font-mono font-bold uppercase text-slate-200 hover:text-white transition-all"
                    >
                      <Folder className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Open Directory</span>
                    </button>

                    <button
                      onClick={() => {
                        onClose();
                        onEditFolder(currentFolder);
                      }}
                      className="p-2.5 bg-[#111114] hover:bg-slate-900 border border-slate-700 hover:border-indigo-400 flex items-center gap-2 text-left text-xs font-mono font-bold uppercase text-slate-200 hover:text-white transition-all"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Edit Name/Lock</span>
                    </button>

                    <button
                      onClick={() => {
                        onClose();
                        onDownloadFolderZip(currentFolder);
                      }}
                      className="p-2.5 bg-[#111114] hover:bg-slate-900 border border-slate-700 hover:border-emerald-400 flex items-center gap-2 text-left text-xs font-mono font-bold uppercase text-slate-200 hover:text-white transition-all"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Export Archive</span>
                    </button>

                    <button
                      onClick={() => {
                        onClose();
                        onDeleteFolder(currentFolder);
                      }}
                      className="p-2.5 bg-[#111114] hover:bg-rose-950/60 border border-slate-700 hover:border-rose-600 flex items-center gap-2 text-left text-xs font-mono font-bold uppercase text-rose-400 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                      <span>Move to Bin</span>
                    </button>

                  </div>

                </div>
              )}
            </div>
          )}

          {/* Tab 2: Vault Health & Stats */}
          {activeTab === 'stats' && (
            <div className="mt-4 space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div className="p-3 bg-[#1A1A1E] border border-slate-800">
                  <span className="text-[10px] font-mono uppercase text-slate-500 font-bold">TOTAL DIRECTORIES</span>
                  <p className="text-xl font-mono font-bold text-indigo-400 mt-1">{vaultData.folders.length}</p>
                </div>
                <div className="p-3 bg-[#1A1A1E] border border-slate-800">
                  <span className="text-[10px] font-mono uppercase text-slate-500 font-bold">PIN SECURED</span>
                  <p className="text-xl font-mono font-bold text-rose-400 mt-1">{lockedFoldersCount}</p>
                </div>
                <div className="p-3 bg-[#1A1A1E] border border-slate-800">
                  <span className="text-[10px] font-mono uppercase text-slate-500 font-bold">SAVED ASSETS</span>
                  <p className="text-xl font-mono font-bold text-emerald-400 mt-1">{vaultData.images.length}</p>
                </div>
                <div className="p-3 bg-[#1A1A1E] border border-slate-800 col-span-2 sm:col-span-3">
                  <span className="text-[10px] font-mono uppercase text-slate-500 font-bold">STORAGE ALLOCATION</span>
                  <p className="text-lg font-mono font-bold text-white mt-1">{totalSizeMb} MB</p>
                  <p className="text-[10px] font-mono text-slate-500 uppercase mt-0.5">Persisted locally with offline fast indexed caching</p>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#1A1A1E] hover:bg-slate-800 border border-slate-700 text-xs font-mono font-bold uppercase text-white"
          >
            Close Bot
          </button>
        </div>

      </div>
    </div>
  );
};

