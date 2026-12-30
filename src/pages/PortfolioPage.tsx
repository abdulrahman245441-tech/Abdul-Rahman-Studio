import { useMemo, useState } from 'react';
import { Expand } from 'lucide-react';
import type { GalleryCategory, PortfolioItem, StudioContent } from '../data/studioData';
import { StudioImage } from '../components/StudioImage';

interface PortfolioPageProps {
  content: StudioContent;
  onOpenLightbox: (items: PortfolioItem[], index: number) => void;
}

const CATEGORIES: GalleryCategory[] = ['All', 'Wedding', 'Portrait', 'Event', 'Fashion', 'Product'];

export function PortfolioPage({ content, onOpenLightbox }: PortfolioPageProps) {
  const [selected, setSelected] = useState<GalleryCategory>('All');

  const filtered = useMemo(() => {
    if (selected === 'All') return content.portfolio;
    return content.portfolio.filter((item) => item.category === selected);
  }, [content.portfolio, selected]);

  return (
    <div className="w-full">
      {/* Header */}
      <section className="max-w-[1280px] mx-auto px-6 lg:px-10 pt-16 pb-10 lg:pt-24 lg:pb-14 border-b border-[#E2DDD3]">
        <p className="text-xs tracking-[0.14em] uppercase text-[#A6844E] mb-4">
          Curated Archive
        </p>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <h1 className="font-serif-display balance-text text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.1] text-[#171717]">
            Portfolio
          </h1>
          <p className="text-sm text-[#5C5952] max-w-md leading-relaxed">
            Explore selected demo plates across wedding, portrait, event, fashion, and product photography. Click any photograph to inspect in full screen with camera notes.
          </p>
        </div>

        {/* Interactive Category Filter Buttons */}
        <div
          role="tablist"
          aria-label="Filter photography portfolio by category"
          className="mt-10 flex flex-wrap items-center gap-2"
        >
          {CATEGORIES.map((category) => {
            const count =
              category === 'All'
                ? content.portfolio.length
                : content.portfolio.filter((p) => p.category === category).length;
            const active = selected === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSelected(category)}
                className={`px-4 py-2 text-xs sm:text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  active
                    ? 'bg-[#171717] text-[#F7F5F0] border-[#171717]'
                    : 'bg-transparent text-[#333333] border-[#D7D1C5] hover:border-[#171717]'
                }`}
              >
                {category}{' '}
                <span className={`tabular-nums ml-1 ${active ? 'text-[#C5A46D]' : 'text-[#5C5952]'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="max-w-[1280px] mx-auto px-6 lg:px-10 py-14 lg:py-20">
        {filtered.length === 0 ? (
          <div className="py-20 text-center text-[#5C5952]">
            No photographs found in this category yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 items-start">
            {filtered.map((item, idx) => (
              <figure key={item.id} className="group flex flex-col">
                <button
                  type="button"
                  onClick={() => onOpenLightbox(filtered, idx)}
                  aria-label={`Open ${item.title} in full-screen lightbox`}
                  className={`relative block w-full overflow-hidden bg-[#232220] text-left cursor-pointer ${
                    item.aspect === 'portrait' ? 'aspect-[3/4]' : 'aspect-[4/3]'
                  }`}
                >
                  <StudioImage
                    src={item.image}
                    alt={item.alt}
                    className="w-full h-full object-cover object-top transition-transform duration-500 ease-studio group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-[#171717]/0 group-hover:bg-[#171717]/28 transition-colors duration-300 flex items-end justify-end p-4">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F7F5F0] opacity-0 group-hover:opacity-100 transition-opacity">
                      <Expand className="w-4 h-4" />
                      <span>View</span>
                    </span>
                  </div>
                </button>
                <figcaption className="pt-4 space-y-1.5 border-b border-[#E2DDD3] pb-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="font-serif-display text-xl text-[#171717]">
                      {item.title}
                    </h2>
                    <span className="text-[11px] font-mono text-[#5C5952] tabular-nums shrink-0">
                      {item.year}
                    </span>
                  </div>
                  <p className="text-xs text-[#5C5952]">
                    {item.category} · {item.location} · {item.demoLabel}
                  </p>
                  <p className="text-[11px] font-mono text-[#A6844E]">
                    {item.camera} · {item.lens} · {item.settings}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        )}

        <p className="mt-14 pt-6 border-t border-[#E2DDD3] text-xs text-[#5C5952]">
          Note: All gallery photographs above are generated demonstration assets for portfolio preview. In WordPress, replace them via Portfolio or Envira Gallery Lite shortcodes.
        </p>
      </section>
    </div>
  );
}
