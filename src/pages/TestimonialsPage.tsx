import { useMemo, useState } from 'react';
import { ArrowRight, Star } from 'lucide-react';
import type { GalleryCategory, PageRoute, StudioContent } from '../data/studioData';

interface TestimonialsPageProps {
  content: StudioContent;
  onNavigate: (route: PageRoute) => void;
}

const FILTERS: GalleryCategory[] = ['All', 'Wedding', 'Portrait', 'Event', 'Fashion', 'Product'];

export function TestimonialsPage({ content, onNavigate }: TestimonialsPageProps) {
  const [filter, setFilter] = useState<GalleryCategory>('All');

  const visible = useMemo(() => {
    if (filter === 'All') return content.testimonials;
    return content.testimonials.filter((t) => t.service === filter);
  }, [content.testimonials, filter]);

  return (
    <div className="w-full">
      <section className="max-w-[1280px] mx-auto px-6 lg:px-10 pt-16 pb-10 lg:pt-24 lg:pb-14 border-b border-[#E2DDD3]">
        <p className="text-xs tracking-[0.14em] uppercase text-[#A6844E] mb-4">
          Client Impressions
        </p>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <h1 className="font-serif-display balance-text text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.1] text-[#171717]">
            Testimonials
          </h1>
          <p className="text-sm text-[#5C5952] max-w-md leading-relaxed">
            All client names and quotes below are clearly labelled sample/demo content ready to be replaced with verified client feedback inside WordPress Admin.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter testimonials by service"
          className="mt-10 flex flex-wrap gap-2"
        >
          {FILTERS.map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 text-xs sm:text-[13px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#171717] text-[#F7F5F0] border-[#171717]'
                    : 'bg-transparent text-[#333333] border-[#D7D1C5] hover:border-[#171717]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-6 lg:px-10 py-14 lg:py-20">
        {visible.length === 0 ? (
          <p className="text-sm text-[#5C5952] py-12 text-center">
            No testimonials in this category yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {visible.map((item) => (
              <blockquote
                key={item.id}
                className="flex flex-col justify-between p-8 border border-[#E2DDD3] bg-white/70"
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="flex items-center gap-1 text-[#C5A46D]"
                      aria-label={`${item.rating} out of 5 stars`}
                    >
                      {Array.from({ length: item.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <span className="text-xs text-[#5C5952]">{item.service}</span>
                  </div>
                  <p className="font-serif-display text-lg leading-relaxed text-[#171717]">
                    “{item.quote}”
                  </p>
                </div>

                <footer className="mt-8 pt-4 border-t border-[#E2DDD3] space-y-1">
                  <p className="text-sm font-medium text-[#171717]">{item.name}</p>
                  <p className="text-xs text-[#5C5952]">
                    {item.role} · {item.sampleLabel}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        )}

        <div className="mt-20 p-10 bg-[#171717] text-[#F7F5F0] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="font-serif-display text-2xl sm:text-3xl text-[#F7F5F0]">
              Ready to create your own story?
            </h2>
            <p className="text-sm text-[#F7F5F0]/70">
              Reserve your wedding, portrait, event, fashion, or product photography date.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#C5A46D] text-[#171717] text-sm font-medium hover:bg-[#d3b581] transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            <span>Book Session</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
