import React, { useState, useRef } from 'react';
import { 
  X, 
  FolderPlus, 
  Upload, 
  Lock, 
  Unlock, 
  Image as ImageIcon,
  Palette
} from 'lucide-react';

interface CreateFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (folderData: {
    name: string;
    coverImage?: string;
    colorTheme: string;
    isLocked: boolean;
    pin?: string;
  }) => void;
}

export const CreateFolderModal: React.FC<CreateFolderModalProps> = ({
  isOpen,
  onClose,
  onCreate,
}) => {
  const [name, setName] = useState('');
  const [coverImage, setCoverImage] = useState<string>('');
  const [colorTheme, setColorTheme] = useState<string>('cyan');
  const [isLocked, setIsLocked] = useState(false);
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const colorOptions = [
    { id: 'cyan', label: 'Cyan Matrix', bg: 'bg-indigo-600', border: 'border-indigo-400' },
    { id: 'emerald', label: 'Emerald Node', bg: 'bg-emerald-600', border: 'border-emerald-400' },
    { id: 'violet', label: 'Violet Core', bg: 'bg-purple-600', border: 'border-purple-400' },
    { id: 'amber', label: 'Amber Alert', bg: 'bg-amber-600', border: 'border-amber-400' },
    { id: 'rose', label: 'Rose Secure', bg: 'bg-rose-600', border: 'border-rose-400' },
    { id: 'slate', label: 'Monochrome Slate', bg: 'bg-slate-700', border: 'border-slate-500' },
  ];

  // Handle uploading custom browser image for folder icon/cover
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WEBP, GIF)');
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a folder name');
      return;
    }

    if (isLocked) {
      if (!pin || pin.length < 4) {
        setError('PIN code must be at least 4 digits');
        return;
      }
      if (pin !== confirmPin) {
        setError('PIN code and confirmation do not match');
        return;
      }
    }

    onCreate({
      name: name.trim(),
      coverImage: coverImage || undefined,
      colorTheme,
      isLocked,
      pin: isLocked ? pin : undefined,
    });

    // Reset
    setName('');
    setCoverImage('');
    setIsLocked(false);
    setPin('');
    setConfirmPin('');
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        id="create-folder-modal"
        className="w-full max-w-lg bg-[#111114] border-2 border-slate-700 p-6 shadow-[10px_10px_0px_0px_rgba(0,0,0,0.8)] overflow-y-auto max-h-[90vh] text-slate-100"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 border border-indigo-400 flex items-center justify-center text-white">
              <FolderPlus className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold uppercase tracking-tight text-white font-display">Create New Folder</h2>
              <p className="text-[11px] font-mono text-slate-400 uppercase">Initialize directory, icon & security</p>
            </div>
          </div>
          <button
            id="close-create-folder-btn"
            onClick={onClose}
            className="p-1.5 bg-[#1A1A1E] border border-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="mt-3 p-2.5 bg-rose-950 border border-rose-600 text-xs font-mono font-bold uppercase text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          
          {/* Folder Name */}
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
              Directory Name *
            </label>
            <input
              id="folder-name-input"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. PROJECT_ASSETS, VAULT_2026..."
              className="w-full bg-[#1A1A1E] border border-slate-700 focus:border-indigo-500 px-3 py-2 text-xs font-mono text-white placeholder-slate-500 outline-none"
            />
          </div>

          {/* Browser Custom Image Upload for Folder Icon */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
                <span>Custom Cover / Icon Asset</span>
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
                  alt="Cover Preview"
                  className="w-full h-full object-cover group-hover:opacity-75 transition-opacity"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-xs font-mono font-bold text-white gap-1.5">
                  <Upload className="w-4 h-4" />
                  <span>CHANGE ASSET</span>
                </div>
              </div>
            ) : (
              <div
                id="folder-icon-dropzone"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-24 border-2 border-dashed border-slate-700 hover:border-indigo-500 bg-[#1A1A1E] flex flex-col items-center justify-center p-2 text-center cursor-pointer transition-colors"
              >
                <Upload className="w-4 h-4 text-indigo-400 mb-1" />
                <p className="text-xs font-mono font-bold text-slate-300 uppercase">
                  Select browser cover image
                </p>
                <p className="text-[10px] font-mono text-slate-500">
                  PNG, JPG, WEBP (renders on folder card)
                </p>
              </div>
            )}
          </div>

          {/* Color Accent Theme */}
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

          {/* Security Lock Toggle */}
          <div className="p-3 bg-[#1A1A1E] border border-slate-700 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`w-7 h-7 flex items-center justify-center ${isLocked ? 'bg-rose-950 text-rose-400 border border-rose-600' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}>
                  {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                </div>
                <div>
                  <h4 className="text-xs font-mono font-bold uppercase text-white">Require PIN Security</h4>
                  <p className="text-[10px] font-mono text-slate-400">Restricts folder access until PIN is validated</p>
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
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 animate-in fade-in duration-150">
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 mb-1 uppercase">Set 4-Digit PIN *</label>
                  <input
                    type="password"
                    maxLength={6}
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••"
                    className="w-full bg-[#111114] border border-slate-700 focus:border-rose-500 px-2 py-1.5 text-xs text-center tracking-widest font-mono text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 mb-1 uppercase">Confirm PIN *</label>
                  <input
                    type="password"
                    maxLength={6}
                    value={confirmPin}
                    onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••"
                    className="w-full bg-[#111114] border border-slate-700 focus:border-rose-500 px-2 py-1.5 text-xs text-center tracking-widest font-mono text-white outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Submit Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-[#1A1A1E] border border-slate-700 hover:bg-slate-800 text-xs font-mono uppercase font-bold text-slate-300 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="submit-create-folder-btn"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold uppercase tracking-widest border-b-4 border-indigo-900 active:translate-y-[1px] transition-all"
            >
              Create Folder
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

