import React from 'react';
import { ImageItem, ImageProcessSettings, OutputFormat } from '../types';
import { formatBytes } from '../utils/imageProcessor';
import { Edit3, Download, Sparkles, FileType, Sliders, Eye } from 'lucide-react';

interface PreviewSidebarProps {
  selectedItem: ImageItem | null;
  globalSettings: ImageProcessSettings;
  onChangeSettings: React.Dispatch<React.SetStateAction<ImageProcessSettings>>;
  onEditImage: (item: ImageItem) => void;
  onProcessAll: () => void;
  totalImages: number;
}

export const PreviewSidebar: React.FC<PreviewSidebarProps> = ({
  selectedItem,
  globalSettings,
  onChangeSettings,
  onEditImage,
  onProcessAll,
  totalImages,
}) => {
  const handleFormatChange = (format: OutputFormat) => {
    onChangeSettings((prev) => ({ ...prev, format }));
  };

  const handleQualityChange = (quality: number) => {
    onChangeSettings((prev) => ({
      ...prev,
      compression: { ...prev.compression, quality },
    }));
  };

  return (
    <aside className="w-full lg:w-80 shrink-0 space-y-5">
      {/* Live Preview Card */}
      <div className="glass rounded-2xl border border-white/15 p-5 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-sm tracking-wide text-white flex items-center gap-2">
            <Eye className="h-4 w-4 text-sky-400" />
            <span>Sidebar Live Preview</span>
          </h3>
          {selectedItem && (
            <span className="text-[10px] font-semibold text-sky-300 bg-sky-500/20 px-2 py-0.5 rounded-full border border-sky-400/30">
              {selectedItem.originalWidth} × {selectedItem.originalHeight}
            </span>
          )}
        </div>

        {selectedItem ? (
          <div className="space-y-4">
            {/* Image Box */}
            <div className="relative group rounded-xl overflow-hidden bg-slate-950/80 border border-white/15 aspect-video flex items-center justify-center shadow-inner">
              <img
                src={selectedItem.processedUrl || selectedItem.previewUrl}
                alt={selectedItem.name}
                className="max-h-full max-w-full object-contain p-1"
              />
              <button
                onClick={() => onEditImage(selectedItem)}
                className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-xs font-bold text-white backdrop-blur-sm"
              >
                <Edit3 className="h-4 w-4 text-sky-400" />
                <span>Open Full Editor</span>
              </button>
            </div>

            {/* Selected File Details */}
            <div className="glass-subtle rounded-xl p-3 border border-white/10 space-y-1.5 text-xs">
              <div className="flex justify-between items-center text-slate-200">
                <span className="font-semibold truncate max-w-[180px]">{selectedItem.name}</span>
                <span className="font-mono text-slate-400 text-[11px]">{formatBytes(selectedItem.size)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-400 text-[11px]">
                <span>Output Format:</span>
                <span className="font-bold text-sky-300 uppercase">{globalSettings.format}</span>
              </div>
            </div>

            <button
              onClick={() => onEditImage(selectedItem)}
              className="glass w-full py-2.5 rounded-xl text-xs font-semibold text-white hover:bg-white/15 transition flex items-center justify-center gap-2 border border-white/20 active:scale-95"
            >
              <Edit3 className="h-3.5 w-3.5 text-sky-400" />
              <span>Launch Editor Suite</span>
            </button>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-white/15 p-8 text-center text-slate-400 text-xs">
            Select an image from the batch list to see live preview
          </div>
        )}
      </div>

      {/* Export Settings Panel */}
      <div className="glass rounded-2xl border border-white/15 p-5 shadow-2xl backdrop-blur-xl space-y-5">
        <h3 className="font-bold text-sm tracking-wide text-white flex items-center gap-2">
          <Sliders className="h-4 w-4 text-indigo-400" />
          <span>Export Settings</span>
        </h3>

        {/* Format Selector */}
        <div className="space-y-2">
          <label className="text-[11px] text-slate-300 uppercase font-bold tracking-wider flex items-center gap-1.5">
            <FileType className="h-3.5 w-3.5 text-sky-400" />
            <span>Target Format</span>
          </label>
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-white/5 border border-white/10 p-1">
            {(['jpeg', 'png', 'webp', 'pdf', 'bmp', 'gif'] as OutputFormat[]).map((fmt) => (
              <button
                key={fmt}
                onClick={() => handleFormatChange(fmt)}
                className={`rounded-lg py-1.5 text-xs font-bold uppercase transition ${
                  globalSettings.format === fmt
                    ? 'btn-primary shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>

        {/* Quality Slider */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-[11px] text-slate-300 uppercase font-bold tracking-wider flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              <span>Compression Quality</span>
            </label>
            <span className="text-xs font-bold text-emerald-300 font-mono">
              {Math.round(globalSettings.compression.quality * 100)}%
            </span>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 px-3 py-2.5">
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.01"
              value={globalSettings.compression.quality}
              onChange={(e) => handleQualityChange(parseFloat(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-emerald-400 bg-white/10 rounded-lg"
            />
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <button
            onClick={onProcessAll}
            className="btn-primary w-full py-3.5 rounded-xl font-bold text-xs text-white shadow-xl flex items-center justify-center space-x-2 active:scale-95 transition"
          >
            <Download className="h-4 w-4" />
            <span>Process & Download ({totalImages})</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
