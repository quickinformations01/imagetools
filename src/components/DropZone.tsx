import React, { useRef, useEffect } from 'react';
import { Upload, Image as ImageIcon, Sparkles, FolderPlus, Clipboard, FileType } from 'lucide-react';

interface DropZoneProps {
  onFilesAdded: (files: File[]) => void;
  onLoadSamples: () => void;
}

export const DropZone: React.FC<DropZoneProps> = ({ onFilesAdded, onLoadSamples }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Paste handler for Ctrl+V
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (!e.clipboardData) return;
      const items = Array.from(e.clipboardData.items);
      const pastedFiles: File[] = [];

      items.forEach((item) => {
        if (item.type.indexOf('image') !== -1) {
          const file = item.getAsFile();
          if (file) pastedFiles.push(file);
        }
      });

      if (pastedFiles.length > 0) {
        onFilesAdded(pastedFiles);
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [onFilesAdded]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files).filter((file: File) =>
        file.type.startsWith('image/')
      );
      if (files.length > 0) {
        onFilesAdded(files);
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files).filter((file: File) =>
        file.type.startsWith('image/')
      );
      if (files.length > 0) {
        onFilesAdded(files);
      }
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className="group relative flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-white/20 glass p-8 sm:p-14 text-center transition-all duration-300 hover:border-sky-400/80 hover:bg-white/10 shadow-2xl"
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp,image/gif,image/bmp,image/svg+xml,image/avif"
        onChange={handleFileSelect}
        className="hidden"
        id="file-upload-input"
      />

      {/* Decorative Glow */}
      <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-sky-500/10 via-indigo-500/5 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

      {/* Upload Icon */}
      <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-tr from-indigo-500 to-sky-400 text-white shadow-xl shadow-indigo-500/25 ring-1 ring-white/30 group-hover:scale-110 transition-all">
        <Upload className="h-9 w-9" />
      </div>

      <h3 className="text-xl font-bold text-white sm:text-2xl tracking-tight">
        Drag & Drop Images or Folders Here
      </h3>
      <p className="mt-2 max-w-md text-xs sm:text-sm text-slate-300 leading-relaxed">
        Supports PNG, JPEG, WEBP, GIF, BMP, SVG. Batch process multiple files instantly with zero server upload.
      </p>

      {/* Badges / Options */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          id="browse-files-btn"
          onClick={() => fileInputRef.current?.click()}
          className="btn-primary flex items-center gap-2 rounded-xl px-6 py-3 text-xs font-bold shadow-xl shadow-indigo-500/25 active:scale-95 transition"
        >
          <ImageIcon className="h-4 w-4" />
          <span>Browse Files</span>
        </button>

        <button
          id="load-samples-btn"
          onClick={onLoadSamples}
          className="glass flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold text-slate-200 hover:bg-white/15 hover:text-white transition active:scale-95 border border-white/20"
        >
          <Sparkles className="h-4 w-4 text-sky-300" />
          <span>Try Sample Images</span>
        </button>
      </div>

      {/* Tip for Paste */}
      <div className="mt-6 flex items-center gap-2 text-xs text-slate-400">
        <Clipboard className="h-3.5 w-3.5 text-sky-400" />
        <span>Press <kbd className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-[10px] text-slate-200 border border-white/15">Ctrl + V</kbd> to paste clipboard images</span>
      </div>
    </div>
  );
};
