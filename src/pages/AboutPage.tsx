import { ArrowRight } from 'lucide-react';
import { STUDIO_IMAGES, type PageRoute, type StudioContent } from '../data/studioData';
import { StudioImage } from '../components/StudioImage';

interface AboutPageProps {
  content: StudioContent;
  onNavigate: (route: PageRoute) => void;
}

export function AboutPage({ content, onNavigate }: AboutPageProps) {
  return (
    <div className="w-full">
      {/* Page Intro */}
      <section className="max-w-[1280px] mx-auto px-6 lg:px-10 pt-16 pb-12 lg:pt-24 lg:pb-16 border-b border-[#E2DDD3]">
        <p className="text-xs tracking-[0.14em] uppercase text-[#A6844E] mb-4">
          About the Studio
        </p>
        <h1 className="font-serif-display balance-text text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.1] text-[#171717] max-w-4xl">
          {content.aboutHeading}
        </h1>
      </section>

      {/* Split-Screen Portrait & Biography */}
      <section className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative w-full aspect-[3/4] lg:aspect-auto lg:h-full overflow-hidden bg-[#232220]">
              <StudioImage
                src={STUDIO_IMAGES.portraitFounder}
                alt="Abdul Rahman holding a classic rangefinder camera beside natural studio window light"
                loading="eager"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <p className="text-xs text-[#5C5952] pt-3">
              Abdul Rahman · Principal Photographer · Demo portrait image
            </p>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between space-y-12">
            <div className="space-y-6">
              <h2 className="font-serif-display text-3xl text-[#171717]">
                Biography
              </h2>
              <p className="text-[16px] leading-[1.8] text-[#333333] max-w-[65ch]">
                {content.aboutBio}
              </p>
              <p className="text-[16px] leading-[1.8] text-[#5C5952] max-w-[65ch]">
                Every commission begins with conversation—understanding the light of a venue, the pace of a family gathering, or the tactile details of a brand’s latest collection. The result is calm, unhurried work built to outlive seasonal trends.
              </p>
            </div>

            <div className="pt-8 border-t border-[#E2DDD3] space-y-4">
              <h2 className="font-serif-display text-2xl text-[#171717]">
                Photography Philosophy
              </h2>
              <p className="text-[15px] leading-[1.8] text-[#333333] max-w-[65ch]">
                {content.philosophy}
              </p>
            </div>

            <div className="pt-8 border-t border-[#E2DDD3] grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className="space-y-3">
                <h3 className="font-sans text-xs tracking-[0.12em] uppercase text-[#A6844E] font-medium">
                  Our Mission
                </h3>
                <p className="text-sm leading-relaxed text-[#333333]">
                  {content.mission}
                </p>
              </div>
              <div className="space-y-3">
                <h3 className="font-sans text-xs tracking-[0.12em] uppercase text-[#A6844E] font-medium">
                  Our Vision
                </h3>
                <p className="text-sm leading-relaxed text-[#333333]">
                  {content.vision}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Studio Standards Row */}
      <section className="bg-[#171717] text-[#F7F5F0]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16 lg:py-20">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {[
              ['01', 'Unhurried Direction', 'Calm guidance tailored to people who prefer authentic, unposed photographs.'],
              ['02', 'Natural Light First', 'Architectural shadow and daylight tones balanced with minimal intrusive gear.'],
              ['03', 'Archival Color', 'True-to-life skin tones and muted editorial palettes graded consistently frame to frame.'],
              ['04', 'Private Delivery', 'Password-protected online proofing galleries and print-ready high-resolution files.'],
            ].map(([idx, title, desc]) => (
              <div key={idx} className="space-y-3 border-t border-[#F7F5F0]/15 pt-5">
                <span className="font-mono text-xs text-[#C5A46D]">{idx}</span>
                <h3 className="font-serif-display text-xl text-[#F7F5F0]">{title}</h3>
                <p className="text-sm text-[#F7F5F0]/70 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 pt-10 border-t border-[#F7F5F0]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <p className="font-serif-display text-2xl text-[#F7F5F0]">
              Planning a wedding, portrait, or brand shoot?
            </p>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#C5A46D] text-[#171717] text-sm font-medium hover:bg-[#d3b581] transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
            >
              <span>Inquire About Dates</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
