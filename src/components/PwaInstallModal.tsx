import React from 'react';
import { X, HardDriveDownload, Zap, ShieldCheck, WifiOff, FileCheck, Layers, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PwaInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInstall: () => void;
  isInstalled: boolean;
  canPrompt: boolean;
}

export const PwaInstallModal: React.FC<PwaInstallModalProps> = ({
  isOpen,
  onClose,
  onInstall,
  isInstalled,
  canPrompt,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop Blur */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-md transition-opacity"
        />

        {/* Modal Window in Middle of Screen */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-lg overflow-hidden rounded-[2.5rem] glass border border-white/20 bg-slate-950/85 shadow-2xl backdrop-blur-2xl text-slate-100 z-10 p-8 sm:p-10"
        >
          {/* Close Button */}
          <button
            id="pwa-modal-close-btn"
            onClick={onClose}
            className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full glass border border-white/15 text-slate-400 hover:bg-white/15 hover:text-white transition"
          >
            <X className="h-4 w-4" />
          </button>

          <div>
            {/* Header / App Icon */}
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-tr from-indigo-500 to-sky-400 shadow-2xl shadow-indigo-500/30 border border-white/20 rotate-3">
                <svg className="h-10 w-10 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="18" height="18" x="3" y="3" rx="3" ry="3" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <path d="m21 15-5-5L5 21" />
                  <path d="m14 14 2.5-2.5L21 16" />
                </svg>
                <div className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-400 text-slate-950 ring-2 ring-slate-900 font-bold">
                  <Zap className="h-4 w-4 fill-slate-950" />
                </div>
              </div>

              <h2 className="text-2xl font-bold tracking-tight text-white">
                Install PicSuite App
              </h2>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Access the complete image editing suite right from your desktop or phone. Works perfectly offline for ultra-secure, private processing.
              </p>
            </div>

            {/* Feature Highlights Grid */}
            <div className="mt-6 space-y-3">
              <div className="flex items-start gap-3 rounded-2xl glass p-3.5 border border-white/10">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300 border border-sky-400/30">
                  <WifiOff className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">100% Offline Capability</h4>
                  <p className="text-xs text-slate-300">
                    Process, resize, compress, and convert images anywhere without internet connection.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl glass p-3.5 border border-white/10">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">Zero Server Uploads & Pure Privacy</h4>
                  <p className="text-xs text-slate-300">
                    All graphics operations execute locally in your browser canvas. High speed security.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl glass p-3.5 border border-white/10">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                  <Layers className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">Batch Processing & PDF Export</h4>
                  <p className="text-xs text-slate-300">
                    Convert bulk PNGs to JPEGs/WEBP, resize dimensions, and export multi-page PDFs in seconds.
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-col gap-3">
              {isInstalled ? (
                <div className="flex items-center justify-center gap-2 rounded-2xl glass p-3.5 text-sm font-semibold text-emerald-300 border border-emerald-400/30">
                  <CheckCircle2 className="h-5 w-5" />
                  <span>PicSuite PWA is Installed on this Device</span>
                </div>
              ) : (
                <button
                  id="pwa-modal-install-confirm-btn"
                  onClick={onInstall}
                  className="btn-primary flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-sm font-bold text-white shadow-xl shadow-indigo-500/25 active:scale-98 transition"
                >
                  <HardDriveDownload className="h-5 w-5" />
                  <span>Install Locally</span>
                </button>
              )}

              <button
                id="pwa-modal-dismiss-btn"
                onClick={onClose}
                className="w-full py-2.5 text-xs font-medium text-slate-400 hover:text-white transition"
              >
                Not now, stay in browser
              </button>
            </div>

            {/* Manual Installation Tip if iframe/browser blocks native prompt */}
            {!isInstalled && (
              <p className="mt-3 text-center text-[11px] text-slate-400">
                Tip: On Mobile or Chrome, click <strong className="text-slate-200">Share → Add to Home Screen</strong> or look for the install icon in your URL bar.
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
