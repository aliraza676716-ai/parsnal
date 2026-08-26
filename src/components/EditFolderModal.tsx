import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Edit3, 
  Upload, 
  Lock, 
  Unlock, 
  Trash2, 
  Palette, 
  Image as ImageIcon,
  AlertTriangle
} from 'lucide-react';
import { VaultFolder } from '../types';

interface EditFolderModalProps {
  isOpen: boolean;
  folder: VaultFolder | null;
  onClose: () => void;
  onUpdate: (id: string, updatedData: {
    name: string;
    coverImage?: string;
    colorTheme: string;
    isLocked: boolean;
    pin?: string;
    currentPin?: string;
  }) => Promise<void>;
  onDelete: (folder: VaultFolder) => void;
}

export const EditFolderModal: React.FC<EditFolderModalProps> = ({
  isOpen,
  folder,
  onClose,
  onUpdate,
  onDelete,
}) => {
  const [name, setName] = useState('');
  const [coverImage, setCoverImage] = useState<string>('');
  const [colorTheme, setColorTheme] = useState<string>('cyan');
  const [isLocked, setIsLocked] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [currentPinInput, setCurrentPinInput] = useState('');
  const [isPinVerified, setIsPinVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (folder) {
      setName(folder.name);
      setCoverImage(folder.coverImage || '');
      setColorTheme(folder.colorTheme || 'cyan');
      setIsLocked(folder.isLocked);
      setNewPin('');
      setCurrentPinInput('');
      setIsPinVerified(!folder.isLocked);
      setError(null);
    }
  }, [folder, isOpen]);

  if (!isOpen || !folder) return null;

  const colorOptions = [
    { id: 'cyan', label: 'Cyan Matrix', bg: 'bg-indigo-600', border: 'border-indigo-400' },
    { id: 'emerald', label: 'Emerald Node', bg: 'bg-emerald-600', border: 'border-emerald-400' },
    { id: 'violet', label: 'Violet Core', bg: 'bg-purple-600', border: 'border-purple-400' },
    { id: 'amber', label: 'Amber Alert', bg: 'bg-amber-600', border: 'border-amber-400' },
    { id: 'rose', label: 'Rose Secure', bg: 'bg-rose-600', border: 'border-rose-400' },
    { id: 'slate', label: 'Monochrome Slate', bg: 'bg-slate-700', border: 'border-slate-500' },
  ];

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === 'string') {
        setCoverImage(event.target.result);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleVerifyCurrentPin = () => {
    if (folder.pin && currentPinInput === folder.pin) {
      setIsPinVerified(true);
      setError(null);
    } else {
      setError('ACCESS DENIED: INCORRECT CURRENT PIN');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please provide a folder name');
      return;
    }

    if (folder.isLocked && !isPinVerified) {
      setError('Enter current PIN code to authorize changes');
      return;
    }

    if (isLocked && newPin && newPin.length < 4) {
      setError('New PIN code must be at least 4 digits');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      await onUpdate(folder.id, {
        name: name.trim(),
        coverImage: coverImage || undefined,
        colorTheme,
        isLocked,
        pin: isLocked ? (newPin || folder.pin) : undefined,
        currentPin: folder.isLocked ? currentPinInput : undefined,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to update folder');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        id="edit-folder-modal"
        className="w-full max-w-lg bg-[#111114] border-2 border-slate-700 p-6 shadow-[10px_10px_0px_0px_rgba(0,0,0,0.8)] overflow-y-auto max-h-[90vh] text-slate-100"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 border border-indigo-400 flex items-center justify-center text-white">
              <Edit3 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold uppercase tracking-tight text-white font-display">Edit Directory</h2>
              <p className="text-[11px] font-mono text-slate-400 uppercase">Update metadata, cover asset, and security</p>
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
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* If folder is locked and not yet verified, show PIN prompt first */}
        {folder.isLocked && !isPinVerified ? (
          <div className="mt-4 p-4 bg-[#1A1A1E] border border-rose-600/50 text-center space-y-3">
            <div className="w-10 h-10 bg-rose-950 border border-rose-500 flex items-center justify-center text-rose-400 mx-auto">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-mono font-bold uppercase text-white">AUTHORIZATION REQUIRED</h3>
              <p className="text-[10px] font-mono text-slate-400 mt-0.5 uppercase">
                Folder is PIN protected. Enter active passcode to edit.
              </p>
            </div>

            <div className="max-w-xs mx-auto space-y-2">
              <input
                id="edit-pin-verify-input"
                type="password"
                maxLength={6}
                value={currentPinInput}
                onChange={(e) => setCurrentPinInput(e.target.value.replace(/\D/g, ''))}
                placeholder="ENTER CURRENT PIN"
                className="w-full bg-[#111114] border border-slate-700 focus:border-indigo-500 px-3 py-2 text-center text-xs font-mono tracking-widest text-white outline-none"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleVerifyCurrentPin();
                  }
                }}
              />
              <button
                type="button"
                id="btn-unlock-edit"
                onClick={handleVerifyCurrentPin}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold uppercase tracking-wider border-b-4 border-indigo-900 active:translate-y-[1px] transition-all"
              >
                Authorize Edit Mode
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            
            {/* Folder Name */}
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                Directory Name
              </label>
              <input
                id="edit-folder-name-input"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#1A1A1E] border border-slate-700 focus:border-indigo-500 px-3 py-2 text-xs font-mono text-white outline-none"
              />
            </div>

            {/* Custom Browser Image Icon */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Custom Cover Asset</span>
                </label>
                {coverImage && (
                  <button
                    type="button"
                    onClick={() => setCoverImage('')}
                    className="text-[10px] font-mono uppercase font-bold text-rose-400 hover:text-rose-300"
                  >
                    REMOVE ASSET
                  </button>
                )}
              </div>

              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleImageFileChange}
                className="hidden"
              />

              {coverImage ? (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="group relative w-full h-32 border-2 border-indigo-500 cursor-pointer bg-[#0F0F12] flex items-center justify-center overflow-hidden"
                >
                  <img
                    src={coverImage}
                    alt="Cover"
                    className="w-full h-full object-cover group-hover:opacity-75 transition-opacity"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-xs font-mono font-bold text-white gap-1.5">
                    <Upload className="w-4 h-4" />
                    <span>CHANGE ASSET</span>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-20 border-2 border-dashed border-slate-700 hover:border-indigo-500 bg-[#1A1A1E] flex flex-col items-center justify-center p-2 text-center cursor-pointer transition-colors"
                >
                  <Upload className="w-4 h-4 text-indigo-400 mb-1" />
                  <span className="text-[11px] font-mono uppercase text-slate-300">Click to upload browser cover</span>
                </div>
              )}
            </div>

            {/* Accent Theme */}
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-indigo-400" />
                <span>Identity Palette</span>
              </label>
              <div className="grid grid-cols-6 gap-2">
                {colorOptions.map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => setColorTheme(c.id)}
                    className={`h-7 border ${c.bg} ${
                      colorTheme === c.id
                        ? `border-2 border-white shadow-[2px_2px_0px_0px_rgba(255,255,255,0.4)]`
                        : 'border-slate-800 opacity-60 hover:opacity-100'
                    }`}
                    title={c.label}
                  />
                ))}
              </div>
            </div>

            {/* Security Lock Controls */}
            <div className="p-3 bg-[#1A1A1E] border border-slate-700 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className={`w-7 h-7 flex items-center justify-center ${isLocked ? 'bg-rose-950 text-rose-400 border border-rose-600' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}>
                    {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  </div>
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase text-white">
                      {isLocked ? 'PIN LOCK ACTIVE' : 'UNENCRYPTED / OPEN'}
                    </h4>
                    <p className="text-[10px] font-mono text-slate-400">Toggle lock status</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={isLocked}
                  onChange={(e) => setIsLocked(e.target.checked)}
                  className="w-4 h-4 accent-indigo-600 cursor-pointer"
                />
              </div>

              {isLocked && (
                <div className="pt-2 border-t border-slate-800">
                  <label className="block text-[10px] font-mono text-slate-400 mb-1 uppercase">
                    {folder.isLocked ? 'Change PIN (Leave blank to keep active)' : 'Set 4-Digit PIN *'}
                  </label>
                  <input
                    type="password"
                    maxLength={6}
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                    placeholder={folder.isLocked ? '•••• (UNCHANGED)' : 'ENTER 4-DIGITS'}
                    className="w-full bg-[#111114] border border-slate-700 focus:border-rose-500 px-3 py-1.5 text-xs text-center tracking-widest font-mono text-white outline-none"
                  />
                </div>
              )}
            </div>

            {/* Actions & Delete */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDelete(folder);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1A1A1E] border border-rose-800/80 text-xs font-mono font-bold uppercase text-rose-400 hover:text-rose-200 hover:bg-rose-950 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Move to Bin</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-[#1A1A1E] border border-slate-700 hover:bg-slate-800 text-xs font-mono uppercase font-bold text-slate-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  id="btn-save-edit-folder"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold uppercase tracking-widest border-b-4 border-indigo-900 active:translate-y-[1px] transition-all disabled:opacity-50"
                >
                  {isSubmitting ? 'SAVING...' : 'SAVE CHANGES'}
                </button>
              </div>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};

