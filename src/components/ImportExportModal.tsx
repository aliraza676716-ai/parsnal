import React, { useState, useRef } from 'react';
import { 
  X, 
  DownloadCloud, 
  UploadCloud, 
  FileJson, 
  Archive, 
  CheckCircle2, 
  AlertCircle
} from 'lucide-react';
import { VaultStore } from '../types';
import JSZip from 'jszip';

interface ImportExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  vaultData: VaultStore;
  onImportData: (data: VaultStore, mode: 'merge' | 'replace') => Promise<void>;
}

export const ImportExportModal: React.FC<ImportExportModalProps> = ({
  isOpen,
  onClose,
  vaultData,
  onImportData,
}) => {
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [isExportingZip, setIsExportingZip] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // 1. Export JSON Data Backup
  const handleExportJSON = () => {
    try {
      const dataStr = JSON.stringify(vaultData, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Images_Vault_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setStatusMessage('JSON Backup downloaded successfully!');
    } catch (err: any) {
      setError('Failed to export JSON: ' + err.message);
    }
  };

  // 2. Export All Images in ZIP format
  const handleExportAllZip = async () => {
    if (vaultData.images.length === 0) {
      setError('No images available in the vault to export.');
      return;
    }

    try {
      setIsExportingZip(true);
      setError(null);
      setStatusMessage('Compiling images into ZIP archive...');

      const zip = new JSZip();

      // Create folders in zip
      for (const folder of vaultData.folders) {
        const folderZip = zip.folder(folder.name.replace(/[/\\?%*:|"<>]/g, '_'));
        const folderImages = vaultData.images.filter((img) => img.folderId === folder.id);

        for (const img of folderImages) {
          if (img.dataUri.startsWith('data:image')) {
            const base64Data = img.dataUri.split(',')[1];
            const extension = img.dataUri.substring(img.dataUri.indexOf('/') + 1, img.dataUri.indexOf(';')) || 'png';
            folderZip?.file(`${img.name.replace(/[/\\?%*:|"<>]/g, '_')}.${extension}`, base64Data, { base64: true });
          } else if (img.dataUri.startsWith('http')) {
            try {
              const res = await fetch(img.dataUri);
              const blob = await res.blob();
              folderZip?.file(`${img.name.replace(/[/\\?%*:|"<>]/g, '_')}.jpg`, blob);
            } catch (fetchErr) {
              console.warn('Could not fetch external image for zip', fetchErr);
            }
          }
        }
      }

      // Add Manifest metadata
      zip.file('vault_manifest.json', JSON.stringify({
        exportedAt: new Date().toISOString(),
        foldersCount: vaultData.folders.length,
        imagesCount: vaultData.images.length,
      }, null, 2));

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Images_All_Photos_Vault_${new Date().toISOString().slice(0, 10)}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setStatusMessage('ZIP archive generated and downloaded!');
    } catch (err: any) {
      setError('Failed to create ZIP: ' + err.message);
    } finally {
      setIsExportingZip(false);
    }
  };

  // 3. Handle JSON File Import
  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        setIsImporting(true);
        setError(null);
        const parsed = JSON.parse(event.target?.result as string);

        if (!parsed || !Array.isArray(parsed.folders)) {
          throw new Error('Invalid vault backup format. Missing folders collection.');
        }

        await onImportData(parsed, importMode);
        setStatusMessage('Backup imported and synced successfully!');
        setTimeout(() => {
          onClose();
        }, 1200);
      } catch (err: any) {
        setError('Import failed: ' + err.message);
      } finally {
        setIsImporting(false);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        id="import-export-modal"
        className="w-full max-w-xl bg-[#111114] border-2 border-slate-700 p-6 shadow-[10px_10px_0px_0px_rgba(0,0,0,0.8)] overflow-y-auto max-h-[90vh] text-slate-100"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 border border-indigo-400 flex items-center justify-center text-white">
              <DownloadCloud className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold uppercase tracking-tight text-white font-display">BACKUP & MIGRATION</h2>
              <p className="text-[11px] font-mono text-slate-400 uppercase">Export local database or restore system archive</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 bg-[#1A1A1E] border border-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {statusMessage && (
          <div className="mt-3 p-2.5 bg-emerald-950 border border-emerald-600 text-xs font-mono font-bold uppercase text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {error && (
          <div className="mt-3 p-2.5 bg-rose-950 border border-rose-600 text-xs font-mono font-bold uppercase text-rose-300 flex items-center gap-2">
            <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-4 space-y-4">
          
          {/* Section 1: Export Options */}
          <div className="p-4 bg-[#1A1A1E] border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-indigo-400 flex items-center gap-1.5">
                <DownloadCloud className="w-3.5 h-3.5" />
                <span>Export Vault Backups</span>
              </h3>
              <span className="text-[10px] font-mono text-slate-500 uppercase">
                {vaultData.folders.length} dirs, {vaultData.images.length} assets
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                id="btn-export-json"
                onClick={handleExportJSON}
                className="p-3 bg-[#111114] hover:bg-slate-900 border border-slate-700 hover:border-indigo-400 flex flex-col items-start gap-1 transition-all text-left group"
              >
                <div className="flex items-center gap-2 text-white font-mono font-bold text-xs uppercase group-hover:text-indigo-300">
                  <FileJson className="w-3.5 h-3.5 text-indigo-400" />
                  <span>JSON Database</span>
                </div>
                <p className="text-[10px] font-mono text-slate-400">
                  Exports folder structures, locks, tags and base64 asset payload.
                </p>
              </button>

              <button
                id="btn-export-zip"
                onClick={handleExportAllZip}
                disabled={isExportingZip}
                className="p-3 bg-[#111114] hover:bg-slate-900 border border-slate-700 hover:border-emerald-400 flex flex-col items-start gap-1 transition-all text-left group disabled:opacity-50"
              >
                <div className="flex items-center gap-2 text-white font-mono font-bold text-xs uppercase group-hover:text-emerald-300">
                  <Archive className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{isExportingZip ? 'PACKING ZIP...' : 'Photos ZIP Archive'}</span>
                </div>
                <p className="text-[10px] font-mono text-slate-400">
                  Packages all physical photos into organized folder archives.
                </p>
              </button>
            </div>
          </div>

          {/* Section 2: Import Backup */}
          <div className="p-4 bg-[#1A1A1E] border border-slate-800 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-indigo-400 flex items-center gap-1.5">
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Import Data Backup</span>
            </h3>

            <div className="flex items-center gap-4 text-xs font-mono">
              <label className="text-slate-400 uppercase text-[11px]">Strategy:</label>
              <label className="flex items-center gap-1.5 cursor-pointer text-[11px]">
                <input
                  type="radio"
                  name="importMode"
                  value="merge"
                  checked={importMode === 'merge'}
                  onChange={() => setImportMode('merge')}
                  className="accent-indigo-500"
                />
                <span className="text-slate-200">Merge with existing</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer text-[11px]">
                <input
                  type="radio"
                  name="importMode"
                  value="replace"
                  checked={importMode === 'replace'}
                  onChange={() => setImportMode('replace')}
                  className="accent-indigo-500"
                />
                <span className="text-slate-200">Replace entire vault</span>
              </label>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              accept=".json,application/json"
              onChange={handleFileImport}
              className="hidden"
            />

            <div
              id="import-backup-dropzone"
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-24 border-2 border-dashed border-slate-700 hover:border-indigo-400 bg-[#111114] flex flex-col items-center justify-center p-3 text-center cursor-pointer transition-all"
            >
              <FileJson className="w-5 h-5 text-indigo-400 mb-1" />
              <p className="text-xs font-mono font-bold uppercase text-slate-200">
                {isImporting ? 'PARSING BACKUP DATA...' : 'SELECT .JSON BACKUP FILE'}
              </p>
              <p className="text-[10px] font-mono text-slate-500 uppercase mt-0.5">
                Restores locked directories, asset links, and configurations
              </p>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#1A1A1E] hover:bg-slate-800 border border-slate-700 text-xs font-mono font-bold uppercase text-white transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

