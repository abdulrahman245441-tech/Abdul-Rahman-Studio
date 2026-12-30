import { ArrowRight, ArrowUpRight, Download, Star } from 'lucide-react';
import type { PageRoute, PortfolioItem, StudioContent } from '../data/studioData';
import { StudioImage } from '../components/StudioImage';

interface HomePageProps {
  content: StudioContent;
  onNavigate: (route: PageRoute, preset?: { service?: string; packageName?: string }) => void;
  onOpenLightbox: (items: PortfolioItem[], index: number) => void;
  onQuickDownloadZip: () => void;
  downloadingZip: boolean;
}

export function HomePage({
  content,
  onNavigate,
  onOpenLightbox,
  onQuickDownloadZip,
  downloadingZip,
}: HomePageProps) {
  const heroPlate = content.portfolio[0];
  const featuredGallery = content.portfolio.slice(1, 6); // 5 distinct editorial plates

  return (
    <div className="w-full">
      {/* 1. Full-Screen Photography Hero */}
      <section className="relative w-full min-h-[calc(100svh-76px)] max-h-[920px] flex items-end bg-[#171717] overflow-hidden">
        <div className="absolute inset-0">
          <StudioImage
            src={heroPlate.image}
            alt={heroPlate.alt}
            loading="eager"
            className="w-full h-full object-cover object-[center_35%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#171717]/90 via-[#171717]/38 to-[#171717]/20"
          />
        </div>

        <div className="relative z-10 w-full max-w-[1280px] mx-auto px-6 lg:px-10 py-14 sm:py-20 lg:py-24">
          <div className="max-w-[740px] space-y-6">
            <p className="text-xs sm:text-[13px] tracking-[0.16em] uppercase text-[#C5A46D] font-medium">
              {content.businessName}
            </p>
            <h1 className="font-serif-display balance-text text-[clamp(2.5rem,5.2vw,4.5rem)] leading-[1.08] font-medium text-[#F7F5F0]">
              {content.tagline}
            </h1>
            <p className="text-[15px] sm:text-[17px] leading-relaxed text-[#F7F5F0]/88 max-w-[60ch]">
              {content.heroIntro}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('portfolio')}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#C5A46D] text-[#171717] text-sm font-medium tracking-[0.02em] hover:bg-[#d3b581] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Explore Portfolio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="inline-flex items-center gap-2 px-7 py-3.5 border border-[#F7F5F0]/60 text-[#F7F5F0] text-sm font-medium tracking-[0.02em] hover:bg-[#F7F5F0]/12 transition-colors whitespace-nowrap cursor-pointer"
              >
                Book a Session
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Subtle Editorial Marquee Divider */}
      <div
        aria-hidden="true"
        className="w-full overflow-hidden border-b border-[#E2DDD3] bg-[#F7F5F0] py-4 select-none"
      >
        <div className="animate-marquee text-xs tracking-[0.2em] uppercase text-[#5C5952] font-normal">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-10 pr-10 whitespace-nowrap">
              <span>Wedding Photography</span>
              <span className="text-[#C5A46D]">·</span>
              <span>Portrait Studies</span>
              <span className="text-[#C5A46D]">·</span>
              <span>Heritage Events</span>
              <span className="text-[#C5A46D]">·</span>
              <span>Editorial Fashion</span>
              <span className="text-[#C5A46D]">·</span>
              <span>Luxury Product</span>
              <span className="text-[#C5A46D]">·</span>
              <span>Archival Print Albums</span>
              <span className="text-[#C5A46D]">·</span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Featured Photography Galleries */}
      <section className="max-w-[1280px] mx-auto px-6 lg:px-10 py-20 lg:py-28">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="space-y-3 max-w-xl">
            <p className="text-xs tracking-[0.14em] uppercase text-[#5C5952]">
              Selected Works
            </p>
            <h2 className="font-serif-display balance-text text-[clamp(2rem,3.4vw,3rem)] leading-[1.15] text-[#171717]">
              Featured Photography Galleries
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('portfolio')}
            className="editorial-link inline-flex items-center gap-1.5 text-sm font-medium text-[#171717] whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
          >
            <span>View All Collections</span>
            <ArrowUpRight className="w-4 h-4 text-[#C5A46D]" />
          </button>
        </div>

        {/* Asymmetric Editorial Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8">
          {featuredGallery.map((item, idx) => {
            const spanClass =
              idx === 0
                ? 'md:col-span-7'
                : idx === 1
                ? 'md:col-span-5'
                : idx === 2
                ? 'md:col-span-4'
                : idx === 3
                ? 'md:col-span-4'
                : 'md:col-span-4';
            const ratioClass =
              idx === 0
                ? 'aspect-[4/3]'
                : idx === 1
                ? 'aspect-[4/5] md:aspect-auto md:h-full md:min-h-[380px]'
                : 'aspect-[4/3]';

            return (
              <figure key={item.id} className={`${spanClass} group flex flex-col`}>
                <button
                  type="button"
                  onClick={() => onOpenLightbox(content.portfolio, idx + 1)}
                  className={`relative block w-full overflow-hidden bg-[#232220] text-left cursor-pointer ${ratioClass}`}
                >
                  <StudioImage
                    src={item.image}
                    alt={item.alt}
                    className="w-full h-full object-cover object-top transition-transform duration-500 ease-studio group-hover:scale-[1.03]"
                  />
                </button>
                <figcaption className="pt-3.5 flex items-baseline justify-between gap-4 border-b border-[#E2DDD3] pb-3">
                  <div>
                    <h3 className="font-serif-display text-lg text-[#171717]">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#5C5952] mt-0.5">
                      {item.category} · {item.location} · {item.demoLabel}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-[#5C5952] tabular-nums shrink-0">
                    {item.year}
                  </span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </section>

      {/* 3. Services Overview (Clean Editorial Index) */}
      <section className="border-t border-[#E2DDD3] bg-[#F2EFE8]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-20 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-3">
              <p className="text-xs tracking-[0.14em] uppercase text-[#5C5952]">
                Disciplines
              </p>
              <h2 className="font-serif-display balance-text text-[clamp(2rem,3.4vw,2.85rem)] text-[#171717]">
                Photography Services
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="editorial-link inline-flex items-center gap-1.5 text-sm font-medium text-[#171717] whitespace-nowrap self-start md:self-auto cursor-pointer"
            >
              <span>Explore Full Service Guide</span>
              <ArrowUpRight className="w-4 h-4 text-[#C5A46D]" />
            </button>
          </div>

          <div className="divide-y divide-[#D7D1C5] border-y border-[#D7D1C5]">
            {content.services.map((srv) => (
              <div
                key={srv.id}
                className="py-7 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-center group"
              >
                <div className="md:col-span-4 flex items-baseline gap-4">
                  <span className="font-mono text-xs text-[#A6844E] tabular-nums">
                    {srv.index}.
                  </span>
                  <h3 className="font-serif-display text-2xl text-[#171717] group-hover:text-[#A6844E] transition-colors">
                    {srv.title}
                  </h3>
                </div>
                <p className="md:col-span-6 text-sm text-[#5C5952] leading-relaxed">
                  {srv.description}
                </p>
                <div className="md:col-span-2 flex md:justify-end">
                  <button
                    type="button"
                    onClick={() => onNavigate('contact', { service: srv.title })}
                    className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.04em] text-[#171717] hover:text-[#A6844E] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Book Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Pricing Packages Preview (Dark Charcoal Band) */}
      <section className="bg-[#171717] text-[#F7F5F0]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-20 lg:py-28">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="space-y-3 max-w-xl">
              <p className="text-xs tracking-[0.14em] uppercase text-[#C5A46D]">
                Investment Preview
              </p>
              <h2 className="font-serif-display balance-text text-[clamp(2rem,3.4vw,3rem)] text-[#F7F5F0]">
                Packages &amp; Pricing
              </h2>
              <p className="text-sm text-[#F7F5F0]/70">
                All displayed figures are clearly marked sample/demo rates that can be edited in the Studio Editor or WordPress Admin.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('packages')}
              className="editorial-link inline-flex items-center gap-1.5 text-sm font-medium text-[#C5A46D] whitespace-nowrap self-start md:self-auto cursor-pointer"
            >
              <span>Compare All Packages</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {content.packages.map((pkg) => (
              <article
                key={pkg.id}
                className={`p-8 flex flex-col justify-between border transition-colors ${
                  pkg.highlight
                    ? 'border-[#C5A46D] bg-[#1f1e1c]'
                    : 'border-[#F7F5F0]/15 bg-transparent'
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2 mb-3">
                    <p className="text-xs text-[#C5A46D] tracking-[0.06em]">
                      {pkg.subtitle}
                    </p>
                    {pkg.highlight && (
                      <span className="text-[11px] font-medium text-[#C5A46D]">
                        Most Selected
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif-display text-2xl text-[#F7F5F0] mb-4">
                    {pkg.name}
                  </h3>
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="font-serif-display text-4xl text-[#F7F5F0] tabular-nums">
                      {pkg.currency}{pkg.price}
                    </span>
                    <span className="text-xs text-[#F7F5F0]/55">sample price</span>
                  </div>
                  <p className="text-xs text-[#F7F5F0]/70 pb-6 border-b border-[#F7F5F0]/12">
                    {pkg.duration} · {pkg.editedPhotos} edited photographs
                  </p>
                  <ul className="py-6 space-y-3 text-sm text-[#F7F5F0]/82">
                    {pkg.features.slice(0, 4).map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 leading-snug">
                        <span className="text-[#C5A46D] mt-0.5" aria-hidden="true">—</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('contact', { packageName: pkg.name })}
                  className={`w-full py-3 text-sm font-medium transition-colors cursor-pointer ${
                    pkg.highlight
                      ? 'bg-[#C5A46D] text-[#171717] hover:bg-[#d3b581]'
                      : 'border border-[#F7F5F0]/35 text-[#F7F5F0] hover:bg-[#F7F5F0] hover:text-[#171717]'
                  }`}
                >
                  Reserve {pkg.name}
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Client Testimonials Preview */}
      <section className="max-w-[1280px] mx-auto px-6 lg:px-10 py-20 lg:py-28">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="space-y-3">
            <p className="text-xs tracking-[0.14em] uppercase text-[#5C5952]">
              Client Words · Sample Content
            </p>
            <h2 className="font-serif-display balance-text text-[clamp(2rem,3.4vw,3rem)] text-[#171717]">
              Testimonials
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('testimonials')}
            className="editorial-link inline-flex items-center gap-1.5 text-sm font-medium text-[#171717] whitespace-nowrap self-start md:self-auto cursor-pointer"
          >
            <span>Read All Testimonials</span>
            <ArrowUpRight className="w-4 h-4 text-[#C5A46D]" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {content.testimonials.slice(0, 3).map((item) => (
            <blockquote
              key={item.id}
              className="flex flex-col justify-between p-8 border border-[#E2DDD3] bg-white/65"
            >
              <div className="space-y-5">
                <div className="flex items-center gap-1 text-[#C5A46D]" aria-label={`${item.rating} out of 5 stars`}>
                  {Array.from({ length: item.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="font-serif-display text-[17px] leading-relaxed text-[#171717]">
                  “{item.quote}”
                </p>
              </div>
              <footer className="mt-8 pt-4 border-t border-[#E2DDD3]">
                <p className="text-sm font-medium text-[#171717]">{item.name}</p>
                <p className="text-xs text-[#5C5952] mt-0.5">{item.role}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* 6. WordPress Theme ZIP & Admin Kit Callout */}
      <section className="border-t border-[#E2DDD3] bg-[#F2EFE8]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16 lg:py-20 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs tracking-[0.14em] uppercase text-[#A6844E] font-medium">
              Complete WordPress Deliverable
            </p>
            <h2 className="font-serif-display text-2xl sm:text-3xl text-[#171717]">
              Download the installable WordPress theme &amp; studio kit.
            </h2>
            <p className="text-sm text-[#5C5952] leading-relaxed">
              Includes <span className="font-mono text-xs text-[#171717]">abdul-rahman-studio.zip</span> with custom PHP templates, Elementor Free compatibility, custom post types for Packages/Galleries/Testimonials/Bookings, plugin guide, SEO &amp; security checklists, and a live Studio Content Editor.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              disabled={downloadingZip}
              onClick={onQuickDownloadZip}
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#171717] text-[#F7F5F0] text-sm font-medium hover:bg-[#333333] disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#C5A46D]" />
              <span>{downloadingZip ? 'Packaging ZIP...' : 'Download Theme ZIP'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('wordpress')}
              className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#171717] text-[#171717] text-sm font-medium hover:bg-[#171717] hover:text-[#F7F5F0] transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Open WordPress Kit</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 7. Final Booking Call-to-Action */}
      <section className="bg-[#171717] text-[#F7F5F0]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-20 lg:py-24 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <p className="text-xs tracking-[0.14em] uppercase text-[#C5A46D]">
              Reservations
            </p>
            <h2 className="font-serif-display balance-text text-[clamp(2rem,3.6vw,3.1rem)] text-[#F7F5F0]">
              Begin your next story with timeless photographs.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="inline-flex items-center gap-2.5 px-8 py-4 bg-[#C5A46D] text-[#171717] text-sm font-medium tracking-[0.02em] hover:bg-[#d3b581] transition-colors whitespace-nowrap self-start md:self-auto cursor-pointer"
          >
            <span>Book Your Session</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
