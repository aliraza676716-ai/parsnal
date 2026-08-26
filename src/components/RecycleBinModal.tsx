import React, { useState } from 'react';
import { 
  X, 
  Trash2, 
  RotateCcw, 
  Download, 
  Folder, 
  AlertTriangle
} from 'lucide-react';
import { TrashItem, VaultFolder, VaultImage } from '../types';

interface RecycleBinModalProps {
  isOpen: boolean;
  trash: TrashItem[];
  onClose: () => void;
  onRestoreItem: (id: string) => Promise<void>;
  onRestoreAll: () => Promise<void>;
  onPermanentDeleteItem: (id: string) => Promise<void>;
  onEmptyTrash: () => Promise<void>;
  onDownloadItem: (item: VaultImage | VaultFolder) => void;
}

export const RecycleBinModal: React.FC<RecycleBinModalProps> = ({
  isOpen,
  trash,
  onClose,
  onRestoreItem,
  onRestoreAll,
  onPermanentDeleteItem,
  onEmptyTrash,
  onDownloadItem,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'folders' | 'images'>('all');
  const [showConfirmEmpty, setShowConfirmEmpty] = useState(false);

  if (!isOpen) return null;

  const filteredTrash = trash.filter((t) => {
    if (filterType === 'folders') return t.type === 'folder';
    if (filterType === 'images') return t.type === 'image';
    return true;
  });

  const handleEmptyAll = async () => {
    try {
      await onEmptyTrash();
      setShowConfirmEmpty(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        id="recycle-bin-modal"
        className="w-full max-w-4xl bg-[#111114] border-2 border-slate-700 p-6 shadow-[10px_10px_0px_0px_rgba(0,0,0,0.8)] overflow-y-auto max-h-[90vh] text-slate-100 flex flex-col justify-between"
      >
        <div>
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-800 gap-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-rose-600 border border-rose-400 flex items-center justify-center text-white">
                <Trash2 className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold uppercase tracking-tight text-white font-display flex items-center gap-2">
                  RECYCLE BIN
                  <span className="text-[10px] font-mono px-1.5 py-0.5 bg-rose-950 border border-rose-600 text-rose-300">
                    {trash.length} ITEMS
                  </span>
                </h2>
                <p className="text-[11px] font-mono text-slate-400 uppercase">
                  Recover deleted directories and image assets or purge permanently
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {trash.length > 0 && (
                <>
                  <button
                    id="btn-restore-all-bin"
                    onClick={onRestoreAll}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1A1A1E] hover:bg-slate-800 text-indigo-300 border border-slate-700 hover:border-indigo-400 text-xs font-mono font-bold uppercase transition-all"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>RESTORE ALL</span>
                  </button>

                  <button
                    id="btn-empty-bin-trigger"
                    onClick={() => setShowConfirmEmpty(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-950 hover:bg-rose-900 border border-rose-600 text-rose-300 text-xs font-mono font-bold uppercase transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>PURGE ALL</span>
                  </button>
                </>
              )}

              <button
                onClick={onClose}
                className="p-1.5 bg-[#1A1A1E] border border-slate-700 text-slate-400 hover:text-white transition-colors ml-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Confirm Empty Bin Banner */}
          {showConfirmEmpty && (
            <div className="mt-3 p-3 bg-rose-950 border-2 border-rose-600 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-rose-200 animate-in fade-in duration-150">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span className="uppercase">
                  PERMANENTLY PURGE ALL {trash.length} ITEMS FROM SYSTEM? THIS ACTION CANNOT BE REVERSED.
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setShowConfirmEmpty(false)}
                  className="px-3 py-1 bg-[#111114] text-slate-300 hover:text-white border border-slate-700 text-xs uppercase"
                >
                  Cancel
                </button>
                <button
                  id="btn-confirm-empty-bin"
                  onClick={handleEmptyAll}
                  className="px-4 py-1 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase border-b-2 border-rose-900"
                >
                  PURGE BIN
                </button>
              </div>
            </div>
          )}

          {/* Filter tabs */}
          {trash.length > 0 && (
            <div className="flex items-center gap-1 mt-3">
              <button
                onClick={() => setFilterType('all')}
                className={`px-3 py-1 text-xs font-mono uppercase font-bold transition-all ${
                  filterType === 'all'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-[#1A1A1E] text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                ALL ({trash.length})
              </button>
              <button
                onClick={() => setFilterType('folders')}
                className={`px-3 py-1 text-xs font-mono uppercase font-bold transition-all ${
                  filterType === 'folders'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-[#1A1A1E] text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                DIRECTORIES ({trash.filter((t) => t.type === 'folder').length})
              </button>
              <button
                onClick={() => setFilterType('images')}
                className={`px-3 py-1 text-xs font-mono uppercase font-bold transition-all ${
                  filterType === 'images'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-[#1A1A1E] text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                ASSETS ({trash.filter((t) => t.type === 'image').length})
              </button>
            </div>
          )}

          {/* List of Trash Items */}
          <div className="mt-3">
            {trash.length === 0 ? (
              <div className="p-12 text-center flex flex-col items-center justify-center text-slate-500">
                <div className="w-12 h-12 bg-[#1A1A1E] border border-slate-800 flex items-center justify-center text-slate-600 mb-2">
                  <Trash2 className="w-6 h-6" />
                </div>
                <h3 className="text-xs font-mono uppercase font-bold text-slate-300">Recycle Bin is Empty</h3>
                <p className="text-[10px] font-mono text-slate-500 uppercase mt-1">
                  Deleted directories and photo files will be held here safely.
                </p>
              </div>
            ) : filteredTrash.length === 0 ? (
              <div className="p-8 text-center text-slate-400 font-mono text-xs uppercase">
                No items match the selected filter category.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[55vh] overflow-y-auto p-1">
                {filteredTrash.map((trashItem) => {
                  const isFolder = trashItem.type === 'folder';
                  const folder = isFolder ? (trashItem.item as VaultFolder) : null;
                  const image = !isFolder ? (trashItem.item as VaultImage) : null;

                  return (
                    <div
                      key={trashItem.id}
                      className="group relative bg-[#1A1A1E] border border-slate-800 hover:border-slate-700 p-3 flex flex-col justify-between transition-all"
                    >
                      <div>
                        {/* Thumbnail / Header */}
                        <div className="flex items-center gap-3">
                          {isFolder ? (
                            <div className="w-11 h-11 bg-[#111114] border border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                              {folder?.coverImage ? (
                                <img
                                  src={folder.coverImage}
                                  alt={folder.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <Folder className="w-5 h-5 text-indigo-400" />
                              )}
                            </div>
                          ) : (
                            <div className="w-11 h-11 bg-black border border-slate-800 overflow-hidden shrink-0">
                              <img
                                src={image?.dataUri}
                                alt={image?.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}

                          <div className="overflow-hidden">
                            <span className="text-[9px] uppercase font-mono font-bold text-slate-500 tracking-wider block">
                              {isFolder ? 'DIRECTORY' : 'ASSET'}
                            </span>
                            <h4 className="text-xs font-mono font-bold text-white truncate" title={folder?.name || image?.name}>
                              {folder?.name || image?.name}
                            </h4>
                            <p className="text-[10px] font-mono text-slate-500">
                              {new Date(trashItem.deletedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        {/* Associated info */}
                        {isFolder && trashItem.associatedImages && trashItem.associatedImages.length > 0 && (
                          <div className="mt-2 text-[10px] font-mono text-slate-400 bg-[#111114] px-2 py-0.5 border border-slate-800">
                            Includes {trashItem.associatedImages.length} nested assets
                          </div>
                        )}
                      </div>

                      {/* Action Buttons for this item */}
                      <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                        {/* Restore Button */}
                        <button
                          id={`restore-item-${trashItem.id}`}
                          onClick={() => onRestoreItem(trashItem.id)}
                          className="flex-1 py-1 bg-[#111114] hover:bg-indigo-950 text-indigo-300 border border-slate-700 hover:border-indigo-400 text-[11px] font-mono font-bold uppercase flex items-center justify-center gap-1.5 transition-all"
                          title="Restore back to gallery"
                        >
                          <RotateCcw className="w-3 h-3 text-indigo-400" />
                          <span>Restore</span>
                        </button>

                        {/* Download copy button */}
                        {image && (
                          <button
                            onClick={() => onDownloadItem(image)}
                            className="p-1 bg-[#111114] hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-emerald-300 transition-colors"
                            title="Download copy"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {/* Permanent Delete Button */}
                        <button
                          id={`perm-delete-${trashItem.id}`}
                          onClick={() => onPermanentDeleteItem(trashItem.id)}
                          className="p-1 bg-[#111114] hover:bg-rose-950 border border-slate-700 hover:border-rose-600 text-slate-400 hover:text-rose-400 transition-colors"
                          title="Permanently Delete (Purge)"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#1A1A1E] hover:bg-slate-800 border border-slate-700 text-xs font-mono font-bold uppercase text-white"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

