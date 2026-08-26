import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Download, 
  Trash2, 
  Tag, 
  Folder, 
  RotateCw, 
  ZoomIn, 
  ZoomOut, 
  Sliders, 
  Check, 
  FileImage
} from 'lucide-react';
import { VaultImage, VaultFolder } from '../types';

interface ImageModalProps {
  image: VaultImage | null;
  folders: VaultFolder[];
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (id: string, data: { name?: string; folderId?: string; tags?: string[] }) => Promise<void>;
  onDelete: (image: VaultImage) => void;
  onDownload: (image: VaultImage, customWidth?: number, customHeight?: number) => void;
}

export const ImageModal: React.FC<ImageModalProps> = ({
  image,
  folders,
  isOpen,
  onClose,
  onUpdate,
  onDelete,
  onDownload,
}) => {
  const [name, setName] = useState('');
  const [folderId, setFolderId] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [showResizeTool, setShowResizeTool] = useState(false);
  const [scalePercent, setScalePercent] = useState(100);
  const [customWidth, setCustomWidth] = useState(0);
  const [customHeight, setCustomHeight] = useState(0);
  const [origWidth, setOrigWidth] = useState(0);
  const [origHeight, setOrigHeight] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (image) {
      setName(image.name);
      setFolderId(image.folderId);
      setTagsInput(image.tags ? image.tags.join(', ') : '');
      setZoomLevel(1);
      setRotation(0);
      setScalePercent(100);
      setShowResizeTool(false);
    }
  }, [image, isOpen]);

  if (!isOpen || !image) return null;

  const handleImageLoaded = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    const w = img.naturalWidth || 1920;
    const h = img.naturalHeight || 1080;
    setOrigWidth(w);
    setOrigHeight(h);
    setCustomWidth(w);
    setCustomHeight(h);
  };

  const handleScaleChange = (percent: number) => {
    setScalePercent(percent);
    if (origWidth && origHeight) {
      setCustomWidth(Math.round((origWidth * percent) / 100));
      setCustomHeight(Math.round((origHeight * percent) / 100));
    }
  };

  const handleCustomWidthChange = (w: number) => {
    setCustomWidth(w);
    if (origWidth && origHeight && w > 0) {
      const ratio = origHeight / origWidth;
      setCustomHeight(Math.round(w * ratio));
      setScalePercent(Math.round((w / origWidth) * 100));
    }
  };

  const handleSaveDetails = async () => {
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    try {
      setIsSaving(true);
      await onUpdate(image.id, {
        name: name.trim(),
        folderId,
        tags,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownloadResized = () => {
    onDownload(image, customWidth, customHeight);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        id="image-lightbox-modal"
        className="w-full max-w-6xl h-[92vh] bg-[#111114] border-2 border-slate-700 overflow-hidden shadow-[12px_12px_0px_0px_rgba(0,0,0,0.85)] flex flex-col md:flex-row text-slate-100"
      >
        
        {/* Left/Main: Interactive Image Canvas */}
        <div className="relative flex-1 bg-[#0A0A0C] flex items-center justify-center overflow-hidden p-4 select-none">
          
          {/* Top Canvas Controls */}
          <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 bg-[#111114] px-2.5 py-1 border border-slate-700">
            <button
              onClick={() => setZoomLevel((prev) => Math.max(0.4, prev - 0.25))}
              className="p-1 hover:bg-[#1A1A1E] text-slate-300 hover:text-white"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono font-bold text-indigo-400 min-w-[36px] text-center">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              onClick={() => setZoomLevel((prev) => Math.min(3, prev + 0.25))}
              className="p-1 hover:bg-[#1A1A1E] text-slate-300 hover:text-white"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <div className="h-3 w-px bg-slate-700 mx-1" />
            <button
              onClick={() => setRotation((prev) => (prev + 90) % 360)}
              className="p-1 hover:bg-[#1A1A1E] text-slate-300 hover:text-white"
              title="Rotate 90°"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => { setZoomLevel(1); setRotation(0); }}
              className="px-1.5 py-0.5 text-[10px] font-mono uppercase bg-[#1A1A1E] hover:bg-slate-800 text-slate-300 border border-slate-700"
              title="Reset View"
            >
              RST
            </button>
          </div>

          {/* Dimension Tool Floating Toggle */}
          <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
            <button
              id="btn-toggle-resize-tool"
              onClick={() => setShowResizeTool(!showResizeTool)}
              className={`flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-bold uppercase tracking-wider border transition-all ${
                showResizeTool
                  ? 'bg-indigo-600 text-white border-indigo-400'
                  : 'bg-[#111114] text-indigo-400 border-slate-700 hover:border-indigo-400'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Scale & Dimensions</span>
            </button>
          </div>

          {/* Floating Resize Panel */}
          {showResizeTool && (
            <div className="absolute bottom-4 left-4 right-4 md:right-auto md:w-80 z-20 bg-[#111114] border-2 border-indigo-500/60 p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,0.8)] animate-in fade-in duration-150">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-bold uppercase text-white flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Pixel Dimension Scale</span>
                </span>
                <span className="text-xs font-mono text-indigo-400">{scalePercent}%</span>
              </div>

              {/* Slider */}
              <input
                type="range"
                min="20"
                max="200"
                value={scalePercent}
                onChange={(e) => handleScaleChange(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 appearance-none cursor-pointer accent-indigo-400 mb-3"
              />

              {/* Dimensions Input */}
              <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                <div>
                  <label className="text-[10px] font-mono uppercase text-slate-400 block mb-0.5">Width (px)</label>
                  <input
                    type="number"
                    value={customWidth}
                    onChange={(e) => handleCustomWidthChange(Number(e.target.value))}
                    className="w-full bg-[#1A1A1E] border border-slate-700 px-2 py-1 text-white font-mono text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase text-slate-400 block mb-0.5">Height (px)</label>
                  <input
                    type="number"
                    value={customHeight}
                    readOnly
                    className="w-full bg-[#1A1A1E] border border-slate-700 px-2 py-1 text-slate-400 font-mono text-xs outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownloadResized}
                  className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 border-b-2 border-indigo-900"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Scaled</span>
                </button>
              </div>
            </div>
          )}

          {/* Center Visual Canvas Image */}
          <div className="w-full h-full flex items-center justify-center p-4">
            <img
              ref={imgRef}
              src={image.dataUri}
              alt={image.name}
              referrerPolicy="no-referrer"
              onLoad={handleImageLoaded}
              style={{
                transform: `scale(${zoomLevel}) rotate(${rotation}deg)`,
                transition: 'transform 0.15s ease-out',
              }}
              className="max-w-full max-h-full object-contain border border-slate-800 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.5)]"
            />
          </div>
        </div>

        {/* Right Sidebar: Details & Management */}
        <div className="w-full md:w-80 bg-[#111114] border-t md:border-t-0 md:border-l-2 border-slate-800 p-5 flex flex-col justify-between overflow-y-auto">
          
          <div className="space-y-4">
            {/* Header & Close */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <FileImage className="w-4 h-4 text-indigo-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-white">Asset Metadata</h3>
              </div>
              <button
                onClick={onClose}
                className="p-1 bg-[#1A1A1E] border border-slate-700 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Name input */}
            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                Asset Title
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#1A1A1E] border border-slate-700 focus:border-indigo-500 px-3 py-1.5 text-xs font-mono text-white outline-none"
              />
            </div>

            {/* Folder selection */}
            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1 flex items-center gap-1.5">
                <Folder className="w-3.5 h-3.5 text-indigo-400" />
                <span>Move to Directory</span>
              </label>
              <select
                value={folderId}
                onChange={(e) => setFolderId(e.target.value)}
                className="w-full bg-[#1A1A1E] border border-slate-700 focus:border-indigo-500 px-3 py-1.5 text-xs font-mono text-white outline-none"
              >
                {folders.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} {f.isLocked ? '[PIN]' : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Tags input */}
            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-slate-400" />
                <span>Tags (comma-separated)</span>
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="nature, texture, render..."
                className="w-full bg-[#1A1A1E] border border-slate-700 focus:border-indigo-500 px-3 py-1.5 text-xs font-mono text-white outline-none"
              />
            </div>

            {/* Save details button */}
            <button
              onClick={handleSaveDetails}
              disabled={isSaving}
              className="w-full py-1.5 bg-[#1A1A1E] hover:bg-slate-800 text-indigo-300 border border-slate-700 hover:border-indigo-400 flex items-center justify-center gap-1.5 text-xs font-mono uppercase font-bold transition-all"
            >
              <Check className="w-3.5 h-3.5 text-indigo-400" />
              <span>{isSaving ? 'UPDATING...' : 'UPDATE ASSET DATA'}</span>
            </button>

            {/* Technical Metadata info box */}
            <div className="p-3 bg-[#0A0A0C] border border-slate-800 space-y-1.5 text-[11px] font-mono text-slate-400 uppercase">
              <div className="flex justify-between">
                <span>Original Res:</span>
                <span className="text-slate-200">{origWidth} × {origHeight} px</span>
              </div>
              <div className="flex justify-between">
                <span>File Size:</span>
                <span className="text-slate-200">
                  {(image.sizeBytes / (1024 * 1024)).toFixed(2)} MB
                </span>
              </div>
              <div className="flex justify-between">
                <span>Logged Date:</span>
                <span className="text-slate-200">
                  {new Date(image.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          {/* Action Bottom bar */}
          <div className="pt-4 border-t border-slate-800 space-y-2 mt-4">
            <button
              onClick={() => onDownload(image)}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 border-b-2 border-emerald-900 transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Native File</span>
            </button>

            <button
              onClick={() => {
                onClose();
                onDelete(image);
              }}
              className="w-full py-1.5 bg-[#1A1A1E] border border-rose-800 text-xs font-mono font-bold uppercase text-rose-400 hover:text-rose-200 hover:bg-rose-950 flex items-center justify-center gap-2 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Move to Bin</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};

