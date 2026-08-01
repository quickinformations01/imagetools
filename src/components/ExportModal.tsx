import React, { useState, useEffect } from 'react';
import { ImageItem, ImageProcessSettings } from '../types';
import { processImage, formatBytes } from '../utils/imageProcessor';
import { generateZipFromImages } from '../utils/zipExporter';
import { generatePdfFromImages } from '../utils/pdfGenerator';
import { Download, FileArchive, FileText, CheckCircle2, Loader2, X, Sparkles, FolderArchive } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ExportModalProps {
  isOpen: boolean;
  items: ImageItem[];
  globalSettings: ImageProcessSettings;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  items,
  globalSettings,
  onClose,
}) => {
  const [progress, setProgress] = useState<{ current: number; total: number }>({
    current: 0,
    total: items.length,
  });
  const [isProcessing, setIsProcessing] = useState<boolean>(true);
  const [processedBlobs, setProcessedBlobs] = useState<
    { item: ImageItem; blob: Blob; url: string; size: number }[]
  >([]);
  const [isZipping, setIsZipping] = useState<boolean>(false);
  const [isPdfing, setIsPdfing] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen || items.length === 0) return;

    let isCancelled = false;
    setIsProcessing(true);
    setProgress({ current: 0, total: items.length });

    const runBatch = async () => {
      const results: { item: ImageItem; blob: Blob; url: string; size: number }[] = [];

      for (let i = 0; i < items.length; i++) {
        if (isCancelled) break;
        const item = items[i];
        const settings = { ...globalSettings, ...item.customSettings };

        try {
          const res = await processImage(item.file, settings);
          results.push({
            item,
            blob: res.blob,
            url: res.url,
            size: res.blob.size,
          });
        } catch (e) {
          console.error('Batch process error for item:', item.name, e);
        }

        if (!isCancelled) {
          setProgress({ current: i + 1, total: items.length });
        }
      }

      if (!isCancelled) {
        setProcessedBlobs(results);
        setIsProcessing(false);
      }
    };

    runBatch();

    return () => {
      isCancelled = true;
    };
  }, [isOpen, items, globalSettings]);

  if (!isOpen) return null;

  const totalOrigSize = items.reduce((acc, curr) => acc + curr.size, 0);
  const totalProcessedSize = processedBlobs.reduce((acc, curr) => acc + curr.size, 0);
  const totalSavedPercent =
    totalOrigSize > 0
      ? Math.round(((totalOrigSize - totalProcessedSize) / totalOrigSize) * 100)
      : 0;

  const handleDownloadZip = async () => {
    setIsZipping(true);
    try {
      const zipBlob = await generateZipFromImages(items, globalSettings);
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pixelcraft_batch_${Date.now()}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('ZIP generation failed:', e);
    } finally {
      setIsZipping(false);
    }
  };

  const handleDownloadPdf = async () => {
    setIsPdfing(true);
    try {
      const pdfBlob = await generatePdfFromImages(items, globalSettings);
      const url = URL.createObjectURL(pdfBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pixelcraft_document_${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('PDF generation failed:', e);
    } finally {
      setIsPdfing(false);
    }
  };

  const handleDownloadIndividual = (p: { item: ImageItem; url: string; blob: Blob }) => {
    let ext = (p.item.customSettings?.format || globalSettings.format) as string;
    if (ext === 'jpeg') ext = 'jpg';

    const baseName = p.item.name.substring(0, p.item.name.lastIndexOf('.')) || p.item.name;
    const fileName = `${baseName}_edited.${ext}`;

    const a = document.createElement('a');
    a.href = p.url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-md"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-2xl overflow-hidden rounded-[2rem] glass border border-white/20 bg-slate-950/85 shadow-2xl backdrop-blur-2xl text-slate-100 z-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Batch Export Suite</h3>
                <p className="text-xs text-slate-300">
                  {isProcessing
                    ? `Processing ${progress.current} of ${progress.total} images...`
                    : `Successfully converted ${processedBlobs.length} images`}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-xl glass border border-white/15 text-slate-400 hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Progress Bar */}
            {isProcessing ? (
              <div className="space-y-4 py-8 text-center">
                <Loader2 className="mx-auto h-11 w-11 animate-spin text-sky-400" />
                <h4 className="text-base font-semibold text-white">Executing High-Speed Canvas Pipeline</h4>
                <div className="mx-auto max-w-md">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10 border border-white/10">
                    <div
                      className="h-full bg-gradient-to-r from-sky-400 via-indigo-500 to-emerald-400 transition-all duration-300"
                      style={{
                        width: `${Math.round((progress.current / Math.max(1, progress.total)) * 100)}%`,
                      }}
                    />
                  </div>
                  <div className="mt-2.5 flex justify-between text-xs text-slate-300 font-medium">
                    <span>{progress.current} / {progress.total} Completed</span>
                    <span>{Math.round((progress.current / Math.max(1, progress.total)) * 100)}%</span>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* Compression Summary Hero Card */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl glass p-4.5 border border-emerald-400/30 bg-emerald-500/10">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 shadow-lg">
                      <Sparkles className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">Batch Savings Achieved</h4>
                      <p className="text-xs text-slate-300">
                        {formatBytes(totalOrigSize)} → <strong className="text-emerald-300">{formatBytes(totalProcessedSize)}</strong>
                      </p>
                    </div>
                  </div>

                  {totalSavedPercent > 0 && (
                    <div className="rounded-xl bg-emerald-400/20 px-4 py-2 text-center text-emerald-300 border border-emerald-400/30">
                      <span className="text-xl font-extrabold">-{totalSavedPercent}%</span>
                      <span className="block text-[10px] uppercase font-bold tracking-wider">Storage Saved</span>
                    </div>
                  )}
                </div>

                {/* Main Download Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    id="export-zip-btn"
                    onClick={handleDownloadZip}
                    disabled={isZipping}
                    className="btn-primary flex items-center justify-center gap-2.5 rounded-xl py-3.5 px-4 text-xs font-bold text-white shadow-xl shadow-indigo-500/25 active:scale-95 disabled:opacity-50 transition"
                  >
                    {isZipping ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileArchive className="h-4 w-4" />}
                    <span>Download All as ZIP Archive</span>
                  </button>

                  <button
                    id="export-pdf-btn"
                    onClick={handleDownloadPdf}
                    disabled={isPdfing}
                    className="glass flex items-center justify-center gap-2.5 rounded-xl border border-white/20 py-3.5 px-4 text-xs font-bold text-slate-200 hover:bg-white/15 hover:text-white active:scale-95 disabled:opacity-50 transition"
                  >
                    {isPdfing ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4 text-rose-300" />}
                    <span>Export Multi-Page PDF</span>
                  </button>
                </div>

                {/* Individual File List */}
                <div>
                  <h4 className="mb-3 text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Individual Converted Files
                  </h4>
                  <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                    {processedBlobs.map((p, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-xl glass p-3 border border-white/10 text-xs"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={p.url}
                            alt={p.item.name}
                            className="h-9 w-9 rounded-lg object-cover border border-white/20"
                          />
                          <span className="truncate font-medium text-white max-w-[200px]">
                            {p.item.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-emerald-300 font-semibold">{formatBytes(p.size)}</span>
                          <button
                            onClick={() => handleDownloadIndividual(p)}
                            className="glass flex items-center gap-1 rounded-lg px-3 py-1.5 text-slate-200 hover:bg-white/15 hover:text-white border border-white/15 transition"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>Save</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
