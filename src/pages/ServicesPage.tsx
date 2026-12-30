import { ArrowRight, Check } from 'lucide-react';
import type { PageRoute, StudioContent } from '../data/studioData';
import { StudioImage } from '../components/StudioImage';

interface ServicesPageProps {
  content: StudioContent;
  onNavigate: (route: PageRoute, preset?: { service?: string; packageName?: string }) => void;
}

export function ServicesPage({ content, onNavigate }: ServicesPageProps) {
  return (
    <div className="w-full">
      <section className="max-w-[1280px] mx-auto px-6 lg:px-10 pt-16 pb-12 lg:pt-24 lg:pb-16 border-b border-[#E2DDD3]">
        <p className="text-xs tracking-[0.14em] uppercase text-[#A6844E] mb-4">
          Studio Offerings
        </p>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <h1 className="font-serif-display balance-text text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.1] text-[#171717]">
            Photography Services
          </h1>
          <p className="text-sm text-[#5C5952] max-w-md leading-relaxed">
            Five specialized disciplines crafted with editorial lighting, thoughtful pacing, and high-resolution digital and archival print delivery.
          </p>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-6 lg:px-10 py-14 lg:py-20 divide-y divide-[#E2DDD3]">
        {content.services.map((srv, idx) => {
          const reverse = idx % 2 === 1;
          return (
            <article
              key={srv.id}
              className="py-14 first:pt-2 last:pb-2 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch"
            >
              <div className={`lg:col-span-6 ${reverse ? 'lg:order-2' : 'lg:order-1'}`}>
                <div className="relative w-full aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[380px] overflow-hidden bg-[#232220]">
                  <StudioImage
                    src={srv.image}
                    alt={srv.alt}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>

              <div
                className={`lg:col-span-6 flex flex-col justify-between space-y-6 ${
                  reverse ? 'lg:order-1' : 'lg:order-2'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-xs text-[#5C5952]">
                    <span className="font-mono text-[#A6844E]">{srv.index}.</span>
                    <span aria-hidden="true">·</span>
                    <span>{srv.turnaround}</span>
                  </div>
                  <h2 className="font-serif-display text-3xl sm:text-4xl text-[#171717]">
                    {srv.title}
                  </h2>
                  <p className="text-[15px] leading-[1.75] text-[#333333] max-w-[60ch]">
                    {srv.description}
                  </p>

                  <ul className="pt-4 space-y-3 border-t border-[#E2DDD3]">
                    {srv.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-3 text-sm text-[#333333]">
                        <Check className="w-4 h-4 text-[#A6844E] shrink-0 mt-0.5" strokeWidth={2} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onNavigate('contact', { service: srv.title })}
                    className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#171717] text-[#F7F5F0] text-sm font-medium hover:bg-[#333333] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Book Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('packages')}
                    className="editorial-link text-sm text-[#5C5952] hover:text-[#171717] transition-colors cursor-pointer"
                  >
                    View Packages
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
