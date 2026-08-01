import React, { useState, useRef, useEffect } from 'react';
import { CropPreset, CropRect } from '../../types';
import { RotateCcw, RotateCw, FlipHorizontal, FlipVertical, Circle, Square } from 'lucide-react';

interface CropToolProps {
  imageSrc: string;
  originalWidth: number;
  originalHeight: number;
  cropPreset: CropPreset;
  cropRect: CropRect | null;
  onCropChange: (rect: CropRect | null, preset: CropPreset) => void;
  rotation: number;
  onRotationChange: (deg: number) => void;
  flipH: boolean;
  onFlipHChange: (val: boolean) => void;
  flipV: boolean;
  onFlipVChange: (val: boolean) => void;
}

const PRESETS: { id: CropPreset; label: string }[] = [
  { id: 'custom', label: 'Custom Free' },
  { id: '1:1', label: '1:1 Square' },
  { id: '4:3', label: '4:3 Photo' },
  { id: '16:9', label: '16:9 HD' },
  { id: '9:16', label: '9:16 Reel' },
  { id: '3:2', label: '3:2 Classic' },
  { id: '4:5', label: '4:5 Social' },
  { id: 'circle', label: 'Circle Mask' },
];

export const CropTool: React.FC<CropToolProps> = ({
  imageSrc,
  originalWidth,
  originalHeight,
  cropPreset,
  cropRect,
  onCropChange,
  rotation,
  onRotationChange,
  flipH,
  onFlipHChange,
  flipV,
  onFlipVChange,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const handleSelectPreset = (preset: CropPreset) => {
    if (preset === 'custom') {
      onCropChange(null, 'custom');
      return;
    }
    onCropChange(null, preset);
  };

  return (
    <div className="space-y-4">
      {/* Preset Buttons */}
      <div>
        <label className="mb-2 block text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Aspect Ratio Presets
        </label>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => handleSelectPreset(p.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                cropPreset === p.id
                  ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/30'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Rotation & Flips Controls */}
      <div>
        <label className="mb-2 block text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Rotation & Orientation
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onRotationChange((rotation - 90 + 360) % 360)}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700 hover:text-white transition"
          >
            <RotateCcw className="h-4 w-4" />
            <span>-90°</span>
          </button>
          <button
            onClick={() => onRotationChange((rotation + 90) % 360)}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700 hover:text-white transition"
          >
            <RotateCw className="h-4 w-4" />
            <span>+90°</span>
          </button>

          <button
            onClick={() => onFlipHChange(!flipH)}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
              flipH
                ? 'border-indigo-500 bg-indigo-600/20 text-indigo-300'
                : 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <FlipHorizontal className="h-4 w-4" />
            <span>Flip H</span>
          </button>

          <button
            onClick={() => onFlipVChange(!flipV)}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
              flipV
                ? 'border-indigo-500 bg-indigo-600/20 text-indigo-300'
                : 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <FlipVertical className="h-4 w-4" />
            <span>Flip V</span>
          </button>
        </div>
      </div>

      {/* Free Angle Fine Adjuster */}
      <div>
        <div className="flex items-center justify-between text-xs text-slate-300 mb-1">
          <span>Fine Angle Adjustment</span>
          <span className="font-mono text-indigo-400">{rotation}°</span>
        </div>
        <input
          type="range"
          min="-180"
          max="180"
          value={rotation}
          onChange={(e) => onRotationChange(parseInt(e.target.value, 10))}
          className="h-1.5 w-full cursor-pointer accent-indigo-500 bg-slate-800 rounded-lg"
        />
      </div>
    </div>
  );
};
