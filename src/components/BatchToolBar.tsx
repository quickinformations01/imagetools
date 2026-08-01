import React from 'react';
import { ImageProcessSettings, OutputFormat, BatchPreset } from '../types';
import { BATCH_PRESETS } from '../utils/constants';
import { Zap, Sliders, FileType, Percent, Layers, Download, FileText, FileArchive, UserCheck, Sparkles, Instagram } from 'lucide-react';

interface BatchToolBarProps {
  settings: ImageProcessSettings;
  onChangeSettings: (settings: ImageProcessSettings) => void;
  onApplyPreset: (preset: BatchPreset) => void;
  onProcessAll: () => void;
  totalImages: number;
}

const formatIcons: Record<OutputFormat, string> = {
  png: 'PNG',
  jpeg: 'JPG',
  webp: 'WEBP',
  pdf: 'PDF',
  bmp: 'BMP',
  gif: 'GIF',
};

export const BatchToolBar: React.FC<BatchToolBarProps> = ({
  settings,
  onChangeSettings,
  onApplyPreset,
  onProcessAll,
  totalImages,
}) => {
  const handleFormatChange = (format: OutputFormat) => {
    onChangeSettings({
      ...settings,
      format,
    });
  };

  const handleQualityChange = (quality: number) => {
    onChangeSettings({
      ...settings,
      compression: {
        ...settings.compression,
        quality,
      },
    });
  };

  const handleResizePercentageChange = (percentage: number) => {
    onChangeSettings({
      ...settings,
      resize: {
        ...settings.resize,
        mode: 'percentage',
        percentage,
      },
    });
  };

  return (
    <div className="glass rounded-2xl border border-white/15 p-5 sm:p-6 shadow-2xl backdrop-blur-xl">
      {/* Top Presets Row */}
      <div className="mb-5">
        <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
          <Zap className="h-3.5 w-3.5 text-sky-400" />
          <span>Quick Batch Presets</span>
        </label>
        <div className="flex flex-wrap gap-2">
          {BATCH_PRESETS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => onApplyPreset(preset)}
              className="glass group flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/15 hover:border-white/30 hover:text-white active:scale-95 border border-white/10"
              title={preset.description}
            >
              <span className="text-sky-300 group-hover:text-sky-200">
                {preset.id === 'web-opt' && <Zap className="h-3.5 w-3.5" />}
                {preset.id === 'social-square' && <Instagram className="h-3.5 w-3.5" />}
                {preset.id === 'compress-max' && <FileArchive className="h-3.5 w-3.5" />}
                {preset.id === 'pdf-export' && <FileText className="h-3.5 w-3.5" />}
                {preset.id === 'passport-photo' && <UserCheck className="h-3.5 w-3.5" />}
                {preset.id === 'bw-dramatic' && <Sparkles className="h-3.5 w-3.5" />}
              </span>
              <span>{preset.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="h-px w-full bg-white/10 my-4" />

      {/* Main Settings Controls Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Output Format Picker */}
        <div>
          <label className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-300">
            <span className="flex items-center gap-1.5">
              <FileType className="h-3.5 w-3.5 text-sky-400" />
              <span>Convert To Format</span>
            </span>
          </label>
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-white/5 border border-white/10 p-1 backdrop-blur-md">
            {(['jpeg', 'png', 'webp', 'pdf', 'bmp', 'gif'] as OutputFormat[]).map((fmt) => (
              <button
                key={fmt}
                onClick={() => handleFormatChange(fmt)}
                className={`rounded-lg py-1.5 text-xs font-bold uppercase transition ${
                  settings.format === fmt
                    ? 'btn-primary shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {formatIcons[fmt]}
              </button>
            ))}
          </div>
        </div>

        {/* Compression Quality Slider */}
        <div>
          <label className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-300">
            <span className="flex items-center gap-1.5">
              <Sliders className="h-3.5 w-3.5 text-emerald-400" />
              <span>Quality & Compression</span>
            </span>
            <span className="font-mono text-xs font-bold text-emerald-400">
              {Math.round(settings.compression.quality * 100)}%
            </span>
          </label>
          <div className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 backdrop-blur-md">
            <input
              type="range"
              min="0.1"
              max="1.0"
              step="0.01"
              value={settings.compression.quality}
              onChange={(e) => handleQualityChange(parseFloat(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-emerald-400 bg-white/10 rounded-lg"
            />
          </div>
        </div>

        {/* Quick Scale Percentage */}
        <div>
          <label className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-300">
            <span className="flex items-center gap-1.5">
              <Percent className="h-3.5 w-3.5 text-amber-300" />
              <span>Resize Scale</span>
            </span>
            <span className="font-mono text-xs font-bold text-amber-300">
              {settings.resize.mode === 'percentage' ? `${settings.resize.percentage}%` : 'Custom'}
            </span>
          </label>
          <div className="grid grid-cols-4 gap-1 rounded-xl bg-white/5 border border-white/10 p-1 backdrop-blur-md">
            {[25, 50, 75, 100].map((pct) => (
              <button
                key={pct}
                onClick={() => handleResizePercentageChange(pct)}
                className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                  settings.resize.mode === 'percentage' && settings.resize.percentage === pct
                    ? 'bg-amber-400 text-slate-950 font-bold shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>

        {/* Action Button: Batch Convert All */}
        <div className="flex items-end">
          <button
            id="batch-process-all-btn"
            onClick={onProcessAll}
            className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold shadow-xl shadow-indigo-500/25 active:scale-95 transition"
          >
            <Download className="h-4 w-4" />
            <span>Process & Download All ({totalImages})</span>
          </button>
        </div>
      </div>
    </div>
  );
};
