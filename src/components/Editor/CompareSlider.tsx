import React, { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';

interface CompareSliderProps {
  originalUrl: string;
  processedUrl: string;
}

export const CompareSlider: React.FC<CompareSliderProps> = ({ originalUrl, processedUrl }) => {
  const [sliderPosition, setSliderPosition] = useState<number>(50); // 0 to 100%
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const handleMove = (clientX: number, rect: DOMRect) => {
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percentage);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    handleMove(e.touches[0].clientX, rect);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging && e.buttons !== 1) return;
    const rect = e.currentTarget.getBoundingClientRect();
    handleMove(e.clientX, rect);
  };

  return (
    <div className="relative w-full h-[320px] sm:h-[420px] overflow-hidden rounded-2xl bg-slate-950 border border-slate-800 select-none">
      {/* Background: Processed Image */}
      <img
        src={processedUrl}
        alt="Edited Result"
        className="absolute inset-0 h-full w-full object-contain pointer-events-none"
      />
      <div className="absolute top-3 right-3 z-10 rounded-lg bg-indigo-600/90 px-2.5 py-1 text-[11px] font-bold text-white shadow">
        AFTER (Edited)
      </div>

      {/* Foreground Clipped: Original Image */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ width: `${sliderPosition}%` }}
      >
        <img
          src={originalUrl}
          alt="Original Source"
          className="absolute inset-0 max-w-none h-full w-full object-contain"
          style={{ width: '100%', height: '100%' }}
        />
        <div className="absolute top-3 left-3 z-10 rounded-lg bg-slate-900/90 px-2.5 py-1 text-[11px] font-bold text-slate-200 border border-slate-700">
          BEFORE (Original)
        </div>
      </div>

      {/* Slider Interactive Overlay & Vertical Line */}
      <div
        onMouseDown={() => setIsDragging(true)}
        onMouseUp={() => setIsDragging(false)}
        onMouseMove={handleMouseMove}
        onTouchMove={handleTouchMove}
        className="absolute inset-0 cursor-ew-resize flex items-center justify-center"
      >
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]"
          style={{ left: `${sliderPosition}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-900 shadow-xl ring-2 ring-indigo-500">
            <SlidersHorizontal className="h-4 w-4" />
          </div>
        </div>
      </div>
    </div>
  );
};
