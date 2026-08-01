import React from 'react';
import { ImageItem, ImageProcessSettings } from '../types';
import { formatBytes } from '../utils/imageProcessor';
import { Edit3, Download, Trash2, CheckCircle2, ArrowRight, FileType, Sparkles, Loader2 } from 'lucide-react';

interface BatchListViewProps {
  items: ImageItem[];
  selectedItemId?: string | null;
  onSelectItem?: (id: string) => void;
  globalSettings: ImageProcessSettings;
  onEditImage: (item: ImageItem) => void;
  onRemoveImage: (id: string) => void;
  onDownloadSingle: (item: ImageItem) => void;
}

export const BatchListView: React.FC<BatchListViewProps> = ({
  items,
  selectedItemId,
  onSelectItem,
  globalSettings,
  onEditImage,
  onRemoveImage,
  onDownloadSingle,
}) => {
  return (
    <div className="space-y-3">
      {items.map((item) => {
        const isSelected = selectedItemId === item.id;
        const settings = { ...globalSettings, ...item.customSettings };
        const isProcessed = item.status === 'done' && item.processedSize;
        const savingPercent =
          isProcessed && item.size > 0
            ? Math.round(((item.size - item.processedSize!) / item.size) * 100)
            : null;

        return (
          <div
            key={item.id}
            onClick={() => onSelectItem?.(item.id)}
            className={`group relative flex flex-col sm:flex-row items-center justify-between gap-4 glass rounded-2xl p-4 shadow-xl backdrop-blur-xl transition cursor-pointer ${
              isSelected
                ? 'border-2 border-sky-400 bg-sky-500/10 ring-1 ring-sky-400/30'
                : 'border border-white/15 hover:border-white/25 hover:bg-white/10'
            }`}
          >
            {/* Left: Thumbnail & Details */}
            <div className="flex w-full sm:w-auto items-center gap-4">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-950/80 border border-white/20 shadow-inner">
                <img
                  src={item.processedUrl || item.previewUrl}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
                <span className="absolute bottom-1 right-1 rounded bg-slate-950/80 px-1.5 py-0.5 text-[9px] font-bold text-sky-300 uppercase border border-white/10">
                  {settings.format}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="truncate text-sm font-semibold text-white max-w-[200px] sm:max-w-[300px]">
                    {item.name}
                  </h4>
                  {item.customSettings && Object.keys(item.customSettings).length > 0 && (
                    <span className="rounded bg-sky-500/20 px-2 py-0.5 text-[10px] font-semibold text-sky-300 ring-1 ring-sky-400/30">
                      Custom Edit
                    </span>
                  )}
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-300">
                  <span>{item.originalWidth}×{item.originalHeight} px</span>
                  <span>•</span>
                  <span>{formatBytes(item.size)}</span>
                </div>

                {/* Savings Badge */}
                {isProcessed && (
                  <div className="mt-1.5 flex items-center gap-2 text-xs">
                    <span className="flex items-center gap-1 font-semibold text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {formatBytes(item.processedSize!)}
                    </span>
                    {savingPercent !== null && savingPercent > 0 && (
                      <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                        -{savingPercent}% SAVED
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right: Actions */}
            <div className="flex w-full sm:w-auto items-center justify-end gap-2 border-t border-white/10 pt-3 sm:border-0 sm:pt-0">
              {/* Status Indicator */}
              {item.status === 'processing' && (
                <div className="flex items-center gap-1.5 text-xs text-amber-300">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Processing...</span>
                </div>
              )}

              {/* Edit Tool Button */}
              <button
                id={`edit-img-btn-${item.id}`}
                onClick={() => onEditImage(item)}
                className="glass flex items-center gap-1.5 rounded-xl border border-white/20 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/15 hover:text-white transition active:scale-95"
              >
                <Edit3 className="h-3.5 w-3.5 text-sky-400" />
                <span>Edit Suite</span>
              </button>

              {/* Download Single */}
              <button
                id={`download-single-btn-${item.id}`}
                onClick={() => onDownloadSingle(item)}
                className="btn-primary flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white shadow-md active:scale-95"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Save</span>
              </button>

              {/* Remove */}
              <button
                id={`remove-img-btn-${item.id}`}
                onClick={() => onRemoveImage(item.id)}
                className="glass flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-rose-500/20 hover:text-rose-300 transition border border-white/10"
                title="Remove image"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
