import React from 'react';
import { LayoutGrid, Rows, Sliders } from 'lucide-react';
import { GridSize, ViewLayout } from '../types';

interface SizeControlBarProps {
  gridSize: GridSize;
  onGridSizeChange: (size: GridSize) => void;
  layout?: ViewLayout;
  onLayoutChange?: (layout: ViewLayout) => void;
  label?: string;
  totalCount?: number;
}

export const SizeControlBar: React.FC<SizeControlBarProps> = ({
  gridSize,
  onGridSizeChange,
  layout = 'grid',
  onLayoutChange,
  label = 'GRID SCALE',
  totalCount,
}) => {
  const sizeLabels: Record<GridSize, string> = {
    compact: 'COMPACT [S]',
    medium: 'BALANCED [M]',
    large: 'DETAILED [L]',
    huge: 'SHOWCASE [XL]',
  };

  return (
    <div id="size-control-bar" className="flex flex-wrap items-center justify-between gap-3 px-4 py-2 bg-[#111114] border border-slate-800">
      
      <div className="flex items-center gap-2 text-xs font-mono">
        <span className="w-2 h-2 bg-indigo-500"></span>
        <span className="text-slate-400 uppercase tracking-widest">{label}:</span>
        <span className="text-indigo-400 font-bold">{sizeLabels[gridSize]}</span>
        {totalCount !== undefined && (
          <span className="text-slate-500">[{totalCount} ITEMS]</span>
        )}
      </div>

      <div className="flex items-center gap-2">
        {/* Quick Size Segmented Buttons */}
        <div className="flex items-center bg-[#1A1A1E] border border-slate-700">
          {(['compact', 'medium', 'large', 'huge'] as GridSize[]).map((sz, idx) => {
            const shortCodes = ['S', 'M', 'L', 'XL'];
            const isCurrent = gridSize === sz;
            return (
              <button
                key={sz}
                id={`size-btn-${sz}`}
                onClick={() => onGridSizeChange(sz)}
                className={`px-3 py-1 text-xs font-mono font-bold uppercase transition-all ${
                  isCurrent
                    ? 'bg-indigo-600 text-white shadow-[inset_0px_2px_0px_0px_rgba(255,255,255,0.2)]'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                } ${idx !== 0 ? 'border-l border-slate-700' : ''}`}
                title={`${sz.toUpperCase()} Grid Size`}
              >
                {shortCodes[idx]}
              </button>
            );
          })}
        </div>

        {/* View Layout Switcher (Grid vs Masonry) */}
        {onLayoutChange && (
          <div className="flex items-center bg-[#1A1A1E] border border-slate-700 ml-1">
            <button
              onClick={() => onLayoutChange('grid')}
              className={`p-1.5 transition-all ${
                layout === 'grid'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
              title="Standard Grid"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onLayoutChange('masonry')}
              className={`p-1.5 border-l border-slate-700 transition-all ${
                layout === 'masonry'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
              title="Masonry Feed"
            >
              <Rows className="w-3.5 h-3.5 rotate-90" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

