import React, { useState, useEffect, useRef } from 'react';
import { ImageItem, ImageProcessSettings, OutputFormat, FilterAdjustments, WatermarkOptions } from '../../types';
import { processImage, formatBytes } from '../../utils/imageProcessor';
import { DEFAULT_SETTINGS, DEFAULT_FILTERS } from '../../utils/constants';
import { CropTool } from './CropTool';
import { CompareSlider } from './CompareSlider';
import { X, Check, Sliders, Crop, Maximize2, Sparkles, Type, FileType, RefreshCw, Eye, ShieldCheck, Download, Loader2, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ImageEditorModalProps {
  item: ImageItem | null;
  globalSettings: ImageProcessSettings;
  onClose: () => void;
  onSave: (updatedItem: ImageItem) => void;
}

type TabType = 'crop' | 'resize' | 'filters' | 'watermark';

export const ImageEditorModal: React.FC<ImageEditorModalProps> = ({
  item,
  globalSettings,
  onClose,
  onSave,
}) => {
  if (!item) return null;

  const [activeTab, setActiveTab] = useState<TabType>('crop');
  const [settings, setSettings] = useState<ImageProcessSettings>(() => ({
    ...globalSettings,
    ...item.customSettings,
  }));

  const [previewResult, setPreviewResult] = useState<{
    url: string;
    blob: Blob;
    width: number;
    height: number;
    size: number;
  } | null>(null);

  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [showCompare, setShowCompare] = useState<boolean>(false);

  // Debounced real-time canvas processing update
  useEffect(() => {
    let isCancelled = false;
    setIsProcessing(true);

    const timer = setTimeout(async () => {
      try {
        const res = await processImage(item.file, settings);
        if (!isCancelled) {
          setPreviewResult({
            url: res.url,
            blob: res.blob,
            width: res.width,
            height: res.height,
            size: res.blob.size,
          });
        }
      } catch (e) {
        console.error('Editor live preview error:', e);
      } finally {
        if (!isCancelled) setIsProcessing(false);
      }
    }, 150);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [item, settings]);

  const handleApplyPresetFilter = (presetName: string, filterObj: FilterAdjustments) => {
    setSettings((prev) => ({
      ...prev,
      presetFilter: presetName as any,
      filters: { ...filterObj },
    }));
  };

  const handleFilterChange = (key: keyof FilterAdjustments, val: number) => {
    setSettings((prev) => ({
      ...prev,
      filters: {
        ...prev.filters,
        [key]: val,
      },
    }));
  };

  const handleWatermarkChange = (updates: Partial<WatermarkOptions>) => {
    setSettings((prev) => ({
      ...prev,
      watermark: {
        ...prev.watermark,
        ...updates,
      },
    }));
  };

  const handleSave = () => {
    if (!previewResult) return;
    const updated: ImageItem = {
      ...item,
      customSettings: settings,
      status: 'done',
      processedBlob: previewResult.blob,
      processedUrl: previewResult.url,
      processedSize: previewResult.size,
      processedWidth: previewResult.width,
      processedHeight: previewResult.height,
    };
    onSave(updated);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-md"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative flex flex-col w-full max-w-6xl h-[92vh] rounded-[2rem] glass border border-white/20 bg-slate-950/85 shadow-2xl backdrop-blur-2xl text-slate-100 overflow-hidden z-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <h3 className="text-base font-bold text-white truncate max-w-[240px] sm:max-w-xs">
                {item.name}
              </h3>
              <span className="rounded-full glass px-2.5 py-0.5 text-xs font-semibold text-sky-300 border border-white/15">
                {item.originalWidth}×{item.originalHeight} px
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowCompare(!showCompare)}
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  showCompare
                    ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                    : 'glass border-white/15 text-slate-300 hover:bg-white/15 hover:text-white'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>{showCompare ? 'Exit Compare' : 'Before/After'}</span>
              </button>

              <button
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-xl glass border border-white/15 text-slate-400 hover:bg-white/15 hover:text-white transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Main Body Grid */}
          <div className="flex flex-1 flex-col lg:flex-row min-h-0 overflow-hidden">
            {/* Left: Canvas / Image Preview */}
            <div className="flex-1 flex flex-col items-center justify-center p-4 bg-slate-950/60 relative overflow-hidden">
              {isProcessing && (
                <div className="absolute top-4 left-4 z-20 flex items-center gap-2 rounded-xl glass px-3 py-1.5 text-xs font-medium text-amber-300 border border-white/15 backdrop-blur-xl shadow-lg">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Updating Canvas...</span>
                </div>
              )}

              {showCompare && previewResult ? (
                <CompareSlider
                  originalUrl={item.previewUrl}
                  processedUrl={previewResult.url}
                />
              ) : (
                <div className="relative flex items-center justify-center h-full w-full max-h-[500px]">
                  <img
                    src={previewResult?.url || item.previewUrl}
                    alt="Preview"
                    className="max-h-full max-w-full object-contain rounded-2xl shadow-2xl border border-white/15"
                  />
                </div>
              )}

              {/* Stats Footer on Canvas */}
              {previewResult && (
                <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-300">
                  <span className="flex items-center gap-1 font-mono">
                    Output: <strong className="text-white">{previewResult.width} × {previewResult.height} px</strong>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 font-mono">
                    Size: <strong className="text-emerald-300">{formatBytes(previewResult.size)}</strong>
                  </span>
                  {item.size > previewResult.size && (
                    <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300 border border-emerald-400/30">
                      -{Math.round(((item.size - previewResult.size) / item.size) * 100)}% Saved
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Right: Editing Tool Controls Sidebar */}
            <div className="w-full lg:w-96 border-t lg:border-t-0 lg:border-l border-white/10 glass flex flex-col min-h-0 bg-slate-950/40">
              {/* Navigation Tabs */}
              <div className="grid grid-cols-4 border-b border-white/10 p-1.5 bg-white/5">
                <button
                  onClick={() => setActiveTab('crop')}
                  className={`flex flex-col items-center gap-1 py-2 text-[11px] font-semibold rounded-xl transition ${
                    activeTab === 'crop'
                      ? 'btn-primary shadow-md'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Crop className="h-4 w-4" />
                  <span>Crop & Rotate</span>
                </button>

                <button
                  onClick={() => setActiveTab('resize')}
                  className={`flex flex-col items-center gap-1 py-2 text-[11px] font-semibold rounded-xl transition ${
                    activeTab === 'resize'
                      ? 'btn-primary shadow-md'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Maximize2 className="h-4 w-4" />
                  <span>Resize & Format</span>
                </button>

                <button
                  onClick={() => setActiveTab('filters')}
                  className={`flex flex-col items-center gap-1 py-2 text-[11px] font-semibold rounded-xl transition ${
                    activeTab === 'filters'
                      ? 'btn-primary shadow-md'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Adjustments</span>
                </button>

                <button
                  onClick={() => setActiveTab('watermark')}
                  className={`flex flex-col items-center gap-1 py-2 text-[11px] font-semibold rounded-xl transition ${
                    activeTab === 'watermark'
                      ? 'btn-primary shadow-md'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Type className="h-4 w-4" />
                  <span>Watermark</span>
                </button>
              </div>

              {/* Tab Panels */}
              <div className="flex-1 overflow-y-auto p-4 space-y-5">
                {activeTab === 'crop' && (
                  <CropTool
                    imageSrc={item.previewUrl}
                    originalWidth={item.originalWidth}
                    originalHeight={item.originalHeight}
                    cropPreset={settings.cropPreset}
                    cropRect={settings.crop}
                    onCropChange={(rect, preset) =>
                      setSettings((prev) => ({ ...prev, crop: rect, cropPreset: preset }))
                    }
                    rotation={settings.rotation}
                    onRotationChange={(rotation) =>
                      setSettings((prev) => ({ ...prev, rotation }))
                    }
                    flipH={settings.flipH}
                    onFlipHChange={(flipH) =>
                      setSettings((prev) => ({ ...prev, flipH }))
                    }
                    flipV={settings.flipV}
                    onFlipVChange={(flipV) =>
                      setSettings((prev) => ({ ...prev, flipV }))
                    }
                  />
                )}

                {activeTab === 'resize' && (
                  <div className="space-y-4">
                    {/* Format Selector */}
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        Output Format
                      </label>
                      <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-slate-800 bg-slate-950 p-1.5">
                        {(['jpeg', 'png', 'webp', 'pdf', 'bmp', 'gif'] as OutputFormat[]).map((fmt) => (
                          <button
                            key={fmt}
                            onClick={() => setSettings((prev) => ({ ...prev, format: fmt }))}
                            className={`rounded-lg py-1.5 text-xs font-bold uppercase transition ${
                              settings.format === fmt
                                ? 'bg-indigo-600 text-white shadow'
                                : 'text-slate-400 hover:text-white hover:bg-slate-800'
                            }`}
                          >
                            {fmt}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Compression Quality */}
                    <div>
                      <div className="flex justify-between text-xs text-slate-300 mb-1">
                        <span>Quality (Compression)</span>
                        <span className="font-mono text-emerald-400">
                          {Math.round(settings.compression.quality * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0.05"
                        max="1.0"
                        step="0.01"
                        value={settings.compression.quality}
                        onChange={(e) =>
                          setSettings((prev) => ({
                            ...prev,
                            compression: {
                              ...prev.compression,
                              quality: parseFloat(e.target.value),
                            },
                          }))
                        }
                        className="h-1.5 w-full cursor-pointer accent-emerald-500 bg-slate-800 rounded-lg"
                      />
                    </div>

                    {/* Resize Dimensions / Scale */}
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        Resize Dimensions
                      </label>
                      <div className="space-y-3">
                        {/* Mode selector */}
                        <div className="flex rounded-xl bg-slate-950 p-1 border border-slate-800 text-xs">
                          <button
                            onClick={() =>
                              setSettings((prev) => ({
                                ...prev,
                                resize: { ...prev.resize, mode: 'percentage' },
                              }))
                            }
                            className={`flex-1 py-1 rounded-lg font-semibold transition ${
                              settings.resize.mode === 'percentage'
                                ? 'bg-slate-800 text-white'
                                : 'text-slate-400'
                            }`}
                          >
                            Percentage %
                          </button>
                          <button
                            onClick={() =>
                              setSettings((prev) => ({
                                ...prev,
                                resize: { ...prev.resize, mode: 'dimensions' },
                              }))
                            }
                            className={`flex-1 py-1 rounded-lg font-semibold transition ${
                              settings.resize.mode === 'dimensions'
                                ? 'bg-slate-800 text-white'
                                : 'text-slate-400'
                            }`}
                          >
                            Pixels (Px)
                          </button>
                        </div>

                        {settings.resize.mode === 'percentage' ? (
                          <div>
                            <div className="flex justify-between text-xs text-slate-300 mb-1">
                              <span>Scale Percentage</span>
                              <span className="font-mono text-amber-400">{settings.resize.percentage}%</span>
                            </div>
                            <input
                              type="range"
                              min="10"
                              max="200"
                              step="5"
                              value={settings.resize.percentage}
                              onChange={(e) =>
                                setSettings((prev) => ({
                                  ...prev,
                                  resize: {
                                    ...prev.resize,
                                    percentage: parseInt(e.target.value, 10),
                                  },
                                }))
                              }
                              className="h-1.5 w-full cursor-pointer accent-amber-500 bg-slate-800 rounded-lg"
                            />
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <span className="text-[11px] text-slate-400 block mb-1">Width (px)</span>
                              <input
                                type="number"
                                value={settings.resize.width}
                                onChange={(e) =>
                                  setSettings((prev) => ({
                                    ...prev,
                                    resize: {
                                      ...prev.resize,
                                      width: parseInt(e.target.value, 10) || 1,
                                    },
                                  }))
                                }
                                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-white"
                              />
                            </div>
                            <div>
                              <span className="text-[11px] text-slate-400 block mb-1">Height (px)</span>
                              <input
                                type="number"
                                value={settings.resize.height}
                                onChange={(e) =>
                                  setSettings((prev) => ({
                                    ...prev,
                                    resize: {
                                      ...prev.resize,
                                      height: parseInt(e.target.value, 10) || 1,
                                    },
                                  }))
                                }
                                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-white"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'filters' && (
                  <div className="space-y-4">
                    {/* Filter Presets */}
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        Preset Artistic Filters
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => handleApplyPresetFilter('none', { ...DEFAULT_FILTERS })}
                          className={`rounded-xl border p-2 text-xs font-semibold transition ${
                            settings.presetFilter === 'none'
                              ? 'border-indigo-500 bg-indigo-600/20 text-indigo-300'
                              : 'border-slate-800 bg-slate-950 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          Normal (Original)
                        </button>
                        <button
                          onClick={() =>
                            handleApplyPresetFilter('b&w', {
                              ...DEFAULT_FILTERS,
                              grayscale: 100,
                              contrast: 130,
                            })
                          }
                          className={`rounded-xl border p-2 text-xs font-semibold transition ${
                            settings.presetFilter === 'b&w'
                              ? 'border-indigo-500 bg-indigo-600/20 text-indigo-300'
                              : 'border-slate-800 bg-slate-950 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          B&W Classic
                        </button>
                        <button
                          onClick={() =>
                            handleApplyPresetFilter('vintage', {
                              ...DEFAULT_FILTERS,
                              sepia: 60,
                              contrast: 110,
                              warmth: 30,
                              vignette: 30,
                            })
                          }
                          className={`rounded-xl border p-2 text-xs font-semibold transition ${
                            settings.presetFilter === 'vintage'
                              ? 'border-indigo-500 bg-indigo-600/20 text-indigo-300'
                              : 'border-slate-800 bg-slate-950 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          Vintage Warm
                        </button>
                        <button
                          onClick={() =>
                            handleApplyPresetFilter('cyberpunk', {
                              ...DEFAULT_FILTERS,
                              hueRotate: 180,
                              saturation: 160,
                              contrast: 125,
                            })
                          }
                          className={`rounded-xl border p-2 text-xs font-semibold transition ${
                            settings.presetFilter === 'cyberpunk'
                              ? 'border-indigo-500 bg-indigo-600/20 text-indigo-300'
                              : 'border-slate-800 bg-slate-950 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          Cyberpunk Neon
                        </button>
                      </div>
                    </div>

                    {/* Fine Adjustment Sliders */}
                    <div className="space-y-3 pt-2">
                      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        Fine Adjustments
                      </label>

                      {/* Brightness */}
                      <div>
                        <div className="flex justify-between text-xs text-slate-300">
                          <span>Brightness</span>
                          <span className="font-mono">{settings.filters.brightness}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="200"
                          value={settings.filters.brightness}
                          onChange={(e) => handleFilterChange('brightness', parseInt(e.target.value, 10))}
                          className="h-1.5 w-full cursor-pointer accent-indigo-500 bg-slate-800 rounded-lg"
                        />
                      </div>

                      {/* Contrast */}
                      <div>
                        <div className="flex justify-between text-xs text-slate-300">
                          <span>Contrast</span>
                          <span className="font-mono">{settings.filters.contrast}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="200"
                          value={settings.filters.contrast}
                          onChange={(e) => handleFilterChange('contrast', parseInt(e.target.value, 10))}
                          className="h-1.5 w-full cursor-pointer accent-indigo-500 bg-slate-800 rounded-lg"
                        />
                      </div>

                      {/* Saturation */}
                      <div>
                        <div className="flex justify-between text-xs text-slate-300">
                          <span>Saturation</span>
                          <span className="font-mono">{settings.filters.saturation}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="200"
                          value={settings.filters.saturation}
                          onChange={(e) => handleFilterChange('saturation', parseInt(e.target.value, 10))}
                          className="h-1.5 w-full cursor-pointer accent-indigo-500 bg-slate-800 rounded-lg"
                        />
                      </div>

                      {/* Sharpen */}
                      <div>
                        <div className="flex justify-between text-xs text-slate-300">
                          <span>Sharpen Clarity</span>
                          <span className="font-mono">{settings.filters.sharpen}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={settings.filters.sharpen}
                          onChange={(e) => handleFilterChange('sharpen', parseInt(e.target.value, 10))}
                          className="h-1.5 w-full cursor-pointer accent-indigo-500 bg-slate-800 rounded-lg"
                        />
                      </div>

                      {/* Blur */}
                      <div>
                        <div className="flex justify-between text-xs text-slate-300">
                          <span>Blur Softness</span>
                          <span className="font-mono">{settings.filters.blur}px</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="20"
                          value={settings.filters.blur}
                          onChange={(e) => handleFilterChange('blur', parseInt(e.target.value, 10))}
                          className="h-1.5 w-full cursor-pointer accent-indigo-500 bg-slate-800 rounded-lg"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'watermark' && (
                  <div className="space-y-4">
                    {/* Enable Watermark Toggle */}
                    <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3">
                      <span className="text-xs font-semibold text-white">Enable Watermark Overlay</span>
                      <input
                        type="checkbox"
                        checked={settings.watermark.enabled}
                        onChange={(e) => handleWatermarkChange({ enabled: e.target.checked })}
                        className="h-4 w-4 cursor-pointer accent-indigo-600 rounded"
                      />
                    </div>

                    {settings.watermark.enabled && (
                      <div className="space-y-3">
                        {/* Text input */}
                        <div>
                          <span className="text-xs text-slate-400 block mb-1">Watermark Text</span>
                          <input
                            type="text"
                            value={settings.watermark.text}
                            onChange={(e) => handleWatermarkChange({ text: e.target.value })}
                            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white"
                            placeholder="Enter watermark text..."
                          />
                        </div>

                        {/* Font Size & Opacity */}
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <span className="text-xs text-slate-400 block mb-1">Size ({settings.watermark.fontSize}px)</span>
                            <input
                              type="range"
                              min="12"
                              max="120"
                              value={settings.watermark.fontSize}
                              onChange={(e) => handleWatermarkChange({ fontSize: parseInt(e.target.value, 10) })}
                              className="h-1.5 w-full cursor-pointer accent-indigo-500 bg-slate-800 rounded-lg"
                            />
                          </div>
                          <div>
                            <span className="text-xs text-slate-400 block mb-1">Opacity ({Math.round(settings.watermark.opacity * 100)}%)</span>
                            <input
                              type="range"
                              min="0.1"
                              max="1.0"
                              step="0.05"
                              value={settings.watermark.opacity}
                              onChange={(e) => handleWatermarkChange({ opacity: parseFloat(e.target.value) })}
                              className="h-1.5 w-full cursor-pointer accent-indigo-500 bg-slate-800 rounded-lg"
                            />
                          </div>
                        </div>

                        {/* Position Placement Grid */}
                        <div>
                          <span className="text-xs text-slate-400 block mb-1">Placement Position</span>
                          <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-950 p-1.5 border border-slate-800">
                            {[
                              { id: 'top-left', label: 'Top Left' },
                              { id: 'center', label: 'Center' },
                              { id: 'top-right', label: 'Top Right' },
                              { id: 'bottom-left', label: 'Bottom Left' },
                              { id: 'tile', label: 'Tile Pattern' },
                              { id: 'bottom-right', label: 'Bottom Right' },
                            ].map((pos) => (
                              <button
                                key={pos.id}
                                onClick={() => handleWatermarkChange({ position: pos.id as any })}
                                className={`rounded-lg py-1.5 text-[10px] font-semibold transition ${
                                  settings.watermark.position === pos.id
                                    ? 'bg-indigo-600 text-white font-bold'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                                }`}
                              >
                                {pos.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Footer Save / Cancel Actions */}
              <div className="p-4 border-t border-white/10 flex items-center justify-end gap-3 bg-white/5">
                <button
                  id="editor-cancel-btn"
                  onClick={onClose}
                  className="glass rounded-xl border border-white/20 px-4.5 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/15 hover:text-white transition active:scale-95"
                >
                  Cancel
                </button>
                <button
                  id="editor-save-btn"
                  onClick={handleSave}
                  className="btn-primary flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold shadow-xl shadow-indigo-500/25 active:scale-95 transition"
                >
                  <Check className="h-4 w-4" />
                  <span>Apply Changes</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
