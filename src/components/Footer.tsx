import type { PageRoute, StudioContent } from '../data/studioData';

interface FooterProps {
  content: StudioContent;
  onNavigate: (route: PageRoute) => void;
}

export function Footer({ content, onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#171717] text-[#F7F5F0]">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 pt-20 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-[#F7F5F0]/12">
          <div className="md:col-span-5 space-y-5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              aria-label={`${content.businessName} — Home`}
              className="inline-flex items-center cursor-pointer"
            >
              <img
                src="/assets/aistudio/Abdul_Rahman_Photography_Logo_be7df497.png"
                alt={content.businessName}
                className="h-[78px] sm:h-[88px] w-auto object-contain mix-blend-lighten select-none"
              />
            </button>
            <p className="text-[#C5A46D] font-serif-display italic text-lg">
              {content.tagline}
            </p>
            <p className="text-sm text-[#F7F5F0]/70 max-w-sm leading-relaxed">
              {content.studioLocation} · {content.studioHours}
            </p>
          </div>

          <div className="md:col-span-3 space-y-4">
            <h3 className="font-sans text-xs font-medium tracking-[0.12em] uppercase text-[#C5A46D]">
              Studio Pages
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F7F5F0]/80">
              {(
                [
                  ['home', 'Home'],
                  ['about', 'About'],
                  ['portfolio', 'Portfolio'],
                  ['services', 'Services'],
                  ['packages', 'Packages & Pricing'],
                  ['testimonials', 'Testimonials'],
                ] as Array<[PageRoute, string]>
              ).map(([route, label]) => (
                <li key={route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(route)}
                    className="hover:text-[#C5A46D] transition-colors cursor-pointer"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 space-y-4">
            <h3 className="font-sans text-xs font-medium tracking-[0.12em] uppercase text-[#C5A46D]">
              Bookings &amp; WordPress Kit
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F7F5F0]/80">
              <li>
                <a
                  href={`mailto:${content.studioEmail}`}
                  className="hover:text-[#C5A46D] transition-colors"
                >
                  {content.studioEmail}
                </a>
              </li>
              <li className="tabular-nums">{content.studioPhone}</li>
              <li>{content.instagramHandle}</li>
              <li className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="editorial-link text-[#F7F5F0] hover:text-[#C5A46D] transition-colors cursor-pointer"
                >
                  Reserve a Session
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('wordpress')}
                  className="editorial-link text-[#C5A46D] hover:text-[#F7F5F0] transition-colors cursor-pointer"
                >
                  WordPress Theme ZIP &amp; Admin Kit
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#F7F5F0]/55">
          <p>© {new Date().getFullYear()} {content.businessName}. All rights reserved.</p>
          <p>Demo portfolio photographs, sample pricing, and sample testimonials are clearly marked and editable.</p>
        </div>
      </div>
    </footer>
  );
}
