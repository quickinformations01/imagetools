import React from 'react';
import { Download, HardDriveDownload, RefreshCw, Sun, Moon, ShieldCheck, Zap } from 'lucide-react';
import { useOnlineStatus } from '../utils/pwaHelper';

interface HeaderProps {
  onTriggerInstall: () => void;
  isInstalled: boolean;
  onResetAll: () => void;
  hasImages: boolean;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onTriggerInstall,
  isInstalled,
  onResetAll,
  hasImages,
  theme,
  onToggleTheme,
}) => {
  const isOnline = useOnlineStatus();

  return (
    <header className="sticky top-0 z-40 glass border-b border-white/15 bg-slate-950/40 backdrop-blur-xl shadow-lg transition-colors">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-sky-400 to-indigo-600 shadow-lg shadow-indigo-500/25 ring-1 ring-white/30">
            <svg className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <rect width="18" height="18" x="3" y="3" rx="3" ry="3" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="m21 15-5-5L5 21" />
              <path d="m14 14 2.5-2.5L21 16" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-white">
                PicSuite
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-sky-300 ring-1 ring-white/20">
                PWA SUITE
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Offline Image Resize, Compress & Format Converter
            </p>
          </div>
        </div>

        {/* Center / Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Offline / In-Browser Indicator Badge */}
          <div className="hidden sm:flex items-center gap-1.5 rounded-full glass px-3.5 py-1 text-xs font-medium text-emerald-300 ring-1 ring-emerald-400/30">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400"></span>
            </span>
            <span>{isOnline ? '100% In-Browser (Offline Ready)' : 'Working Offline'}</span>
          </div>

          {/* Reset All Button */}
          {hasImages && (
            <button
              id="header-reset-btn"
              onClick={onResetAll}
              className="glass flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/15 hover:text-white transition-all active:scale-95"
              title="Clear all images"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Clear All</span>
            </button>
          )}

          {/* Theme Toggle */}
          <button
            id="header-theme-toggle"
            onClick={onToggleTheme}
            className="glass flex h-9 w-9 items-center justify-center rounded-xl text-slate-200 hover:bg-white/15 hover:text-white transition"
            title="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4 text-sky-300" />}
          </button>

          {/* Install PWA Button (Triggers middle popup modal) */}
          <button
            id="header-install-pwa-btn"
            onClick={onTriggerInstall}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all shadow-lg active:scale-95 ${
              isInstalled
                ? 'glass text-slate-300 border border-white/15'
                : 'btn-primary shadow-indigo-500/25 ring-1 ring-white/30 animate-pulse hover:animate-none'
            }`}
          >
            <HardDriveDownload className="h-4 w-4" />
            <span>{isInstalled ? 'App Installed' : 'Install PWA'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
