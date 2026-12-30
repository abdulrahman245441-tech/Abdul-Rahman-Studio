import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { PortfolioItem } from '../data/studioData';
import { StudioImage } from './StudioImage';

interface LightboxProps {
  items: PortfolioItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export function Lightbox({ items, activeIndex, onClose, onChangeIndex }: LightboxProps) {
  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < items.length;
  const current = isOpen ? items[activeIndex] : null;

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % items.length);
      } else if (e.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, activeIndex, items.length, onClose, onChangeIndex]);

  if (!isOpen || !current || activeIndex === null) return null;

  const goPrev = () => onChangeIndex((activeIndex - 1 + items.length) % items.length);
  const goNext = () => onChangeIndex((activeIndex + 1) % items.length);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${current.title} photograph preview`}
      className="fixed inset-0 z-50 bg-[#171717]/96 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between text-[#F7F5F0] max-w-[1400px] w-full mx-auto">
        <div className="text-xs text-[#F7F5F0]/70 font-mono tabular-nums">
          {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
          <span className="mx-2 text-[#C5A46D]">·</span>
          <span>{current.category}</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close image viewer"
          className="inline-flex items-center gap-2 px-3 py-2 text-xs text-[#F7F5F0]/80 hover:text-[#F7F5F0] transition-colors cursor-pointer"
        >
          <span>Close</span>
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Image Stage */}
      <div className="relative flex-1 flex items-center justify-center min-h-0 my-4 max-w-[1400px] w-full mx-auto">
        {items.length > 1 && (
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous photograph"
            className="hidden sm:inline-flex items-center justify-center w-12 h-12 text-[#F7F5F0]/70 hover:text-[#C5A46D] transition-colors cursor-pointer shrink-0 mr-4"
          >
            <ChevronLeft className="w-7 h-7" strokeWidth={1.5} />
          </button>
        )}

        <div className="flex-1 flex items-center justify-center max-h-[70vh] min-h-0">
          <StudioImage
            src={current.image}
            alt={current.alt}
            loading="eager"
            className="max-h-[70vh] w-auto max-w-full object-contain"
          />
        </div>

        {items.length > 1 && (
          <button
            type="button"
            onClick={goNext}
            aria-label="Next photograph"
            className="hidden sm:inline-flex items-center justify-center w-12 h-12 text-[#F7F5F0]/70 hover:text-[#C5A46D] transition-colors cursor-pointer shrink-0 ml-4"
          >
            <ChevronRight className="w-7 h-7" strokeWidth={1.5} />
          </button>
        )}
      </div>

      {/* Metadata & Story Footer */}
      <div className="max-w-[1000px] w-full mx-auto text-[#F7F5F0] border-t border-[#F7F5F0]/15 pt-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-serif-display text-xl sm:text-2xl text-[#F7F5F0]">
            {current.title}
          </h3>
          <p className="text-xs sm:text-sm text-[#F7F5F0]/75 max-w-2xl leading-relaxed">
            {current.story}
          </p>
        </div>
        <div className="text-[11px] sm:text-xs font-mono text-[#C5A46D] whitespace-nowrap shrink-0 space-y-0.5 md:text-right">
          <p>{current.camera} · {current.lens}</p>
          <p className="text-[#F7F5F0]/60">{current.settings} · {current.demoLabel}</p>
        </div>
      </div>
    </div>
  );
}
