import React, { useState, useEffect } from 'react';
import { ImageItem, ImageProcessSettings, BatchPreset } from './types';
import { DEFAULT_SETTINGS } from './utils/constants';
import { loadImage } from './utils/imageProcessor';
import { registerServiceWorker, usePwaInstall } from './utils/pwaHelper';
import { generateSampleFiles } from './utils/sampleImages';
import { Header } from './components/Header';
import { DropZone } from './components/DropZone';
import { BatchToolBar } from './components/BatchToolBar';
import { BatchListView } from './components/BatchListView';
import { PreviewSidebar } from './components/PreviewSidebar';
import { ImageEditorModal } from './components/Editor/ImageEditorModal';
import { ExportModal } from './components/ExportModal';
import { PwaInstallModal } from './components/PwaInstallModal';
import { Plus, Download, Sparkles, Layers, ShieldCheck, Cpu } from 'lucide-react';

export default function App() {
  const [items, setItems] = useState<ImageItem[]>([]);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [globalSettings, setGlobalSettings] = useState<ImageProcessSettings>(DEFAULT_SETTINGS);
  const [editingItem, setEditingItem] = useState<ImageItem | null>(null);
  const [showExportModal, setShowExportModal] = useState<boolean>(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // PWA installation hook
  const {
    deferredPrompt,
    isInstalled,
    showInstallModal,
    setShowInstallModal,
    triggerInstall,
    dismissInstallModal,
  } = usePwaInstall();

  // Register PWA service worker on mount
  useEffect(() => {
    registerServiceWorker();
  }, []);

  // Theme effect toggle
  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  };

  const handleFilesAdded = async (files: File[]) => {
    const newItems: ImageItem[] = [];

    for (const file of files) {
      try {
        const previewUrl = URL.createObjectURL(file);
        const img = await loadImage(previewUrl);

        newItems.push({
          id: Math.random().toString(36).substring(2, 9),
          file,
          name: file.name,
          type: file.type,
          size: file.size,
          originalWidth: img.naturalWidth || img.width,
          originalHeight: img.naturalHeight || img.height,
          previewUrl,
          status: 'idle',
        });
      } catch (err) {
        console.error('Failed to load image:', file.name, err);
      }
    }

    setItems((prev) => {
      const updated = [...prev, ...newItems];
      if (newItems.length > 0 && (!selectedItemId || !updated.some(i => i.id === selectedItemId))) {
        setSelectedItemId(newItems[0].id);
      }
      return updated;
    });
  };

  const handleLoadSamples = async () => {
    const sampleFiles = await generateSampleFiles();
    handleFilesAdded(sampleFiles);
  };

  const handleRemoveImage = (id: string) => {
    setItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      if (target?.processedUrl) URL.revokeObjectURL(target.processedUrl);
      const remaining = prev.filter((item) => item.id !== id);
      if (selectedItemId === id) {
        setSelectedItemId(remaining.length > 0 ? remaining[0].id : null);
      }
      return remaining;
    });
  };

  const handleResetAll = () => {
    items.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      if (item.processedUrl) URL.revokeObjectURL(item.processedUrl);
    });
    setItems([]);
    setSelectedItemId(null);
  };

  const handleApplyPreset = (preset: BatchPreset) => {
    setGlobalSettings((prev) => ({
      ...prev,
      ...preset.settings,
    }));
  };

  const handleSaveEditedImage = (updatedItem: ImageItem) => {
    setItems((prev) => prev.map((item) => (item.id === updatedItem.id ? updatedItem : item)));
  };

  const handleDownloadSingle = (item: ImageItem) => {
    // Single download trigger via modal or direct process
    setEditingItem(item);
  };

  return (
    <div className="min-h-screen mesh-bg text-slate-100 flex flex-col font-sans transition-colors">
      {/* Header */}
      <Header
        onTriggerInstall={() => setShowInstallModal(true)}
        isInstalled={isInstalled}
        onResetAll={handleResetAll}
        hasImages={items.length > 0}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Main Container */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 space-y-6">
        {items.length === 0 ? (
          /* Empty State / Dropzone Landing */
          <div className="space-y-8 max-w-4xl mx-auto py-8">
            <DropZone onFilesAdded={handleFilesAdded} onLoadSamples={handleLoadSamples} />

            {/* Suite Capabilities Banner */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="glass rounded-2xl p-5 shadow-xl transition-all duration-300 hover:bg-white/10 hover:border-white/25">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300 mb-3 border border-indigo-400/30 shadow-lg shadow-indigo-500/10">
                  <Cpu className="h-5 w-5" />
                </div>
                <h4 className="text-sm font-bold text-white">Client-Side Engine</h4>
                <p className="mt-1 text-xs text-slate-300">
                  100% in-browser HTML5 Canvas processing. No data uploaded to external servers.
                </p>
              </div>

              <div className="glass rounded-2xl p-5 shadow-xl transition-all duration-300 hover:bg-white/10 hover:border-white/25">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 mb-3 border border-emerald-400/30 shadow-lg shadow-emerald-500/10">
                  <Layers className="h-5 w-5" />
                </div>
                <h4 className="text-sm font-bold text-white">Format & PDF Suite</h4>
                <p className="mt-1 text-xs text-slate-300">
                  Convert PNG to JPEG, WEBP, BMP or assemble multiple images into multi-page PDFs.
                </p>
              </div>

              <div className="glass rounded-2xl p-5 shadow-xl transition-all duration-300 hover:bg-white/10 hover:border-white/25">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300 mb-3 border border-sky-400/30 shadow-lg shadow-sky-500/10">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h4 className="text-sm font-bold text-white">Offline PWA Supported</h4>
                <p className="mt-1 text-xs text-slate-300">
                  Works completely offline with cached Service Worker & standalone app installation.
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Active Batch Workspace */
          <div className="space-y-6">
            {/* Batch Controls Toolbar */}
            <BatchToolBar
              settings={globalSettings}
              onChangeSettings={setGlobalSettings}
              onApplyPreset={handleApplyPreset}
              onProcessAll={() => setShowExportModal(true)}
              totalImages={items.length}
            />

            {/* Layout with Main Batch List + Live Preview Sidebar */}
            <div className="flex flex-col lg:flex-row gap-6 items-start">
              <div className="flex-1 w-full space-y-4">
                {/* Add More Files Header Row */}
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                    <span>Batch Queue ({items.length})</span>
                  </h3>

                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="add-more-input"
                      className="glass flex items-center gap-1.5 cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-white hover:bg-white/15 hover:border-white/30 transition shadow-lg active:scale-95"
                    >
                      <Plus className="h-4 w-4 text-sky-400" />
                      <span>Add More Images</span>
                    </label>
                    <input
                      id="add-more-input"
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files) handleFilesAdded(Array.from(e.target.files));
                      }}
                      className="hidden"
                    />
                  </div>
                </div>

                {/* Batch List */}
                <BatchListView
                  items={items}
                  selectedItemId={selectedItemId || (items.length > 0 ? items[0].id : null)}
                  onSelectItem={(id) => setSelectedItemId(id)}
                  globalSettings={globalSettings}
                  onEditImage={setEditingItem}
                  onRemoveImage={handleRemoveImage}
                  onDownloadSingle={handleDownloadSingle}
                />
              </div>

              {/* Sidebar Live Preview & Quick Controls */}
              <PreviewSidebar
                selectedItem={items.find((i) => i.id === selectedItemId) || (items.length > 0 ? items[0] : null)}
                globalSettings={globalSettings}
                onChangeSettings={setGlobalSettings}
                onEditImage={setEditingItem}
                onProcessAll={() => setShowExportModal(true)}
                totalImages={items.length}
              />
            </div>
          </div>
        )}
      </main>

      {/* Editor Modal */}
      {editingItem && (
        <ImageEditorModal
          item={editingItem}
          globalSettings={globalSettings}
          onClose={() => setEditingItem(null)}
          onSave={handleSaveEditedImage}
        />
      )}

      {/* Batch Export Modal */}
      <ExportModal
        isOpen={showExportModal}
        items={items}
        globalSettings={globalSettings}
        onClose={() => setShowExportModal(false)}
      />

      {/* Middle of Screen PWA Installation Popup */}
      <PwaInstallModal
        isOpen={showInstallModal}
        onClose={dismissInstallModal}
        onInstall={triggerInstall}
        isInstalled={isInstalled}
        canPrompt={!!deferredPrompt}
      />
    </div>
  );
}
